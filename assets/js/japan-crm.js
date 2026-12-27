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
  const trial = ['currentTime','currentCount','trialTime','trialCount'].map(byId);
  function timePerChange() {
    const jp = language === 'ja';
    if (trial.some(field => !field.validity.valid))
      return jp ? '時間と件数には正の数を入力してください。件数は整数にしてください。' : 'Use positive minutes and whole counts.';
    if (trial.some(field => field.value === ''))
      return jp ? '4つの欄に入力すると、1件あたりの時間を比較できます。' : 'Enter all four totals to compare seconds per correct decision.';
    const [a, b, c, d] = trial.map(field => field.valueAsNumber);
    if (b === 0 || d === 0)
      return jp ? '正しく処理できた件数が0件のため、1件あたりの時間を比較できません。' : 'No comparison yet. Each method needs at least one correct decision.';
    if (!(a > 0 && c > 0 && Number.isSafeInteger(b) && Number.isSafeInteger(d)) ||
        !Number.isFinite(a * 60 + c * 60))
      return jp ? '合計時間には正の数、件数には正の整数を入力してください。' : 'Check the totals. Use positive minutes and whole counts.';
    const current = a * 60 / b, attempt = c * 60 / d;
    const fmt = n => n < 0.1 ? (jp ? '0.1未満' : '<0.1') : n.toLocaleString(language, {maximumFractionDigits: 1});
    const rates = jp ? '現在の方法は1件あたり' + fmt(current) + '秒、テストでは' + fmt(attempt) + '秒です。' :
      'Current process ' + fmt(current) + ' seconds per change. Trial ' + fmt(attempt) + ' seconds per change. ';
    if (d < b) return rates + (jp ? '正しく処理できた件数が減っています。見落としを確認してください。' : 'Fewer changes were resolved correctly. Check the missed cases before switching.');
    if (fmt(attempt) === fmt(current)) return rates + (jp ? '表示上の差はありません。' : 'No measurable difference at this precision.');
    return rates + (attempt < current ?
      (jp ? 'このサンプルではテストの方が短時間でした。別の週のデータでも確認してください。' : 'The trial was faster on this sample. Repeat on another week before switching.') :
      (jp ? 'このサンプルでは現在の方法の方が短時間でした。' : 'The current process was faster on this sample.'));
  }
  const compare = () => { byId('speed').textContent = timePerChange(); };
  trial.forEach(field => field.addEventListener('input', compare));
  byId('timing').hidden = false;
  function render(next) {
    language = next;
    document.documentElement.lang = next;
    document.querySelectorAll('span[lang]').forEach(node => { node.hidden = node.lang !== next; });
    toggle.lang = next === 'ja' ? 'en' : 'ja';
    toggle.textContent = next === 'ja' ? 'English' : '日本語';
    result.textContent = '';
    byId('caseResult').textContent = '';
    display();
    compare();
  }
  const prefer = new URLSearchParams(location.search).get('lang');
  render(['ja','en'].includes(prefer) ? prefer : navigator.language.toLowerCase().startsWith('ja') ? 'ja' : 'en');
  toggle.addEventListener('click', () => render(toggle.lang));
  toggle.hidden = false;
  select.addEventListener('change', display);
  byId('exercise').hidden = false;
  const openCase = () => { if (location.hash === '#stale') byId('stale').open = true; };
  openCase();
  window.addEventListener('hashchange', openCase);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    function attachCopy(button, data, status, panel) {
      byId(button).hidden = false;
      byId(button).addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(byId(data).textContent);
          byId(status).textContent = language === 'ja' ? 'コピーしました。Apify の Input → JSON に貼り付けてください。' : 'Copied. Paste into Input → JSON on Apify.';
        } catch {
          byId(panel).open = true;
          byId(status).textContent = language === 'ja' ? '下のJSONを選択し、手動でコピーしてください。' : 'Select and copy the JSON below.';
        }
      });
    }
    attachCopy('copy', 'query', 'result', 'payload');
    attachCopy('copyCase', 'caseQuery', 'caseResult', 'stale');
  }
})();
