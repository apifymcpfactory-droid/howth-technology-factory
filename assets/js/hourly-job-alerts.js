// Pay brackets and frequencies only. Data from https://aitrainer.work/open-data
// CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ . HTF grouped the pay labels, 2026-12-27.
(() => {
"use strict";
const totals=[["cap",0,70,20],["cap",0,75,9],["cap",0,80,4],["cap",0,85,3],["cap",0,90,10],["cap",0,95,3],["cap",0,100,21],["cap",0,105,4],["cap",0,108,5],["cap",0,110,5],["cap",0,113,1],["cap",0,115,1],["cap",0,120,5],["cap",0,125,102],["cap",0,130,1],["cap",0,135,3],["cap",0,140,1],["cap",0,150,16],["cap",0,162,3],["cap",0,194,1],["eq",30,80,4],["eq",45,80,9],["eq",80,150,8],["eq",100,100,2],["eq",104,104,1],["eq",150,150,28],["eur",0,80,6],["rate",1,100,1],["rate",10,70,1],["rate",13,87,1],["rate",15,95,1],["rate",20,70,2],["rate",20,80,4],["rate",20,100,2],["rate",20,160,1],["rate",24,165,2],["rate",25,100,3],["rate",28,74,1],["rate",28,92,1],["rate",29,73,4],["rate",30,70,2],["rate",30,75,1],["rate",30,80,3],["rate",30,85,1],["rate",30,90,1],["rate",30,1000,1],["rate",35,70,3],["rate",35,75,3],["rate",35,85,1],["rate",39,78,1],["rate",40,70,9],["rate",40,75,3],["rate",40,80,2],["rate",40,90,4],["rate",40,100,5],["rate",40,120,2],["rate",40,125,20],["rate",40,140,18],["rate",40,150,1],["rate",40,200,1],["rate",42,78,4],["rate",45,70,2],["rate",45,75,1],["rate",45,80,4],["rate",50,70,48],["rate",50,75,4],["rate",50,80,12],["rate",50,90,15],["rate",50,100,26],["rate",50,111,1],["rate",50,120,4],["rate",50,125,1],["rate",50,140,1],["rate",50,150,5],["rate",50,170,1],["rate",50,190,1],["rate",50,200,4],["rate",54,111,1],["rate",55,70,1],["rate",55,75,3],["rate",55,80,6],["rate",55,85,1],["rate",55,95,1],["rate",55,100,6],["rate",55,120,2],["rate",55,135,1],["rate",56,77,1],["rate",60,70,21],["rate",60,75,5],["rate",60,80,31],["rate",60,85,10],["rate",60,90,16],["rate",60,95,4],["rate",60,100,31],["rate",60,105,7],["rate",60,110,4],["rate",60,120,44],["rate",60,125,1],["rate",60,130,2],["rate",60,150,2],["rate",60,180,2],["rate",61,77,4],["rate",64,75,1],["rate",65,70,2],["rate",65,75,7],["rate",65,85,3],["rate",65,90,2],["rate",65,95,3],["rate",65,100,1],["rate",65,105,1],["rate",65,115,3],["rate",65,120,7],["rate",65,135,1],["rate",66,84,1],["rate",68,72,2],["rate",68,80,1],["rate",69,118,1],["rate",70,70,96],["rate",70,75,4],["rate",70,80,9],["rate",70,84,1],["rate",70,85,11],["rate",70,90,26],["rate",70,93,1],["rate",70,95,8],["rate",70,100,34],["rate",70,105,7],["rate",70,110,19],["rate",70,115,2],["rate",70,120,3],["rate",70,125,2],["rate",70,130,2],["rate",70,150,3],["rate",70,170,1],["rate",70,180,1],["rate",73,73,1],["rate",75,75,40],["rate",75,85,2],["rate",75,90,2],["rate",75,100,3],["rate",75,110,2],["rate",75,120,1],["rate",75,125,3],["rate",75,130,1],["rate",75,180,1],["rate",77,77,1],["rate",77,81,1],["rate",77,98,2],["rate",80,80,78],["rate",80,85,1],["rate",80,90,8],["rate",80,95,2],["rate",80,100,9],["rate",80,105,2],["rate",80,110,18],["rate",80,115,2],["rate",80,120,71],["rate",80,125,3],["rate",80,130,14],["rate",80,150,16],["rate",80,160,22],["rate",80,170,27],["rate",80,180,23],["rate",80,250,6],["rate",83,105,1],["rate",84,84,8],["rate",85,85,20],["rate",85,95,1],["rate",85,100,5],["rate",85,105,1],["rate",85,125,1],["rate",85,130,1],["rate",85,145,1],["rate",85,150,1],["rate",85,160,1],["rate",85,165,1],["rate",88,88,3],["rate",90,90,25],["rate",90,100,7],["rate",90,105,1],["rate",90,110,11],["rate",90,120,23],["rate",90,125,1],["rate",90,130,6],["rate",90,135,1],["rate",90,140,4],["rate",90,150,10],["rate",90,155,2],["rate",90,160,1],["rate",90,170,16],["rate",90,175,1],["rate",90,200,2],["rate",92,92,1],["rate",92.5,92.5,1],["rate",93,93,1],["rate",94,119,1],["rate",95,95,14],["rate",95,120,1],["rate",95,125,2],["rate",95,140,1],["rate",95,145,1],["rate",95,170,1],["rate",98,98,1],["rate",100,100,127],["rate",100,110,1],["rate",100,115,1],["rate",100,120,20],["rate",100,125,9],["rate",100,130,21],["rate",100,135,1],["rate",100,140,1],["rate",100,150,34],["rate",100,155,1],["rate",100,160,3],["rate",100,170,7],["rate",100,175,2],["rate",100,200,18],["rate",100,250,1],["rate",100,300,4],["rate",100,400,1],["rate",105,105,9],["rate",105,140,2],["rate",105,190,1],["rate",105,200,1],["rate",108,108,1],["rate",110,110,4],["rate",110,125,2],["rate",110,130,2],["rate",110,140,13],["rate",110,150,3],["rate",110,195,1],["rate",110,300,1],["rate",113,113,4],["rate",115,115,23],["rate",115,150,4],["rate",115,175,1],["rate",120,120,20],["rate",120,140,4],["rate",120,150,15],["rate",120,170,3],["rate",120,175,2],["rate",120,180,2],["rate",120,185,1],["rate",120,200,4],["rate",120,250,1],["rate",121,121,2],["rate",125,125,15],["rate",125,150,1],["rate",125,165,1],["rate",125,175,2],["rate",125,190,1],["rate",125,225,3],["rate",130,130,7],["rate",130,140,1],["rate",130,155,1],["rate",130,160,1],["rate",130,170,4],["rate",130,175,1],["rate",130,180,4],["rate",130,195,1],["rate",130,200,1],["rate",130,210,1],["rate",135,135,9],["rate",135,205,2],["rate",138,138,1],["rate",140,140,3],["rate",140,185,2],["rate",140,190,1],["rate",140,200,3],["rate",140,210,1],["rate",140,215,1],["rate",145,220,2],["rate",150,150,30],["rate",150,160,1],["rate",150,170,2],["rate",150,175,26],["rate",150,180,2],["rate",150,190,1],["rate",150,200,21],["rate",150,220,2],["rate",150,225,2],["rate",150,230,2],["rate",150,250,5],["rate",150,300,1],["rate",151,151,1],["rate",151,196,1],["rate",158,158,1],["rate",160,160,1],["rate",160,180,1],["rate",160,200,1],["rate",160,210,11],["rate",160,240,2],["rate",160,245,1],["rate",162,162,1],["rate",165,250,1],["rate",170,170,3],["rate",170,190,2],["rate",170,220,12],["rate",175,175,6],["rate",175,200,1],["rate",175,275,1],["rate",180,180,4],["rate",180,230,11],["rate",180,235,1],["rate",180,275,1],["rate",190,240,10],["rate",200,200,14],["rate",200,250,12],["rate",200,300,1],["rate",200,400,3],["rate",210,210,2],["rate",210,270,1],["rate",225,225,1],["rate",225,250,1],["rate",240,280,3],["rate",245,280,1],["rate",250,250,2],["rate",250,300,1],["rate",250,350,1],["rate",270,270,2],["rate",300,300,3],["rate",300,350,1],["rate",350,350,3]];
function compute(bins,n){let out={send:0,band:0,cap:0,under:0,eq:0,eur:0};for(const [g,l,h,c] of bins){let k=g==="eq"||g==="eur"?g:h<n?"under":g==="cap"?"cap":l>=n?"send":"band";out[k]+=c;}return out}
const by=id=>document.getElementById(id);
const show=(id,x)=>{by(id).textContent=String(x)};
const fmt=n=>n.toLocaleString("en-US");
const cut=by("cut");
const valid=n=>Number.isInteger(n)&&n>=70&&n<=350;
function read() {
    const m=/^#hour\/(\d{2,3})$/.exec(location.hash);
    return m&&valid(+m[1])?+m[1]:null;
}
let current=70;
function change(n,save=false){
    if (!valid(n)) return;
    current=n;
    cut.removeAttribute('aria-invalid');show('hint','');
    const counts=compute(totals,n);
    const more=counts.band+counts.cap;
    for(const [key,num] of Object.entries(counts))show(key,fmt(num));
    show("strict",fmt(counts.send));show("broad",fmt(counts.send+more));
    show("percent",(100*counts.send/2201).toFixed(1)+'%');
    by('ratio').value=counts.send;
    document.querySelectorAll('[data-rate]').forEach(x=>{x.textContent='$'+n});
    show('paychoice',n);
    show('explain','The wider alert adds '+fmt(more)+' listings. Their pay starts lower or the advert gives only a maximum.');
    document.querySelectorAll('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.cut===n)));
    if(save){try{history.replaceState(null,"","#hour/"+n)}catch{}}
    by('direct').value=location.origin+location.pathname+'#hour/'+n;
    by('plain').hidden=true;show('feedback','');
}
function restore(){
    const n=read();
    cut.value=n||70;change(n||70);
    if(n) by('check').scrollIntoView();
}
cut.addEventListener('input',()=>{
    if(!valid(cut.valueAsNumber)||!/^\d{2,3}$/.test(cut.value)){
        cut.setAttribute('aria-invalid','true');show('hint','Enter a whole number from 70 to 350. Still showing $'+current+'.');return;
    }
    change(cut.valueAsNumber,true);
});
cut.addEventListener('change',()=>{if(cut.hasAttribute('aria-invalid')){cut.value=current;change(current)}});
document.querySelectorAll('[data-cut]').forEach(b=>b.addEventListener('click',()=>{cut.value=b.dataset.cut;change(+cut.value,true)}));
by('share').addEventListener('click',async ()=>{
    const val=by('direct').value;
    by('plain').hidden=false;
    try{await navigator.clipboard.writeText(val);if(by('direct').value===val)show('feedback','Link copied.')}catch{by('direct').focus();by('direct').select();show('feedback','Select and copy the link below.')}
});
by('direct').addEventListener('focus',()=>by('direct').select());
document.querySelector('.controls').hidden=false;document.querySelector('.extras').hidden=false;
restore();window.addEventListener('hashchange',()=>{if(read())restore()});
})();
