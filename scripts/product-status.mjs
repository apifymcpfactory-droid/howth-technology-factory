export const releaseLabels = Object.freeze({
    in_development: 'Coming Soon - in development',
    developed_not_submitted: 'Developed but not submitted',
    submitted_for_review: 'Developed and in Review',
    live: 'Available for Purchase',
});

export function releaseLabel(product) {
    const label = releaseLabels[product.release_status];
    if (!label) throw new Error(`${product.id}: unknown release status ${product.release_status}`);
    return product.marketplace_publication || label;
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export const releaseStatusMarkup = /<(p|a)\b[^>]*data-release-status="[^"]*"[^>]*>[\s\S]*?<\/\1>/g;

export function renderReleaseStatus(product, { platform, link = true } = {}) {
    const label = releaseLabel(product);
    const attributes = 'class="product-release-status status-' + product.release_status;
    const status = 'data-release-status="' + product.release_status + '"';
    if (!link || product.release_status !== 'live') return '<p ' + attributes + '" ' + status + '>' + escape(label) + '</p>';

    const shopfronts = product.shopfronts || [];
    const platformId = platform === 'confluence' ? 'atlassian-marketplace' : platform;
    const shop = shopfronts.find(route => route.url === product.marketplace_url)
        || shopfronts.find(route => route.id === platformId)
        || shopfronts[0];
    if (!shop) throw new Error(product.id + ': available product requires a marketplace link');
    const url = new URL(shop.url);
    if (url.protocol !== 'https:' || url.hostname === 'howthtechnologyfactory.pro' || url.pathname === '/') {
        throw new Error(product.id + ': invalid direct marketplace URL');
    }
    return '<a ' + attributes + ' purchase-status-link" ' + status + ' data-shopfront="' + escape(shop.id)
        + '" href="' + escape(shop.url) + '" aria-label="' + escape(label + ' on ' + shop.name + ' for ' + product.name)
        + '">' + escape(label) + ' <span aria-hidden="true">↗</span></a>';
}

export function linkHomepagePurchaseStatus(card, product, platform) {
    if (product.release_status !== 'live') return card;
    return card.replace(/^<a\s+href="[^"]*"/, '<article')
        .replace(/<\/a>$/, '</article>')
        .replace(/(<h3\b[^>]*>)([\s\S]*?)(<\/h3>)/, (_, open, title, close) =>
            open + '<a class="home-card-details-link" href="' + escape(new URL(product.url).pathname) + '">' + title + '</a>' + close)
        .replace(releaseStatusMarkup, () => renderReleaseStatus(product, { platform }));
}
