// Static checks for the studio's educational example. Input is data only.
const many = v => Array.isArray(v) ? v : v == null ? [] : [v];
const filled = v => typeof v === 'string' && v.trim().length > 0;
const typed = (v, type) => many(v?.['@type']).some(t => typeof t === 'string' &&
    t.replace(/^(?:https?:\/\/schema\.org\/|schema:)/,'') === type);
const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
export function readPosting(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return {error:'Paste the JSON between the two script tags. Leave out the tags.'};
  if (raw.length > 250000) return {error:'This sample is too long. Use one JSON block of up to 250,000 characters.'};
  if (raw.trim().startsWith('<')) return {error:'This looks like HTML. Paste just the JSON inside the JobPosting script.'};
  let v;
  try {v = JSON.parse(raw);} catch {
    return {error:'The JSON won’t open. Check the commas, double quotes and closing brackets. Paste one complete block.'};
  }
  let n=0,large=false;
  const found=[];
  function find(x,level) {
    if (!x || typeof x!=='object' || large || found.length>1) return;
    if (level>12||++n>6000) {large=true;return;}
    if (Array.isArray(x)) {for (const a of x) find(a,level+1);return;}
    if (typed(x,'JobPosting')) {found.push(x);return;}
    for(const k of ['@graph','mainEntity','hasPart','itemListElement','item','subjectOf']) if (own(x,k)) find(x[k],level+1);
  }
  find(v,0);
  if (large) return {error:'The data has too many layers or entries. Try the individual JobPosting object.'};
  if (found.length>1) return {error:'This block has several JobPosting entries. Check the page for one vacancy. Google asks you to leave this markup off search results.'};
  if (!found.length) return {error:'No JobPosting found in this block. Look for an object with “@type” set to “JobPosting” on a single vacancy page.'};
  return {job:found[0]};
}
// Explicit offsets are compared as instants. With no offset we use a
// conservative worldwide window. A calendar date can span a whole local day.
export function timeWindow(s) {
  if (typeof s!=='string') return null;
  let m=s.match(/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,9}))?)?(Z|[+-]\d\d:\d\d)?)?$/);
  if(!m || m[0]!==s) return null;
  let [,y,mo,d,h='00',mi='00',sec='00',frac='',z='']=m;
  if(+y<1000||+mo<1||+mo>12||+d<1||+d>new Date(Date.UTC(+y,+mo,0)).getUTCDate()||+h>23||+mi>59||+sec>59) return null;
  let utc = Date.UTC(+y,+mo-1,+d,+h,+mi,+sec,+(frac+'000').slice(0,3));
  if(z) {
    if(z!=='Z') {
      const hour=+z.slice(1,3),mins=+z.slice(4);
      if (hour>14 || mins>=60 || (hour===14&&mins>0)) return null;
      utc -= (z[0]==='+'?1:-1)*(hour*60+mins)*60000;
    }
    return {lo:utc,hi:utc,exact:true};
  }
  return {lo:utc-14*3600000,hi:utc+12*3600000+(m[4]?0:86400000),exact:false};
}
export function checkPosting(raw, {state='unknown',deadline='unknown',page='single',now=Date.now()}={}) {
  const {job,error}=readPosting(raw);
  if(error)return {headline:'Check the input',issues:[error],unreadable:true};
  const problems=[], fix=(s)=>problems.push(s);
  const closed=state==='closed', close=timeWindow(job.validThrough), date=timeWindow(job.datePosted);
  const past=!!close && close.hi<=now, later=!!close && close.lo>now;
  let headline='';
  if(page==='list'){
    headline='Move the markup to one job page';
    fix('Take JobPosting off the results page. Use it on the page for one vacancy.');
  }
  if(closed && !past) {
    headline ||= later?'The deadline is still in the future':'Check the closing time';
    fix(later?'The employer has stopped taking applications. The job data needs to catch up.':'The data doesn’t show a confirmed past deadline. Check the closing time and time zone.');
    fix('For a closed job, remove the JobPosting markup, set validThrough to the real past deadline or return 404 or 410 for a removed page.');
  }
  if(closed && past)headline ||= 'The deadline has passed';
  if(!closed && past){
    headline ||= state==='open'?'The data says this job has expired':'This deadline has passed';
    fix('Confirm the closing date with the employer. If the role is still open, correct the deadline on the page and in validThrough. Never extend it just to stay visible.');
  }
  if(own(job,'validThrough') && !close)fix('Check validThrough. Use an ISO date or date and time, such as 2027-01-23T16:30:00+01:00.');
  if(!own(job,'validThrough')&&!closed&&deadline==='yes')fix('There is a closing date. Include it in validThrough and show the same deadline on the job page.');
  if(!own(job,'validThrough')&&!closed&&deadline==='unknown')fix('Ask whether the job has a closing date. Include validThrough when there is one.');
  if(own(job,'validThrough')&&!closed&&deadline==='no')fix('You marked the job as having no deadline. Check why the data includes validThrough.');
  if(!closed && close&&!close.exact&&!past&&!later)fix('This date is close to the cut-off and has no time zone. Check the employer’s local time before deciding.');
  if(!date)fix('Check datePosted. Use the date the employer first posted the job, in ISO format.');
  else if(date.lo>now)fix('datePosted is in the future. Use the original posting date.');
  if(close&&date&&close.hi<date.lo)fix('The closing date is before the posting date. Check both with the employer.');
  if(!filled(job.title))fix('Add the job title in title. A page name alone won’t do.');
  if(!filled(job.description)||!job.description.replace(/<[^<>]{0,800}>/g,'').trim())fix('Include the full job description in description. Compare it with the visible advert.');
  if(!many(job.hiringOrganization).some(o=>filled(o?.name)))fix('Check the employer name in hiringOrganization.name. This tool cannot follow a separate reference.');
  let loc=many(job.jobLocation), remote=many(job.jobLocationType).includes('TELECOMMUTE');
  const geo=o=>filled(o)||filled(o?.name);
  let onSite=loc.filter(l=>many(l?.address).some(a=>geo(a?.addressCountry))).length;
  let from=many(job.applicantLocationRequirements).some(a=>filled(a?.name));
  let legacy=loc.some(l=>many(l?.additionalProperty).some(a=>a?.value==='TELECOMMUTE'));
  if(!remote && legacy)fix('Check the older remote-work format by hand. This tool expects jobLocationType for fully remote jobs.');
  if(!remote && !legacy && own(job,'jobLocationType'))fix('Review jobLocationType. Use TELECOMMUTE only when the job can be done entirely remotely.');
  if(remote && !from && !onSite) {
    headline ||= 'Where can someone work from?';
    fix('For a fully remote job, name the eligible country in applicantLocationRequirements. If there is a real office option, check its country too.');
  }
  if(remote && !from && onSite)fix('Only a physical location gives a country. Confirm a real office option exists and that the same country applies to remote staff.');
  if(remote && from && !many(job.applicantLocationRequirements).some(a=>typed(a,'Country')&&filled(a?.name)))fix('Verify what area the remote restriction covers. This checker recognises named Country entries and cannot resolve other regions.');
  if(!remote&&!legacy&&!loc.length)fix('Add jobLocation with the workplace country, or check whether this qualifies as fully remote.');
  if(loc.length>onSite)fix('Check address.addressCountry on every jobLocation. A city alone may be ambiguous.');
  if(!problems.length && !headline)headline='No obvious conflict in these checks';
  return {headline:headline||'Check the details below',issues:problems,closed,remote,past};
}
