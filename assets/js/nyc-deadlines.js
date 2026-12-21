(() => {
  const box = document.querySelector('#deadline-study')
  if (!box) return
  const picker = box.querySelector('select')
  const six = box.querySelector('input[type="checkbox"]')
  const days = JSON.parse(document.getElementById('sample-dates').textContent)
  const es = document.documentElement.lang === 'es'
  const nf = new Intl.NumberFormat(es ? 'es-ES' : 'en-US')
  const out = id => document.getElementById(id)
  const link = out('share-date')
  const study = out('sample-age')?.textContent
  const windows = study ? JSON.parse(study) : null
  const ageDays = out('age-days')
  const ageDate = out('age-send')
  const agePay = out('age-six')
  const ageLink = out('share-age')
  const shortDay = new Intl.DateTimeFormat(es ? 'es-ES' : 'en-GB', {
    day: 'numeric', month: 'short', timeZone: 'UTC'
  })
  let fromAge = false
  function renderAge(key, ix) {
    const n = ageDays.value
    const [before, on, after, oldBefore, oldOn, oldAfter] = windows[n][key][ix]
    const first = shortDay.format(Date.UTC(2026, 11, 21 - Number(n)))
    const end = shortDay.format(Date.UTC(2026, 11, 20))
    const recent = nf.format(before + on + after)
    const older = nf.format(oldBefore + oldOn + oldAfter)
    const count = on + oldOn
    ageDate.value = key
    agePay.checked = !!ix
    out('age-span').textContent = es
      ? 'Del ' + first + ' al ' + end + ' · ' + recent + ' dentro del filtro y ' + older + ' fuera.'
      : first + ' to ' + end + ' · ' + recent + ' in the filter, ' + older + ' outside it.'
    out('age-miss').textContent = nf.format(before)
    out('age-loss').textContent = nf.format(oldAfter)
    out('age-when').textContent = es
      ? (count ? nf.format(count) + (count === 1 ? ' anuncio más cierra' : ' anuncios más cierran') + ' el día del envío. Comprueba la hora en el anuncio original.' : 'Ningún plazo termina el día del envío.')
      : (count ? nf.format(count) + (count === 1 ? ' more closes' : ' more close') + ' on send day. Check the time on the original advert.' : 'No deadlines fall on send day.')
    const suffix = '#age-' + n + '-' + key + (ix ? '-100k' : '')
    ageLink.href = suffix
    out('age-note').textContent = ''
    return suffix
  }
  function render() {
    const key = picker.value
    const ix = six.checked ? 1 : 0
    const total = ix ? 206 : 1244
    let past = 0
    for (const [date, count] of Object.entries(days)) {
      if (date < key) past += count[ix]
    }
    const due = days[key][ix]
    const later = total - past - due
    for (const [field, n] of Object.entries({past, due, later})) {
      out(field).textContent = nf.format(n)
      out('bar-' + field).style.width = (100 * n / total) + '%'
    }
    const label = picker.selectedOptions[0].text
    out('all-ads').textContent = es ? (ix ? '206 anuncios desde 100.000 USD al año' : '1.244 anuncios con sueldo anual') : (ix ? '206 ads starting at $100,000 or more' : '1,244 ads with annual pay')
    out('date-result').textContent = es
      ? 'El ' + label + ' habría que revisar ' + nf.format(past + due) + ' anuncios con fecha límite ese día o antes.'
      : 'Send on ' + label + ' and ' + nf.format(past + due) + ' ads need a closer look. Their deadlines fall on or before that date.'
    const suffix = '#send-' + key + (ix ? '-100k' : '')
    link.href = suffix
    const ageSuffix = windows && renderAge(key, ix)
    out('lang').href = out('lang').getAttribute('href').split('#')[0] + (fromAge && ageSuffix ? ageSuffix : suffix)
    out('copy-note').textContent = ''
  }
  function restore() {
    const a = windows && location.hash.match(/^#age-(7|14|30|45|60|90)-(\d{4}-\d{2}-\d{2})(-100k)?$/)
    fromAge = Boolean(a && Object.hasOwn(days, a[2]))
    if (fromAge) {
      ageDays.value = a[1]
      picker.value = a[2]
      six.checked = Boolean(a[3])
    }
    const m = location.hash.match(/^#send-(\d{4}-\d{2}-\d{2})(-100k)?$/)
    if (m && Object.hasOwn(days, m[1])) {
      picker.value = m[1]
      six.checked = Boolean(m[2])
    }
    render()
    if (fromAge) out('age').scrollIntoView()
  }
  function changeDate() {
    fromAge = false
    render()
  }
  function changeWindow() {
    fromAge = true
    picker.value = ageDate.value
    six.checked = agePay.checked
    render()
  }
  function copyLink(anchor, note) {
    anchor.addEventListener('click', async event => {
      event.preventDefault()
      const url = anchor.href
      try {
        await navigator.clipboard.writeText(url)
        out(note).textContent = es ? 'Enlace copiado.' : 'Link copied.'
      } catch {
        out(note).textContent = url
      }
    })
  }
  picker.addEventListener('change', changeDate)
  six.addEventListener('change', changeDate)
  copyLink(link, 'copy-note')
  if (windows) {
    for (const control of [ageDays, ageDate, agePay]) {
      control.disabled = false
      control.addEventListener('change', changeWindow)
    }
    out('age').querySelectorAll('[data-js]').forEach(node => { node.hidden = false })
    copyLink(ageLink, 'age-note')
  }
  window.addEventListener('hashchange', restore)
  restore()
  picker.disabled = false
  box.querySelectorAll('[data-js]').forEach(node => { node.hidden = false })
})()
