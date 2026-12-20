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
  // This is a fixed example for one saved board. Never send inputs to a service.
  function showMonth() {
    const field = by('fresh-per-day');
    if (!field) return;
    const daily = field.valueAsNumber;
    const valid = /^\d{1,3}$/.test(field.value) && daily >= 0 && daily <= 500 && Number.isInteger(daily);
    field.setAttribute('aria-invalid', String(!valid));
    by('daily-error').hidden = valid;
    by('daily-result').hidden = !valid;
    by('day-hint').hidden = !valid;
    for (const button of by('daily-controls').querySelectorAll('[data-fresh]')) {
      button.setAttribute('aria-pressed', String(valid && daily === Number(button.dataset.fresh)));
    }
    if (!valid) return;
    const jobs = n => display(n) + (n === 1 ? ' new job' : ' new jobs');
    const repeats = 500 - daily;
    const billable = Math.min(daily * 30, 5000);
    const afterCap = daily * 30 - billable;
    const fullDays = daily ? Math.floor(billable / daily) : 30;
    const partial = billable - fullDays * daily;
    by('day-split').textContent = jobs(daily) + ' and ' + display(repeats) + (repeats === 1 ? ' repeat' : ' repeats') + ' each morning.';
    by('fee-for-month').textContent = fee(billable);
    by('month-total').textContent = !daily ? 'The board recognises every advert. No new job fees.' :
      jobs(billable) + ' at $0.90 per 1,000.';
    let limitText;
    if (!afterCap) {
      limitText = 'All 30 days fit. You would have ' + fee(5000 - billable) + ' left of your $4.50 limit.';
    } else {
      const stop = partial ? jobs(partial) + (partial === 1 ? ' fits on day ' : ' fit on day ') + (fullDays + 1) + ' before the limit stops new additions.' :
        'New additions stop after day ' + fullDays + '.';
      limitText = stop + ' To cover all ' + jobs(daily * 30) + ', you would need ' + fee(daily * 30) + ' in job fees. Set your limit before the month starts.';
    }
    by('month-limit').textContent = limitText;
    const strip = by('day-strip');
    strip.replaceChildren();
    for (let i = 0; i < 30; i++) {
      const day = document.createElement('i');
      if (i >= fullDays) day.className = i === fullDays && partial ? 'partial' : 'stopped';
      strip.appendChild(day);
    }
    strip.hidden = false;
  }
  if (by('fresh-per-day')) {
    const field = by('fresh-per-day');
    field.addEventListener('input', showMonth);
    for (const preset of by('daily-controls').querySelectorAll('[data-fresh]')) {
      preset.addEventListener('click', () => {field.value = preset.dataset.fresh; showMonth()});
    }
    by('daily-controls').hidden = false;
    showMonth();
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
