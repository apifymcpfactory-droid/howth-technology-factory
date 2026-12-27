// Aggregate counts only. No individual listings or job IDs.
const names = ["sales","engineering","other","tech","health","manufacturing","business","media","logistics","office","finance","science","construction","education","legal","agriculture","public","energy","retail","community","water","defence","home","hospitality"];
const groups = [[32816,4],[32784,1],[32768,2],[4162,1],[4160,5],[2097224,2],[66,1],[17472,1],[1376,1],[1088,3],[592,1],[80,4],[193,1],[65,8],[64,14],[525312,1],[524304,1],[540672,1],[524288,1],[1052674,1],[4098,1],[4224,1],[4608,2],[4097,1],[4104,1],[4096,3],[2097152,1],[8202,2],[8194,1],[8240,2],[8448,1],[8704,1],[73728,1],[8193,1],[8192,7],[131082,1],[131074,1],[131073,3],[1026,1],[26,2],[18,1],[16418,1],[266,3],[258,1],[162,3],[65570,1],[35,1],[34,5],[130,3],[3,5],[2050,6],[1048586,1],[10,26],[2,34],[1048,1],[17408,1],[1536,1],[1025,1],[1032,1],[1024,15],[272,1],[2096,1],[528,3],[17,1],[2064,3],[24,1],[16,22],[4194592,2],[8388608,1],[16513,1],[16384,5],[288,1],[65800,2],[262401,1],[257,1],[264,1],[256,14],[160,1],[544,2],[33,1],[40,1],[1048608,1],[32,14],[129,4],[1048704,1],[128,16],[513,1],[2560,1],[520,1],[512,15],[4,85],[65545,1],[65536,1],[262145,1],[262144,3],[9,2],[1,70],[2056,3],[2048,6],[8,9]];
const example = ['engineering','tech'];
function sum(active) {
  let mask = 0;
  for (const name of active) {
    const index = names.indexOf(name);
    if (index >= 0) mask |= 1 << index;
  }
  let jobs = 0, places = 0, shared = 0;
  for (const [part, count] of groups) {
    let common = part & mask;
    if (!common) continue;
    jobs += count;
    if (common & (common - 1)) shared += count;
    while (common) {
      common &= common - 1;
      places += count;
    }
  }
  return {jobs, places, shared, extra: places - jobs};
}
function fromLink(hash) {
  if (hash === '#pick/none') return [];
  if (!hash.startsWith('#pick/')) return example.slice();
  const values = hash.slice(6).split('/');
  if (values.length > names.length || values.some(word => !names.includes(word))) return example.slice();
  return names.filter(name => values.includes(name));
}
function toLink(list) {
  return '#pick/' + names.filter(name => list.includes(name)).join('/');
}
function page() {
  const node = id => document.getElementById(id);
  const fields = [...document.querySelectorAll('#groups input')];
  let selected = fromLink(location.hash);
  let link;
  const clearCopy = () => {
    node('saved').textContent = '';
    node('permalink').hidden = true;
  };
  function render(change = false) {
    clearCopy();
    const counts = sum(selected);
    for (const field of fields) field.checked = selected.includes(field.value);
    const suffix = n => n === 1 ? '' : 's';
    const n = selected.length;
    for (const key of ['jobs','places','extra']) node(key).textContent = String(counts[key]);
    node('noun').textContent = counts.jobs === 1 ? 'job' : 'different jobs';
    node('summary').textContent = n ?
      n + ' section' + suffix(n) + '. ' + counts.shared + ' job' + suffix(counts.shared) +
      (counts.shared === 1 ? ' appears' : ' appear') + ' in more than one of them.' :
      'Choose at least one section to see the jobs it contains.';
    node('copies').style.width = (counts.places ? counts.extra * 100 / counts.places : 0) + '%';
    node('bar').hidden = !counts.places;
    node('save').disabled = n === 0;
    const frag = n ? toLink(selected) : '#pick/none';
    link = location.origin + location.pathname + frag;
    if (change) {
      try {history.replaceState(null, '', frag);} catch {}
    }
  }
  node('groups').addEventListener('change', () => {
    selected = fields.filter(f => f.checked).map(f => f.value);
    render(true);
  });
  node('all').addEventListener('click', () => {selected = names.slice(); render(true);});
  node('reset').addEventListener('click', () => {selected = example.slice(); render(true);});
  node('clear').addEventListener('click', () => {selected = []; render(true);});
  node('save').addEventListener('click', async () => {
    const url = link;
    node('sharable').value = url;
    node('permalink').hidden = false;
    try {
      await navigator.clipboard.writeText(url);
      if (url === link) node('saved').textContent = 'Copied. You can also select the link below.';
    } catch {
      if (url === link) {
        node('saved').textContent = 'Select and copy the link below.';
        node('sharable').select();
      }
    }
  });
  window.addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#pick/')) return;
    selected = fromLink(location.hash);
    render();
  });
  render();
  node('active').hidden = false;
}
if (typeof document !== 'undefined') page();
