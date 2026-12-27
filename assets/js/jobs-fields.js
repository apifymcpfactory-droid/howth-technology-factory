(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const {keys, labels, sample, presets} = JSON.parse(by('data').textContent);
  const checks=Array.from(document.querySelectorAll('input[name="field"]'));
  const opts=Array.from(document.querySelectorAll('button[data-choice]'));
  const base=['jobId','title','employer','location','url'];
  const formats=['json','csv','xml'];
  const extra=checks.map(x=>x.value);
  const printer=new Intl.ListFormat('en',{style:'long',type:'conjunction'});
  const data=formats.map(k=>Object.entries(sample[k]));
  const count=fields=>{
    const ii=fields.map(k=>keys.indexOf(k));
    return data.map(group=>group.reduce((n,[bits,v])=>n+(ii.every(i=>bits[i]==='1')?v:0),0));
  };
  const singles=Object.fromEntries(keys.map(k=>[k,count([k])]));
  const text=(k,s)=>{by(k).textContent=s;};
  let url='',csv='',brief='';
  const tell=(el,key)=>el.setAttribute('aria-pressed',String(key));
  const names=list=>printer.format(list.map(k=>labels[k].toLowerCase()));
  function choose(list,change=false) {
    for(const c of checks)c.checked=list.includes(c.value);
    const chosen=checks.filter(c=>c.checked).map(c=>c.value);
    if(chosen.some(k=>extra.indexOf(k)>=6))by('more').open=true;
    const required=base.concat(chosen);
    const totals=count(required);
    opts.forEach(el=>{
      const fields=presets[el.dataset.choice];
      tell(el,fields.length===chosen.length&&fields.every(k=>chosen.includes(k)));
    });
    text('selection',chosen.length?'Basic job card plus '+names(chosen):'Basic job card only');
    formats.forEach((f,i)=>{
      text('n-'+f,String(totals[i]));
      by('b-'+f).style.width=(totals[i]/5)+'%';
    });
    const high=Math.max(...totals),same=Math.min(...totals)===high;
    const noun=high===1?'job':'jobs';
    const none=chosen.filter(k=>Math.max(...singles[k])===0);
    const candidate=printer.format(formats.filter((f,i)=>totals[i]===high).map(f=>f.toUpperCase()));
    let verdict=same?'All three files have the required fields for '+high+' '+noun+'.':candidate+' has the required fields for '+high+' '+noun+'.';
    let why='Choose a format your importer can read. Check the contents before publishing.';
    if(!high){
      verdict='No job in this sample meets every requirement.';
      why=none.length?'The sample has no values for '+names(none)+'. Check with us before you start.':'The required values never occur together. Try making one field optional.';
      if(none.length===1 && none[0]==='remoteScope')why='The files tell you if a job is remote. They do not say who can apply from abroad. Check the original advert.';
    }else if(chosen.includes('countryCodes')){
      why='Your importer needs to read a list of country codes in JSON. The XML and CSV files have location text only.';
    }else if(chosen.includes('salary')){
      why='The pay field is text. Check the currency, period and amount before relying on it.';
    }else if(chosen.includes('workplace')){
      why='We excluded the 182 marked unknown. A remote label alone cannot confirm who may apply.';
    }else if(chosen.includes('reference')){
      why='Use jobId for updates if your site accepts it. The optional reference field is often blank.';
    }
    text('verdict',verdict);text('why',why);text('status','');
    const frag='#need/'+(chosen.join(',')||'basic');
    url='https://howthtechnologyfactory.pro/insights/job-feed-field-check.html'+frag;
    if(change)history.replaceState(null,'',frag);
    const totalsLabel=formats.map((f,i)=>f.toUpperCase()+' '+totals[i]).join(', ')+' out of 500.';
    const scope='Required fields · '+required.join(', ')+'.';
    const snapshot='HTF saved feed sample, 20 December 2026. '+totalsLabel;
    brief=['The Ultimate Jobs App | Job board import check',scope,snapshot,verdict,why,
      'Compare these field names with the importer. Confirm types and values, private access, application links, usage rights and how to handle closures. Use jobId for updates. Check STATUS.json before removing a job.',
      'This is a planning check only. Do not fetch a private feed, run an Actor, spend money or change the board.',url].join('\n');
    const body=['Hi Shane,','Can you check this setup for my job board?',scope,snapshot,'The board software I use is …','I need help with …',url].join('\n\n');
    by('email').href='mailto:shane@howthtechnologyfactory.pro?subject=Job%20board%20feed%20question&body='+encodeURIComponent(body);
    csv=[['Job feed check','Saved field','Required','JSON of 500','CSV of 500','XML of 500'],
      ['All required fields','Combined','Yes',...totals],
      ...base.concat(extra).map(k=>[labels[k],k,required.includes(k)?'Yes':'No',...singles[k]]),
      ['HTF sample 20 Dec 2026',url,'','','','']
    ].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
  }
  function restore(){
    if(location.hash==='#counts'||location.hash==='#controls'||location.hash==='#proof'||location.hash==='#short-list'||location.hash==='#two-cities')return;
    let bits=location.hash.match(/^#need\/([A-Za-z,]{1,260})$/);
    let list=bits?(bits[1]==='basic'?[]:bits[1].split(',')):presets.country;
    if(!list.every(k=>extra.includes(k)))list=presets.country;
    choose(list);
  }
  function update(){choose(checks.filter(c=>c.checked).map(c=>c.value),true);}
  for(const c of checks)c.addEventListener('change',update);
  for(const el of opts)el.addEventListener('click',()=>choose(presets[el.dataset.choice],true));
  async function copy(value,success){
    try{await navigator.clipboard.writeText(value);text('status',success);}
    catch{text('status','Copy this text · '+value);}
  }
  by('share').addEventListener('click',()=>copy(url,'Link copied with these fields.'));
  by('brief').addEventListener('click',()=>copy(brief,'Setup brief copied for your colleague or agent.'));
  by('download').addEventListener('click',()=>{
    const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});
    const obj=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=obj;a.download='job-feed-check-2026-12-20.csv';
    document.body.append(a);a.click();a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(obj),1500);
    text('status','Field map ready. Counts only.');
  });
  if(['#counts','#controls','#proof','#short-list','#two-cities'].includes(location.hash))choose(presets.country);else restore();
  window.addEventListener('hashchange',restore);
  for(const a of document.querySelectorAll('a.move')){
    a.addEventListener('click',event=>{
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
      const area=by(a.hash.slice(1));
      if(!area)return;
      event.preventDefault();
      area.focus({preventScroll:true});
      area.scrollIntoView({block:'start'});
    });
  }
  by('picker').hidden=false;by('actions').hidden=false;
})();
