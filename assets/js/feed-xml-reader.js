// File contents stay inside the page. Return counts, field names from fixed lists, and line numbers only.
export const MAX_BYTES=5000000;
const clean=t=>t.trim();
const demoHead=['<?xml version="1.0" encoding="UTF-8"?>','<rss version="2.0">','  <channel>','    <title>Practice job board</title>','    <link>https://example.org/jobs</link>','    <description>Fictional jobs</description>'];
export function demo(fixed){
  const joiner=fixed?'&amp;':'&';
  const lines=demoHead.slice();
  for(const [role,id] of [['Wind technician','350'],['Grid planner','357'],['Grid planner, second copy','357']]){
    lines.push('    <item>','      <title>'+role+'</title>','      <link>https://example.org/jobs?id='+id+(id==='350'?joiner:'&amp;')+'board=wind</link>','    </item>');
  }
  return lines.concat(['  </channel>','</rss>']).join('\n');
}
function rowAt(t,i){
  let n=1;
  for(let j=0;j<i;j++)if(t[j]==='\n')n++;
  return n;
}
export function stray(t){
  if(!t.includes('&'))return 0;
  let next=0;
  while(next<t.length){
    if(t[next]==='<'){
      const special=next;
      const end=t.startsWith('<![CDATA[',special)?']]>':t.startsWith('<!--',special)?'-->':t.startsWith('<?',special)?'?>':'';
      if(end){
        const index=t.indexOf(end,special+2);
        if(index<0)return 0;
        next=index+end.length;
      }else next=special+1;
    }else if(t[next]==='&'){
      const amp=next;
      const m=/^&(?:amp|apos|quot|lt|gt|#\d+|#x[\da-fA-F]+);/.exec(t.slice(amp,amp+64));
      if(!m)return rowAt(t,amp);
      next=amp+m[0].length;
    }else next++
  }
  return 0;
}
const names=(e,v)=>e.localName===v;
const children=(e,v)=>Array.from(e.children).filter(x=>names(x,v));
const sub=(e,k)=>Array.from(e.children).find(x=>names(x,k)&&x.namespaceURI===e.namespaceURI);
const value=(e,k)=>clean(sub(e,k)?.textContent||'');
const halt=(code,line=0)=>({code,line});
export function inspectXML(raw){
  if(raw.length>MAX_BYTES)return halt('large');
  const t=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  if(!t.trim())return halt('empty');
  if(t.indexOf('\u0000')!==-1)return halt('encode');
  const enc=/^\s*<\?xml\s+[^?]*?\bencoding\s*=\s*['"]([^'"]+)/i.exec(t)?.[1];
  if(enc&&!/^(utf-?8|us-ascii)$/i.test(enc))return halt('encode');
  if(/<!\s*(?:DOCTYPE|ENTITY)\b|<\?xml-stylesheet\b/i.test(t))return halt('declarations');
  if(!t.trimStart().startsWith('<'))return halt('other');
  let tags=0;
  for(let i=0;i<t.length;i++)if(t[i]==='<'&&++tags>280000)return halt('large');
  let doc;
  try {doc=new DOMParser().parseFromString(t,'application/xml');}catch{return halt('noread');}
  const root=doc.documentElement;
  const err=doc.getElementsByTagNameNS('*','parsererror')[0];
  if(!root||err){
    const where=Number((err?.textContent||'').match(/(?:\bon line|line number|line)\s*:?\s*(\d{1,8})\b/i)?.[1]||0);
    const amp=stray(t);
    if(amp&&(!where||where===amp))return halt('escape',amp);
    return halt('broken',where);
  }
  let kind,rows;
  if(names(root,'rss')){
    const channels=children(root,'channel');
    if(channels.length!==1)return halt('channel');
    kind='RSS';rows=children(channels[0],'item');
  }else if(names(root,'feed')&&root.namespaceURI==='http://www.w3.org/2005/Atom'){
    kind='Atom';rows=children(root,'entry');
  }else if(names(root,'placements')||children(root,'job').length){
    kind=names(root,'placements')?'Placements':'Job XML';rows=children(root,'job');
  }else return halt('unknown');
  if(rows.length===0)return halt('none');
  const ids=new Set(),urls=new Set();
  let titled=0,linked=0,identified=0,pairs=0;
  for(const e of rows){
    const title=value(e,'title');
    let url,id;
    if(kind==='RSS'){
      url=value(e,'link');id=value(e,'guid');
    }else if(kind==='Atom'){
      const a=children(e,'link').find(el=>el.namespaceURI===e.namespaceURI&&(!el.hasAttribute('rel')||el.getAttribute('rel')==='alternate'));
      url=clean(a?.getAttribute('href')||'');id=value(e,'id');
    }else{
      url=value(e,'url')||value(e,'link');id=value(e,'jobId')||value(e,'id');
    }
    if(title)titled++;
    if(url){linked++;urls.add(url);}
    if(id){identified++;ids.add(id);}
    if(title&&url)pairs++;
  }
  return {code:'parsed',kind,total:rows.length,titled,linked,identified,pairs,unique:urls.size,repeat:linked-urls.size,repeatIds:identified-ids.size};
}
export async function inspectFile(file){
  if(file.size>MAX_BYTES)return halt('large');
  let b;
  try{b=await file.arrayBuffer();}catch{return halt('noread');}
  let source;
  try{source=new TextDecoder('utf-8',{fatal:true}).decode(b);}catch{return halt('encode');}
  return inspectXML(source);
}
