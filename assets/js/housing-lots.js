(() => {
  const panel = document.getElementById('damp-and-mould');
  if (!panel) return;
  const lots = [...panel.querySelectorAll('input[name="lot"]')];
  const total = panel.querySelector('#region-total');
  const gbp = new Intl.NumberFormat('en-GB', {
    style: 'currency', currency: 'GBP', maximumFractionDigits: 0
  });
  const calculate = () => {
    const chosen = lots.filter(check => check.checked);
    const sum = chosen.reduce((v, check) => v + Number(check.value), 0);
    total.textContent = chosen.length
      ? gbp.format(sum) + ' estimated across ' + chosen.length
        + (chosen.length === 1 ? ' region' : ' regions') + ' before VAT'
      : 'Choose at least one region to see the estimate.';
  };
  lots.forEach(box => {
    box.hidden = false;
    box.addEventListener('change', calculate);
  });
  panel.querySelector('#home-tip').hidden = false;
  total.hidden = false;
  calculate();
  const copy = panel.querySelector('#housing-copy');
  const message = panel.querySelector('#housing-status');
  const input = panel.querySelector('#housing-input');
  if (!navigator.clipboard?.writeText) return;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(input.textContent.trim());
      message.textContent = 'Copied. Open Apify and paste into the JSON input.';
    } catch {
      panel.querySelector('#housing-details').open = true;
      message.textContent = 'Select the search text above and copy it manually.';
    }
  });
})();
