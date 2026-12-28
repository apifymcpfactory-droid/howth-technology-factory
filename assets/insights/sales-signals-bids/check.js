'use strict';
(() => {
  const panel = document.querySelector('#deadline');
  const get = id => document.getElementById(id);
  const notices = Array.from(get('ledger').children);
  const controls = panel.querySelectorAll('input[name="days"]');
  const words = JSON.parse(get('labels').textContent);
  const counts = Array.from(panel.querySelectorAll('[data-result]'));
  // Keep the live search consistent with the minimum in the example.
  const runner = get('bid-run');
  const searchLinks = runner ? Array.from(document.querySelectorAll('a[data-bid-search]'), link => ({
    link, href: link.getAttribute('href'), label: link.querySelector('.bid-label').textContent
  })) : [];
  function setSearch(min) {
    if (!runner) return;
    const custom = min !== 7;
    const format = key => runner.dataset[key].replace('{n}', String(min));
    const input = {
      mode: 'signals', days: 90, focus: 'requests', products: ['software'],
      minLeadDays: min, relevance: 'title', limit: 25
    };
    runner.hidden = !custom;
    get('bid-seven').hidden = custom;
    for (const {link,href,label} of searchLinks) {
      link.setAttribute('href', custom ? '#bid-run' : href);
      link.querySelector('.bid-label').textContent = custom ? format('go') : label;
      link.querySelector('[aria-hidden]').textContent = custom ? '↓' : '↗';
    }
    get('bid-heading').textContent = format('title');
    get('bid-copy').textContent = format('copy');
    get('bid-value').textContent = JSON.stringify(input, null, 2);
    get('bid-feedback').textContent = '';
    get('bid-settings').open = false;
    const open = get('bid-open');
    const url = new URL(open.href);
    const tag = runner.dataset.tag + min + 'd';
    url.searchParams.set('utm_content', tag);
    open.dataset.postId = tag;
    open.href = url.href;
  }
  if (runner) get('bid-copy').addEventListener('click', async () => {
    const value = get('bid-value').textContent;
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch { /* The same settings remain available for manual copy. */ }
    if (get('bid-value').textContent !== value) return;
    get('bid-feedback').textContent = copied ? runner.dataset.ok : runner.dataset.manual;
    if (!copied) get('bid-settings').open = true;
  });
  function update() {
    const checked = panel.querySelector('input:checked');
    const min = Number(checked.value);
    setSearch(min);
    let kept = 0, ids = 0;
    for (const n of notices) {
      const enough = Number(n.dataset.days) >= min;
      n.classList.toggle('late', !enough);
      if (enough) {kept++; ids+=n.hasAttribute('data-id') ? 1 : 0}
    }
    counts[0].textContent = String(kept);
    counts[1].textContent = String(ids);
    get('finding').textContent = words.effect[Array.from(controls).indexOf(checked)];
  }
  controls.forEach(el => el.addEventListener('change', update));
  panel.querySelector('fieldset').hidden = false;
  update();
  document.querySelectorAll('.practice').forEach((row) => {
    row.querySelector('.options').hidden = false;
    const buttons = row.querySelectorAll('button');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const choice of buttons) choice.setAttribute('aria-pressed',String(choice===button));
        const right = button.dataset.choice === row.dataset.solution;
        const reason = words.why[Number(row.dataset.solution)];
        const answer = row.querySelector('.answer');
        answer.dataset.state=right?'match':'review';
        answer.textContent = (right?words.yes:words.no) + ' ' + reason;
      });
    }
  });
})();
