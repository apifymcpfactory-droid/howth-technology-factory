import { reconcile } from './reconcile.mjs';

const replayButton = document.querySelector('[data-career-feed-replay]');
const incompleteButton = document.querySelector('[data-career-feed-incomplete]');
const result = document.querySelector('[data-career-feed-result]');

function countReplay(eventName) {
    if (typeof window.gtag === 'function') window.gtag('event', eventName);
}

function showReplay(previous, rows) {
    const summary = document.createElement('p');
    summary.textContent = rows.length + ' records in the next snapshot.';
    const list = document.createElement('ul');
    for (const row of rows) {
        const item = document.createElement('li');
        item.textContent = row.title + ' (' + row.provider + ')';
        list.append(item);
    }
    const nextKeys = new Set(rows.map(row => row.sourceKey));
    const removed = previous.filter(row => !nextKeys.has(row.sourceKey));
    const removalSummary = document.createElement('p');
    removalSummary.textContent = removed.length + ' records removed from the current view.';
    const removalList = document.createElement('ul');
    for (const row of removed) {
        const item = document.createElement('li');
        item.textContent = row.title + ' (' + row.provider + ')';
        removalList.append(item);
    }
    result.replaceChildren(summary, list, removalSummary, removalList);
}

async function setup() {
    try {
        const response = await fetch(new URL('./partial-refresh-example.json', import.meta.url));
        if (!response.ok) throw new Error('Example data unavailable');
        const { previous, incoming, manifest } = await response.json();

        replayButton.addEventListener('click', () => {
            try {
                showReplay(previous, reconcile(previous, incoming, manifest));
                countReplay('career_feed_replay');
            } catch {
                result.textContent = 'The replay could not run. You can still download the example above.';
            }
        });
        incompleteButton.addEventListener('click', () => {
            try {
                reconcile(previous, incoming.slice(1), manifest);
                result.textContent = 'This replay did not reject the incomplete import as expected.';
            } catch {
                result.textContent = 'Import stopped. The new rows do not match the coverage manifest. The previous snapshot is intact.';
                countReplay('career_feed_incomplete_replay');
            }
        });

        replayButton.disabled = false;
        incompleteButton.disabled = false;
    } catch {
        result.textContent = 'The browser could not load the sample. You can download the example above.';
    }
}

setup();
