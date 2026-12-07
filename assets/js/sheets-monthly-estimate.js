'use strict';

const sheetsEstimate = document.getElementById('sheets-monthly-estimate');
const sheetsEstimateOutput = sheetsEstimate.querySelector('output');
const sheetsStartPriceInTenThousandths = 45;

function showSheetsEstimate() {
    if (!sheetsEstimate.checkValidity()) {
        sheetsEstimateOutput.textContent = 'Enter a non-negative whole number for each type of start.';
        return;
    }
    const starts = [...sheetsEstimate.querySelectorAll('input[type="number"]')]
        .reduce((total, input) => total + input.valueAsNumber, 0);
    const tenThousandths = starts * sheetsStartPriceInTenThousandths;
    if (!Number.isSafeInteger(tenThousandths)) {
        sheetsEstimateOutput.textContent = 'The total is too large to estimate accurately.';
        return;
    }
    const usd = tenThousandths / 10000;
    const count = starts.toLocaleString('en-US');
    const unit = starts === 1 ? 'start' : 'starts';
    sheetsEstimateOutput.textContent = `Estimated event charges: US$${usd.toFixed(4)} for ${count} ${unit}`;
}

sheetsEstimate.addEventListener('submit', event => event.preventDefault());
sheetsEstimate.addEventListener('input', showSheetsEstimate);
showSheetsEstimate();
sheetsEstimate.hidden = false;
