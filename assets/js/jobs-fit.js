(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const fields = ["country","work","pay","currency"].map(get);
  const points = Object.entries(JSON.parse(get("sample").textContent)).map(([key,n])=>[...key.split("|"),n]);
  const sets = ["US","Remote","year","any"];
  const defaults = sets.join("/");
  const valid = (field,value) => Array.from(field.options).some(opt=>opt.value===value);
  const label = i => fields[i].selectedOptions[0].textContent;
  const sum = rows => rows.reduce((a,b)=>a+b[4],0);
  const share = () => {
    const url=new URL(location.pathname,location.origin);
    url.hash="mix/"+fields.slice(0,get("currency").value==="any"?3:4).map(f=>encodeURIComponent(f.value)).join("/");
    return url.href;
  };
  function update(fromControls=false) {
    const vals=fields.map(f=>f.value);
    let pool=points;
    const steps=[];
    for (let i=0;i<4;i++) {
      if(vals[i]!=="any") pool=pool.filter(x=>x[i]===vals[i]);
      const n=sum(pool);
      steps.push(n);
      get("n"+i).textContent=n;
      get("b"+i).style.width=n/5+"%";
      get("label"+i).textContent=label(i);
    }
    const [region,work,period,n]=steps;
    const fx=vals[3]!=="any";
    get("currency-row").hidden=!fx;
    get("currencyset").textContent=label(3);
    get("count").textContent=n;
    get("summary").textContent=vals.join("/")===defaults ? "We looked for remote US jobs with a yearly pay figure. 37 matched." : n+" of 500 matched your selection.";
    get("fraction").textContent=Number((n/5).toFixed(1))+"% of the original 500";
    get("empty").hidden=n>0;
    get("alt").textContent=fx ? (period>n ?
      (period-n)+" "+(period-n===1?"record has":"records have")+" a different or missing currency code." :
      n ? "All these records have the selected currency code. Check each amount before comparing pay." : "Try any currency or a wider area.") :
      (work-n) ? (work-n)+" more "+(work-n===1?"record meets":"records meet")+" the first two conditions if you drop the pay rule." :
      region>work ? (region-work)+" other "+(region-work===1?"record has":"records have")+" a different or unknown working pattern." :
      n === 500 ? "All 500 are back in view. Choose one rule to see what it changes." : "The other filters don’t reduce this group any further.";
    get("selected").textContent=label(0)+" · "+label(1)+" · "+label(2)+(fx?" · "+label(3):"");
    const recipe={
      mode:"preview", market:"world",
      worldSources:"daily:greenhouse | daily:lever | daily:ashby",
      ...(vals[0]==="any"?{}:{countryCode:vals[0]}),
      workplace:({Remote:"remote",Hybrid:"hybrid","On site":"onsite",any:"any"})[vals[1]],
      salary:vals[2]==="any"?"any":"published", salaryPeriod:vals[2], salaryCurrency:vals[3],
      boardGoal:5000, maxResults:10, deliveryFormat:"xml",
      profile:"board-fit-preview", budgetUsd:0.009, monthlyBudgetUsd:0.009
    };
    get("settings").value=JSON.stringify(recipe,null,2);
    get("recipe-filters").textContent=get("selected").textContent;
    get("copied").textContent="";
    get("recipe").hidden=false;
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
    if(incoming.length===3) incoming.push("any");
    const values=incoming.length===4&&fields.every((f,i)=>valid(f,incoming[i]))?incoming:defaults.split("/");
    fields.forEach((f,i)=>{f.value=values[i];});
    update();
  }
  fields.forEach(f=>f.addEventListener("change",()=>update(true)));
  document.querySelectorAll("[data-example]").forEach(b=>b.addEventListener("click",()=>{
    const ex=b.dataset.example.split("/");
    fields.forEach((f,i)=>{f.value=ex[i]||"any";});
    update(true);
  }));
  get("share").addEventListener("click",async()=>{
    const link=share();
    try {await navigator.clipboard.writeText(link);get("note").textContent="Link copied with your choices.";}
    catch(_){get("fallback").hidden=false;get("permalink").select();get("note").textContent="Copy this link to share your choices.";}
  });
  get("copy-in").addEventListener("click",async()=>{
    const field=get("settings"), value=field.value;
    try{await navigator.clipboard.writeText(value); if(field.value===value)get("copied").textContent="Settings copied.";}
    catch(_){field.focus();field.select();get("copied").textContent="Select Copy on your device.";}
  });
  window.addEventListener("hashchange",()=>{if(location.hash.startsWith("#mix/")){restore();get("filters").scrollIntoView({block:"start"});}});
  restore();
  get("filters").disabled=false;
  get("actions").hidden=false;
  // Let the calculator reach its final height before lining up a shared story link.
  if(location.hash==="#editor"){
    window.addEventListener("load",()=>{
      if(location.hash==="#editor") get("editor").scrollIntoView({block:"start"});
    },{once:true});
  }
})();

(() => {
  "use strict";
  const get=id=>document.getElementById(id);
  const dataset=JSON.parse(get("annual-ranges").textContent);
  const min=get("minimum"), pattern=get("pattern");
  const map={"All":"any","Hybrid":"hybrid","Remote":"remote","On site":"onsite"};
  const dollars=n=>"$"+Number(n).toLocaleString("en-US");
  function shareSalary(){
    const url=new URL(location.pathname,location.origin);
    url.hash="pay/"+min.value+"/"+map[pattern.value];
    return url.href;
  }
  function preview(){
    return JSON.stringify({
      mode:"preview", market:"world",
      worldSources:"daily:greenhouse | daily:lever | daily:ashby",
      countryCode:"US", workplace:map[pattern.value], salary:"published",
      salaryPeriod:"year", salaryCurrency:"USD", minSalary:Number(min.value),
      boardGoal:5000, maxResults:10, deliveryFormat:"xml",
      profile:"board-fit-preview", budgetUsd:0.009, monthlyBudgetUsd:0.009
    },null,2);
  }
  function adjacentDollar(value){
    const n=Number(value);
    return Object.hasOwn(dataset.All,n+1)?n+1:n-1;
  }
  function update(fromControls=false){
    const [total,pass,miss,low]=dataset[pattern.value][min.value];
    get("salary-title").textContent="What counts as a "+dollars(min.value)+" job?";
    get("solid-count").textContent=pass;
    get("stretch-count").textContent=miss;
    get("low-count").textContent=low;
    get("solid").style.width=(pass*100/total)+"%";
    get("stretch").style.width=(miss*100/total)+"%";
    const bottom=pass===0?"None qualify on starting pay.":pass===1?"One qualifies on starting pay.":pass+" qualify on starting pay.";
    get("alert-result").textContent="The top of the range would put "+(pass+miss)+" of "+total+" in the email. "+bottom;
    const other=adjacentDollar(min.value);
    const nearby=dataset[pattern.value][other][1];
    const change=nearby-pass;
    const message=get("dollar-difference");
    message.hidden=false;
    const who=Math.abs(change)===1?" job":" jobs";
    const result=nearby===0?"no jobs qualify":nearby===1?"one job qualifies":nearby+" jobs qualify";
    message.textContent=change===0
      ?"At "+dollars(other)+", the count stays the same."
      :"At "+dollars(other)+", "+result+" on starting pay. That’s "+Math.abs(change)+(change>0?" more":" fewer")+who+".";
    get("change-dollar").textContent=other>Number(min.value)?"Try $1 more":"Try $1 less";
    get("threshold-backup").hidden=true;
    get("pay-options-code").value=preview();
    get("threshold-notice").textContent="";
    if(fromControls)try{history.replaceState(null,"",shareSalary());}catch(_){}
  }
  function restore(){
    const parts=location.hash.match(/^#pay\/(\d{5,6})\/(any|remote|hybrid|onsite)$/);
    pattern.value=parts?Object.keys(map).find(key=>map[key]===parts[2]):"All";
    min.value=parts&&Object.hasOwn(dataset.All,parts[1])?parts[1]:"200000";
    update();
  }
  function locate(){
    if(location.hash.startsWith("#pay/")||location.hash==="#salary-test"){
      restore();get("salary-test").scrollIntoView({block:"start"});
    }
  }
  async function copy(make,message){
    const value=make();
    try{
      await navigator.clipboard.writeText(value);
      if(make()===value){get("threshold-backup").hidden=true;get("threshold-notice").textContent=message;}
    }catch(_){
      if(make()!==value)return;
      const area=get("threshold-text");
      get("threshold-backup").hidden=false;
      area.value=value;area.focus();area.select();
      get("threshold-notice").textContent="Use Copy on your device.";
    }
  }
  get("change-dollar").addEventListener("click",()=>{
    min.value=String(adjacentDollar(min.value));
    min.dispatchEvent(new Event("change",{bubbles:true}));
  });
  min.addEventListener("change",()=>update(true));
  pattern.addEventListener("change",()=>update(true));
  get("copy-threshold").addEventListener("click",()=>copy(preview,"Settings copied. No search has run."));
  get("share-threshold").addEventListener("click",()=>copy(shareSalary,"Link copied with this salary and working pattern."));
  window.addEventListener("hashchange",locate);
  window.addEventListener("load",locate,{once:true});
  restore();
  get("salary-controls").disabled=false;
  get("threshold-links").hidden=false;
  get("pay-options").hidden=false;
})();
