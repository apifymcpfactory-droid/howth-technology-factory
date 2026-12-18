// An explicit choice hides this one invitation across all HTF Actors on this browser.
// Save a single flag, never an identity, Actor, run, opinion or indication of a posted review.
(() => {
  'use strict';
  const key = 'htf-hide-apify-feedback';
  const nav = document.querySelectorAll('[data-apify-feedback]');
  const finder = document.querySelector('#finder[data-apify-finder]');
  let closed = false;
  const hasChoice = () => {
    if (closed) return true;
    try { if (localStorage.getItem(key) === '1') return true; } catch {}
    try { return sessionStorage.getItem(key) === '1'; } catch { return false; }
  };
  const displayNav = () => {
    const hide = hasChoice();
    nav.forEach(link => { link.hidden = hide; });
  };
  if (!finder) {
    displayNav();
    window.addEventListener('pageshow', displayNav);
    window.addEventListener('storage', displayNav);
    return;
  }
  const actor = document.getElementById('actor');
  const first = document.getElementById('first');
  const ready = document.getElementById('ready');
  const open = document.getElementById('open');
  const note = document.getElementById('instruction');
  const detail = document.getElementById('detail');
  const message = document.getElementById('message');
  const title = document.getElementById('title');
  const done = document.getElementById('done');

  const prompts = {
    'accenture-jobs-api': 'If you followed an application link, did it take you to the vacancy you expected?',
    'bankofamerica-jobs-api': 'If you compared two lists, could you tell a new role from a change to an existing one?',
    'wise-jobs-api': 'When you checked a role, did the location match the one on the careers page?',
    'workday-jobs-api': 'If two jobs had the same title, could you tell them apart in the results?'
  };
  function update() {
    const option = actor.selectedOptions[0];
    const id = option?.dataset.actor;
    const valid = /^[A-Za-z0-9]{17}$/.test(id || '');
    first.disabled = !valid;
    const active = valid && first.checked && !hasChoice();
    detail.textContent = valid && first.checked ? (prompts[option.value] || '') : '';
    ready.hidden = !active;
    note.hidden = active;
    note.textContent = !valid ? 'Choose a tool to start.' : 'If that applies to you, tick the box to see the link.';
    if (!active) {
      open.removeAttribute('href');
      delete open.dataset.productId;
      return;
    }
    open.href = 'https://console.apify.com/actors/' + id + '/info/reviews';
    open.dataset.productId = option.value;
  }
  function finish() {
    finder.hidden = true;
    first.checked = false;
    update();
    title.textContent = 'You’re all set.';
    done.hidden = false;
  }
  function remember() {
    closed = true;
    try { localStorage.setItem(key, '1'); return; } catch {}
    try { sessionStorage.setItem(key, '1'); } catch {}
    message.textContent = 'You can close this page. Your browser blocked saving the choice for future visits.';
  }
  function start() {
    if (hasChoice()) { finish(); return; }
    first.checked = false;
    const slug = location.hash.slice(1);
    actor.value = [...actor.options].some(o => o.value === slug) ? slug : '';
    update();
    finder.hidden = false;
  }
  actor.addEventListener('change', () => { first.checked = false; update(); });
  first.addEventListener('change', update);
  document.getElementById('dismiss').addEventListener('click', () => {
    remember();
    finish();
    title.focus();
  });
  const follow = event => {
    if (event.type === 'auxclick' && event.button !== 1) return;
    if (hasChoice() || !first.checked || !open.hasAttribute('href')) {
      event.preventDefault();
      if (hasChoice()) finish();
      return;
    }
    remember();
    // Allow the browser to follow the exact verified link before hiding the control.
    window.setTimeout(finish, 0);
  };
  open.addEventListener('click', follow);
  open.addEventListener('auxclick', follow);
  window.addEventListener('pageshow', event => { if (event.persisted || hasChoice()) start(); });
  window.addEventListener('hashchange', start);
  window.addEventListener('storage', event => { if (event.key === key && hasChoice()) finish(); });
  start();
})();
