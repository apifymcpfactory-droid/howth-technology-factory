(() => {
  const tabs = document.querySelector('.tabs');
  const buttons = Array.from(tabs.querySelectorAll('button'));
  const panels = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const log = (event, code) => {
    if (typeof window.gtag === 'function') window.gtag('event', event, {
      product_id: 'company-profile-evidence-review',
      post_id: 'ussa72-bodacc-' + code
    });
  };
  if (buttons.length && panels.every(Boolean)) {
    const select = n => {
      buttons.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(n === i));
        panels[i].hidden = n !== i;
      });
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => {
      if (panels[i].hidden) {
        select(i);
        log('crm_review_case', 'cas' + (i + 1));
      }
    }));
    select(0);
    tabs.hidden = false;
  }
  const input = document.getElementById('input');
  const copy = document.getElementById('copy');
  const notice = document.getElementById('copied');
  if (input && copy && notice) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(input.textContent);
        notice.textContent = 'JSON copié. Ouvrez Apify et collez-le dans l’onglet JSON.';
        log('crm_search_copied', 'copie');
      } catch {
        const r = document.createRange();
        r.selectNodeContents(input);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(r);
        }
        notice.textContent = 'Copiez le bloc sélectionné avec le menu de votre appareil.';
      }
    });
  }
})();
