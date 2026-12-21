'use strict';
(() => {
  const panel = document.querySelector('#deadline');
  const get = id => document.getElementById(id);
  const notices = Array.from(get('ledger').children);
  const controls = panel.querySelectorAll('input[name="days"]');
  const words = JSON.parse(get('labels').textContent);
  const counts = Array.from(panel.querySelectorAll('[data-result]'));
  function update() {
    const checked = panel.querySelector('input:checked');
    const min = Number(checked.value);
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
