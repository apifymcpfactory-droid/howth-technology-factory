(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const rows = JSON.parse(by('counts').textContent);
  const runDays = rows.map(r => r[0]).concat(['2027-01-15']);
  const day = by('day');
  const hour = by('hour');
  const pretty = d => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Hong_Kong' }).format(new Date(d+'T09:00:00+08:00'));
  const two = n => String(n).padStart(2, '0');
  const onDay = (d,h) => rows.reduce((n,[close,early,late]) => n+(close>d ? early+late : (close===d ? late+(h<18?early:0) : 0)),0);
  function paint() {
    const d = day.value, h = Number(hour.value);
    const keep = onDay(d,h);
    const same = rows.find(row=> row[0]===d) || [d,0,0];
    const thisEvening = same[2] + (h<18 ? same[1] : 0);
    by('clock').textContent = two(h)+':30';
    by('fixed').textContent = keep;
    by('gone').textContent = 22-keep;
    by('active-pipe').style.width = (2*keep)+'%';
    by('closed-pipe').style.width = (2*(22-keep))+'%';
    const when = pretty(d)+' at '+two(h)+':30';
    const closing = thisEvening===1 ? 'One is due to close later today.' : thisEvening>1 ? thisEvening+' are due to close later today.' : 'No more dated adverts close today.';
    const edge = same[1]&&h>=18 ? 'The 6pm advert has passed its deadline. ' : same[1] ? 'The first deadline today is 6pm. ' : '';
    by('readout').textContent = edge+closing+' Check the official notices before sending.';
    by('stamp').textContent = when+' HKT';
    by('summary').textContent = when+' Hong Kong time. '+keep+' with time left, '+(22-keep)+' past the deadline and 28 open until further notice.';
    by('ask-shane').href = askLink(when);
    hour.setAttribute('aria-valuetext',two(h)+':30 Hong Kong time');
    for (const b of document.querySelectorAll('[data-hour]')) b.setAttribute('aria-pressed',String(d==='2026-12-28'&&Number(b.dataset.hour)===h));
    by('feedback').textContent = '';
  }
  function askLink(when) {
    const lines = ['Hi Shane,','','How would I set up a Hong Kong government jobs alert in The Ultimate Jobs App? I want to keep rolling adverts separate from fixed deadlines.','','I tried the '+when+' HKT example.','','My usual send time and time zone: ','My job board or import format: '];
    return 'mailto:shane@howthtechnologyfactory.pro?subject='+encodeURIComponent('Hong Kong job alerts | The Ultimate Jobs App')+'&body='+encodeURIComponent(lines.join('\r\n'));
  }
  function urlForView() {
    return location.origin+location.pathname+'#time/'+day.value+'/'+hour.value;
  }
  function restore(){
    const m=/^#time\/(\d{4}-\d{2}-\d{2})\/(\d{1,2})$/.exec(location.hash);
    if(m&&runDays.includes(m[1])&&+m[2]>=0&&+m[2]<=23){day.value=m[1];hour.value=String(+m[2]);}
    paint();
  }
  function update(){
    paint();
    try {history.replaceState(null,'',urlForView());} catch (_) {}
  }
  for(const b of document.querySelectorAll('[data-hour]'))b.addEventListener('click',()=>{day.value='2026-12-28';hour.value=b.dataset.hour;update();});
  day.addEventListener('change',update);
  hour.addEventListener('input',update);
  by('share').addEventListener('click',async ()=>{
    try {await navigator.clipboard.writeText(urlForView());by('feedback').textContent='Link copied. It opens at this date and time.';}
    catch (_) {by('feedback').textContent='Copy this link '+urlForView();}
  });
  window.addEventListener('hashchange',restore);
  restore();
})();
