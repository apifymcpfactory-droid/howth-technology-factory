(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const keys=[...'spkdfe'];
  const groups={"s":[298,377],"p":[106,355],"sd":[9,9],"k":[46,60],"sk":[9,9],"f":[6,8],"":[22,33],"d":[2,2],"e":[1,1],"pk":[1,7]};
  const filter=chosen=>Object.entries(groups).reduce(([hits,jobs],[set,[n,j]])=>
    chosen.some(k=>set.includes(k)) ? [hits+n,jobs+j] : [hits,jobs],[0,0]);
  const selected=()=>keys.filter(k=>el(k).checked);
  const set=(id,x)=>{el(id).textContent=String(x)};
  const url=()=>location.origin+location.pathname+'#val/'+(selected().join('') || '0');
  const render=edited=>{
    const current=selected();
    const [n,j]=filter(current);
    const y=Math.floor(n/25)*10, x=n%25*10;
    set('hits',n); set('mini',n); set('left',(500-n)+' annonser'); set('jobs',j);
    set('speak',n+(n===1?' annons':' annonser')+' av 500 kommer med. '+(500-n)+' saknas. '+j+(j===1?' tjänst':' tjänster')+' i urvalet.');
    el('reached').setAttribute('d','M0 0H250V'+y+'H'+x+'V'+(x?y+10:y)+'H0Z');
    for(const k of keys) {
      const was=current.includes(k);
      const next=was ? current.filter(i=>i!==k) : [...current,k];
      const delta=filter(next)[0]-n;
      set('diff-'+k,delta===0?'0':(delta>0?'+':'−')+Math.abs(delta));
    }
    const note={
      '':'Välj ett sökord. Börja gärna med sjuksköterska.',
      sp:'En rubrik med ordet kirurgisjuksköterska kan falla bort när du bara söker efter hela ord.',
      spk:'Nu får du med 46 annonser till. De gäller sammanlagt 60 tjänster.',
      k:'56 rubriker har ett längre ord som slutar på sjuksköterska eller sjuksköterskor.',
      spkd:'Distriktssköterska gav bara två nya träffar. De andra nio fanns redan med.',
      e:'Bara en rubrik innehöll något av de två engelska orden.',
      spkdfe:'Nu återstår 22 rubriker att granska. De annonserna gäller 33 tjänster.'
    };
    set('why',note[current.join('')] || 'En rubrik kan innehålla flera av dina sökord. Vi räknar ändå annonsen bara en gång.');
    set('copy',''); el('url').hidden=true;
    if(edited) history.replaceState(null,'',url());
  };
  const choose=(selection,edit)=>{
    for(const k of keys) el(k).checked=selection.includes(k);
    render(edit);
  };
  const restore=()=>{
    const match=location.hash.match(/^#val\/(0|[spkdfe]{1,6})$/);
    if(match){choose(match[1],false);el('val').scrollIntoView({block:'start'});}
  };
  for(const k of keys) el(k).addEventListener('change',()=>render(true));
  el('reset').addEventListener('click',()=>choose('sp',true));
  el('all').addEventListener('click',()=>choose(keys,true));
  el('share').addEventListener('click',async ()=>{
    const link=url();
    try{
      await navigator.clipboard.writeText(link);
      if(link===url()) set('copy','Länken är kopierad.');
    }catch{
      if(link!==url())return;
      el('url').value=link;
      el('url').hidden=false;
      el('url').select();
      set('copy','Kopiera den markerade länken.');
    }
  });
  el('val').disabled=false;
  el('share').disabled=false;
  addEventListener('hashchange',restore);
  choose('sp',false);
  restore();
})();
