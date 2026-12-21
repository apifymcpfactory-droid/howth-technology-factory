// Public estimate only. No account data, app calls or scheduled actions.
(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const panel = by('job-fees');
  if (!panel) return;
  const first = by('uj-start');
  const daily = by('uj-daily');
  const linkButton = by('uj-fee-link');
  const textButton = by('uj-fee-text');
  const note = by('uj-fee-note');
  const error = by('uj-fee-error');
  const cap = by('uj-quote-full');
  const fallback = by('uj-fee-manual');
  const base = document.querySelector('link[rel="canonical"]').href;
  const display = count => count.toLocaleString('en-US');
  const jobs = count => display(count) + (count === 1 ? ' job' : ' jobs');
  const count = (value, limit) => {
    const s = value.trim();
    if (!/^(?:\d{1,4}|\d,\d{3})$/.test(s)) return null;
    const n = Number(s.replace(',', ''));
    return n <= limit ? n : null;
  };
  // Each job costs nine ten-thousandths of one dollar. Keep fractional cents.
  const fee = n => {
    const units = n * 9;
    const fraction = String(units % 10000).padStart(4,'0').replace(/0{1,2}$/,'');
    return '$' + Math.floor(units / 10000) + '.' + fraction;
  };
  const set = (id, value) => { by(id).textContent = value; };
  const noteText = 'Share these numbers. No sign-in or live run.';
  let quote = null;
  function refresh(badLink = false) {
    const a = count(first.value, 5000);
    const b = count(daily.value, 500);
    first.setAttribute('aria-invalid', String(a === null));
    daily.setAttribute('aria-invalid', String(b === null));
    fallback.hidden = true;
    fallback.value = '';
    quote = null;
    const valid = a !== null && b !== null;
    linkButton.disabled = textButton.disabled = !valid;
    error.hidden = valid;
    note.textContent = valid ? noteText : 'Enter both numbers to share an estimate.';
    if (!valid) {
      error.textContent = badLink ? 'This link has an invalid estimate. Enter your own numbers.' :
        a === null ? 'For day 1, use a whole number from 0 to 5,000.' :
        'For days 2 to 30, use a whole number from 0 to 500.';
      for (const id of ['uj-quote-total','uj-start-cost','uj-repeat-cost']) set(id, '—');
      set('uj-quote-volume', 'Waiting for two valid numbers');
      set('uj-start-label', 'First import');
      set('uj-repeat-label', 'Next 29 days');
      set('uj-quote-runs', '');
      cap.hidden = true;
      cap.textContent = '';
      return;
    }
    error.textContent = '';
    const later = 29 * b;
    const total = a + later;
    const runs = Math.ceil(a / 500);
    const runText = runs === 0 ? 'No first import in this estimate.' :
      'Allow at least ' + runs + (runs === 1 ? ' run' : ' runs') + ' for the first import.';
    const scope = runText + ' Each update can return up to 500 new or changed jobs.';
    const warning = total > 5000 ?
      'On day ' + (2 + Math.floor((5000 - a) / b)) + ' you would pass 5,000 listings if none closed. The full estimate only works if enough spaces open up.' : '';
    set('uj-quote-total', fee(total));
    set('uj-quote-volume', display(total) + (total === 1 ? ' new job' : ' new jobs') + ' at $0.90 per 1,000');
    set('uj-start-label', 'First import · ' + jobs(a));
    set('uj-start-cost', fee(a));
    set('uj-repeat-label', '29 days at ' + fee(b) + ' a day');
    set('uj-repeat-cost', fee(later));
    set('uj-quote-runs', scope);
    cap.textContent = warning;
    cap.hidden = !warning;
    const url = base + '#job-fees-' + a + '-' + b;
    const text = [
      'The Ultimate Jobs App | Job fees for the first 30 days',
      'First import of ' + jobs(a) + ' costs ' + fee(a) + '.',
      'Next 29 days with ' + jobs(b) + ' added each day cost ' + fee(later) + ' in total.',
      'Estimated job fees for ' + jobs(total) + ' come to ' + fee(total) + ' USD.',
      'This assumes new jobs on the same saved board, enough matches and enough space. A paid Apify plan costs extra.',
      scope, warning, 'Check or change these numbers at ' + url,
      'Review the current price at https://apify.com/apifmcpfactory/jobs-api-all-sources/pricing',
      'This is an estimate. No run or payment has been authorised.'
    ].filter(Boolean).join('\n');
    quote = { url, text };
  }
  async function copy(key) {
    if (!quote) return;
    const current = quote;
    try {
      await navigator.clipboard.writeText(current[key]);
      if (current === quote) note.textContent = key === 'url' ?
        'Link copied. It opens with your two numbers.' : 'Estimate copied with the price, limits and a link.';
    } catch {
      if (current !== quote) return;
      fallback.value = current[key];
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      note.textContent = 'The text is selected. Choose Copy on your device.';
    }
  }
  function applyLink() {
    if (!location.hash.startsWith('#job-fees-')) return;
    const match = /^#job-fees-(\d{1,4})-(\d{1,3})$/.exec(location.hash);
    const ok = match && count(match[1], 5000) !== null && count(match[2], 500) !== null;
    first.value = ok ? match[1] : '';
    daily.value = ok ? match[2] : '';
    refresh(!ok);
    if (ok) note.textContent = 'Shared estimate. Change either number to make it yours.';
    requestAnimationFrame(() => panel.scrollIntoView({block:'start',behavior:'instant'}));
  }
  for (const el of [first,daily]) {
    el.disabled = false;
    el.addEventListener('input', () => refresh());
  }
  linkButton.addEventListener('click', () => copy('url'));
  textButton.addEventListener('click', () => copy('text'));
  refresh();
  applyLink();
  window.addEventListener('hashchange',applyLink);
})();
