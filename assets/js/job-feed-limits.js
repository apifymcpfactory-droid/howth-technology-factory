(()=>{
  'use strict';
  const by = id => document.getElementById('limits-' + id);
  const boards = JSON.parse(by('data').textContent);
  const size = by('size');
  const platform = by('platform');
  function show() {
    const max = Number(size.value);
    let total = 0, visible = 0, allBoards = 0, affected = 0;
    for (const [site, counts] of Object.entries(boards)) {
      if (platform.value !== 'all' && site !== platform.value) continue;
      for (const [jobs, count] of Object.entries(counts)) {
        total += Number(jobs) * count;
        visible += Math.min(max, Number(jobs)) * count;
        allBoards += count;
        if (Number(jobs) > max) affected += count;
      }
    }
    by('count').textContent = affected
      ? 'You’d see ' + visible + ' of ' + total + ' jobs. The limit would hide jobs on ' + affected + ' of ' + allBoards + ' boards.'
      : 'You’d see all ' + total + ' jobs in this sample across ' + allBoards + ' boards.';
    by('hidden').textContent = (total - visible) + ' missing';
    by('bar').style.width = (100 * visible / total) + '%';
  }
  size.addEventListener('change', show);
  platform.addEventListener('change', show);
  show();
  by('controls').hidden = false;
})();
