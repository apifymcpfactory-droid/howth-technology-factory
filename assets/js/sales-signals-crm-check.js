(() => {
  const box = document.getElementById('review');
  if (!box) return;
  const tabs = Array.from(box.querySelectorAll('.switch button'));
  const cards = tabs.map(tab => document.getElementById(tab.dataset.id));
  const next = box.querySelector('.next');
  const jump = document.querySelector('.first-action .try');
  const done = new Set();
  const url = new URL(location.href);
  let current = 0;
  function show(index, move) {
    current = index;
    cards.forEach((card, i) => {
      card.hidden = i !== index;
      tabs[i].setAttribute('aria-pressed', String(i === index));
    });
    const trial = cards[index].querySelector('a.try');
    if (jump) {
      const currentCase = cards[index].dataset;
      const destination = new URL(trial.href);
      const placement = cards[index].id === 'software' ? 'ussa72-action-software' : 'ussa72-first-' + cards[index].id;
      destination.searchParams.set('utm_content', placement);
      jump.href = destination.href;
      jump.dataset.postId = placement;
      jump.querySelector('span').textContent = currentCase.search;
      document.querySelector('.intro h1').textContent = currentCase.heading;
      document.querySelector('.intro .promise').textContent = currentCase.promise;
    }
    next.firstChild.nodeValue = index === cards.length - 1 ? 'First example ' : 'Next example ';
    if (move) {
      tabs[index].focus({preventScroll: true});
      box.scrollIntoView({block: 'start'});
    }
  }
  cards.forEach((card, index) => {
    const response = card.querySelector('.response');
    const details = card.querySelector('details');
    const choices = card.querySelectorAll('.answer');
    const mark = () => {
      done.add(card.id);
      box.querySelector('output').textContent = done.size + ' of ' + cards.length + ' reviewed';
    };
    const summary = details.querySelector('summary');
    const answer = summary.textContent;
    summary.textContent = 'Show our recommendation';
    details.open = false;
    details.addEventListener('toggle', () => {
      if (details.open) {
        summary.textContent = answer;
        mark();
      }
    });
    card.querySelector('fieldset').hidden = false;
    choices.forEach(button => button.addEventListener('click', () => {
      const match = button.dataset.option === card.dataset.answer;
      choices.forEach(el => {
        el.classList.toggle('try-again', !match && button === el);
        el.setAttribute('aria-pressed', String(el === button));
      });
      response.textContent = match ? 'Agreed. Here’s why.' : 'We’d take a different step.';
      response.classList.toggle('rethink', !match);
      summary.textContent = answer;
      details.open = true;
      mark();
    }));
    tabs[index].addEventListener('click', () => select(index, false));
  });
  function select(index, move) {
    show(index, move);
    url.searchParams.set('case', cards[index].id);
    url.hash = '';
    history.replaceState(null, '', url.href);
  }
  box.querySelector('.controls').hidden = false;
  next.hidden = false;
  next.addEventListener('click', () => {
    const index = (current + 1) % cards.length;
    select(index, true);
  });
  const selected = cards.findIndex(c => c.id === (url.searchParams.get('case') || location.hash.slice(1)));
  show(Math.max(0, selected), false);
})();
