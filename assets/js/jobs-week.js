(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const text = (id, value) => { by(id).textContent = value; };
  const sets = JSON.parse(by('draft-data').textContent);
  const tabs = [...document.querySelectorAll('button[data-step]')];
  const steps = tabs.map(el => el.dataset.step);
  const labels = [
    ['Seven posts. One spare job.', 'The turbine engineer is down for Friday. There’s also a grid planner in the newsletter with no day of its own.', 'Planned for Friday 8 January', 'See Wednesday’s update →'],
    ['Friday has a new job.', 'The turbine engineer vacancy closed on Tuesday. In Wednesday’s drafts the grid planner took its place. The other four remaining posts kept their dates.', 'Friday 8 January, revised', 'See next Monday →'],
    ['Seven familiar jobs stay out.', 'Seven jobs are still open from last week. Two more have arrived. The new draft gives both a turn and leaves the rest of the week blank.', 'New for Monday 11 January', 'Replay the first Monday ↺']
  ];
  const lang = by('lang');
  const dates = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let stage = 0;
  let link = '';
  let note = '';
  function render(changed = false) {
    const item = sets[lang.value][stage];
    const start = stage === 2 ? 11 : 4;
    const active = stage === 2 ? 0 : 4;
    const featured = item.social.find(row => Number(row[0].slice(-2)) === start+active);
    const copy = labels[stage];
    text('week','Week of '+start+' January 2027');
    text('story-title',copy[0]);
    text('story-body',copy[1]);
    text('focus-label',copy[2]);
    text('advance',copy[3]);
    text('lead',featured[1]);
    text('draft',featured[2]);
    text('date',String(start + active)+' Jan 2027');
    text('open-news','Read the newsletter draft ('+item.jobs+' jobs)');
    text('letter',item.newsletter);
    by('letter').lang = by('draft').lang = lang.value;
    text('status','');
    const parts = [item.jobs+' jobs in the email', item.social.length+' social drafts'];
    text('amounts',parts.join('   ·   '));
    tabs.forEach((b,i) => b.setAttribute('aria-pressed',String(i===stage)));
    const list = by('days');
    list.replaceChildren();
    dates.forEach((abbr,i) => {
      const row = item.social.find(r => Number(r[0].slice(-2)) === start+i);
      const li = document.createElement('li');
      const name = document.createElement('strong');
      const date = document.createElement('span');
      date.textContent = abbr+' '+(start+i);
      name.textContent = row ? row[1] : (stage === 1 ? 'Earlier this week' : 'No new post');
      if(!row) li.className = 'empty';
      li.append(date,name);
      if (i===active) {
        li.className = 'focus';
        const badge = document.createElement('b');
        badge.textContent = ['Planned','Revised','New'][stage];
        li.append(badge);
      }
      list.append(li);
    });
    const suffix = '#week/'+steps[stage]+'/'+lang.value;
    if(changed) history.replaceState(null,'',suffix);
    link = 'https://howthtechnologyfactory.pro/insights/job-board-newsletter.html'+suffix;
    const language = lang.selectedOptions[0].textContent;
    const ask = 'Hi Shane,\n\nI’m looking at the weekly newsletter with '+language+' headings. '+copy[2]+' shows '+featured[1]+'.\n\n'+link+'\n\nWhich settings would you suggest for my board?\n\nWe cover ';
    by('ask-owner').href = 'mailto:shane@howthtechnologyfactory.pro?subject='+encodeURIComponent('Weekly newsletter | The Ultimate Jobs App')+'&body='+encodeURIComponent(ask);
    note = ['Fictional practice material only. No live jobs or working application links.','The Ultimate Jobs App / Howth Technology Factory',link,'Draft prepared for '+item.asOf,'NEWSLETTER',item.newsletter,'SOCIAL DRAFTS',...item.social.map(r=>r[0]+'\n'+r[2])].join('\n\n');
  }
  function restore(){
    const match = location.hash.match(/^#week\/(plan|change|next)\/(en|es|fr|pt|de)$/);
    stage = match ? steps.indexOf(match[1]) : 0;
    lang.value = match ? match[2] : 'en';
    render();
  }
  tabs.forEach((b,i)=>b.addEventListener('click',()=>{stage=i;render(true);}));
  lang.addEventListener('change',()=>render(true));
  by('advance').addEventListener('click',()=>{
    stage = (stage+1)%3;
    render(true);
    if(window.innerWidth<=800) by('controls').scrollIntoView({block:'start'});
  });
  by('copy-link').addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(link);
      text('status','Link copied with this day and language.');
    } catch { text('status','Copy this link · '+link); }
  });
  by('save-text').addEventListener('click',()=>{
    const blob = new Blob([note],{type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href=url;
    a.download='fictional-jobs-'+steps[stage]+'-'+lang.value+'.txt';
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1200);
    text('status','Text file prepared for review. The job links are fictional.');
  });
  window.addEventListener('hashchange',restore);
  restore();
  ['stage-chooser','advance','share-tools'].forEach(id=>{by(id).hidden=false;});
})();
