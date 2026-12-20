// No input, search or fee estimate is sent to the server.
(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const number = by('job-count'), estimate = by('estimate'), note = by('fee-units'), error = by('fee-error');
  const buttons = Array.from(by('choices').querySelectorAll('button'));
  const fee = n => {
    const digits = String(n * 9).padStart(5, '0');
    return '$' + digits.slice(0, -4) + '.' + digits.slice(-4, -2) + digits.slice(-2).replace(/0+$/, '');
  };
  const display = n => n.toLocaleString('en-US');
  function calculate() {
    const value = number.value.trim();
    const count = /^(\d{1,4}|\d,\d{3})$/.test(value) ? Number(value.replace(',', '')) : NaN;
    const valid = Number.isSafeInteger(count) && count >= 0 && count <= 5000;
    for (const b of buttons) b.classList.toggle('picked', valid && Number(b.dataset.amount) === count);
    error.hidden = valid;
    number.setAttribute('aria-invalid', valid ? 'false' : 'true');
    estimate.textContent = valid ? fee(count) : '—';
    if (!valid) {note.textContent = '';return}
    const runs = Math.ceil(count / 500);
    note.textContent = count === 0 ? 'No new jobs means no new job fees on this board.' :
      'You need at least ' + (runs === 1 ? 'one update' : display(runs) + ' updates') + ' for ' + display(count) + (count === 1 ? ' new job.' : ' new jobs.');
  }
  number.addEventListener('input', calculate);
  for (const b of buttons) b.addEventListener('click', () => {number.value = b.dataset.amount;calculate()});
  by('choices').hidden = false;
  calculate();

  const search = by('lookup'), clear = by('clear'), counter = by('matches'), empty = document.querySelector('.empty');
  const asText = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u2019']/g,'').replace(/(\d),(\d)/g,'$1$2').replace(/[-_/]/g, ' ');
  const groups = Array.from(document.querySelectorAll('section.subject'), g => ({
    node: g,
    entries: Array.from(g.querySelectorAll('details'), d => {
      const title = d.querySelector('summary').textContent;
      const keywords = d.dataset.terms + ' ' + g.querySelector('h2').textContent;
      return {node: d, text: asText([title,keywords,d.querySelector('.answer').textContent].join(' ')),title: asText(title+' '+d.dataset.terms)}
    })
  }));
  function filter() {
    const words = asText(search.value.trim()).split(/\s+/).filter(Boolean);
    let shown = 0;
    const first = [];
    for (const group of groups) {
      let count = 0;
      for (const item of group.entries) {
        const match = words.every(w => item.text.includes(w));
        item.node.hidden = !match;
        if (match) {count++;shown++;first.push(item)}
        if (words.length) item.node.open=false;
      }
      group.node.hidden = count===0;
    }
    empty.hidden = shown>0;
    clear.hidden = !search.value;
    counter.textContent = words.length ? (shown ? shown + (shown === 1 ? ' answer' : ' answers') : 'No matches in this guide') : '';
    if (words.length && shown===1) first[0].node.open=true;
  }
  function reset() {search.value = '';filter()}
  function clearSearch() {reset();search.focus()}
  function showAnchor() {
    const id=location.hash.slice(1);
    if (!/^[\w-]{1,60}$/.test(id))return;
    const dest=by(id);
    if (!dest)return;
    if (search.value && id!=='find')reset();
    if (dest.tagName==='DETAILS') dest.open=true;
    if (id==='find')search.focus({preventScroll:true});
    requestAnimationFrame(()=>dest.scrollIntoView({block:'start'}));
  }
  by('find').hidden=false;
  search.addEventListener('input',filter);
  search.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();clearSearch()}});
  clear.addEventListener('click',clearSearch);
  by('all').addEventListener('click',clearSearch);
  window.addEventListener('hashchange',showAnchor);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a&&a.hash===location.hash)showAnchor();
  });
  showAnchor();
  // Code stays visible and selectable when clipboard support is missing.
  if (navigator.clipboard && typeof navigator.clipboard.writeText==='function') {
    for (const snippet of document.querySelectorAll('.answer pre > code')) {
      const copy=document.createElement('button');
      copy.type='button';copy.className='copy';copy.textContent='Copy example';
      copy.addEventListener('click',async ()=>{
        try {await navigator.clipboard.writeText(snippet.textContent);copy.textContent='Copied'}
        catch {copy.textContent='Select the example and copy it'}
        setTimeout(()=>copy.textContent='Copy example',3500);
      });
      snippet.parentElement.before(copy);
    }
  }
})();
