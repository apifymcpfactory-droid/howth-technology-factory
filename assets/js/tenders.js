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
 let filtered=[],count=0;
 function add(){
  const batch=filtered.slice(count,count+10);
  for(const [[id,pub,due,m,cpv,title]] of batch){
    const li=document.createElement('li'),a=document.createElement('a'),small=document.createElement('small');
    a.textContent=title;
    a.href='https://ted.europa.eu/en/notice/-/detail/'+encodeURIComponent(id);
    small.textContent=m+' · CPV '+cpv+' · '+id+' · Published '+pub+' · Response '+due;
    li.append(a,small);
    if(id==='882723-2026' && $('kilkenny')){
      const check=document.createElement('a');
      check.href='#kilkenny';
      check.textContent='Dates differ on Irish eTenders. Compare both records before bidding.';
      li.append(check);
    }
    list.append(li);
  }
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
