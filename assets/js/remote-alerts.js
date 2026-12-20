(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const board=el('case');
 const deck=[...document.querySelectorAll('#key li')].map(entry=>({
   id:entry.dataset.ref, title:entry.querySelector('h3').textContent, line:entry.querySelector('p').textContent,
   answer:+entry.dataset.answer, why:entry.querySelector('span').textContent, call:entry.querySelector('b').textContent
 }));
 const picks=[...document.querySelectorAll('#choices button')];
 const ui=JSON.parse(el('terms').textContent);
 let cursor=0,score=0,locked=false;
 const show=(focus=false)=>{
    locked=false;
    const job=deck[cursor];
    el('title').textContent=job.title;
    el('text').textContent=job.line;
    el('ref').textContent=job.id;
    el('where').textContent=ui.progress+' '+(cursor+1)+' '+ui.of+' '+deck.length;
    el('prog').value=cursor+1;
    el('verdict').hidden=true;
    el('next').hidden=true;
    el('choices').hidden=false;
    el('final').hidden=true;
    board.hidden=false;
    if(focus) {
      el('title').focus({preventScroll:true});
      el('game').scrollIntoView({block:'start'});
    }
 };
 const answer=i=>{
    if(locked)return;
    const job=deck[cursor];
    locked=true;
    const right=i===job.answer;
    if(right)score++;
    el('judgement').textContent=right?ui.ok:ui.bad;
    el('answer').textContent=job.call;
    el('reason').textContent=job.why;
    el('verdict').hidden=false;
    el('choices').hidden=true;
    el('next').textContent=cursor===deck.length-1?ui.end:ui.go;
    el('next').hidden=false;
    el('answer').focus({preventScroll:true});
    const box=el('next').getBoundingClientRect();
    if(box.bottom>window.innerHeight-18)el('verdict').scrollIntoView({block:'center'});
 };
 picks.forEach((b,i)=>b.addEventListener('click',()=>answer(i)));
 el('next').addEventListener('click',()=>{
    if(!locked||cursor>=deck.length)return;
    cursor++;
    if(cursor<deck.length)return show(true);
    board.hidden=true;
    el('final').hidden=false;
    el('score').textContent=score+' '+ui.score;
    el('win').hidden=score!==deck.length;
    el('score').focus({preventScroll:true});
    el('game').scrollIntoView({block:'start'});
 });
 el('restart').addEventListener('click',()=>{score=0;cursor=0;show(true)});
 show();
})();