// The spreadsheet exercise and the Planner sample have different columns.
// Copy only the studio's example. No customer data or run request is involved.
(() => {
    const button = document.querySelector('[data-copy-planner]');
    const status = document.querySelector('#planner-file .copy-result');
    const link = document.querySelector('#planner-file a[data-placement="planner-sample"]');
    if (!button || !status || !link || !navigator.clipboard?.writeText) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== '/assets/insights/example-keyword-planner.csv') return;
    fetch(url.pathname).then(response => {
        if (!response.ok) throw new Error('Sample unavailable');
        return response.text();
    }).then(csv => {
        const rows = csv.trim().split(/\r?\n/);
        if (rows.length !== 5 || !rows[0].startsWith('Keyword,Currency,Avg. monthly searches,')) return;
        button.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(csv.trim());
                status.textContent = 'Copied the headings and four rows. Paste them into Keyword Planner table on Apify. No report has been ordered.';
                document.dispatchEvent(new CustomEvent('htf:planner-table-copied'));
            } catch {
                status.textContent = 'Couldn’t copy the table. Download the CSV and copy the five lines, including the headings.';
            }
        });
        button.hidden = false;
    }).catch(() => { /* Keep the table, file and input instructions available. */ });
})();
