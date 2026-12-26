import {demo,inspectXML,inspectFile} from './feed-xml-reader.js?v=1';
const by=id=>document.getElementById(id);
const show=(n,s)=>{by(n).textContent=s;};
const hide=(n,state)=>{by(n).hidden=state;};
const controls=by('choose'),source=by('file');
const messages={
  large:['Try a smaller export','Choose a complete feed up to 5 MB with fewer than 280,000 tag markers. A cut-off file can give a false error.'],
  encode:['Save as UTF-8','Ask the sender for a UTF-8 copy with a matching XML declaration. Changing the file name won’t convert the text.'],
  empty:['The file is blank','Ask for a fresh export. Keep the last copy that worked.'],
  declarations:['Use plain XML','This checker skips files with document types, entity declarations or stylesheet instructions. Ask for a plain copy.'],
  other:['Choose an XML file','Use a saved XML, RSS or Atom file. A web link, spreadsheet or ZIP won’t work here.'],
  noread:['Couldn’t open this file','Try saving a new copy on this device. Choose a file you have permission to use.'],
  escape:['Check the & sign','A bare & or an unfamiliar name after it can stop the whole file. In normal text or a link attribute, write &amp; for a literal &. Check other errors after that.'],
  broken:['Check the XML','Ask the person making the feed to look near the first error for a missing quote, a tag with no end or an extra character.'],
  channel:['Check the RSS channel','The XML opened. This checker expects one channel inside the rss tag.'],
  unknown:['The XML opened','This layout isn’t recognised. Check where each item, entry or job sits in the file. See the supported layouts below.'],
  none:['No entries found','The XML opened but the expected rows are missing. Check if this is a file of changes or a full feed before removing any jobs.']
};
let epoch=0,summary='';
function output(r,mode){
  const example=mode!=='local',good=r.code==='parsed';
  hide('numbers',!good);hide('more-fields',!good);
  hide('sample-line',!example);hide('reset',example);
  show('label',example?'Practice feed  /  '+(mode==='fixed'?'After':'Before'):'Your local file');
  for(const key of ['broken','fixed'])by(key).setAttribute('aria-pressed',String(key===mode));
  show('copy-status','');
  if(example){
    show('snippet',mode==='fixed'?'&amp;':'&');
    show('mini-state',mode==='fixed'?'File opens  /  3 entries, 2 distinct links':'Line 9  /  The file stops here');
  }
  for(const id of ['total','links','repeat','details'])show(id,'');
  let line=r.line?'Line '+r.line+' · ':'';
  let title='',note='',extra='',stats='';
  if(good){
    title=r.kind==='Placements'?'Job feed opened':r.kind+' opened';
    show('total',String(r.total));show('links',String(r.unique));show('repeat',String(r.repeat));
    stats='Entries '+r.total+' · Distinct links '+r.unique+' · Repeat links '+r.repeat;
    note=r.repeat?'Check any repeated link before importing. Two different roles can use the same application page.':r.linked===0?'No matching link fields. Check your field names.':r.pairs<r.total?'Some rows lack a title or a link. Check them before importing.':'Each row has a title and a link. Check that the jobs are still open before you publish.';
    extra='Titles '+r.titled+' · Links '+r.linked+' · Both '+r.pairs+' · IDs '+r.identified+' · Repeated IDs '+r.repeatIds;
    show('details',extra);
  }else [title,note]=messages[r.code]||messages.noread;
  show('result-title',line+title);show('meaning',note);
  summary=['Job feed check',example?'Fictional practice file':'Local file',line+title,stats,extra,note,'Checks file structure only. No job links were opened.'].filter(Boolean).join('\n');
  controls.disabled=false;by('copy').disabled=false;
}
function flip(mode){
  epoch++;source.value='';
  output(inspectXML(demo(mode==='fixed')),mode);
}
by('broken').addEventListener('click',()=>flip('broken'));
by('fixed').addEventListener('click',()=>flip('fixed'));
by('reset').addEventListener('click',()=>{flip('broken');by('choose').focus();});
controls.addEventListener('click',()=>source.click());
source.addEventListener('change',async()=>{
  const f=source.files[0];source.value='';
  if(!f)return;
  const local=++epoch;
  show('copy-status','Reading this file on your device…');
  controls.disabled=true;by('copy').disabled=true;
  let result;
  try {result=await inspectFile(f);}catch{result={code:'noread'};}
  if(local!==epoch)return;
  output(result,'local');
  by('check-result').focus();
});
by('copy').addEventListener('click',async()=>{
  const now=epoch;
  try{await navigator.clipboard.writeText(summary);if(epoch===now)show('copy-status','Copied. No file name, job details or links included.');}
  catch{if(epoch===now)show('copy-status','Select the text in the result and copy it by hand.');}
});
window.addEventListener('pagehide',()=>{epoch++;source.value='';summary='';});
window.addEventListener('pageshow',e=>{if(e.persisted)flip('broken');});
flip('broken');
hide('live',false);hide('fallback',true);
