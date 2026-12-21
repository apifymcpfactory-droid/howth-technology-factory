(() => {
  const box = document.querySelector('[data-check-xml]');
  if (!box) return;
  const actions = box.querySelector('.sample-choice');
  const results = box.querySelector('.sample-outcome');
  function el(tag, text, cls) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  async function start() {
    // Read one public fixture. Never follow links, import jobs or inspect a visitor's data.
    const response = await fetch('/assets/ultimate-jobs/examples/jboard.xml', { credentials: 'omit', redirect: 'error' });
    if (!response.ok) return;
    const data = await response.text();
    if (data.length > 12000 || /<!DOCTYPE|<!ENTITY/i.test(data)) return;
    const parsed = new DOMParser().parseFromString(data, 'application/xml');
    const feed = parsed.documentElement;
    if (feed.localName !== 'review' || feed.getAttribute('completeFeed') !== 'false' || feed.getAttribute('expireMissing') !== 'false') return;
    const jobs = [...feed.querySelectorAll('job')].map(row => {
      const field = key => row.querySelector(key)?.textContent.trim();
      return { id: field('id'), title: field('title'), url: field('apply_link') };
    });
    if (jobs.map(j => j.id + '-' + j.title).join('|') !== 'C01-Cook|C02-Cook|C03-Receptionist' ||
        jobs.some(j => j.url !== 'https://example.invalid/apply/' + j.id)) return;
    const buttons = [...actions.querySelectorAll('button')];
    const reason = {
      title: 'The weekend Cook replaces the weekday Cook in this title-only test. Use job IDs to keep both.',
      id: 'C01 and C02 keep their own places. Both cooks are still here. Now check the application links.',
      apply: 'All three links point to example.invalid, a made-up site. Stop here. On a real feed, check that each link opens the right vacancy.'
    };
    function show(rule) {
      const checking = rule === 'apply';
      const last = checking ? null : new Map(jobs.map(job => [job[rule], job.id]));
      const include = job => checking ? !job.url.startsWith('https://example.invalid/') : last.get(job[rule]) === job.id;
      const count = jobs.filter(include).length;
      const heading = el('p');
      heading.append(el('b', checking ? count + ' of 3 ready to publish' : count + ' of 3 jobs kept'));
      const list = el('ul');
      for (const job of jobs) {
        const li = el('li');
        const label = el('span', job.title);
        const shift = { C01: 'Weekdays', C02: 'Weekends', C03: 'No end date' };
        label.append(el('small', job.id + ' · ' + shift[job.id]));
        const state = el('span', checking ? 'Hold' : include(job) ? 'Kept' : 'Replaced', 'state');
        if (!include(job)) state.setAttribute('data-held', '');
        li.append(label, state);
        list.append(li);
      }
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.rule === rule));
      results.replaceChildren(heading, list, el('p', reason[rule]));
    }
    for (const b of buttons) b.addEventListener('click', () => show(b.dataset.rule));
    show('title');
    actions.hidden = false;
  }
  start().catch(() => { /* Keep the printed result when the example is offline. */ });
})();
