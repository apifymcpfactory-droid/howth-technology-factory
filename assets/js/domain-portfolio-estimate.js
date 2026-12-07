(() => {
    const form = document.getElementById('domain-portfolio-estimate');
    if (!form) return;

    const output = form.querySelector('output');
    const currency = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 5,
        maximumFractionDigits: 5,
    });

    // Each event rate is expressed in hundred-thousandths of one USD.
    const rates = {
        free: { audit: 1200, report: 8000, scan: 1500 },
        starter: { audit: 800, report: 5000, scan: 1000 },
        scale: { audit: 500, report: 3500, scan: 700 },
        business: { audit: 300, report: 2500, scan: 500 },
    };
    const number = name => form.elements.namedItem(name).valueAsNumber;

    function calculate() {
        const audits = number('audits');
        const reports = number('reports');
        const scans = number('scans');
        const starts = number('starts');
        const rate = rates[form.elements.namedItem('plan').value];

        if (starts === 0 && (audits > 0 || reports > 0 || scans > 0)) {
            output.textContent = 'Include at least one billable Actor start for a batch.';
            return;
        }

        const amount = (audits * rate.audit + reports * rate.report + scans * rate.scan + starts * 5) / 100000;
        output.textContent = currency.format(amount) + ' USD in estimated event charges';
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        calculate();
    });
    calculate();
    form.hidden = false;
})();
