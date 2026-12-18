// Offer a shortcut to the same two public records as the downloadable file.
(() => {
    const button = document.querySelector('.exercise .copy-input');
    const status = document.querySelector('.exercise .copy-result');
    const source = document.querySelector('.exercise a[data-workflow-resource="json"]');
    if (!button || !status || !source || !navigator.clipboard?.writeText) return;
    const url = new URL(source.href);
    if (url.origin !== location.origin || url.pathname !== '/assets/insights/two-company-checks.json') return;
    fetch(url.pathname).then(response => {
        if (!response.ok) throw new Error('Sample unavailable');
        return response.json();
    }).then(sample => {
        if (!Array.isArray(sample.checks) || sample.checks.length !== 2) return;
        const input = JSON.stringify(sample, null, 2);
        button.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(input);
                status.textContent = 'Copied both records. Paste them into the JSON input on Apify. No review has been run.';
                document.dispatchEvent(new CustomEvent('htf:registry-input-copied'));
            } catch {
                status.textContent = 'Copy unavailable. Download the JSON file and copy its contents instead.';
            }
        });
        button.hidden = false;
    }).catch(() => { /* Keep the original file and source links available. */ });
})();
