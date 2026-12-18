(() => {
    const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
    const whole = n => n.toLocaleString('en-US');
    const complete = () => document.dispatchEvent(new CustomEvent('htf:report-example-completed'));

    const jobs = document.querySelector('[data-report-test]');
    if (jobs) {
        const scope = jobs.querySelector('.scope-buttons');
        const rows = [...jobs.querySelectorAll('tbody tr')];
        const totals = jobs.querySelectorAll('tfoot td');
        const captions = { all: 'All six jobs', risk: 'The two jobs at risk', rest: 'The other four jobs' };
        for (const button of scope.querySelectorAll('button')) {
            button.addEventListener('click', () => {
                const group = button.dataset.scope;
                const sum = [0, 0, 0];
                for (const row of rows) {
                    row.hidden = group !== 'all' && (row.dataset.risk === 'true') !== (group === 'risk');
                    if (!row.hidden) {
                        row.querySelectorAll('td').forEach((el, i) => {
                            sum[i] += Number(el.textContent.replaceAll(',', ''));
                        });
                    }
                }
                totals.forEach((el, i) => {
                    el.textContent = (i === 2 && sum[i] > 0 ? '+' : '') + whole(sum[i]);
                });
                scope.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
                const gap = sum[2];
                jobs.querySelector('output').value = captions[group] + ' come to €' + whole(Math.abs(gap)) + (gap < 0 ? ' under plan.' : ' over plan.');
                if (group !== 'all') complete();
            });
        }
        scope.hidden = false;
    }

    const ads = document.querySelector('[data-click-test]');
    if (!ads) return;
    const inputs = [...ads.querySelectorAll('input')];
    const answer = ads.querySelector('output');
    const clear = () => {
        answer.value = '';
        inputs.forEach(el => el.removeAttribute('aria-invalid'));
    };
    const error = (field, message) => {
        field.setAttribute('aria-invalid', 'true');
        answer.value = message;
        field.focus();
    };
    const calculate = () => {
        clear();
        let cents = 0;
        let clicks = 0;
        for (const el of inputs) {
            const v = el.value.trim();
            if (el.id.endsWith('-cost')) {
                if (!/^\d{1,9}([,.]\d{1,2})?$/.test(v)) {
                    return error(el, 'Use an amount from zero up, for example 90 or 90.50. Leave out the currency sign.');
                }
                const [units, fraction = ''] = v.split(/[,.]/);
                cents += Number(units) * 100 + Number(fraction.padEnd(2, '0'));
            } else {
                if (!/^\d{1,9}$/.test(v)) return error(el, 'Enter the number of clicks as a whole number, starting at zero.');
                clicks += Number(v);
            }
        }
        if (clicks === 0) return error(inputs[1], 'No clicks in either group. You need at least one click to work out the cost per click.');
        answer.value = euros.format(cents / 100) + ' for ' + whole(clicks) + (clicks === 1 ? ' click. ' : ' clicks. ') +
            euros.format(cents / (100 * clicks)) + ' per click, rounded to the nearest cent.';
        complete();
    };
    ads.addEventListener('input', clear);
    ads.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.matches('input')) {
            event.preventDefault();
            calculate();
        }
    });
    ads.querySelector('[data-calc]').addEventListener('click', calculate);
    ads.querySelector('[data-reset]').addEventListener('click', () => {
        inputs.forEach(el => { el.value = el.defaultValue; });
        clear();
        inputs[0].focus();
    });
    ads.querySelector('.scope-buttons').hidden = false;
})();
