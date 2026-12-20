(() => {
  'use strict';
  // Static practice results: event type, on board, checked, held, paid, added, replaced.
  const days = [[1,12,12,0,2,12,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[3,12,0,12,2,0,0],[3,12,0,12,2,0,0],[3,12,0,12,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[4,12,0,12,2,0,0],[4,12,0,12,2,0,0],[4,12,0,12,2,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[4,11,0,11,1,0,0],[1,12,12,0,2,1,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[3,12,0,12,2,0,0],[3,11,0,11,1,0,0],[1,12,12,0,2,1,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[3,12,0,12,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[0,12,12,0,2,0,0],[2,12,12,0,2,1,1],[0,12,12,0,2,0,0]];
  const by = id => document.getElementById(id);
  const eventButtons = Array.from(document.querySelectorAll('button[data-day]'));
  const label = ['Checked','New jobs','Paid vacancy replaced','Feed unavailable','Monthly limit reached'];
  let current = 6;
  function explain(day,event,stock) {
    if (day === 1) return ['Twelve jobs to start with.', 'The first import brought in 12 nursing jobs in Dublin. Two filled paid slots. The example uses fictional employers and vacancies.', 'Go to day 5 to see a paid job reach the end of its run.'];
    if (day === 37) return ['One job expired during the outage.', 'The supplier still hadn’t responded. A known closing date had passed, so the app dropped one job. The other 11 stayed on the board pending a check.', 'One paid slot is open. Go to day 38 to see what the feed brings back.'];
    if (event === 3) return ['All 12 stayed on the board.', 'The app kept the previous 12 listings and marked all 12 for checking. It couldn’t confirm any of them that day. Both paid slots stayed in place.', 'Check the supplier before removing anything. '+(day<9?'Jump to day 9 to see the feed return.':day===36?'Try day 37 to see a deadline pass.':'See what changes on day 71.')];
    if (day === 21) return ['A closing date still counts.', 'The budget was still at its limit when one paid job expired. The app dropped the job and left the other 11 waiting for a check.', 'Look at day 32 to see what happens when the new month begins.'];
    if (event === 4) return ['The app paused at the limit.', 'The practice board had reached its monthly job fee limit. It held '+stock+' existing jobs for checking and added no new ones. The example costs you nothing.', stock===12?'Go to day 21. A job is about to pass its closing date.':'Go to day 32 to see what the next month brings.'];
    if (day === 32) return ['One new job filled the gap.', 'A new month began. The app checked the board and added one vacancy. The board was back to 12 jobs with both paid slots filled.', 'Set a monthly job fee limit that works for your board. Your Apify plan has separate costs.'];
    if (day === 38) return ['The supplier is back. So are both paid slots.', 'One new vacancy took the board from 11 jobs to 12. All 12 were checked that day.', 'Compare day 37. Only the job past its known deadline came off the board.'];
    if (event === 2) return [day===9?'The feed returned with a replacement.':'A new job took a paid slot.', 'One paid vacancy was replaced. Both paid slots were filled and the board still had 12 jobs. The replacement counts as one new job.', day===5?'Jump to day 6. The supplier is about to go quiet.':'Check the employer’s booking before changing a paid advert on your own site.'];
    return [day===90?'Ninety days. Twelve checked jobs.':'Same jobs. Nothing to add.', 'The app checked 12 jobs and kept both paid slots filled. It added no new vacancies that day.', 'Existing jobs on the same saved board didn’t attract a second job fee.'];
  }
  function display(day) {
    if (!Number.isInteger(day) || day < 1 || day > days.length) return;
    current = day;
    const [event,stock,ready,waiting,paid] = days[day-1];
    const [title,story,tip] = explain(day,event,stock);
    const values = {when:'Day '+day+' of 90 · '+label[event], reason:title, story, tip, total:stock, ready, waiting, paid, daytag:'Day '+day, copied:''};
    for (const [k,v] of Object.entries(values)) by(k).textContent = String(v);
    by('prev').disabled = day===1;
    by('next').disabled = day===90;
    by('slider').value = String(day);
    by('permalink').href = document.querySelector('link[rel=canonical]').href+'#day-'+day;
    by('permalink').textContent = 'Open the link to day '+day+' ↗';
    for (const btn of eventButtons) btn.setAttribute('aria-pressed',String(day===Number(btn.dataset.day)));
  }
  function seeDay() {
    const m=/^#day-([1-9]\d?)$/.exec(location.hash);
    const deep=m && Number(m[1])<=days.length;
    display(deep ? Number(m[1]) : 6);
    if(deep) by('daily').scrollIntoView({block:'center'});
  }
  for(const id of ['events','select','compareDays']) by(id).hidden=false;
  for(const b of eventButtons)b.addEventListener('click',()=>{
    display(Number(b.dataset.day));
    if(b.closest('#compareDays') || innerWidth<741) by('daily').scrollIntoView({block:'center'});
  });
  by('prev').addEventListener('click',()=>display(current-1));
  by('next').addEventListener('click',()=>display(current+1));
  by('slider').addEventListener('input',e=>display(Number(e.target.value)));
  by('share').addEventListener('click',async()=>{
    const day=current;
    const url=by('permalink').href;
    let message;
    try{await navigator.clipboard.writeText(url);message='You can paste the link to day '+day+' or use the link above.';}
    catch{message='Select the day link above and choose Copy link.';}
    if(current===day)by('copied').textContent=message;
  });
  window.addEventListener('hashchange',seeDay);
  seeDay();
})();