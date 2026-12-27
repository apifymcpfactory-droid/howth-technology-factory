(async function(){
const $=id=>document.getElementById(id);
const form=$('uform'),list=$('ulist'),query=$('uq'),market=$('um'),more=$('umore'),status=$('ustatus');
const prefix=form.closest('[data-prefix]').dataset.prefix;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
try{
 const res=await fetch('/assets/tenders/ted-20261220.json');
 if(!res.ok) throw Error();
 const rows=(await res.json()).filter(row=>row[4].startsWith(prefix));
 const indexed=rows.map(row=>[row,norm(row[5]+' '+row[4]+' '+row[0])]);
 [...new Set(rows.map(row=>row[3]))].sort().forEach(m=>market.add(new Option(m,m)));
 const panel=$('ted-pick'),chosenRows=new Map();
 function drawPicks(){
  if(!panel)return;
  const n=chosenRows.size,full=n>=3,box=$('ted-set');
  $('ted-result').textContent=full?'Three chosen. Remove one to pick another.':'';
  $('ted-run').hidden=!n;
  box.replaceChildren();
  for(const [id,title] of chosenRows){
   const b=document.createElement('button');
   b.type='button'; b.className='ted-chip'; b.textContent=id+' ×'; b.title=title;
   b.setAttribute('aria-label','Remove '+id+' from selection');
   b.onclick=()=>{chosenRows.delete(id);drawPicks();(box.querySelector('button')||query).focus()};
   box.append(b);
  }
  for(const b of list.querySelectorAll('button[data-ted]')){
   const selected=chosenRows.has(b.dataset.ted);
   b.setAttribute('aria-pressed',String(selected));
   b.disabled=!selected&&full;
   b.textContent=selected?'Selected':'Select';
  }
  const input={view:'opportunities',tedReferences:[...chosenRows.keys()].join(','),documentLimit:0,details:0,maxNotices:n};
  panel.querySelector('textarea').value=n?JSON.stringify(input,null,2):'';
 }
 if(panel){
  panel.hidden=false;
  $('ted-copy').onclick=async()=>{
   const area=panel.querySelector('textarea'), value=area.value;
   if(!value)return;
   try{
    await navigator.clipboard.writeText(value);
    if(area.value===value)$('ted-result').textContent='Copied. Paste into the JSON editor on Apify. No run has started.';
   }catch{
    if(area.value!==value)return;
    $('ted-see').open=true;area.focus();area.select();
    $('ted-result').textContent='Copy the selected JSON, then paste it on Apify.';
   }
  };
 }
 let filtered=[],count=0;
 function add(){
  const batch=filtered.slice(count,count+10);
  for(const [[id,pub,due,m,cpv,title]] of batch){
    const li=document.createElement('li'),a=document.createElement('a'),small=document.createElement('small');
    a.textContent=title;
    a.href='https://ted.europa.eu/en/notice/-/detail/'+encodeURIComponent(id);
    small.textContent=m+' · CPV '+cpv+' · '+id+' · Published '+pub+' · Response '+due;
    li.append(a,small);
    if(id==='881943-2026'){
      small.textContent=m+' · CPV '+cpv+' · '+id+' · Published '+pub+' · Notice cancellation';
      const reason=document.createElement('a');
      reason.href='https://ted.europa.eu/pl/notice/881943-2026/html';
      reason.textContent='Section 10 records the cancellation of notice 875029-2026. Check with the buyer before relying on any date for this project.';
      li.append(reason);
      list.append(li);
      continue;
    }
    if(id==='882723-2026' && $('kilkenny')){
      const check=document.createElement('a');
      check.href='#kilkenny';
      check.textContent='Dates differ on Irish eTenders. Compare both records before bidding.';
      li.append(check);
    }
    if(panel&&/^\d{5,6}-\d{4}$/.test(id)){
     const pick=document.createElement('button'),back=document.createElement('a');
     pick.type='button';pick.dataset.ted=id;pick.className='ted-choice';
     pick.setAttribute('aria-label','Select TED '+id);
     back.href='#ted-pick';back.textContent='Review selection';back.className='ted-review';
     pick.onclick=()=>{
      if(chosenRows.has(id))chosenRows.delete(id);
      else if(chosenRows.size<3)chosenRows.set(id,title);
      drawPicks();
     };
     li.append(pick,back);
    }
    list.append(li);
  }
  drawPicks();
  count+=batch.length;more.hidden=count>=filtered.length;
  status.textContent=count?'Showing '+count+' of '+filtered.length.toLocaleString('en')+' matches.':'No match. Try a shorter word or a broader CPV code.';
 }
 function filter(){
  const words=norm(query.value.trim()).split(/\s+/);
  filtered=indexed.filter(([row,text])=>(!market.value||market.value===row[3])&&words.every(word=>text.includes(word)));
  count=0;list.replaceChildren();add();
 }
 const params=new URLSearchParams(location.search);
 query.value=(params.get('q')||'').slice(0,120);
 const chosen=(params.get('market')||'').toUpperCase();
 if(chosen && Array.from(market.options).some(option=>option.value===chosen))market.value=chosen;
 more.addEventListener('click',add);form.addEventListener('input',filter);
 form.addEventListener('submit',e=>{e.preventDefault();filter()});
 form.addEventListener('reset',()=>setTimeout(filter,0));filter();
}catch{status.textContent='The sample could not load. Use the official TED search linked below.'}
})();
