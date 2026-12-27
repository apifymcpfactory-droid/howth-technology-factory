(() => {
  'use strict';
  const box = document.getElementById('options');
  const buttons = box.querySelectorAll('button[data-note]');
  const output = document.getElementById('decision');
  const notes = {
    offering: 'Check the label. $250,000 was the offering amount. The issuer reported $5,000 sold. December 23 was the filing date.',
    filed: 'Keep this note. Link to the filing, preserve the date and check for amendments. The first sale was reported as December 14.',
    budget: 'Leave the budget blank. The $5,000 is a reported sale of securities. The filing cannot tell you what this account plans to spend.'
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    output.textContent = notes[button.dataset.note];
  }));
  box.hidden = false;
})();
