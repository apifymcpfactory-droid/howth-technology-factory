import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'assets', 'js', 'main.js'), 'utf8');

const blueskyQuery = '?utm_source=bluesky&utm_medium=organic&utm_campaign=stage1&utm_content=stage1-bsky-01&htf_product=pdf-toolkit&htf_campaign=HTF-STAGE1&htf_platform=bluesky&htf_post=HTF-STAGE1-BSKY-01';

function runPage(pathname, {
  analyticsOnly = false,
  search = blueskyQuery,
  prior = {},
  referrer = '',
  ownedUrl = 'https://howthtechnologyfactory.pro/products/pdf-toolkit.html',
  enquiryProduct,
  resourceUrl,
  resourceProductId,
  exampleUrl,
} = {}) {
  const listeners = new Map();
  const events = [];
  const store = new Map([['htf_campaign_attribution', JSON.stringify(prior)]]);
  const ownedLink = {
    href: ownedUrl,
    dataset: enquiryProduct ? { enquiryProduct, placement: 'guide-question', campaignId: 'guide' } : {},
    textContent: 'PDF Toolkit',
  };
  const shopfrontLink = {
    href: 'https://future-shop.example/pdf-toolkit',
    dataset: { shopfront: 'future_shop' },
    textContent: 'Future shop',
  };
  const supportLink = {
    href: 'https://future-shop.example/pdf-toolkit/issues',
    dataset: { marketplaceSupport: 'future_shop', shopfront: 'future_shop' },
    textContent: 'Report a problem',
  };
  const reviewLink = {
    href: 'https://reviews.example/pdf-toolkit',
    dataset: { reviewSource: 'future_reviews', productId: 'pdf-toolkit' },
    textContent: 'Read independent reviews',
  };
  const demoLink = {
    href: 'https://howthtechnologyfactory.pro/products/demos/projectkit/',
    dataset: { productDemo: 'projectkit-jira' },
    textContent: 'Try browser demo',
  };
  const location = new URL(pathname + search, 'https://howthtechnologyfactory.pro');
  let playVideo;
  const video = {
    dataset: { productVideo: 'creative-cut-comparison' },
    addEventListener(name, callback, options) {
      assert.equal(name, 'playing');
      assert.equal(options.once, true);
      playVideo = callback;
    },
  };
  const example = {
    dataset: { workedExample: 'two-slots', productId: 'save-game-migration-unity', campaignId: 'unity-test' },
    addEventListener(name, callback) { this[name] = callback; },
    removeEventListener(name, callback) { if (this[name] === callback) delete this[name]; },
  };
  const document = {
    referrer,
    currentScript: { hasAttribute: (name) => analyticsOnly && name === 'data-analytics-only' },
    addEventListener(name, callback) {
      const callbacks = listeners.get(name) || [];
      callbacks.push(callback);
      listeners.set(name, callbacks);
    },
    querySelector() { return null; },
    querySelectorAll(selector) {
      if (selector === 'details[data-worked-example]') return [example];
      if (selector === 'a[href]') return [ownedLink];
      return selector === 'video[data-product-video]' && pathname.includes('creative-cut-comparison') ? [video] : [];
    },
  };
  const window = {
    location,
    document,
    URLSearchParams,
    sessionStorage: {
      getItem(key) { return store.get(key) || null; },
      setItem(key, value) { store.set(key, value); },
    },
    lucide: { createIcons() { assert.equal(analyticsOnly, false); } },
    gtag(name, eventName, parameters) {
      events.push({ name, eventName, parameters });
    },
  };
  vm.runInNewContext(source, {
    window,
    document,
    URL,
    URLSearchParams,
    FormData: class {},
    console,
    setTimeout,
    clearTimeout,
  });
  for (const callback of listeners.get('DOMContentLoaded') || []) callback();
  for (const callback of listeners.get('click') || []) {
    callback({ target: { closest: () => shopfrontLink } });
    callback({ target: { closest: () => reviewLink } });
    callback({ target: { closest: () => demoLink } });
    callback({ target: { closest: () => supportLink } });
    callback({ target: { closest: () => ownedLink } });
    if (exampleUrl) {
      callback({ target: { closest: () => ({
        href: exampleUrl,
        dataset: { marketplaceExample: 'apify', campaignId: 'posting-coverage', postId: 'prefilled-example' },
      }) } });
    }
    if (resourceUrl) {
      callback({ target: { closest: () => ({
        href: resourceUrl,
        dataset: { workflowResource: 'json', productId: resourceProductId, campaignId: 'career-replay', postId: 'replay-json' },
      }) } });
    }
  }
  return { events, example, ownedLink, shopfrontLink, reviewLink, playVideo, stored: JSON.parse(store.get('htf_campaign_attribution')) };
}

const insight = runPage('/insights/pdf-automation-boundaries.html');
assert.equal(insight.events[0].eventName, 'insight_view');
assert.equal(insight.events[0].parameters.product_id, 'pdf-toolkit');
assert.equal(insight.events[0].parameters.campaign_id, 'HTF-STAGE1');
assert.equal(insight.events[0].parameters.platform_id, 'bluesky');
assert.equal(insight.events[0].parameters.post_id, 'HTF-STAGE1-BSKY-01');
assert.equal(insight.events[1].eventName, 'shopfront_outbound_click');
assert.equal(insight.events[1].parameters.shopfront_id, 'future_shop');
assert.equal(insight.events[2].eventName, 'future_shop_outbound_click');
assert.equal(insight.events[3].eventName, 'review_source_click');
assert.equal(insight.events[3].parameters.product_id, 'pdf-toolkit');
assert.equal(insight.events[3].parameters.review_source, 'future_reviews');
assert.equal(insight.events[3].parameters.destination_url, 'https://reviews.example/pdf-toolkit');
assert.equal(insight.events[3].parameters.campaign_id, 'HTF-STAGE1');
assert.equal(insight.events[3].parameters.post_id, 'HTF-STAGE1-BSKY-01');
assert.equal(insight.events[3].parameters.platform, 'bluesky');
assert.match(insight.ownedLink.href, /htf_campaign=HTF-STAGE1/);
assert.match(insight.shopfrontLink.href, /htf_post=HTF-STAGE1-BSKY-01/);
assert.equal(insight.reviewLink.href, 'https://reviews.example/pdf-toolkit');
assert.equal(insight.stored.htf_product, 'pdf-toolkit');

const product = runPage('/products/pdf-toolkit.html');
assert.equal(product.events[0].eventName, 'product_view');
assert.equal(product.events[0].parameters.utm_source, 'bluesky');
const untaggedProduct = runPage('/products/pdf-toolkit.html', { search: '' });
assert.equal(untaggedProduct.events[0].parameters.product_id, 'pdf-toolkit');
assert.equal(untaggedProduct.events[1].parameters.product_id, 'pdf-toolkit');
assert.equal(untaggedProduct.events[2].parameters.product_id, 'pdf-toolkit');
const differentProduct = runPage('/products/creative-cut-comparison.html');
assert.equal(differentProduct.events[0].parameters.product_id, 'creative-cut-comparison');
assert.equal(differentProduct.events[1].parameters.product_id, 'creative-cut-comparison');
assert.equal(differentProduct.events[1].parameters.campaign_id, 'HTF-STAGE1');
const demoEvent = product.events.find(({ eventName }) => eventName === 'product_demo_click');
assert.equal(demoEvent.parameters.product_id, 'projectkit-jira');
assert.equal(demoEvent.parameters.demo_path, '/products/demos/projectkit/');
assert.equal(demoEvent.parameters.campaign_id, 'HTF-STAGE1');
assert.equal(demoEvent.parameters.post_id, 'HTF-STAGE1-BSKY-01');

const analyticsOnly = runPage('/insights/pdf-automation-boundaries.html', { analyticsOnly: true });
assert.equal(analyticsOnly.events[0].eventName, 'insight_view');
const analyticsOnlyClick = analyticsOnly.events.find(({ eventName }) => eventName === 'future_shop_outbound_click');
assert.equal(analyticsOnlyClick.parameters.post_id, 'HTF-STAGE1-BSKY-01');
assert.equal(analyticsOnlyClick.parameters.link_url, 'https://future-shop.example/pdf-toolkit');
assert.equal(analyticsOnly.shopfrontLink.href, 'https://future-shop.example/pdf-toolkit');
assert.equal(analyticsOnly.ownedLink.href, 'https://howthtechnologyfactory.pro/products/pdf-toolkit.html');

const supportEvents = product.events.filter(({ eventName }) => eventName === 'marketplace_support_click');
assert.equal(supportEvents.length, 1);
assert.equal(supportEvents[0].parameters.link_url, 'https://future-shop.example/pdf-toolkit/issues');
assert.equal(supportEvents[0].parameters.shopfront_id, 'future_shop');
assert.equal(product.events.filter(({ eventName }) => eventName === 'shopfront_outbound_click').length, 1);

const newCampaign = runPage('/products/pdf-toolkit.html', {
  search: '?utm_source=email&utm_medium=outreach&utm_campaign=december&utm_content=reply-01',
  prior: insight.stored,
});
assert.equal(newCampaign.events[0].parameters.campaign_id, 'december');
assert.equal(newCampaign.events[0].parameters.post_id, 'reply-01');
assert.equal(newCampaign.events[0].parameters.platform_id, 'email');
assert.equal(newCampaign.stored.htf_campaign, undefined);
assert.equal(newCampaign.stored.htf_post, undefined);

const legacyPlacement = runPage('/products/career-board-feed.html', {
  search: '?utm_source=reddit&utm_medium=organic&utm_campaign=htf-20261206-career-feed-001&utm_content=reddit-mcp-showcase-01&htf_product_id=career-board-feed&htf_campaign_id=htf-20261206-career-feed-001&htf_platform_id=reddit&htf_post_id=reddit-mcp-showcase-01',
  prior: insight.stored,
});
assert.equal(legacyPlacement.events[0].parameters.product_id, 'career-board-feed');
assert.equal(legacyPlacement.events[0].parameters.campaign_id, 'htf-20261206-career-feed-001');
assert.equal(legacyPlacement.events[1].parameters.post_id, 'reddit-mcp-showcase-01');
assert.equal(legacyPlacement.stored.htf_platform, 'reddit');

const aliasOnly = runPage('/products/career-board-feed.html', {
  search: '?htf_campaign_id=career-board-test&htf_post_id=legacy-post&htf_post=current-post',
  prior: insight.stored,
});
assert.equal(aliasOnly.events[0].parameters.campaign_id, 'career-board-test');
assert.equal(aliasOnly.events[1].parameters.post_id, 'current-post');
assert.equal(aliasOnly.events[0].parameters.utm_source, undefined);

const continuation = runPage('/products/pdf-toolkit.html', { search: '', prior: insight.stored });
assert.equal(continuation.events[0].parameters.campaign_id, 'HTF-STAGE1');

const onsiteNavigation = runPage('/products/pdf-toolkit.html', {
  search: '',
  prior: insight.stored,
  referrer: 'https://howthtechnologyfactory.pro/insights/',
});
assert.equal(onsiteNavigation.events[0].parameters.campaign_id, 'HTF-STAGE1');

const worksheetPlacement = runPage('/insights/storefront-promotion-check.html', {
  search: '?htf_post=home-storefront-worksheet-01',
  prior: insight.stored,
  referrer: 'https://howthtechnologyfactory.pro/',
});
assert.equal(worksheetPlacement.events[0].parameters.campaign_id, 'HTF-STAGE1');
assert.equal(worksheetPlacement.events[0].parameters.platform_id, 'bluesky');
assert.equal(worksheetPlacement.events[0].parameters.utm_content, 'stage1-bsky-01');
assert.equal(worksheetPlacement.events[0].parameters.post_id, 'home-storefront-worksheet-01');

const newOnsiteCampaign = runPage('/insights/storefront-promotion-check.html', {
  search: '?htf_campaign=worksheet-challenge&htf_post=worksheet-challenge-example',
  prior: insight.stored,
  referrer: 'https://howthtechnologyfactory.pro/',
});
assert.equal(newOnsiteCampaign.events[0].parameters.campaign_id, 'worksheet-challenge');
assert.equal(newOnsiteCampaign.events[0].parameters.utm_source, undefined);

const externalPlacement = runPage('/insights/storefront-promotion-check.html', {
  search: '?htf_post=external-worksheet-share',
  prior: insight.stored,
  referrer: 'https://howthtechnology.hashnode.dev/',
});
assert.equal(externalPlacement.events[0].parameters.post_id, 'external-worksheet-share');
assert.equal(externalPlacement.events[0].parameters.campaign_id, undefined);

const apifyReturn = runPage('/products/pdf-toolkit.html', {
  search: '',
  prior: insight.stored,
  referrer: 'https://apify.com/',
});
assert.equal(apifyReturn.events[0].parameters.campaign_id, undefined);
assert.equal(apifyReturn.events[1].parameters.post_id, undefined);
assert.deepEqual(apifyReturn.stored, {});

const newLink = 'https://howthtechnologyfactory.pro/products/pdf-toolkit.html?utm_source=email&utm_campaign=december&utm_content=reply-02';
assert.equal(runPage('/insights/', { ownedUrl: newLink }).ownedLink.href, newLink);

const exampleUrl = 'https://apify.com/apifmcpfactory/career-site-posting-index/examples/review-job-feed-coverage-before-removals';
const prefilledExampleEvents = runPage('/products/career-site-posting-index.html', { search: '', exampleUrl }).events;
const exampleClick = prefilledExampleEvents.find(({ eventName }) => eventName === 'marketplace_example_click');
assert.equal(exampleClick.parameters.link_url, exampleUrl);
assert.equal(exampleClick.parameters.product_id, 'career-site-posting-index');
assert.equal(exampleClick.parameters.campaign_id, 'posting-coverage');
assert.equal(exampleClick.parameters.post_id, 'prefilled-example');
assert.equal(prefilledExampleEvents.filter(({ parameters }) => parameters.link_url === exampleUrl).length, 1);

const replayUrl = 'https://howthtechnologyfactory.pro/assets/career-board-feed/partial-refresh-example.json';
const replay = runPage('/insights/', { resourceUrl: replayUrl, resourceProductId: 'career-board-feed' }).events
  .filter(({ eventName }) => eventName === 'workflow_resource_click');
assert.equal(replay.length, 1);
assert.equal(replay[0].parameters.link_url, replayUrl);
assert.equal(replay[0].parameters.campaign_id, 'career-replay');
assert.equal(replay[0].parameters.post_id, 'replay-json');
assert.equal(replay[0].parameters.product_id, 'career-board-feed');

const leiGuide = '/products/legal-entity-identity-review.html';
const leiExample = 'https://howthtechnologyfactory.pro/assets/legal-entity-identity-review/public-gleif-input.json';
const leiResourceClick = runPage(leiGuide, { resourceUrl: leiExample }).events
  .find(({ eventName }) => eventName === 'workflow_resource_click');
assert.equal(leiResourceClick.parameters.product_id, 'legal-entity-identity-review');

const catalogueUrl = 'https://howthtechnologyfactory.pro/insights/apify-buyer-offers.json';
const catalogueClick = runPage('/insights/', { resourceUrl: catalogueUrl }).events
  .find(({ eventName }) => eventName === 'workflow_resource_click');
assert.equal(catalogueClick.parameters.product_id, undefined);
for (const resourceUrl of [replayUrl.replace('.json', '.csv'), 'https://outside.example/replay.json']) {
  assert.equal(runPage('/insights/', { resourceUrl }).events
    .some(({ eventName }) => eventName === 'workflow_resource_click'), false);
}

const walkthrough = runPage('/products/creative-cut-comparison.html');
assert.equal(walkthrough.events.some(({ eventName }) => eventName === 'product_video_start'), false);
walkthrough.playVideo();
const videoStarts = walkthrough.events.filter(({ eventName }) => eventName === 'product_video_start');
assert.equal(videoStarts.length, 1);
assert.equal(videoStarts[0].parameters.product_id, 'creative-cut-comparison');

const untaggedArticle = runPage('/insights/unity-save-migration-rehearsal.html', {
  analyticsOnly: true,
  search: '',
  ownedUrl: 'https://howthtechnologyfactory.pro/products/save-game-migration-unity.html#features',
});
const nextProduct = untaggedArticle.events.find(event => event.eventName === 'insight_to_product_click');
assert.equal(nextProduct.parameters.product_id, 'save-game-migration-unity');

assert.equal(untaggedArticle.events.filter(({eventName}) => eventName === 'insight_to_product_click').length, 1);
untaggedArticle.example.toggle();
untaggedArticle.example.open = true;
untaggedArticle.example.toggle();
assert.equal(untaggedArticle.example.toggle, undefined);
const opened = untaggedArticle.events.filter(({eventName}) => eventName === 'worked_example_open');
assert.equal(opened.length, 1);
assert.equal(opened[0].parameters.campaign_id, 'unity-test');
assert.equal(opened[0].parameters.product_id, 'save-game-migration-unity');
assert.equal(opened[0].parameters.example_id, 'two-slots');
console.log('tracking runtime tests passed');

// A question is an expression of interest. Only a form receipt can count as a submission.
const questionProduct = 'confluence-reporting-workbench';
const enquiryUrl = 'https://howthtechnologyfactory.pro/contact.html?htf_enquiry=' + questionProduct;
for (const analyticsOnly of [true, false]) {
  const enquiryPage = runPage('/insights/confluence-report-totals.html', {
    analyticsOnly, ownedUrl: enquiryUrl, enquiryProduct: questionProduct,
  });
  const actions = enquiryPage.events.filter(e => e.eventName === 'product_enquiry_click');
  assert.equal(actions.length, 1);
  assert.equal(actions[0].parameters.placement, 'guide-question');
  assert.equal(actions[0].parameters.product_id, questionProduct);
  assert.equal(actions[0].parameters.post_id, 'HTF-STAGE1-BSKY-01');
  assert.equal(actions[0].parameters.campaign_id, 'HTF-STAGE1');
  assert.equal('link_url' in actions[0].parameters, false);
  assert.equal(enquiryPage.events.some(e => e.eventName === 'contact_submit'), false);
}
for (const ownedUrl of [enquiryUrl.replace('howthtechnologyfactory.pro', 'example.com'), enquiryUrl + '-other']) {
  const other = runPage('/insights/', { ownedUrl, enquiryProduct: questionProduct });
  assert.equal(other.events.some(e => e.eventName === 'product_enquiry_click'), false);
}
