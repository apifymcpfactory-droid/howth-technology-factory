// Counts only. The studio sample contains no employers or job links.
// Each row holds the job count, then the number of names with 1, 2, 3 or 4 jobs.
export const sample = [
  [500,46,116,50,18], [354,47,74,33,15], [103,16,21,11,3], [59,13,8,6,3],
  [206,17,9,33,18], [168,14,8,26,15], [51,9,6,6,3], [40,9,5,3,3]
];
const sum = values => values.reduce((a,b) => a+b,0);
export function market(code, min){
  if (!Number.isInteger(code) || code < 0 || code > 7 || !Number.isInteger(min) || min < 1 || min > 4)
    throw Error('Choose a sample and a number between 1 and 4.');
  const [jobs, ...bins] = sample[code];
  return {jobs, names:sum(bins), shortlist:sum(bins.slice(min-1)), selected:sum(bins.map((n,i)=>i+1>=min?n*(i+1):0)), bins};
}
const maxBytes=16*1024*1024;
const normalise = value => value.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu,' ');
function checkName(s) {
  if(typeof s!=='string' || !s.trim() || s.length>360 || /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\u2028\u2029]/u.test(s))
    throw Error('Use a name on each row. Check for empty names, hidden characters, line breaks or names longer than 360 characters.');
  return s.trim().replace(/\s+/gu,' ');
}
function csv(text) {
  // Retain two columns only. Reject uneven records, broken quoting and duplicate headers.
  const result=[];
  let row=[],value='',quoted=false,closed=false,id=-1,company=-1,columns=0;
  function cell(){
    if (row.length>=256) throw Error('The CSV is too wide. Export just jobId and employer.');
    row.push(value);value='';closed=false;
  }
  function line(){
    cell();
    if(row.length===1 && !row[0].trim()){row=[];return;}
    if(!columns){
      const heads=row.map(k=>k.trim());
      id=heads.indexOf('jobId');company=heads.indexOf('employer');columns=heads.length;
      if(id<0 || company<0 || id!==heads.lastIndexOf('jobId') || company!==heads.lastIndexOf('employer'))
        throw Error('Choose a comma-separated CSV with one jobId column and one employer column. Keep those exact headings.');
    }else{
      if(row.length!==columns) throw Error('Check the number of columns near listing '+(result.length+1)+'. Try a fresh CSV export.');
      result.push({jobId:row[id], employer:row[company]});
      if(result.length>5000) throw Error('Use up to 5,000 rows at a time.');
    }
    row=[];
  }
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){
      if(c!=='"') value+=c;
      else if(text[i+1]==='"'){value+='"';i++;}
      else {quoted=false;closed=true;}
    }else if(c===',') cell();
    else if(c==='\r'||c==='\n'){line();if(c==='\r'&&text[i+1]==='\n')i++;}
    else if(c==='"' && value==='' && !closed)quoted=true;
    else if(c==='"'||closed)throw Error('The CSV has a quote in the wrong place. Download a fresh copy or use JSON.');
    else value+=c;
    if(value.length>400000)throw Error('One cell is too long. Export only jobId and employer.');
  }
  if(quoted)throw Error('A quotation mark is missing. Try a fresh CSV export.');
  if(row.length||value||closed)line();
  return result;
}
export function readJobs(input) {
  if(typeof input!=='string' || input.length>maxBytes)throw Error('Choose a UTF-8 CSV or JSON file up to 16 MB.');
  const src=input.replace(/^\uFEFF/,'').trimStart();
  let rows;
  if(src.startsWith('[')||src.startsWith('{')){
    let parsed;
    try{parsed=JSON.parse(src);}catch{throw Error('The JSON could not be read. Choose JSON, or a CSV with column headings.');}
    rows=Array.isArray(parsed)?parsed:parsed?.jobs;
  }else rows=csv(src);
  if(!Array.isArray(rows)||!rows.length||rows.length>5000)
    throw Error('Use 1 to 5,000 job rows. For JSON, choose a list of jobs or a feed with a jobs list.');
  const seen=new Map(), employers=new Map();
  for(const [i,r] of rows.entries()){
    if(typeof r?.jobId!=='string' || !r.jobId.trim() || r.jobId.length>512 || typeof r.employer!=='string')
      throw Error('Check listing '+(i+1)+'. Each job needs jobId and employer as text.');
    const id=r.jobId.trim(), label=checkName(r.employer), k=normalise(label);
    if(seen.has(id)){
      if(seen.get(id)!==k) throw Error('One job ID belongs to two employer names. Check listing '+(i+1)+' before comparing.');
      continue;
    }
    seen.set(id,k);
    if(!employers.has(k))employers.set(k,{name:label,count:0});
    employers.get(k).count++;
  }
  return {jobs:seen.size,duplicates:rows.length-seen.size,employers};
}
export function compareSet(batch,list,min) {
  if(typeof list!=='string' || list.length>450000)throw Error('Keep your list under 450,000 characters.');
  if(!Number.isInteger(min)||min<1||min>4)throw Error('Choose a minimum of 1, 2, 3 or 4 listings.');
  const lines=list.split(/\r\n|\n|\r/).filter(x=>x.trim());
  if(lines.length>5000)throw Error('Paste up to 5,000 names, one per line.');
  const known=new Set(lines.map(x=>normalise(checkName(x))));
  const found=[], matched=[];
  let smaller=0;
  for(const [k,v] of batch.employers){
    if(v.count<min){smaller++;continue;}
    (known.has(k)?matched:found).push(v);
  }
  const order=(a,b)=>b.count-a.count || a.name.localeCompare(b.name,'en');
  return {found:found.sort(order),matched:matched.sort(order),smaller,known:known.size,min};
}
export function plain(batch,out,fictional){
  const q = out.known?'No matching name on your list':'No comparison list supplied';
  const lines=['The Ultimate Jobs App | Employer review',fictional?'Fictional practice names':'Your local file',
    'Minimum listings per name · '+out.min,'Different job IDs · '+batch.jobs,'Repeated rows skipped · '+batch.duplicates,
    'Different employer names · '+batch.employers.size,'Names supplied for comparison · '+out.known,
    'Below the minimum · '+out.smaller,'Already on the list at this minimum · '+out.matched.length,
    q+' · '+out.found.length,'','Check spelling, group names and current listings by hand. No contact permission is implied.','',
    ...out.found.map(v=>'• '+v.count+' | '+v.name)];
  return lines.join('\n')+'\n';
}
export const example='jobId,employer\n101,Harbour Moon Bakery\n102,Tide Clock Press\n103,Harbour Moon Bakery\n104,Maple Kite Studio\n105,Tide Clock Press\n106,Maple Kite Studio\n107,Harbour Moon Bakery\n108,West Jetty Books\n108,West Jetty Books\n';
export const customer='Tide Clock Press\nWest Jetty Books';
function start(){
  const el=id=>document.getElementById(id);
  const controls=['us','remote','salary'].map(el);
  function paint(code,min) {
    const {jobs,names,shortlist,selected,bins}=market(code,min);
    controls.forEach((v,i)=>{v.checked=!!(code&(1<<i));});
    el('threshold').value=String(min);
    el('jobs').textContent=String(jobs);
    el('names').textContent=String(names);
    el('shortlist').textContent=String(shortlist);
    el('headline').textContent=shortlist+(shortlist===1?' name accounts for ':' names account for ')+selected+(selected===1?' listing.':' listings.');
    for(let i=1;i<=4;i++) {
      el('meter'+i).value=bins[i-1];
      el('meter'+i).max=names;
      el('bin'+i).textContent=String(bins[i-1]);
      el('group'+i).classList.toggle('dim',i<min);
    }
    el('link').href='#sample/'+code+'/'+min;
  }
  function fromHash(){
    const m=/^#sample\/([0-7])\/([1-4])$/.exec(location.hash);
    if(m)paint(+m[1],+m[2]);
    else if(!location.hash)paint(7,2);
  }
  for(const c of [...controls,el('threshold')])c.addEventListener('change',()=>{
    const code=sum(controls.map((v,i)=>v.checked?1<<i:0)),min=+el('threshold').value;
    paint(code,min);
    history.replaceState(null,'','#sample/'+code+'/'+min);
  });
  el('resetSample').addEventListener('click',()=>{paint(7,2);history.replaceState(null,'','#sample/7/2');});
  fromHash();
  window.addEventListener('hashchange',fromHash);
  let batch=null, report='',fictional=false,version=0;
  function clearOutput(msg){
    report='';
    el('lists').hidden=true;
    el('download').hidden=true;
    el('result').textContent=msg;
    el('missing').replaceChildren();el('overlap').replaceChildren();
  }
  function empty(){
    version++;batch=null;report='';fictional=false;
    el('file').value='';el('list').value='';el('cut').value='2';el('quick').disabled=false;
    el('loaded').textContent='No file selected.';
    clearOutput('Choose a file or try the fictional example.');
  }
  function render(){
    if(!batch){clearOutput('Choose a file or try the fictional example.');return;}
    try{
      const answer=compareSet(batch,el('list').value,+el('cut').value);
      const {found,matched,smaller,known}=answer;
      clearOutput((fictional?'Practice. ':'')+(known?found.length+' to check. '+matched.length+' on your list. ':found.length+(found.length===1?' name':' names')+' at this minimum. Add a list to compare. ')+smaller+' below the minimum.');
      el('left').textContent=(known?'Names to check':'Names at this minimum')+' ('+found.length+')';
      el('right').textContent='Already on your list ('+matched.length+')';
      for(const [id,rows] of [['missing',found],['overlap',matched]]){
        const frag=document.createDocumentFragment();
        for(const v of rows){
          const li=document.createElement('li');li.textContent=v.name+' · '+v.count+(v.count===1?' listing':' listings');li.dir='auto';frag.append(li);
        }
        el(id).append(frag);
        el(id).hidden=!rows.length;
      }
      el('lists').hidden=false;el('existing').hidden=!matched.length;
      el('download').hidden=false;report=plain(batch,answer,fictional);
    }catch(e){clearOutput(e.message);}
  }
  function ready(b){
    batch=b;
    el('loaded').textContent=(fictional?'Fictional example. ':'Your file. ')+b.jobs+(b.jobs===1?' distinct job ID. ':' distinct job IDs. ')+b.employers.size+(b.employers.size===1?' employer name. ':' employer names. ')+b.duplicates+(b.duplicates===1?' repeated row skipped.':' repeated rows skipped.');
    el('quick').disabled=true;
    render();
  }
  el('quick').addEventListener('click',()=>{
    if(batch||el('file').files.length||el('list').value.trim())return;
    empty();fictional=true;el('list').value=customer;
    ready(readJobs(example));
  });
  el('file').addEventListener('change',async()=>{
    const f=el('file').files[0];
    const id=++version;
    if(fictional)el('list').value='';
    batch=null;fictional=false;
    if(!f){empty();return;}
    el('loaded').textContent='Reading your file here…';el('quick').disabled=true;
    clearOutput('Reading the employer names…');
    try{
      if(f.size>maxBytes)throw Error('The file is larger than 16 MB. Export fewer rows or just jobId and employer.');
      let data;
      try{data=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());}
      catch{throw Error('Choose a readable UTF-8 CSV or JSON file.');}
      if(id===version)ready(readJobs(data));
    }catch(e){
      if(id!==version)return;
      el('loaded').textContent='No file loaded.';el('file').value='';
      el('quick').disabled=!!el('list').value.trim();clearOutput(e.message);
    }
  });
  el('list').addEventListener('input',()=>{
    el('quick').disabled=!!batch||!!el('list').value.trim()||!!el('file').files.length;
    clearOutput('Press Compare names to use the edited list.');
  });
  el('cut').addEventListener('change',()=>{if(batch)render();});
  el('go').addEventListener('click',render);
  el('clear').addEventListener('click',()=>{empty();el('file').focus();});
  el('download').addEventListener('click',()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='employer-review.txt';
    document.body.append(a);a.click();a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),4000);
  });
  window.addEventListener('pagehide',empty);
  empty();el('check').hidden=false;el('switches').disabled=false;
}
if(typeof document!=='undefined')start();
