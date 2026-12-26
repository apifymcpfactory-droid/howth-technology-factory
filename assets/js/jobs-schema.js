import {checkPosting} from './job-page-review.js?v=1';
const by=id=>document.getElementById(id);
const clock=Date.parse('2027-01-08T10:30:00Z');
const base={
 '@context':'https://schema.org','@type':'JobPosting',
 title:'Payroll administrator',datePosted:'2027-01-02',
 hiringOrganization:{'@type':'Organization',name:'Example Kite Company'},
 description:'<p>Run monthly payroll and answer pay queries for a small team. You will work in our Toronto office, Monday to Friday.</p><p>We need experience reconciling payroll reports. This is a full-time position.</p>',
 jobLocation:{'@type':'Place',address:{'@type':'PostalAddress',addressLocality:'Toronto',addressRegion:'ON',addressCountry:'CA'}},
 validThrough:'2027-01-08T17:00:00Z'
};
function fiction(key,after) {
  let obj={...base};
  if(key==='closed'){
    if(after)obj.validThrough='2027-01-08T09:05:00Z';
  } else {
    delete obj.jobLocation;
    obj.description='<p>Run monthly payroll and answer pay queries for a small team. The job is fully remote. You must work from Canada.</p><p>You need experience reconciling payroll reports. This is a full-time position.</p>';
    obj.jobLocationType='TELECOMMUTE';
    if(after)obj.applicantLocationRequirements={'@type':'Country',name:'Canada'};
  }
  return JSON.stringify(obj,null,2);
}
let current='closed',after=false,report='';
const modes=['closed','remote','own'];
function status(t){by('status').textContent=t;}
function paint(raw, opts) {
  const v=checkPosting(raw,opts);
  const own=current==='own';
  const actions=by('actions');
  actions.replaceChildren();
  by('verdict').textContent=v.headline;
  by('result').classList.toggle('ok',!v.issues.length);
  by('label').textContent=own?'Your page  /  Local check':after?'Example  /  After the edit':'Example  /  Before the edit';
  const notes=[...v.issues];
  if(!v.unreadable){
    if(v.closed)notes.push('Make sure the job page and application form both say the job has closed.');
    else if(v.remote)notes.push('Read the advert. It should say the job can be done fully remotely and explain any location limits.');
    else notes.push('Read the page as an applicant. Check the original description, location and application route.');
  }
  for(const t of notes){let li=document.createElement('li');li.textContent=t;actions.appendChild(li);}
  by('fix').hidden=own;
  by('fix').textContent=after?'Revert example':'Show the correction';
  by('summary').textContent=v.issues.length ? 'What to do next':'Still check the page by hand';
  by('change').hidden=own||!after;
  by('change').textContent=current==='remote'?'We added Canada as the country people can work from. The advert already said that.':'We changed validThrough to 09:05 UTC, when the employer actually closed the job.';
  report=['The Ultimate Jobs App • JobPosting check',own?'Private check • '+new Date(opts.now).toISOString():'Fictional practice page • 8 January 2027, 10:30 UTC',v.headline,...notes.map(x=>'• '+x),'Limited checks. No eligibility or indexing guarantee.','https://howthtechnologyfactory.pro/insights/job-posting-schema-check.html'].join('\n');
  status('');by('copy').disabled=false;
  by('announce').textContent=v.headline+(v.headline.endsWith('?')?' ':'. ')+by('summary').textContent;
}
function setMode(m) {
  current=m;after=false;
  for (const id of modes)by(id).setAttribute('aria-pressed',String(m===id));
  const own=m==='own';
  by('sample').hidden=own;
  by('private').hidden=!own;
  by('result').hidden=own;
  by('tip').hidden=!own;
  by('codebox').open=false;
  if(own){resetOutput();return;}
  sample();
}
function resetOutput(){
  report='';status('');by('copy').disabled=true;
  by('result').hidden=true;by('tip').hidden=false;by('announce').textContent='';
}
function sample(){
  let closed=current==='closed';
  by('case').textContent=closed?'The employer filled the job at 09:05.':'The employer hires only in Canada.';
  by('fact').textContent=closed?'The advert promised applications until 17:00. It’s 10:30 now. The board says “Closed”. What does the data say?':'The advert says “Work from anywhere in Canada”. The website labels the job as fully remote. Is the country in the data?';
  by('field').textContent=closed?'validThrough':'applicantLocationRequirements';
  by('value').textContent=closed?after?'09:05 UTC':'17:00 UTC':after?'Canada':'Missing';
  let raw=fiction(current,after);
  by('code').textContent=raw;
  paint(raw,{state:closed?'closed':'open',deadline:'yes',page:'single',now:clock});
}
for(const id of modes)by(id).addEventListener('click',()=>setMode(id));
by('fix').addEventListener('click',()=>{after=!after;sample();by('verdict').focus();});
for (const id of ['raw','state','deadline','page'])by(id).addEventListener('input',resetOutput);
function clearAll(){
  by('raw').value='';
  for(const id of ['state','deadline','page'])by(id).selectedIndex=0;
  resetOutput();
}
by('clear').addEventListener('click',()=>{clearAll();by('raw').focus();});
by('check').addEventListener('click',()=>{
  by('result').hidden=false;
  by('tip').hidden=true;
  paint(by('raw').value,{state:by('state').value,deadline:by('deadline').value,page:by('page').value,now:Date.now()});
  by('verdict').focus();
});
by('copy').addEventListener('click',async()=>{
  if (!report)return;
  const note=report;
  try {
    await navigator.clipboard.writeText(note);
    if(note===report)status('Checklist copied. No job details or private links included.');
  } catch {if(note===report)status('Select and copy the text below.\n\n'+note);}
});
window.addEventListener('pagehide',()=>{clearAll();setMode('closed');});
window.addEventListener('pageshow',e=>{if(e.persisted){clearAll();setMode('closed');}});
clearAll();setMode('closed');
by('enhanced').hidden=false;
by('fallback').hidden=true;
