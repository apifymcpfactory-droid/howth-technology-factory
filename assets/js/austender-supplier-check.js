(() => {
  'use strict';
  const id = key => document.getElementById(key);
  const keys = id('keys');
  const sample = id('compare');
  const price = id('qty');
  const awards = Array.from(sample.querySelectorAll('.award a'), a => a.href);
  function choose() {
    const split = keys.querySelector(':checked').value === 'ref';
    const count = split ? new Set(awards).size : 1;
    sample.classList.toggle('separate', split);
    id('groups').textContent = count + (count === 1 ? ' group' : ' groups');
    id('consequence').textContent = split ? 'Each award keeps its own supplier.' : 'A one-row import would lose a supplier.';
  }
  function calculate() {
    id('subtotal').textContent = 'US$' + (Number(price.value) / 100).toFixed(2);
  }
  const contact = id('supplier-enquiry');
  const draft = contact && contact.getAttribute('href');
  function addEstimate() {
    if (!draft) return;
    contact.setAttribute('href', draft.replace('about%20____%20billable', 'about%20' + encodeURIComponent(price.value) + '%20billable'));
  }
  price.addEventListener('change', addEstimate);
  addEstimate();
  keys.addEventListener('change', choose);
  price.addEventListener('change', calculate);
  choose();
  calculate();
  keys.hidden = false;
  id('meter').hidden = false;
  // Counts from one 25-row export with a fixed set of references. No network request.
  const horizon = id('horizon');
  if (horizon) {
    const totals = {5:[0,1], 30:[1,1], 60:[2,2], 90:[4,4]};
    function review() {
      const days = horizon.querySelector(':checked').value;
      const [before, now] = totals[days];
      const added = now - before;
      id('movement').textContent = days + '-day window · ' + before +
        (before === 1 ? ' award' : ' awards') + ' on 25 Dec → ' + now + ' on 26 Dec';
      id('reminder').textContent = added + (added === 1 ? ' new review' : ' new reviews');
      id('handover').textContent = added
        ? 'CN4298260 moved from 6 to 5 days left. Check for an extension before changing the account.'
        : 'CN4298260 was already in this window. No further awards entered it on 26 December.';
    }
    horizon.addEventListener('change', review);
    review();
    horizon.hidden = false;
  }
})();

(() => {
  const button = document.getElementById('au-copy');
  if (!button || !navigator.clipboard || !navigator.clipboard.writeText) return;
  const status = document.getElementById('au-copy-status');
  const input = document.getElementById('au-input');
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(input.textContent);
      status.textContent = 'Copied. Open Apify and paste into Input → JSON.';
    } catch {
      document.getElementById('au-settings').open = true;
      status.textContent = 'Select the settings below and copy them manually.';
    }
  });
})();
