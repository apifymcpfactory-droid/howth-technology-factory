(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const number = n => n.toLocaleString('en-IE');
  const unit = (n, singular, plural) => number(n) + ' ' + (n === 1 ? singular : plural);
  function check(id) {
    const field = byId(id);
    const valid = field.value !== '' && field.validity.valid && Number.isInteger(field.valueAsNumber);
    if (!valid) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return valid ? field.valueAsNumber : null;
  }
  function show(id, headline, action) {
    byId(id + 'Value').textContent = headline;
    byId(id + 'Action').textContent = action;
  }
  const daySpan = n => unit(n, 'day', 'days');
  function setStory(days, open) {
    const ready = days !== null && open !== null;
    byId('bookingTools').hidden = !ready;
    byId('bookingStatus').textContent = '';
    byId('bookingManual').hidden = true;
    byId('bookingManual').value = '';
    byId('hospital').textContent = !ready ? 'How much time is left on the booking?' :
      days === 30 && open === 2 ? 'They paid for 30 days. The job went in two.' :
      'They booked ' + daySpan(days) + '. The job ran for ' + daySpan(open) + '.';
    byId('bookingStory').textContent = days === 30 && open === 2 ?
      'A hospital fills its nursing post on day two. It still needs a physio. How much time is left on the booking?' :
      'A hospital closes a nursing advert. Compare the time it ran with the time the employer booked.';
  }
  async function copyBooking(note) {
    const days = check('paidDays'), open = check('closedOn');
    if (days === null || open === null) return;
    const link = location.origin + location.pathname + '#paid/' + days + '/' + open;
    const diff = days - open;
    const result = diff > 0 ? daySpan(diff) + ' left on the booking. Check the terms before offering to carry the time over.' :
      diff === 0 ? 'The booking ran in full. No time left over.' : daySpan(-diff) + ' beyond the booking. Check for an agreed extension before invoicing.';
    const content = note ? ['Paid advert review', 'Booked for ' + daySpan(days) + '. Open for ' + daySpan(open) + '.', result, 'Example from The Ultimate Jobs App', link].join('\n') : link;
    const current = () => days === check('paidDays') && open === check('closedOn');
    try {
      await navigator.clipboard.writeText(content);
      if (current()) {
        byId('bookingManual').hidden = true;
        byId('bookingStatus').textContent = note ? 'Review note and example link copied.' : 'Link copied with both figures.';
      }
    } catch {
      if (!current()) return;
      byId('bookingStatus').textContent = 'Select and copy the text below.';
      const manual = byId('bookingManual');
      manual.value = content;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  }
  byId('copyBooking').addEventListener('click', () => copyBooking(false));
  byId('teamBooking').addEventListener('click', () => copyBooking(true));
  function booking() {
    const days = check('paidDays'), open = check('closedOn');
    const invalid = days === null || open === null;
    const left = days - open;
    setStory(days, open);
    byId('paidBar').style.width = (invalid ? 0 : Math.max(0, left) * 100 / days) + '%';
    if (invalid) return show('paid', 'Check the days', 'Use whole days. Enter 1 to 365 paid days and 0 to 365 days open.');
    if (left > 0) return show('paid', unit(left, 'day', 'days') + ' left', 'Ring the hospital. Check the booking terms and ask if they’d like to use the remaining time for the physio job.');
    if (left === 0) return show('paid', 'No unused days', 'The job was open for the full booking. Ask how the hire went when you next speak.');
    show('paid', unit(-left, 'day', 'days') + ' over', 'The job ran beyond the paid booking. Check the dates and any agreed extension before you invoice.');
  }
  function demand() {
    const searches = check('searches'), jobs = check('listings');
    const canShare = searches !== null && searches >= 5;
    if (byId('demandCsv')) {
      byId('demandCsv').textContent = canShare ? 'role,location,searches\ncook,Cork,' + searches : '';
      byId('demandCsv').hidden = !canShare;
      copyDemand.hidden = !canShare || !navigator.clipboard?.writeText;
      byId('copyResult').textContent = canShare ? '' : 'Enter a total of five or more searches to see the sample.';
    }
    if (searches === null || jobs === null) return show('demand', 'Check the figures', 'Use whole numbers. Enter 0 to 9,999,999 searches and 0 to 5,000 jobs.');
    if (searches > 0 && searches < 5) return show('demand', 'Fewer than five searches', 'The app leaves out small groups. Try a longer date range to see if more searches come in.');
    if (!searches) return show('demand', 'No searches recorded', 'Check the dates and search terms before you decide whether to approach employers.');
    const headline = unit(searches, 'search', 'searches') + '. ' + (jobs ? unit(jobs, 'job', 'jobs') : 'No jobs') + '.';
    show('demand', headline, jobs ? 'Look through the matching jobs. Check the dates and location before you send an alert. A search doesn’t tell you if anyone applied.' : 'Check the search also finds “chef”. If the board is still empty, try Cork hotels and restaurants before the next alert goes out.');
  }
  const copyDemand = byId('copyDemand');
  if (copyDemand && navigator.clipboard?.writeText) {
    copyDemand.hidden = false;
    copyDemand.addEventListener('click', async () => {
      const sample = byId('demandCsv').textContent;
      try {
        await navigator.clipboard.writeText(sample);
        if (sample === byId('demandCsv').textContent) byId('copyResult').textContent = 'Copied the Cork sample with ' + sample.split(',').pop() + ' searches.';
      } catch {
        byId('copyResult').textContent = 'Select the two lines above and copy them.';
      }
    });
  }
  function replay() {
    if (document.querySelector('input[name="how"]:checked').value === 'match') {
      show('repeat', '5,000 jobs', 'All 500 IDs already exist. The feed stays at 5,000. This is what happened in our test.');
    } else {
      show('repeat', '500 duplicate rows', 'Adding every row would give you 5,500 rows for 5,000 jobs. This is an example of a faulty import, outside the app.');
    }
  }
  for (const [id, update] of Object.entries({paid:booking, demand, repeat:replay})) {
    const section = byId(id);
    section.addEventListener('input', update);
    section.querySelector('button[data-reset]')?.addEventListener('click', () => {
      section.querySelectorAll('input[type="number"]').forEach(input => {input.value = input.defaultValue;});
      if (id === 'paid' && location.hash.startsWith('#paid/')) {
        try {history.replaceState(null, '', '#paid');} catch {}
      }
      update();
    });
    update();
  }
  const jump = () => document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === location.hash || (a.hash === '#paid' && location.hash.startsWith('#paid/'))) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  function fromLink() {
    jump();
    const m = /^#paid\/([1-9]\d{0,2})\/(0|[1-9]\d{0,2})$/.exec(location.hash);
    if (!m || +m[1] > 365 || +m[2] > 365) return;
    byId('paidDays').value = m[1];
    byId('closedOn').value = m[2];
    booking();
    byId('paid').focus({preventScroll:true});
    byId('paid').scrollIntoView({block:'start'});
  }
  byId('paid').addEventListener('input', () => {
    if (location.hash.startsWith('#paid/')) {
      const days = check('paidDays'), open = check('closedOn');
      try {history.replaceState(null, '', days === null || open === null ? '#paid' : '#paid/' + days + '/' + open);} catch {}
    }
  });
  window.addEventListener('hashchange', fromLink);
  fromLink();
})();
