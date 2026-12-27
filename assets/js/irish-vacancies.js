(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const dataset = JSON.parse(byId('sectors').textContent);
  const find = key => dataset.find(x => x.key === key) || dataset.find(x => x.key === 'professional');
  const fmt = n => n.toLocaleString('en-IE');
  const link = item => document.querySelector('link[rel=canonical]').href + '#sector/' + item.key;
  const summary = item => {
    const delta = item.n[8] - item.n[7];
    const change = delta === 0 ? 'The same as a year earlier' : fmt(Math.abs(delta)) + (delta > 0 ? ' more' : ' fewer') + ' than a year earlier';
    const rate = i => item.rate[i].toFixed(1) + '%';
    const value = item.rate[8] - item.rate[7];
    const rates = value === 0 ? 'stayed at ' + rate(8) : (value > 0 ? 'rose' : 'fell') + ' from ' + rate(7) + ' to ' + rate(8);
    return { change, rates, name: item.key === 'all' ? 'All covered sectors (B to T)' : item.group };
  };
  function render(item) {
    const result = summary(item);
    byId('pick').value = item.key;
    const chart = byId('chart-download');
    if (chart) {
      chart.href = '/assets/insights/ireland/irish-vacancies-' + item.key + '.png';
      chart.textContent = item.key === 'all' ? 'Download the national chart (PNG)' : 'Download chart (PNG) · ' + item.label.replace(/¹$/, '');
      chart.setAttribute('aria-label', 'Download the chart for ' + result.name + ' as a PNG');
    }
    byId('label').textContent = result.name;
    byId('amount').textContent = fmt(item.n[8]);
    byId('diff').textContent = result.change;
    byId('series').textContent = fmt(item.n[7]) + ' in September 2025. The vacancy rate ' + result.rates + '.';
    byId('comparison').textContent = 'The previous quarter ended in June 2026 with an estimated ' + fmt(item.n[9]) + ' vacancies.';
    byId('prompt').textContent = item.question;
    byId('copied').textContent = '';
    byId('manual').hidden = true;
    const plot = byId('bars');
    plot.replaceChildren();
    const counts = item.n.slice(0, 9);
    const top = Math.max(...counts, 1);
    counts.forEach((v, i) => {
      const row = document.createElement('div');
      row.setAttribute('role','listitem');
      const year = document.createElement('span');
      year.textContent = String(2018+i);
      const chart = document.createElement('span');
      chart.setAttribute('aria-hidden','true');
      const bar = document.createElement('i');
      bar.style.width = (100*v/top).toFixed(3) + '%';
      chart.appendChild(bar);
      const count = document.createElement('span');
      count.textContent = fmt(v);
      row.append(year, chart, count);
      plot.appendChild(row);
    });
    document.querySelectorAll('a[data-sector]').forEach(a => {
      if (item.key === a.dataset.sector) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
  }
  function select(key, jump) {
    const item = find(key);
    render(item);
    if (jump) {
      byId('compare').scrollIntoView({block:'start'});
      byId('pick').focus({preventScroll:true});
    }
  }
  function change(key, jump) {
    history.replaceState(null, '', '#sector/' + find(key).key);
    select(key, jump);
  }
  function fromHash() {
    const hash = window.location.hash;
    if (hash.startsWith('#sector/')) select(hash.slice(8), true);
    else select('professional', false);
  }
  byId('pick').addEventListener('change', e => change(e.target.value, false));
  document.querySelectorAll('a[data-sector]').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    change(a.dataset.sector, true);
  }));
  async function copy(short) {
    const item = find(byId('pick').value);
    const {rates, name} = summary(item);
    const text = short ? link(item) : [
      'Ireland | ' + name,
      'The CSO estimates ' + fmt(item.n[8]) + ' vacancies at the end of September 2026, compared with ' + fmt(item.n[7]) + ' a year earlier. The vacancy rate ' + rates + '.',
      'Q3 2026 is preliminary. Source — CSO Ireland, EHQ59. https://data.cso.ie/table/EHQ59',
      'A question for an employer from Howth Technology Factory',
      item.question, link(item)
    ].join('\n');
    const manual = byId('manual');
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
      byId('copied').textContent = short ? 'Sector link copied.' : 'Figures, source and question copied.';
    } catch {
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
      byId('copied').textContent = 'Select Copy to save this text.';
    }
  }
  byId('copy').addEventListener('click', () => copy(false));
  byId('share').addEventListener('click', () => copy(true));
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
