(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const rows = JSON.parse(byId('groups').textContent);
  const words = {en:['nurse','nurses'],sg:['sjuksköterska'],pl:['sjuksköterskor'],short:['ssk'],district:['distriktssköterska'],med:['medicinsjuksköterska'],"surgery":["kirurgisjuksköterska"],"contact":["kontaktsjuksköterska"],"anaesthesia":["anestesisjuksköterska"],"theatre":["operationssjuksköterska"],"intensive":["intensivvårdssjuksköterska"]};
  const choices = Object.keys(words).filter(k=>byId(k));
  const first = choices.slice(0,6), more = choices.slice(6);
  const read = () => choices.filter(k => byId(k).checked);
  const count = keys => rows.filter(row => row.keys.some(key => keys.includes(key)))
    .reduce((a,r) => ({ads:a.ads+r.posts,roles:a.roles+r.positions,multi:a.multi+r.several}),{ads:0,roles:0,multi:0});
  const settings = keys => keys.length ? {
    mode:'plan',market:'sweden',match:'title',localTitles:false,
    query:keys.flatMap(k => words[k]).join(' | '),maxResults:10,
    boardFlow:'review',history:'saved',profile:'swedish-titles',
    budgetUsd:0.009,monthlyBudgetUsd:0.009
  } : null;
  const say = (id,txt) => { byId(id).textContent=String(txt); };
  const display = edited => {
    const keys = read();
    const {ads,roles,multi} = count(keys);
    const plan = settings(keys);
    for(const id of ['figure','mini']) say(id,ads);
    say('miss',500-ads);
    say('positions',roles);
    say('many',multi);
    say('explain', !keys.length ? 'Choose at least one word to make a plan.' :
      keys.length===1 && keys[0]==='en' ? '“Nurse” found none. “Nurses” found one. Try adding the two Swedish words.' :
      keys.length===choices.length ? 'These 12 words found 460 of the titles. The remaining 40 adverts reported 52 positions.' :
      keys.length===first.length && first.every(k=>keys.includes(k)) ? 'The first seven words leave 60 titles out. Try the five specialist titles to see what they add.' :
      keys.length===2 && keys.includes('sg') && keys.includes('pl') ? 'These two words left 77 adverts out. In 46, the word was part of a longer title such as kirurgisjuksköterska.' :
      'A title only has to match one word. If it matches two, it still counts once.');
    say('spoken',ads+' of 500 headlines match. '+roles+' reported positions. '+(500-ads)+' adverts left out.');
    byId('match-bar').style.width=(ads/5)+'%';
    for (const k of choices) {
      const gain=count([...keys.filter(i => i!==k),k]).ads-count(keys.filter(i => i!==k)).ads;
      say('gain-'+k,byId(k).checked ? '−'+gain : '+'+gain);
    }
    byId('copy-plan').disabled=!plan;
    byId('plan').value=plan ? JSON.stringify(plan,null,2) : '';
    byId('plan').hidden=!plan;
    say('summary',plan ? 'See the settings for your '+(keys.flatMap(k=>words[k]).length===1?'word':'words') : 'Tick a word above to prepare your settings');
    for (const id of ['copy-status','plan-status']) say(id,'');
    byId('copy-fallback').hidden=true;
    byId('pair').disabled=['sg','pl'].every(k=>keys.includes(k));
    const extra=more.filter(k=>keys.includes(k)).length;
    if(byId('plus')) {
      byId('plus').disabled=extra===more.length;
      say('special-count',extra ? '('+extra+' selected)' : '');
    }
    if(edited) history.replaceState(null,'','#words/'+(keys.join('+')||'none'));
  };
  const choose = (keys,edited) => {
    for(const k of choices) byId(k).checked=keys.includes(k);
    if(byId('more-titles')) byId('more-titles').open=more.some(k=>keys.includes(k));
    display(edited);
  };
  const restore = () => {
    const hash=location.hash;
    if(hash.startsWith('#words/')) {
      const value=hash.slice(7);
      const keys=value.split('+');
      choose(value==='none'?[]:keys.every(k=>choices.includes(k)) ? keys : ['en'],false);
    } else display(false);
  };
  for (const k of choices) byId(k).addEventListener('change',()=>display(true));
  byId('pair').addEventListener('click',()=>choose([...read(),'sg','pl'],true));
  byId('english').addEventListener('click',()=>choose(['en'],true));
  byId('all').addEventListener('click',()=>choose(first,true));
  byId('plus')?.addEventListener('click',()=>choose([...read(),...more],true));
  byId('copy-view').addEventListener('click',async()=>{
    const url=new URL(location.pathname,location.origin);
    url.hash='words/'+(read().join('+')||'none');
    try {
      await navigator.clipboard.writeText(url.href);
      say('copy-status','Link copied.');
    } catch {
      const field=byId('copy-fallback');
      field.hidden=false;field.value=url.href;field.focus();field.select();
      say('copy-status','Copy the selected link.');
    }
  });
  byId('copy-plan').addEventListener('click',async()=>{
    const field=byId('plan'); if(!field.value) return;
    try {
      await navigator.clipboard.writeText(field.value);
      say('plan-status','Settings copied. Paste into the JSON tab on Apify.');
    } catch {
      byId('details').open=true;field.focus();field.select();
      say('plan-status','Copy the selected settings below.');
    }
  });
  for (const link of document.querySelectorAll('a[href^="#words/"]')) {
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
      if(link.hash===location.hash) restore();
      byId('pick').focus({preventScroll:true});
      byId('pick').scrollIntoView({block:'start'});
    });
  }
  window.addEventListener('hashchange',restore);
  restore();
  byId('controls').disabled=false;
  if(byId('specials')) byId('specials').disabled=false;
  for (const id of ['copy-view','english','all']) byId(id).disabled=false;
})();
