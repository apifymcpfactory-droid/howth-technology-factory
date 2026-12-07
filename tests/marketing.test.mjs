import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const article = fs.readFileSync(path.join(root, 'insights', 'pdf-automation-boundaries.html'), 'utf8');
const vatArticle = fs.readFileSync(path.join(root, 'insights', 'vies-validation-state-machine.html'), 'utf8');
const index = fs.readFileSync(path.join(root, 'insights', 'index.html'), 'utf8');
const vatProduct = fs.readFileSync(path.join(root, 'products', 'eu-vat-validator.html'), 'utf8');
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const js = fs.readFileSync(path.join(root, 'assets', 'js', 'main.js'), 'utf8');
const automation = fs.readFileSync(path.join(root, 'marketing', 'run-campaign.mjs'), 'utf8');
const workflowReadme = fs.readFileSync(path.join(root, 'marketing', 'README.md'), 'utf8');
const ledger = JSON.parse(fs.readFileSync(path.join(root, 'marketing', 'campaign-ledger.json'), 'utf8'));
const vatDrafts = fs.readFileSync(path.join(root, 'marketing', 'campaigns', 'HTF-20260726-EUVATVAL-001', 'platform-drafts.md'), 'utf8');
const visualRecord = fs.readFileSync(path.join(root, 'marketing', 'campaigns', 'HTF-20260726-EUVATVAL-001', 'visual-generation-record.md'), 'utf8');
const campaignLinks = JSON.parse(fs.readFileSync(path.join(root, 'marketing', 'campaign-links.json'), 'utf8'));

function markdownSection(markdown, heading, nextHeading) {
  const start = markdown.indexOf(`## ${heading}`);
  const end = nextHeading ? markdown.indexOf(`## ${nextHeading}`, start + 1) : markdown.length;
  assert.ok(start >= 0 && end > start, `missing ${heading} section`);
  return markdown.slice(start, end);
}

function visibleMarkdown(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/^(?:Post ID|Title|Subtitle|Body|Canonical source|Scheduling proposal):.*$/gmi, ' ')
    .replace(/^Disclosure:.*$/gmi, ' ')
    .replace(/[#>*_`|~-]/g, ' ');
}

function meaningfulWords(text) {
  return (text.match(/\b[\p{L}\p{N}][\p{L}\p{N}’'-]*\b/gu) || []).length;
}

function visibleHtml(html) {
  return html
    .replace(/<(script|style|nav|header|footer)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:nbsp|amp|quot|#39|#x27);/gi, ' ');
}

function visibleUrlCount(markdown) {
  const withoutLinkDestinations = markdown
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return (withoutLinkDestinations.match(/https?:\/\/\S+/g) || []).length;
}

assert.match(article, /rel="canonical" href="https:\/\/howthtechnologyfactory\.pro\/insights\/pdf-automation-boundaries\.html"/);
assert.match(article, /"@type":"TechArticle"/);
assert.match(article, /apify\.com\/apifmcpfactory\/pdf-toolkit\?/);
assert.match(article, /mcpize\.com\/mcp\/pdf-toolkit-mcp\?/);
assert.match(article, /\/products\/pdf-toolkit\.html\?/);
assert.match(index, /pdf-automation-boundaries\.html/);
assert.match(vatArticle, /rel="canonical" href="https:\/\/howthtechnologyfactory\.pro\/insights\/vies-validation-state-machine\.html"/);
assert.match(vatArticle, /HTF-20260726-EUVATVAL-001-WEBSITE-01/);
assert.match(vatArticle, /apify\.com\/apifmcpfactory\/eu-vat-validator\?/);
assert.match(vatArticle, /mcpize\.com\/mcp\/eu-vat-validator-mcp\?/);
assert.match(index, /vies-validation-state-machine\.html/);
assert.doesNotMatch(vatProduct, /official VIES database/);
assert.doesNotMatch(vatProduct, /proof of a reverse-charge check/);
assert.match(vatProduct, /national VAT databases/);
assert.match(vatProduct, /consultation number/);
assert.match(vatProduct, /property="og:image" content="https:\/\/howthtechnologyfactory\.pro\/assets\/og\/vies-review-queue\.png"/);
assert.doesNotMatch(vatProduct, /assets\/og\/default\.png/);
assert.match(sitemap, /https:\/\/howthtechnologyfactory\.pro\/insights\//);
for (const event of ['insight_view','product_view','shopfront_outbound_click','contact_submit','insight_to_product_click']) {
  assert.match(js, new RegExp(event));
}
for (const key of ['htf_product','htf_campaign','htf_platform','htf_post']) {
  assert.match(js, new RegExp(key));
}
assert.match(js, /sessionStorage/);
assert.match(js, /data\.shopfront|dataset\.shopfront/);
assert.doesNotMatch(js, /hostname === ['"]apify\.com/);
assert.doesNotMatch(js, /hostname === ['"]mcpize\.com/);
assert.doesNotMatch(js, /youtube_outbound_click/);

const liveCatalogue = JSON.parse(fs.readFileSync(path.join(root, 'products', 'catalogue.json'), 'utf8'))
  .products.filter((product) => product.release_status === 'live');
const insightsDirectory = path.join(root, 'insights');

const apifyListings = new Set(liveCatalogue.flatMap(({ shopfronts }) =>
  shopfronts.filter(({ id }) => id === 'apify').map(({ url }) => url.replace(/\/$/, ''))));
const agentOffers = JSON.parse(fs.readFileSync(path.join(insightsDirectory, 'apify-buyer-offers.json'), 'utf8')).offers;
for (const offer of agentOffers) {
  const listing = `https://apify.com/${offer.actor}`;
  assert.ok(apifyListings.has(listing), `${offer.actor} must match a live Apify shopfront`);
  assert.equal(offer.buyUrl, listing);
  assert.equal(offer.pricingUrl, `${listing}/pricing`);
  if (offer.inputSchemaUrl) assert.equal(offer.inputSchemaUrl, `${listing}/input-schema`);
  assert.equal(new URL(offer.mcpUrl).searchParams.get('tools'), offer.actor);
}
for (const file of fs.readdirSync(insightsDirectory).filter((name) => name.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(insightsDirectory, file), 'utf8');
  for (const [anchor] of html.matchAll(/<a\b[^>]*\bdata-shopfront=["'][^"']+["'][^>]*>/gi)) {
    const productId = anchor.match(/\bdata-product-id=["']([^"']+)["']/)?.[1];
    const provider = anchor.match(/\bdata-shopfront=["']([^"']+)["']/)?.[1];
    const target = new URL(anchor.match(/\bhref=["']([^"']+)["']/)[1]);
    const product = liveCatalogue.find(({ id }) => id === productId);
    assert.ok(product?.shopfronts.some((shopfront) => {
      const listing = new URL(shopfront.url);
      return shopfront.id === provider && target.origin === listing.origin &&
        [listing.pathname, `${listing.pathname.replace(/\/$/, '')}/pricing`].includes(target.pathname);
    }), `${file} has an incorrect or missing product ID for ${target.href}`);
  }
}
for (const product of liveCatalogue) {
  const page = path.join(root, new URL(product.url).pathname.slice(1));
  const html = fs.readFileSync(page, 'utf8');
  assert.match(html, /googletagmanager\.com\/gtag\/js\?id=G-L6Z8NX31VS["']/,
    `${product.id} is missing the studio Google tag`);
  assert.match(html, /gtag\(\s*['"]config['"]\s*,\s*['"]G-L6Z8NX31VS['"]/,
    `${product.id} is missing Google tag configuration`);
  assert.match(html, /<script\b[^>]*\bsrc=["'][^"']*assets\/js\/main\.js["']/,
    `${product.id} is missing the shared marketplace tracking script`);
  const outboundLinks = [...html.matchAll(/<a\b[^>]*\bhref=["'](https:\/\/[^"']+)["'][^>]*>/gi)];
  for (const [anchor, href] of outboundLinks.filter(([link]) => /\bdata-post-id=["']product-apify-pricing-/.test(link))) {
    const target = new URL(href);
    const productId = anchor.match(/\bdata-product-id=["']([^"']+)["']/)?.[1];
    assert.equal(productId, product.id, `${product.id} pricing analytics must use the website product ID`);
    const apify = product.shopfronts.find(({ id }) => id === 'apify');
    assert.ok(apify, `${product.id} is missing the Apify shopfront for its price link`);
    const listing = new URL(apify.url);
    assert.equal(target.origin, listing.origin, product.id);
    assert.equal(target.pathname, `${listing.pathname.replace(/\/$/, '')}/pricing`, product.id);
  }
  for (const shopfront of product.shopfronts) {
    const listing = new URL(shopfront.url);
    const destinationPaths = [listing.pathname, `${listing.pathname.replace(/\/$/, '')}/pricing`];
    assert.ok(outboundLinks.some(([anchor, href]) => {
      const target = new URL(href);
      return target.origin === listing.origin && destinationPaths.includes(target.pathname) &&
        new RegExp(`\\bdata-shopfront=["']${shopfront.id}["']`).test(anchor);
    }), `${product.id} is missing a tracked ${shopfront.id} purchase link to its catalogue listing`);
  }
}

for (const file of fs.readdirSync(path.join(root, 'products')).filter((name) => name.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, 'products', file), 'utf8');
  for (const match of html.matchAll(/<a\b[^>]*href=["']https:\/\/(?:apify\.com\/apifmcpfactory\/|mcpize\.com\/mcp\/)[^"']+["'][^>]*>/gi)) {
    assert.match(match[0], /data-(?:shopfront|review-source|marketplace-support|marketplace-example)=["'][a-z0-9_-]+["']/i, `${file} has an undeclared Apify or MCPize link`);
    if (/href=["']https:\/\/apify\.com\/apifmcpfactory\/[a-z0-9-]+\/issues(?:[?#][^"']*)?["']/i.test(match[0])) {
      assert.match(match[0], /data-marketplace-support=["']apify["']/i,
        `${file} has an Apify issue link without support tracking`);
      assert.doesNotMatch(match[0], /data-shopfront=/i,
        `${file} counts an Apify support link as a marketplace visit`);
    }
    if (/href=["']https:\/\/apify\.com\/apifmcpfactory\/[a-z0-9-]+\/examples\//i.test(match[0])) {
      assert.match(match[0], /data-marketplace-example=["']apify["']/i,
        `${file} has an Apify example link without example tracking`);
      assert.doesNotMatch(match[0], /data-shopfront=/i,
        `${file} counts an Apify example link as a marketplace purchase click`);
    }
  }
}

assert.equal(new Set(ledger.campaigns.map((item) => item.campaign_id)).size, ledger.campaigns.length);
assert.ok(ledger.campaigns[0].historical_tracking_note.includes('unattributed'));
assert.equal(ledger.authority, 'non_authoritative_automation_data');
assert.match(workflowReadme, /Google Drive.*03 Campaign Ledger/s);
assert.doesNotMatch(workflowReadme, /campaign-ledger\.json` is authoritative/);
assert.doesNotMatch(automation, /['"]youtube['"]/);
assert.doesNotMatch(automation, /['"]dailydev['"]/);
assert.doesNotMatch(automation, /['"]indiehackers['"]/);
assert.doesNotMatch(automation, /LinkedIn: draft only/);
assert.doesNotMatch(automation, /expected one exact Apify/);
assert.doesNotMatch(automation, /expected one exact MCPize/);
assert.match(workflowReadme, /1,000.*2,000/s);
assert.match(workflowReadme, /X and Bluesky normally use one primary first-party campaign link/);
assert.match(workflowReadme, /tracking parameters must never be printed as visible copy/i);
assert.match(automation, /1,000.*2,000/s);
assert.match(automation, /primary_clean_link/);

const mediumDraft = markdownSection(vatDrafts, 'Medium', 'DEV');
const devDraft = markdownSection(vatDrafts, 'DEV', 'X');
const xDraft = markdownSection(vatDrafts, 'X', 'Bluesky');
const blueskyDraft = markdownSection(vatDrafts, 'Bluesky', 'Reddit');
const redditDraft = markdownSection(vatDrafts, 'Reddit', 'Product Hunt');
for (const [name, copy] of [['Insight', visibleHtml(vatArticle)], ['Medium', visibleMarkdown(mediumDraft)], ['DEV', visibleMarkdown(devDraft)]]) {
  const count = meaningfulWords(copy);
  assert.ok(count >= 1000 && count <= 2000, `${name} meaningful length is ${count}, expected 1000–2000`);
}
for (const [name, copy] of [['Medium', mediumDraft], ['DEV', devDraft]]) {
  assert.doesNotMatch(visibleMarkdown(copy), /(?:utm_|htf_)(?:source|medium|campaign|content|product|platform|post)=/i, `${name} exposes tracking parameters`);
  assert.match(copy, /\[[^\]]{4,}\]\(https?:\/\/[^)]+\)/, `${name} requires descriptive hyperlinks`);
}
for (const [name, copy] of [['X', xDraft], ['Bluesky', blueskyDraft], ['Reddit', redditDraft]]) {
  assert.ok(visibleUrlCount(copy) <= 1, `${name} has more than one visible public URL`);
  assert.doesNotMatch(copy, /https?:\/\/\S+[?&](?:utm_|htf_)/i, `${name} exposes tracking parameters`);
}
assert.match(mediumDraft, /vies-evidence-record\.png/);
assert.match(devDraft, /vies-validation-state-machine\.svg/);
assert.match(visualRecord, /Preflight decision:\s*pass/i);
assert.doesNotMatch(visualRecord, /promotional banner approved/i);

const registryPostIds = campaignLinks.links.map((item) => item.post_id);
assert.equal(new Set(campaignLinks.links.map((item) => item.slug)).size, campaignLinks.links.length);
assert.equal(new Set(registryPostIds).size, registryPostIds.length);
for (const item of campaignLinks.links) {
  const destination = new URL(item.destination_url);
  assert.equal(destination.origin, 'https://howthtechnologyfactory.pro');
  assert.equal(destination.search, '');
  const redirect = fs.readFileSync(path.join(root, 'go', item.slug, 'index.html'), 'utf8');
  assert.match(redirect, /noindex,\s*nofollow,\s*noarchive/);
  assert.match(redirect, new RegExp(item.post_id, 'i'));
}
execFileSync(process.execPath, [path.join(root, 'marketing', 'build-campaign-links.mjs'), '--check'], { cwd: root });

const output = execFileSync(process.execPath, [
  path.join(root, 'marketing', 'run-campaign.mjs'),
  'https://howthtechnologyfactory.pro/products/pdf-toolkit.html',
  '--offline', '--dry-run'
], { cwd: root, encoding: 'utf8' });
const dryRun = JSON.parse(output);
assert.equal(dryRun.shopfront_verification.length, 2);
assert.ok(dryRun.shopfront_verification.some(({ url }) => url === 'https://apify.com/apifmcpfactory/pdf-toolkit/pricing'));
assert.notEqual(dryRun.angle, ledger.campaigns[0].angle);
assert.match(dryRun.campaign_id, /^HTF-\d{8}-[A-Z0-9]+-\d{3}$/);
assert.equal(new Set(dryRun.publications.map((item) => item.post_id)).size, dryRun.publications.length);
assert.deepEqual(
  dryRun.publications.map((item) => item.platform),
  ['website', 'medium', 'devto', 'x', 'bluesky', 'reddit', 'producthunt', 'hackernews', 'apify', 'mcpize']
);
assert.equal(dryRun.publications.find((item) => item.platform === 'apify').status, 'listing_assessment_required');
assert.equal(dryRun.publications.find((item) => item.platform === 'mcpize').status, 'listing_assessment_required');
for (const publication of dryRun.publications) {
  assert.notEqual(publication.platform, 'youtube');
  for (const link of Object.values(publication.tracked_links)) {
    const url = new URL(link);
    assert.equal(url.searchParams.get('htf_product'), 'pdf-toolkit');
    assert.equal(url.searchParams.get('htf_campaign'), dryRun.campaign_id);
    assert.equal(url.searchParams.get('htf_platform'), publication.platform);
    assert.equal(url.searchParams.get('htf_post'), publication.post_id);
    assert.equal(url.searchParams.get('utm_source'), publication.platform);
    assert.equal(url.searchParams.get('utm_campaign'), dryRun.campaign_id.toLowerCase());
    assert.equal(url.searchParams.get('utm_content'), publication.post_id.toLowerCase());
  }
}
console.log('marketing tests passed');
