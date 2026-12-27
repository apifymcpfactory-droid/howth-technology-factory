(() => {
  'use strict';
  function plan(buckets, spaces, paid, limit) {
    if (!Array.isArray(buckets) || buckets.length !== 4 || buckets.some(i=>!Number.isInteger(i) || i<0)) return null;
    if (![spaces,paid,limit].every(Number.isInteger) || spaces<1 || spaces>500 || paid<0 || paid>spaces || limit<1 || limit>4) return null;
    const names=buckets.reduce((s,n)=>s+n,0);
    const total=buckets.reduce((s,n,i)=>s+n*(i+1),0);
    const available=buckets.reduce((s,n,i)=>s+n*Math.min(i+1,limit),0);
    const fit=Math.min(available,spaces-paid);
    return {names,total,fit,excess:total-available,remaining:available-fit,empty:spaces-paid-fit};
  }
  const get=id=>document.getElementById(id);
  const slots=get('slots'), sold=get('sold'), group=get('group'), cap=get('cap');
  const error=get('error'), summary=get('summary'), dots=get('dots'), reset=get('original');
  const value=field=>/^\d{1,3}$/.test(field.value)?Number(field.value):NaN;
  function readPlan(hash,choices){
    const m=/^#plan\/([a-zA-Z]{2,9})\/([1-9]\d{0,2})\/(0|[1-9]\d{0,2})\/([1-4])$/.exec(hash);
    if(!m || !choices.includes(m[1]) || Number(m[2])>500 || Number(m[3])>Number(m[2])) return null;
    return m.slice(1);
  }
  const share=get('share'), copied=get('copied'), linkBox=get('copyLabel'), link=get('copyUrl');
  const choices=Array.from(group.options,o=>o.value);
  const localLink=()=>location.origin+location.pathname+'#plan/'+[group.value,value(slots),value(sold),cap.value].join('/');
  let revision=0;
  function refresh() {
    revision++;
    linkBox.hidden=copied.hidden=true;
    link.value='';
    const spaces=value(slots),paid=value(sold),limit=Number(cap.value);
    const valid=spaces>=1&&spaces<=500;
    sold.max=String(valid?spaces:500);
    const buckets=group.selectedOptions[0].dataset.counts.split(',').map(Number);
    const report=plan(buckets,spaces,paid,limit);
    slots.setAttribute('aria-invalid',String(!valid));
    sold.setAttribute('aria-invalid',String(!(paid>=0&&paid<=Number(sold.max))));
    share.disabled=!report;
    summary.hidden=!report;
    error.hidden=!!report;
    if(!report){
      error.textContent=valid ? 'How many spots have you sold? Enter a whole number from 0 to '+spaces+'.' : 'Enter a whole number from 1 to 500 for the page size.';
      return;
    }
    error.textContent='';
    const {names,total,fit,excess,remaining,empty}=report;
    const gaps=empty===0?'No gaps left.':empty===1?'1 gap left.':empty+' gaps left.';
    get('line').textContent=paid===spaces?'All spaces are booked.':fit+' could fit. '+gaps;
    let detail=total+' listings from '+names+' employer names.';
    if(excess>0) detail+=' Your limit sets '+excess+' aside.';
    if(remaining>0) detail+=' Of those still eligible, '+remaining+' won’t fit on the page.';
    get('facts').textContent=detail;
    get('reserved').textContent=paid+' paid';
    get('checks').textContent=fit+' to check';
    get('missing').textContent=empty+(empty===1?' gap':' gaps');
    const fragment=document.createDocumentFragment();
    for(let i=0;i<spaces;i++) {
      const spot=document.createElement('i');
      spot.className=i<paid?'booked':i<paid+fit?'candidate':'gap';
      fragment.append(spot);
    }
    dots.classList.toggle('many',spaces>100);
    dots.replaceChildren(fragment);
  }
  for(const field of [slots,sold]) field.addEventListener('input',refresh);
  for(const field of [group,cap]) field.addEventListener('change',refresh);
  get('tools').hidden=false;
  share.addEventListener('click',async()=>{
    if(share.disabled) return;
    const url=localLink();
    const seen=revision;
    link.value=url;
    try{
      await navigator.clipboard.writeText(url);
      if(seen!==revision)return;
      copied.textContent='Link copied. It opens these four choices on the sample.';
    }catch{
      if(seen!==revision)return;
      copied.textContent='Copy this link to share your choices.';
      linkBox.hidden=false;
      link.focus();
      link.select();
    }
    copied.hidden=false;
  });
  reset.addEventListener('click',()=>{
    slots.value='50'; sold.value='3'; group.value='usremote'; cap.value='2'; refresh();
  });
  function loadChoice(){
    const args=readPlan(location.hash,choices);
    if(!args)return;
    [group.value,slots.value,sold.value,cap.value]=args;
    refresh();
    get('plan').scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',loadChoice);
  refresh();
  loadChoice();
})();
