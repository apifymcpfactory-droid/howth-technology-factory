(() => {
  const count = ['ut-briefs','ut-reviews'].map(id => document.getElementById(id));
  const result = document.getElementById('ut-total');
  const update = () => {
    const [expanded, classic] = count.map(el => el.valueAsNumber);
    if (![expanded, classic].every(n => Number.isInteger(n) && n >= 0 && n <= 1000000)) {
      result.textContent = 'Enter a whole number from 0 to 1,000,000 in each box.';
      return;
    }
    const halfCents = 4 * expanded + classic;
    const cost = (halfCents / 200).toFixed(halfCents % 2 ? 3 : 2);
    result.textContent = 'US$' + cost + ' in app fees';
  };
  count.forEach(el => el.addEventListener('input', update));
  update();
})();
