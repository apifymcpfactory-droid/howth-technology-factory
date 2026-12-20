'use strict';
{
 const byId=id=>document.getElementById(id);
 const data=JSON.parse(byId('snapshot').textContent);
 const pick=byId('cut');
 const es=document.documentElement.lang==='es';
 const fmt=v=>v.toLocaleString(es?'es-ES':'en-US',{useGrouping:'always'});
 const pay=v=>es?fmt(v)+' USD':'$'+fmt(v);
 const val=()=>Object.hasOwn(data,pick.value)?Number(pick.value):100000;
 const render=()=>{
  const line=val(),[low,high]=data[line],cross=high-low;
  const pct=(100*cross/high).toFixed(1);
  byId('lo').textContent=fmt(low);
  byId('hi').textContent=fmt(high);
  byId('barHi').style.width=(100*high/1244)+'%';
  byId('barLo').style.width=(100*low/1244)+'%';
  byId('difference').textContent=es?
    fmt(cross)+' de las '+fmt(high)+' ofertas ('+pct.replace('.',',')+' %) tienen un sueldo mínimo inferior a '+pay(line)+'.':
    fmt(cross)+' of those '+fmt(high)+' adverts ('+pct+'%) start below '+pay(line)+'.';
  byId('rule').textContent=es?
    'Si tu alerta promete «desde '+pay(line)+'», incluye las '+fmt(low)+' ofertas cuyo mínimo alcanza esa cifra.':
    'If your alert says “from '+pay(line)+'”, include the '+fmt(low)+' adverts whose minimum meets that figure.';
  byId('exampleValue').textContent=String(line);
  byId('lang').href=byId('lang').getAttribute('href').split('#')[0]+'#pay-'+line;
  byId('share').href='#pay-'+line;
 };
 const fromHash=()=>{
  const selected=location.hash.match(/^#pay-([0-9]+)$/)?.[1];
  if(selected&&Object.hasOwn(data,selected)) pick.value=selected;
  render();
 };
 pick.addEventListener('change',()=>{
   render();
   try{history.replaceState(null,'','#pay-'+val());}catch{}
 });
 window.addEventListener('hashchange',fromHash);
 fromHash();
 byId('share').addEventListener('click',async e=>{
  if(!navigator.clipboard?.writeText)return;
  e.preventDefault();
  try{await navigator.clipboard.writeText(byId('share').href);byId('status').textContent=es?'Enlace copiado.':'Link copied.';}
  catch{byId('status').textContent=es?'Copia el enlace de la barra de direcciones.':'Copy the link in your address bar.';}
 });
 pick.addEventListener('change',()=>{byId('status').textContent='';});
}
