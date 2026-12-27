(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const {sources,all,pairs} = JSON.parse(by('stats').textContent);
  const select = [by('left'),by('right')];
  const which = name => sources.findIndex(s => s.slug === name);
  const start = [0,13];
  let current = [...start], active = null;
  const setText = (id,text) => { by(id).textContent = text; };
  const pairKey = ([i,j]) => i === -1 ? 'all' : sources[i].slug + '/' + sources[j].slug;
  const read = key => {
    if (key === 'all') return [-1,-1];
    const p = key.split('/').map(which);
    if (p.length !== 2 || p[0] === p[1] || p.includes(-1)) return [...start];
    return p;
  };
  const page = document.querySelector('link[rel=canonical]').href;
  const plural = (n,one,many) => n === 1 ? one : many;
  const presets = Array.from(document.querySelectorAll('button[data-choice]'));
  function credit(line,link,label) {
    const a = document.createElement('a');
    a.href = link;
    a.textContent = label;
    line.appendChild(a);
  }
  function show(next,jump=false) {
    const [i,j] = next, allBoards = i < 0;
    const match = allBoards ? all : pairs.find(r => (r.i===i && r.j===j) || (r.j===i && r.i===j));
    if (!match) return;
    current = next;
    active = match;
    const {n,refs,u,title,days,collide,repeated,stamps} = match;
    const code = pairKey(current);
    const line = by('source-line');
    line.replaceChildren();
    select.forEach((s,z) => {s.value = allBoards ? '' : sources[next[z]].slug;});
    for (const p of presets) p.setAttribute('aria-pressed',String(p.dataset.choice === code || p.dataset.choice === pairKey([j,i])));
    setText('sample', n + ' ADVERTS ACROSS ' + (allBoards ? '20 BOARDS' : 'TWO BOARDS'));
    if (allBoards) {
      setText('pair','All 20 specialist boards');
      line.append('Jobs from ');
      credit(line,'https://futuretechjobs.co.uk/partners','Future Tech Jobs');
      line.append('. ');
      credit(line,'#sources','See all 20 sources');
    } else {
      setText('pair',sources[i].short + ' + ' + sources[j].short);
      line.append('Jobs from ');
      credit(line,sources[i].base,sources[i].name);
      line.append(' (' + sources[i].n + ') and ');
      credit(line,sources[j].base,sources[j].name);
      line.append(' (' + sources[j].n + '). ');
      credit(line,'#sources','Source notes');
    }
    for (const [k,v] of Object.entries({u,refs,title})) {
      setText(k,String(v));by('bar-'+k).style.width=(100*v/u).toFixed(2)+'%';
    }
    setText('note',repeated ? 'Check '+repeated+' shared '+plural(repeated,'reference','references') : 'No shared references in this sample');
    setText('dates',repeated ?
      (days ? days+' '+plural(days,'reference has','references have')+' different expiry dates in UTC.' :
        stamps ? 'The calendar dates agree, although some expiry times differ.' : 'The published expiry times agree for each shared reference.') :
      'A reference can change between sites. Check the original application page before you count two openings.');
    setText('names',collide ? collide+' employer and title '+plural(collide,'combination has','combinations have')+' more than one reference.' :
      'Each employer and title combination points to one reference here. That may change on the next import.');
    by('manual').hidden=true;setText('copied','');
    if (jump) by('compare').scrollIntoView({block:'start'});
  }
  function commit(value) {
    const key=pairKey(value);
    history.replaceState(null,'','#feeds/'+key);
    show(value);
  }
  select.forEach((s,z)=>s.addEventListener('change',()=>{
    const chosen=which(s.value);
    if (chosen<0) return;
    const first=current[0]<0?[...start]:[...current];
    if (first[1-z]===chosen) first[1-z]=first[z];
    first[z]=chosen;
    commit(first);
  }));
  presets.forEach(p=>p.addEventListener('click',()=>commit(read(p.dataset.choice))));
  function restore() {
    const h=window.location.hash;
    if (h.startsWith('#feeds/')) show(read(h.slice(7)),true);
    else if (!active) show([...start]);
  }
  async function copy(short) {
    const link=page+'#feeds/'+pairKey(current);
    const {u,refs,title,repeated,days,collide}=active;
    const names=current[0]<0?'20 specialist boards':current.map(i=>sources[i].name).join(' + ');
    const text=short ? link : [
      names+' | 27 December 2026',
      u+' links, '+refs+' job references, '+title+' employer and title combinations.',
      'References on more than one board — '+repeated+'. Of those, '+days+' had different expiry dates in UTC.',
      'Employer and title combinations with several references — '+collide+'.',
      'These counts cannot establish how many vacancies are open.',
      'Jobs from Future Tech Jobs. https://futuretechjobs.co.uk/partners',
      'Source data under CC BY 4.0. https://creativecommons.org/licenses/by/4.0/',
      'Counts by Howth Technology Factory. Method and board credits at '+link
    ].join('\n');
    const manual=by('manual');
    manual.hidden=true;
    try {
      await navigator.clipboard.writeText(text);
      setText('copied',short?'Link copied.':'Figures, source and link copied.');
    } catch {
      manual.value=text;manual.hidden=false;manual.focus();manual.select();
      setText('copied','Select Copy to save this text.');
    }
  }
  by('copy').addEventListener('click',()=>copy(false));
  by('share').addEventListener('click',()=>copy(true));
  window.addEventListener('hashchange',restore);
  restore();
})();
