(() => {
  for (const card of document.querySelectorAll('.tq [data-answer]')) {
    const group = card.querySelector('.tq-actions');
    const note = card.querySelector('.tq-note');
    const choices = group.querySelectorAll('button');
    for (const button of choices) {
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === button));
        const right = button.dataset.key === card.dataset.answer;
        note.textContent = (right ? 'Correct. ' : 'Look again. ') + button.dataset.response;
        note.dataset.result = right ? 'correct' : 'retry';
      });
    }
    group.hidden = false;
  }
})();
