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
  keys.addEventListener('change', choose);
  price.addEventListener('change', calculate);
  choose();
  calculate();
  keys.hidden = false;
  id('meter').hidden = false;
})();
