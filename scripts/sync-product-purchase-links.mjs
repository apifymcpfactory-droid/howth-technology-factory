import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'https://howthtechnologyfactory.pro';
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function renderLinks(shopfronts) {
    return shopfronts.map(({ id, name, url }, index) => {
        const destination = new URL(url);
        if (destination.protocol !== 'https:' || destination.origin === origin || destination.pathname === '/' || !/^[a-z][a-z0-9-]*$/.test(id)) {
            throw new Error(`Invalid product shopfront: ${id} ${url}`);
        }
        return `<a class="purchase-link${index ? ' secondary' : ''}" data-shopfront="${escape(id)}" href="${escape(url)}">View on ${escape(name)}</a>`;
    }).join('');
}

export function renderPurchaseSection(shopfronts) {
    return `<section class="purchase-cta" data-product-purchase aria-labelledby="product-purchase-heading"><div class="purchase-cta__inner"><h2 id="product-purchase-heading">Get this product</h2><div class="purchase-cta__links">${renderLinks(shopfronts)}</div></div></section>`;
}

function withPurchaseLinks(html, shopfronts) {
    const eol = html.includes('\r\n') ? '\r\n' : '\n';
    let updated = html
        .replace(/<div class="purchase-cta__links purchase-cta__hero" data-product-purchase-hero[^>]*>.*?<\/div>/s, '')
        .replace(/<section class="purchase-cta" data-product-purchase[^>]*>.*?<\/section>\r?\n?/s, '');
    assert.equal((updated.match(/<\/main>/gi) || []).length, 1, 'Expected one product main region');

    const headingEnd = /<\/h1>/i.exec(updated);
    assert.ok(headingEnd, 'Missing product heading');
    const afterHeading = headingEnd.index + headingEnd[0].length;
    const hero = updated.slice(afterHeading, afterHeading + 3000).split(/<h2\b/i)[0];
    const directLink = [...hero.matchAll(/<a\b[^>]*>/gi)].some(([anchor]) => {
        const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(anchor)?.[1];
        return /\b(?:data-shopfront|button|bg-gold)\b/i.test(anchor) && shopfronts.some(shop => shop.url === href?.replaceAll('&amp;', '&'));
    });
    if (!directLink) {
        const heroLinks = `<div class="purchase-cta__links purchase-cta__hero" data-product-purchase-hero role="group" aria-label="Get this product">${renderLinks(shopfronts)}</div>`;
        updated = updated.slice(0, afterHeading) + heroLinks + updated.slice(afterHeading);
    }
    return updated.replace(/<\/main>/i, `${renderPurchaseSection(shopfronts)}${eol}</main>`);
}

export function syncProductPurchaseLinks(root, check = false) {
    const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'products/catalogue.json'), 'utf8'));
    const purchasePages = new Map();
    for (const product of catalogue.products.filter(product => product.release_status === 'live')) {
        const page = new URL(product.url);
        assert.equal(page.origin, origin);
        assert.match(page.pathname, /^\/products\/[a-z0-9-]+\.html$/);
        assert.ok(product.shopfronts?.length, `Missing live shopfront for ${product.id}`);
        assert.ok(!purchasePages.has(page.pathname), `Duplicate product page ${page.pathname}`);
        purchasePages.set(page.pathname, product.shopfronts);
    }

    // The Superhive edition has a dedicated landing page and shares a catalogue entry with CGTrader.
    const flowDockRoute = purchasePages.get('/products/flowdock-studio-cgtrader.html')?.find(shop => shop.id === 'superhive');
    if (flowDockRoute) purchasePages.set('/products/flowdock-studio-superhive.html', [flowDockRoute]);

    let newHeroLinks = 0;
    let shopfrontLinks = 0;
    for (const [pathname, shopfronts] of purchasePages) {
        const file = path.join(root, pathname.slice(1));
        const current = fs.readFileSync(file, 'utf8');
        const updated = withPurchaseLinks(current, shopfronts);
        if (updated.includes('data-product-purchase-hero')) newHeroLinks++;
        shopfrontLinks += shopfronts.length;
        if (check) assert.equal(updated, current, `Stale purchase buttons for ${pathname}`);
        else if (updated !== current) fs.writeFileSync(file, updated, 'utf8');
    }
    return { productPages: purchasePages.size, shopfrontLinks, newHeroLinks };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    console.log(JSON.stringify(syncProductPurchaseLinks(root, process.argv.includes('--check'))));
}
