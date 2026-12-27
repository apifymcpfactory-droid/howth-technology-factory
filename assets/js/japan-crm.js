(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const toggle = byId('toggle'), select = byId('match'), result = byId('result');
  const feedback = {
    ja: {one:'既存の取引先1件を確認します。新規登録は0件です。',zero:'照合を保留します。社名だけで取引先を追加しないでください。',many:'重複する登録を確認します。自動統合は行いません。'},
    en: {one:'Review one existing account. Create zero duplicates.',zero:'Hold for review. A name alone cannot establish identity.',many:'Resolve the competing matches before any merge.'}
  };
  let language;
  const display = () => { byId('outcome').textContent = feedback[language][select.value]; };
  function render(next) {
    language = next;
    document.documentElement.lang = next;
    document.querySelectorAll('span[lang]').forEach(node => { node.hidden = node.lang !== next; });
    toggle.lang = next === 'ja' ? 'en' : 'ja';
    toggle.textContent = next === 'ja' ? 'English' : '日本語';
    result.textContent = '';
    display();
  }
  const prefer = new URLSearchParams(location.search).get('lang');
  render(['ja','en'].includes(prefer) ? prefer : navigator.language.toLowerCase().startsWith('ja') ? 'ja' : 'en');
  toggle.addEventListener('click', () => render(toggle.lang));
  toggle.hidden = false;
  select.addEventListener('change', display);
  byId('exercise').hidden = false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    byId('copy').hidden = false;
    byId('copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(byId('query').textContent);
        result.textContent = language === 'ja' ? 'コピーしました。Apify の Input → JSON に貼り付けてください。' : 'Copied. Paste into Input → JSON on Apify.';
      } catch {
        byId('payload').open = true;
        result.textContent = language === 'ja' ? '下のJSONを選択し、手動でコピーしてください。' : 'Select and copy the JSON below.';
      }
    });
  }
})();
