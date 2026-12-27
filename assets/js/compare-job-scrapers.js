(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const { tasks, actors } = JSON.parse(by('choices').textContent);
  const plans = ['starter','scale','business'];
  const page = document.querySelector('link[rel=canonical]').href;
  const task = by('task'), qty = by('qty'), plan = by('plan'), source = by('source');
  const put = (id, value) => { by(id).textContent = value; };
  const presets = ['saved','starter','200'];
  const quantity = value => /^(?:0|[1-9]\d{0,2})$/.test(value) && Number(value) <= 500;
  const asMoney = millionths => {
    const cents = (millionths % 10000 === 0);
    return '$' + (millionths / 1000000).toFixed(cents ? 2 : 6).replace(/(\.\d\d\d*?)0+$/, '$1');
  };
  const names = { 'eligible new jobs':'eligible new job', 'snapshot jobs':'snapshot job', 'job changes':'job change', 'job results':'job result', 'delivered results':'delivered result', 'returned jobs':'returned job', 'returned listings':'returned listing', 'results':'result' };
  const machine = () => {
    const choice = tasks.find(t => t.key === task.value) || tasks[0];
    const index = Math.max(plans.indexOf(plan.value),0);
    const valid = quantity(qty.value);
    const unit = choice.rates[index], total = valid ? unit * Number(qty.value) : null;
    const label = qty.value === '1' ? names[choice.unit] : choice.unit;
    const code = [choice.key,plans[index],qty.value].join('/');
    const link = page + '#pick/' + code;
    return { choice, index, valid, unit, total, label, link };
  };
  const render = (update = false) => {
    const { choice:c, valid, unit, total, label, link } = machine();
    const a=actors[c.n], own=c.n===0;
    put('answerName',a.name);
    put('resultTag', own ? 'Start here   /   Our app' : 'A tool to check');
    put('which',own ? 'Howth Technology Factory' : 'By '+a.id.split('/')[0]);
    put('reason',c.title);
    put('explain',c.lead);
    put('extras',c.add);
    put('question',c.ask);
    put('first',c.last);
    put('unit','How many '+c.unit+'?');
    by('demoBtn').hidden=by('noCost').hidden=!own;
    // Do not attribute another publisher's links or the price sources to this app.
    if (own) {
      source.dataset.shopfront='apify';
      source.dataset.productId='jobs-api-all-sources';
      source.dataset.postId='uja-chooser-live-27';
    } else {
      delete source.dataset.shopfront;
      delete source.dataset.productId;
      delete source.dataset.postId;
    }
    source.href='https://apify.com/'+a.id;
    by('prices').href=source.href+'/pricing';
    by('copy').disabled=!valid;
    by('warning').hidden=valid;
    qty.setAttribute('aria-invalid',String(!valid));
    by('manual').hidden=true;
    put('status','');
    put('cost',valid ? asMoney(total) : '—');
    put('equation',valid ? qty.value+' '+label+' at '+asMoney(unit*1000)+' per 1,000' : 'Waiting for a valid number.');
    if (update && valid) history.replaceState(null,'','#'+link.split('#')[1]);
  };
  function load() {
    const match=/^#pick\/([a-z]+)\/(starter|scale|business)\/(\d{1,3})$/.exec(location.hash);
    const parts=match && tasks.some(t=>t.key===match[1]) && quantity(match[3]) ? match.slice(1) : presets;
    [task.value,plan.value,qty.value]=parts;
    render();
  }
  load();
  ['chooser','fees','actions'].forEach(id=>{by(id).hidden=false;});
  task.addEventListener('change',()=>render(true));
  plan.addEventListener('change',()=>render(true));
  qty.addEventListener('input',()=>render(true));
  by('reset').addEventListener('click',()=>{
    [task.value,plan.value,qty.value]=presets;
    history.replaceState(null,'',location.pathname+location.search);
    render();
    task.focus();
  });
  const restore=()=>{ if (location.hash.startsWith('#pick/') || !location.hash) load(); };
  window.addEventListener('hashchange',restore);
  by('copy').addEventListener('click',async ()=>{
    const {valid, link}=machine();
    if (!valid) return;
    try {
      await navigator.clipboard.writeText(link);
      if (link===machine().link) put('status','Copied the link with your task, plan and number.');
    } catch {
      if (link!==machine().link) return;
      by('selection').value=link;
      by('manual').hidden=false;
      by('selection').focus();
      by('selection').select();
      put('status','Select Copy to share this example.');
    }
  });
})();
