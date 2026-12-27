const examples = [
 [
  "Unity",
  10,
  0,
  "Comm",
  "unity",
  " Care Coordinator",
  "All ten hits contained “community”. A title can still describe a Unity role without naming the engine."
 ],
 [
  "AI",
  49,
  27,
  "P",
  "ai",
  "d Search",
  "Look for the two letters on their own and 22 entries drop out. You may still want titles that say “machine learning”."
 ],
 [
  "IT",
  74,
  7,
  "F",
  "it",
  "ness Counselor",
  "If you run an IT jobs board, check the 67 other hits. Add role names such as “systems engineer” to your next search."
 ],
 [
  "RN",
  23,
  1,
  "Summer Inte",
  "rn",
  "",
  "One title had RN as a separate term. A nurse might be described as a registered nurse, with no initials at all."
 ],
 [
  "HR",
  8,
  5,
  "$18-$20/",
  "HR",
  "",
  "A pay rate passed both checks. One of the five titles was for a caregiver. The letters stood for “hour”."
 ],
 [
  "Go",
  3,
  0,
  "Al",
  "go",
  " Team",
  "Try “Golang” as a second search. Even Go as a word can mean something else."
 ],
 [
  "Art",
  20,
  0,
  "Teaching ",
  "Art",
  "ist",
  "A strict search would also miss “Concept Artist”. Keep a list of the related job titles that belong on your board."
 ],
 [
  "R",
  464,
  2,
  "Chemical ",
  "R",
  "&D Internship",
  "Both of the remaining titles contained R&D. Check the skills in the advert before calling either a role for an R programmer."
 ],
 [
  "PA",
  35,
  2,
  "NE ",
  "PA",
  "",
  "Both standalone matches were in “NE PA”. A location can slip into a search for a personal assistant."
 ],
 [
  "QA",
  3,
  3,
  "General ",
  "QA",
  " Engineer",
  "The two counts agree here. Does your board also cover roles described as “quality assurance”?"
 ]
];

export function clean(s) {
  return s.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu, ' ');
}
function isWord(s) {
  return /[\p{L}\p{M}\p{N}_]/u.test(s);
}
export function group(title, find) {
  const lower = clean(title);
  if (!find) return 'none';
  let i = lower.indexOf(find);
  if (i < 0) return 'none';
  while (i !== -1) {
    const right = i + find.length;
    const leftChar = i && lower.charCodeAt(i - 1) >= 0xDC00 && lower.charCodeAt(i - 1) <= 0xDFFF ? i - 2 : i - 1;
    const noLetterBefore = !i || !isWord(String.fromCodePoint(lower.codePointAt(Math.max(0, leftChar))));
    const noLetterAfter = right === lower.length || !isWord(String.fromCodePoint(lower.codePointAt(right)));
    if (noLetterBefore && noLetterAfter) return 'whole';
    i = lower.indexOf(find, i + 1);
  }
  return 'part';
}
export function classify(input, keyword) {
  const find = clean(keyword);
  if (!find || !/[\p{L}\p{N}]/u.test(find)) throw new Error('Type a word or phrase with at least one letter or number.');
  if (find.length > 64) throw new Error('Use a shorter word or phrase, up to 64 characters.');
  if (input.length > 100000) throw new Error('That paste is long. Please use up to 100,000 characters at a time.');
  const rows = input.split(/\r\n|[\r\n\u2028\u2029]/u).map(x => x.trim()).filter(Boolean);
  if (!rows.length) throw new Error('Paste a job title or try the five examples.');
  if (rows.length > 500) throw new Error('There are more than 500 titles. Split them into smaller groups.');
  if (rows.some(x => x.length > 500)) throw new Error('One line has more than 500 characters. Paste the job titles only, one per line.');
  const bins = {part: [], whole: [], none: []};
  for (const title of rows) bins[group(title, find)].push(title);
  return bins;
}
const names = {part: 'Inside another word only', whole: 'On its own', none: 'No match'};
export function formatReview(bins, keyword) {
  let out = ['The Ultimate Jobs App | Job title review', 'Search for “' + keyword.trim() + '”', 'These are spelling checks. Read the jobs before you send an alert.'];
  for (const [k,v] of Object.entries(bins)) {
    out.push('', names[k] + ' (' + v.length + ')', ...v.map(t => '• ' + t));
  }
  return out.join('\n');
}
function start() {
  const node = id => document.getElementById(id);
  const links = [...node('terms').querySelectorAll('a')];
  const originalTitle = node('topic').textContent;
  const originalIntro = node('topicBody').cloneNode(true);
  function paint() {
    const route = location.hash.toLowerCase();
    const found = examples.findIndex(s => route === '#try/' + s[0].toLowerCase());
    if (found < 0 && route) return;
    const choice = Math.max(found, 0);
    links.forEach((a,i) => {
      if (i === choice) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    const [term,n,m,left,word,right,explain] = examples[choice];
    node('topic').textContent = term === 'IT' ? 'Why did an IT job alert send me to the gym?' : originalTitle;
    const intro = node('topicBody');
    if (term === 'IT') intro.textContent = 'We searched 500 job titles for “IT”. An ad for a fitness counselor turned up. Check the two letters after the F.';
    else intro.replaceChildren(...originalIntro.cloneNode(true).childNodes);
    const mark = document.createElement('mark');
    mark.textContent = word;
    node('cut').replaceChildren(left, mark, right);
    for (const [id,v] of [['any',n],['alone',m],['delta',n-m],['why',explain]]) node(id).textContent = v;
    node('sampleResult').setAttribute('aria-label', term + ' sample');
  }
  paint();
  window.addEventListener('hashchange',paint);
  const input = node('lines'), term = node('word'), output = node('result');
  const idle = output.textContent;
  let report = '';
  function reset() {
    node('review').hidden = true;
    report = '';
    for (const k of Object.keys(names)) {
      node(k).querySelector('ol').replaceChildren();
      node(k).querySelector('summary').textContent = '';
    }
    output.textContent = idle;
  }
  function show() {
    reset();
    let bins;
    try { bins = classify(input.value, term.value); }
    catch (e) { output.textContent = e.message; return; }
    const a = bins.part.length, b = bins.whole.length, c = bins.none.length;
    const total = a + b + c;
    output.textContent = total + (total === 1 ? ' title checked. ' : ' titles checked. ') + (a+b) + ' matched. ' + b + ' contained the term on its own. ' + (a === 1 ? 'Review the extra match.' : a ? 'Review the ' + a + ' extra matches.' : b ? 'Read the titles for other meanings.' : 'Try a longer name or another spelling.');
    for (const [k,list] of Object.entries(bins)) {
      const row = node(k);
      row.open = list.length > 0 && k === (a ? 'part' : b ? 'whole' : 'none');
      row.querySelector('summary').textContent = names[k] + ' (' + list.length + ')';
      row.hidden = !list.length;
      const ol = row.querySelector('ol');
      for (const text of list) {
        const li = document.createElement('li');
        li.dir = 'auto';
        li.textContent = text;
        ol.append(li);
      }
    }
    report = formatReview(bins, term.value);
    node('review').hidden = false;
  }
  for (const el of [input, term]) el.addEventListener('input', reset);
  node('check').addEventListener('click',show);
  function example() {
    term.value = 'HR';
    input.value = 'HR manager\nCare worker at $20/hr\nThreat analyst\nUnity developer\nCommunity manager';
    show();
  }
  node('demo').addEventListener('click', () => {
    if ((term.value || input.value) && !window.confirm('Replace your entries with five fictional titles?')) return;
    example();
  });
  node('clear').addEventListener('click', () => {
    term.value = input.value = '';
    reset();
    term.focus();
  });
  node('download').addEventListener('click', () => {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([report], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'job-title-review.txt';
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  });
  node('active').hidden = false;
}
if (typeof document !== 'undefined') start();
