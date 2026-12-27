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

// State choices use the dated USAC totals in the article. Search input stays in the browser.
(() => {
  const panel = document.getElementById('cabling');
  if (!panel) return;
  const get = id => document.getElementById('wire-' + id);
  const state = get('state');
  const manual = get('manual');
  const input = get('json');
  const copy = get('copy');
  const notice = get('notice');
  const params = new URLSearchParams(location.search);
  const wanted = (params.get('state') || '').toUpperCase();
  const valid = Array.from(state.options).some(option => option.value === wanted);
  if (valid) state.value = wanted;
  const reveal = () => {
    panel.open = true;
    panel.scrollIntoView({block: 'start'});
  };
  panel.open = location.hash === '#cabling' || valid;
  document.querySelectorAll('a[href="#cabling"]').forEach(link =>
    link.addEventListener('click', () => { panel.open = true; }));
  window.addEventListener('hashchange', () => {
    if (location.hash === '#cabling') reveal();
  });
  const units = (n, term) => n + ' ' + term + (n === 1 ? '' : 's');
  function choose(replace) {
    const code = state.value;
    const selected = state.selectedOptions[0];
    const [week, shortNames, month, longNames] = selected.dataset.volume.split(' ').map(Number);
    const search = {mode:'signals', focus:'school-tech', products:['cabling'], relevance:'title'};
    if (code !== 'US') search.areas = [code];
    input.value = JSON.stringify({...search, days:30, limit:25});
    get('seven').textContent = units(week, 'request');
    get('recent').textContent = units(shortNames, 'applicant name');
    get('thirty').textContent = units(month, 'request');
    get('month').textContent = units(longNames, 'applicant name');
    get('title').textContent = code === 'US' ? 'Find US cabling requests' : 'Find cabling requests in ' + code;
    let check = 'Check the applicant’s state and bid documents before assigning a rep.';
    if (!month) check = 'No match in this sample. Compare another territory before you run.';
    else if (code === 'DE') check = '“DE” also matched De Kalb, Illinois in the live test. Check the state on each result.';
    else if (code === 'LA') check = '“LA” also matched La Center, Washington in the live test. Check the state on each result.';
    else if (code === 'US') check = 'The live report returns up to 25 rows. Narrow by state to plan a sales territory.';
    else if (month > 25) check = 'This exceeds one report. Narrow the date range or check individual cities.';
    get('check').textContent = check;
    notice.textContent = '';
    if (replace) {
      const current = new URL(location.href);
      current.searchParams.set('state', code);
      current.hash = 'cabling';
      history.replaceState(null, '', current.href);
    }
  }
  choose(false);
  state.addEventListener('change', () => choose(true));
  copy.addEventListener('click', async () => {
    const sent = input.value;
    try {
      await navigator.clipboard.writeText(sent);
      if (sent === input.value) notice.textContent = 'Copied. Paste in the JSON tab on Apify.';
    } catch {
      manual.open = true;
      input.focus();
      input.select();
      notice.textContent = 'Use Copy on the selected text below.';
    }
  });
  manual.open = false;
  get('picker').hidden = false;
  copy.hidden = false;
  get('open').textContent = '2. Open Apify ↗';
  if (location.hash === '#cabling') window.addEventListener('pageshow', event => {
    if (!event.persisted && location.hash === '#cabling') requestAnimationFrame(reveal);
  }, {once:true});
})();
