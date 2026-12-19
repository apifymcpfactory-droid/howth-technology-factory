// An educational model. Only the two fictional files embedded in the page are read.
(() => {
  const panel = document.querySelector('#compare');
  if (!panel) return;
  const form = panel.querySelector('fieldset');
  const results = panel.querySelector('[data-rows]');
  const total = panel.querySelector('[data-total]');
  const change = panel.querySelector('[data-change]');
  const note = panel.querySelector('[data-note]');
  const parser = new DOMParser();
  const files = Array.from(panel.querySelectorAll('pre[data-file]'), p => {
    const xml = parser.parseFromString(p.textContent, 'application/xml');
    return Array.from(xml.querySelectorAll('job'), row =>
      Object.fromEntries(Array.from(row.children, cell => [cell.localName, cell.textContent])));
  });
  if (files.length !== 2 || files[0].length !== 2 || files[1].length !== 3) return;
  const update = () => {
    const match = form.querySelector('input[type="radio"]:checked').value;
    const flip = form.querySelector('input[type="checkbox"]').checked;
    const entries = new Map();
    const [fri, mon] = files;
    const incoming = flip ? [...mon].reverse() : mon;
    for (const row of [...fri, ...incoming]) entries.set(row[match], row);
    const rows = [...entries.values()].sort((a,b) => a.jobId.localeCompare(b.jobId));
    const distinct = new Set(rows.map(r => r.jobId));
    const missing = mon.find(r => !distinct.has(r.jobId));
    const display = rows.map(r => {
      const row = document.createElement('li');
      const id = document.createElement('b'), title = document.createElement('strong');
      const hours = document.createElement('span'), status = document.createElement('em');
      const old = !mon.some(other => other.jobId === r.jobId && other.title === r.title);
      id.textContent = r.jobId;
      title.textContent = r.title;
      hours.textContent = r.employment;
      status.textContent = old ? 'Old title' : 'Current';
      if (old) row.className = 'old';
      row.append(id, title, hours, status);
      return row;
    });
    results.replaceChildren(...display);
    total.textContent = rows.length + ' adverts · ' + distinct.size + ' different job IDs';
    change.textContent = missing
      ? 'A41 appears twice. ' + missing.jobId + ' is missing.'
      : 'One advert for each vacancy.';
    note.textContent = missing
      ? 'The old assistant title stayed up. The ' + missing.employment.toLowerCase() +
        ' teaching post was overwritten. Choose Job ID to keep both teaching jobs.'
      : 'A41 keeps its place under the new title. A42 and A43 each have their own advert, in either order.';
    panel.dataset.match = match;
  };
  form.addEventListener('change', update);
  update();
  form.hidden = false;
})();
