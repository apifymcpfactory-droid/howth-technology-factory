(() => {
    const form = document.getElementById('pdf-batch-estimate');
    if (!form) return;

    const output = form.querySelector('output');
    const currency = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 5,
        maximumFractionDigits: 5,
    });

    function calculate() {
        const results = form.elements.namedItem('results').valueAsNumber;
        const starts = form.elements.namedItem('starts').valueAsNumber;
        if (results > 0 && starts === 0) {
            output.textContent = 'Include at least one Actor start when you expect results.';
            return;
        }

        // Use integer hundred-thousandths of one USD for the event calculation.
        const charge = (results * 2000 + starts * 5) / 100000;
        output.textContent = currency.format(charge) + ' USD in estimated event charges';
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        calculate();
    });
    calculate();
    form.hidden = false;
})();
