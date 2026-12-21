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
    out('lang').href = out('lang').getAttribute('href').split('#')[0] + suffix
    out('copy-note').textContent = ''
  }
  function restore() {
    const m = location.hash.match(/^#send-(\d{4}-\d{2}-\d{2})(-100k)?$/)
    if (m && Object.hasOwn(days, m[1])) {
      picker.value = m[1]
      six.checked = Boolean(m[2])
    }
    render()
  }
  picker.addEventListener('change', render)
  six.addEventListener('change', render)
  link.addEventListener('click', async event => {
    event.preventDefault()
    const url = link.href
    try {
      await navigator.clipboard.writeText(url)
      out('copy-note').textContent = es ? 'Enlace copiado.' : 'Link copied.'
    } catch {
      out('copy-note').textContent = url
    }
  })
  window.addEventListener('hashchange', restore)
  restore()
  picker.disabled = false
  box.querySelectorAll('[data-js]').forEach(node => { node.hidden = false })
})()
