(()=>{
  "use strict";
  const get=id=>document.getElementById(id);
  const fields=['day','hour','room'].map(get);
  const rows=JSON.parse(get('times').textContent);
  const total=rows.reduce((n,x)=>n+x[1],0);
  const listValid=total===440&&rows.every(x=>Number.isSafeInteger(x[0])&&x[0]>0&&Number.isInteger(x[1])&&x[1]>0);
  if(!listValid) return;
  const root=Date.UTC(2027,0,1)/1000;
  const hold=get('mid-hold');
  const nowLink=()=>location.origin+location.pathname+'#time/'+fields.map(f=>f.value).join('/')+(hold.checked?'/midnight':'');
  const shareText=()=>{get('permalink').value=nowLink();get('copy-status').textContent='';get('copy-fallback').hidden=true};
  function render(change=false){
    const [day,hour,room]=fields.map(f=>Number(f.value));
    const at=root+(day-1)*86400+hour*3600;
    const until=at+room*3600;
    let past=0,soon=0,flagged=0;
    for(const [end,n] of rows){
      if(hold.checked && end%86400===0) flagged+=n;
      else if(end<=at)past+=n;
      else if(end<=until)soon+=n;
    }
    const good=total-past-soon-flagged;
    get('mid-row').hidden=!hold.checked;
    get('mid-count').textContent=flagged;
    const h=fields[1].selectedOptions[0].textContent;
    const label=fields[0].selectedOptions[0].textContent+' 2027 · '+h+' GMT';
    get('stamp').textContent=label;
    get('remaining').textContent=good;
    get('left').textContent=good;
    get('passed').textContent=past;
    get('short').textContent=soon;
    for(const [key,n] of [['passed-bar',past],['short-bar',soon],['mid-bar',flagged],['left-bar',good]]){
      get(key).style.width=n/500*100+'%';
    }
    get('explain').textContent=(flagged?'35 midnight adverts set aside. ':'')+
      (past===0?'All '+(total-flagged)+' feed times come later.':past===1?'One feed time falls at or before '+h+'.':past+' feed times fall at or before '+h+'.')+
      (room>0&&soon>0?' Another '+soon+(soon===1?' leaves':' leave')+' too little time to apply.':' Check the adverts before sending.');
    if(change&&location.href!==nowLink()){
      try {history.replaceState(null,'',nowLink())}catch{}
    }
    shareText();
  }
  function choose(parts,change){
    const check=parts.length===4 && parts[3]==='midnight';
    if(check)parts=parts.slice(0,3);
    hold.checked=check;
    if(parts.length!==3||!fields.every((f,k)=>Array.from(f.options).some(o=>o.value===parts[k]))){
      parts=['4','9','0'];hold.checked=false;
    }
    fields.forEach((f,i)=>{f.value=parts[i]});
    render(change);
  }
  function load(){choose(location.hash.startsWith('#time/')?location.hash.slice(6).split('/'):['4','9','0'],false)}
  for(const field of [...fields,hold])field.addEventListener('change',()=>render(true));
  document.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>{
    const keep=hold.checked&&button.dataset.choice!=='4/9/0';
    choose((button.dataset.choice+(keep?'/midnight':'')).split('/'),true);
  }));
  get('share').addEventListener('click',async()=>{
    const link=nowLink();
    try {await navigator.clipboard.writeText(link);if(link===nowLink())get('copy-status').textContent='Link copied with this send time.'}
    catch {if(link===nowLink()){get('copy-fallback').hidden=false;get('permalink').select();get('copy-status').textContent='Copy this link to share your result.'}}
  });
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#time/')){load();get('headline').scrollIntoView()}});
  load();
  get('controls').disabled=false;
  get('share').hidden=false;
})();
