import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../products/index.html', import.meta.url), 'utf8');
const script = fs.readFileSync(new URL('../assets/js/catalogue.js', import.meta.url), 'utf8');
const catalogue = JSON.parse(fs.readFileSync(new URL('../products/catalogue.json', import.meta.url), 'utf8'));

const visibleIds = (page) => page.cards.filter((card) => !card.hidden).map((card) => card.dataset.productId);

function cataloguePage(query = '') {
    const groups = [...html.matchAll(/<section data-platform-group="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)].map(([, platformGroup, markup]) => {
        const group = { dataset: { platformGroup } };
        group.cards = [...markup.matchAll(/data-product-id="([^"]+)" data-status="([^"]+)"/g)].map(([, productId, status]) => ({
            dataset: { productId, status },
            closest: () => group,
        }));
        group.querySelector = () => group.cards.find((card) => !card.hidden);
        return group;
    });
    const cards = groups.flatMap((group) => group.cards);
    const checks = [...html.matchAll(/<input data-facet="status" value="([^"]+)"/g)]
        .map(([, value]) => ({ dataset: { facet: 'status' }, value, checked: false }));
    const purchase = checks.find((input) => input.value === 'live');
    const search = { value: '', focus() {} };
    const platformMarkup = /<select\b[^>]*data-catalogue-platform[^>]*>([\s\S]*?)<\/select>/.exec(html)?.[1] ?? '';
    const platform = { value: '', options: [...platformMarkup.matchAll(/<option value="([^"]*)"/g)].map(([, value]) => ({ value })) };
    const count = {};
    const empty = {};
    const listeners = {};
    const reset = { addEventListener(event, handler) { listeners.reset = handler; } };
    const controls = {
        '[data-catalogue-search]': search,
        '[data-catalogue-platform]': platform,
        '[data-result-count]': count,
        '[data-empty-state]': empty,
        '[data-reset-filters]': reset,
    };
    const collections = {
        '[data-product-card]': cards,
        '[data-platform-group]': groups,
        'input[data-facet]': checks,
        '[data-quick-problem]': [],
    };
    const root = {
        querySelector: (selector) => controls[selector],
        querySelectorAll: (selector) => collections[selector],
        addEventListener(event, handler) { listeners[event] = handler; },
    };
    vm.runInNewContext(script, { document: { querySelector: () => root }, window: { location: { search: query } }, URLSearchParams });
    return { groups, cards, purchase, platform, count, empty, listeners };
}

test('the purchase filter shows each live product in every marketplace where it is sold', () => {
    const { groups, cards, purchase, platform, count, empty, listeners } = cataloguePage();
    purchase.checked = true;
    listeners.change();
    const liveProducts = catalogue.products.filter((product) => product.release_status === 'live');
    const expectedListings = liveProducts.flatMap((product) => product.shopfronts.map((shop) => `${shop.id}:${product.id}`));
    const visibleListings = groups.flatMap((group) => group.cards.filter((card) => !card.hidden)
        .map((card) => `${group.dataset.platformGroup === 'confluence' ? 'atlassian-marketplace' : group.dataset.platformGroup}:${card.dataset.productId}`));
    assert.deepEqual(visibleListings.sort(), expectedListings.sort());
    assert.equal(count.textContent, `${expectedListings.length} results across ${liveProducts.length} products`);
    assert.equal(empty.hidden, true);

    platform.value = 'mcpize';
    listeners.change();
    const mcpizeListings = expectedListings.filter((listing) => listing.startsWith('mcpize:')).length;
    assert.deepEqual(groups.filter((group) => !group.hidden).map((group) => group.dataset.platformGroup), ['mcpize']);
    assert.equal(cards.filter((card) => !card.hidden).length, mcpizeListings);
    assert.equal(count.textContent, `${mcpizeListings} results`);

    listeners.reset();
    assert.equal(purchase.checked, false);
    assert.equal(cards.filter((card) => !card.hidden).length, cards.length);
    assert.equal(count.textContent, `${cards.length} results across ${catalogue.products.length} products`);
});

test('live products include the two published Figma plugins and the direct Figma link opens both', () => {
    const figma = catalogue.products.filter((product) => product.marketplace_publication === 'Published on Figma Community');
    assert.ok(figma.length > 0);
    const figmaIds = figma.map((product) => product.id);
    const live = cataloguePage('?status=published');
    const expected = catalogue.products.filter((product) => product.release_status === 'live' || product.marketplace_publication);
    assert.deepEqual([...new Set(visibleIds(live))].sort(), expected.map((product) => product.id).sort());
    assert.match(html, /href="\?platform=figma&amp;status=published#catalogue-results"/);
    const figmaOnly = cataloguePage('?platform=figma&status=published');
    assert.deepEqual(visibleIds(figmaOnly), figmaIds);
    assert.deepEqual(figmaOnly.groups.filter((group) => !group.hidden).map((group) => group.dataset.platformGroup), ['figma']);
    const underReview = visibleIds(cataloguePage('?status=submitted_for_review'));
    assert.ok(figmaIds.every((id) => !underReview.includes(id)));
});

test('the Superhive filter opens the FlowDock edition at its own release status', () => {
    const flowdock = catalogue.products.find(({ id }) => id === 'flowdock-studio-cgtrader');
    const edition = flowdock.editions.find(({ platform }) => platform === 'Superhive');
    const page = cataloguePage(`?platform=superhive&status=${edition.release_status}`);
    assert.deepEqual(page.groups.filter((group) => !group.hidden).map((group) => group.dataset.platformGroup), ['superhive']);
    assert.ok(page.cards.some((card) => !card.hidden && card.dataset.productId === flowdock.id));
    assert.ok(html.includes(`href="${new URL(edition.url).pathname}"`));
});

test('purchase buttons open only products with a live marketplace offer', () => {
    const home = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    assert.ok(home.includes('href="/products/?status=live#catalogue-results"'));
    assert.ok(html.includes('href="?status=live#catalogue-results"'));
    const offered = catalogue.products.filter(p => p.release_status === 'live' && p.shopfronts.length);
    const ids = offered.map(p => p.id);
    assert.deepEqual([...new Set(visibleIds(cataloguePage('?status=live')))].sort(), ids.sort());
    const routes = [...home.matchAll(/data-home-task="([^"]+)"/g)]
        .map(m => m[1]).filter(x => !['guides', 'available'].includes(x));
    assert.ok(routes.length > 0);
    for (const id of routes) assert.ok(ids.includes(id), id + ' is not available');
});
