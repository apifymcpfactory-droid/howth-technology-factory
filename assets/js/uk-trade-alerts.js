(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const items = Array.from(document.querySelectorAll('.hours li'));
  const radios = Array.from(document.querySelectorAll('#times input'));
  const trades = Array.from(document.querySelectorAll('.trades input'));
  const query = byId('query');
  const template = JSON.parse(query.textContent);
  const open = document.querySelector('.pair a');
  const url = open.href;
  const copy = byId('copy');
  const details = byId('payload');
  const reset = 'Opening Apify does not start a search.';
  const reasons = {
    9: 'At 09:00 the first five deadlines are three hours away.',
    12: 'At noon five deadlines have arrived. The next one is at 17:00.',
    16: 'At 16:00 the earliest remaining deadline is one hour away.',
    17: 'At 17:00 one deadline remains. It falls at 23:59.'
  };
  function updateTime() {
    const hour = Number(radios.find(t => t.checked).value);
    let late = 0;
    for (const item of items) {
      const past = Number(item.dataset.close) <= hour;
      item.classList.toggle('past', past);
      item.classList.toggle('future', !past);
      item.querySelector('.state').textContent = past ? 'Reached' : 'Ahead';
      if (past) late += Number(item.querySelector('strong').textContent);
    }
    byId('late').textContent = late + ' of 7';
    byId('reason').textContent = reasons[hour];
  }
  let version = 0;
  function refresh() {
    ++version;
    const products = trades.filter(el => el.checked).map(el => el.value);
    const valid = products.length > 0;
    byId('selection').textContent = !valid ? 'Select at least one trade to prepare a search.' :
      products.length === trades.length ? 'All five terms selected. This is the search we tested.' :
      (products.length === 1 ? 'One term selected.' : products.length + ' terms selected.') + ' The search has changed. Copy it again.';
    query.textContent = valid ? JSON.stringify({...template, products}, null, 2) : 'Select a trade to see the JSON.';
    byId('ack').textContent = valid ? reset : 'Choose a trade first.';
    copy.disabled = !valid;
    copy.textContent = '1. Copy search';
    if (valid) {
      open.href = url;
      open.removeAttribute('aria-disabled');
    } else {
      open.removeAttribute('href');
      open.setAttribute('aria-disabled','true');
    }
  }
  function selectText() {
    details.open = true;
    const selected = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(query);
    if (selected) {
      selected.removeAllRanges();
      selected.addRange(range);
    }
    byId('ack').textContent = 'Select the JSON below and copy it on your device.';
  }
  copy.addEventListener('click', async () => {
    if (copy.disabled) return;
    const actionVersion = version;
    try {
      await navigator.clipboard.writeText(query.textContent);
      if (actionVersion !== version) return;
      byId('ack').textContent = 'Copied. Open Apify and paste into Input → JSON.';
      copy.textContent = 'Copied ✓';
    } catch {
      if (actionVersion === version) selectText();
    }
  });
  radios.forEach(el => el.addEventListener('change', updateTime));
  trades.forEach(el => el.addEventListener('change', refresh));
  const evidence = byId('evidence');
  const showSource = () => { if (location.hash === '#evidence') evidence.open = true; };
  window.addEventListener('hashchange', showSource);
  document.querySelector('a[href="#evidence"]').addEventListener('click',() => { evidence.open = true; });
  byId("times").disabled = false;
  document.querySelector(".trades").disabled = false;
  showSource();
  updateTime();
  refresh();
  copy.hidden = false;
  details.open = false;
  const staff = byId('staffing');
  const staffInput = byId('staff-input');
  const staffButton = byId('copy-staff');
  const staffText = byId('staff-query');
  const staffAck = byId('staff-ack');
  staffInput.open = false;
  staff.open = location.hash === '#staffing';
  window.addEventListener('hashchange', () => {
    if (location.hash === '#staffing') staff.open = true;
  });
  staffButton.hidden = false;
  staffButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(staffText.textContent);
      staffAck.textContent = 'Staffing search copied. Paste into Input → JSON on Apify.';
      staffButton.textContent = 'Copied ✓';
    } catch {
      staffInput.open = true;
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(staffText);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      staffAck.textContent = 'Copy the JSON shown below and paste it into Apify.';
    }
  });
})();
