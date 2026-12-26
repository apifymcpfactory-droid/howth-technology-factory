(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const fields = ["country","work","pay"].map(get);
  const points = Object.entries(JSON.parse(get("sample").textContent)).map(([key,n])=>[...key.split("|"),n]);
  const sets = ["US","Remote","year"];
  const defaults = sets.join("/");
  const valid = (field,value) => Array.from(field.options).some(opt=>opt.value===value);
  const label = i => fields[i].selectedOptions[0].textContent;
  const sum = rows => rows.reduce((a,b)=>a+b[3],0);
  const share = () => {
    const url=new URL(location.pathname,location.origin);
    url.hash="mix/"+fields.map(f=>encodeURIComponent(f.value)).join("/");
    return url.href;
  };
  function update(fromControls=false) {
    const vals=fields.map(f=>f.value);
    let pool=points;
    const steps=[];
    for (let i=0;i<3;i++) {
      if(vals[i]!=="any") pool=pool.filter(x=>x[i]===vals[i]);
      const n=sum(pool);
      steps.push(n);
      get("n"+i).textContent=n;
      get("b"+i).style.width=n/5+"%";
      get("label"+i).textContent=label(i);
    }
    const [region,work,n]=steps;
    get("count").textContent=n;
    get("summary").textContent=vals.join("/")===defaults ? "We looked for remote US jobs with a yearly pay figure. 37 matched." : n+" of 500 matched your selection.";
    get("fraction").textContent=Number((n/5).toFixed(1))+"% of the original 500";
    get("empty").hidden=n>0;
    get("alt").textContent=(work-n) ? (work-n)+" more "+(work-n===1?"record meets":"records meet")+" the first two conditions if you drop the pay rule." :
      region>work ? (region-work)+" other "+(region-work===1?"record has":"records have")+" a different or unknown working pattern." :
      n === 500 ? "All 500 are back in view. Choose one rule to see what it changes." : "The other filters don’t reduce this group any further.";
    get("selected").textContent=label(0)+" · "+label(1)+" · "+label(2);
    get("locset").textContent = vals[0]==="any"?"Leave blank":vals[0];
    get("workset").textContent = vals[1]==="any"?"Any arrangement":label(1);
    get("payset").textContent = vals[2]==="any"?"Any pay information":"Pay shown";
    get("periodset").textContent = ({any:"All periods",year:"Per year",hour:"Per hour",month:"Per month"})[vals[2]];
    get("note").textContent="";
    get("permalink").value=share();
    get("fallback").hidden=true;
    if (fromControls && location.href!==share()) {
      try {history.replaceState(null,"",share());} catch (_) {}
    }
  }
  function restore(){
    let incoming=[];
    try{if(location.hash.startsWith("#mix/")) incoming=location.hash.slice(5).split("/").map(decodeURIComponent);}catch(_){}
    const values=incoming.length===3&&fields.every((f,i)=>valid(f,incoming[i]))?incoming:defaults.split("/");
    fields.forEach((f,i)=>{f.value=values[i];});
    update();
  }
  fields.forEach(f=>f.addEventListener("change",()=>update(true)));
  document.querySelectorAll("[data-example]").forEach(b=>b.addEventListener("click",()=>{
    const ex=b.dataset.example.split("/");
    fields.forEach((f,i)=>{f.value=ex[i];});
    update(true);
  }));
  get("share").addEventListener("click",async()=>{
    const link=share();
    try {await navigator.clipboard.writeText(link);get("note").textContent="Link copied with these three choices.";}
    catch(_){get("fallback").hidden=false;get("permalink").select();get("note").textContent="Copy this link to share your choices.";}
  });
  window.addEventListener("hashchange",()=>{if(location.hash.startsWith("#mix/"))restore();});
  restore();
  get("filters").disabled=false;
  get("actions").hidden=false;
})();
