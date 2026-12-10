import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const babelParser = require('@babel/parser');
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('all original public pages and visual assets remain present and unchanged', () => {
  for (const file of ['index.html','about.html','services.html','clients.html','insights.html','partner.html','contact.html']) {
    assert.ok(fs.existsSync(path.join(root, 'legacy', file)), `Missing original page ${file}`);
  }
  for (const file of ['style.css','fx.css','site.js','fx.js','config.js']) {
    assert.equal(read(`legacy/assets/${file}`), read(`public/assets/${file}`), `Original asset differs: ${file}`);
  }
  assert.match(read('legacy/services.html'), /class="sv"/);
  assert.match(read('legacy/index.html'), /class="tabs"/);
});

test('React page JSX parses and retains the original page HTML rendering approach', () => {
  const source = read('src/site/LegacyPage.jsx');
  assert.doesNotThrow(() => babelParser.parse(source, { sourceType: 'module', plugins: ['jsx'] }));
  assert.doesNotThrow(() => babelParser.parse(read('src/admin/Admin.jsx'), { sourceType: 'module', plugins: ['jsx'] }));
  assert.match(source, /dangerouslySetInnerHTML=\{\{ __html: page\.html \}\}/);
  assert.match(source, /renderServicePage\(root, services\)/);
  assert.match(source, /renderOverviewSlides\(root, services\)/);
});

test('original service-page bookmarks and homepage layout overrides are preserved', () => {
  const page = read('src/site/LegacyPage.jsx');
  const css = read('src/site/app.css');
  assert.match(page, /legacyAnchorId = \["software", "education", "ecommerce", "ai"\]\[index\]/);
  assert.match(page, /data-page=\{pageSlug\}/);
  assert.doesNotMatch(css, /#legacy-root \.pre\{display:none\}/);
  assert.match(page, /sessionStorage\.getItem\(\"zpre_v3\"\)/);
  assert.match(page, /if \(pageSlug === \"home\"\)/);
  assert.match(page, /if \(!intro\)/);
  assert.match(css, /#legacy-root\[data-page=\"home\"\] \.stage\{height:470px\}/);
  assert.match(css, /#legacy-root \.nw\{min-height:740px;height:auto\}/);
});

test('first-visit Zaware logo intro is restored and shown once per browser session', () => {
  const html = read('legacy/index.html');
  const app = read('src/site/app.css');
  const page = read('src/site/LegacyPage.jsx');
  const fx = read('public/assets/fx.js');
  assert.match(html, /class="pre" id="pre"/);
  assert.doesNotMatch(app, /#legacy-root \.pre\s*\{\s*display\s*:\s*none/);
  assert.match(page, /sessionStorage\.getItem\(\"zpre_v3\"\)/);
  assert.match(page, /if \(pageSlug === \"home\"\)/);
  assert.match(page, /if \(!intro\)/);
  assert.match(fx, /if\(document\.readyState==='complete'\)setTimeout\(hide,RM\?0:2200\)/);
  assert.doesNotMatch(fx, /else\{try\{sessionStorage\.zpre_v3=1/);
});

test('service page updates existing original panels instead of rebuilding them from one template', () => {
  const source = read('src/site/LegacyPage.jsx');
  assert.match(source, /let panel = panels\[index\]/);
  assert.match(source, /panel\.querySelector\("\.svl h2"\)/);
  assert.match(source, /panel\.querySelector\("\.svr"\)/);
  assert.doesNotMatch(source, /existing\.forEach\(el\s*=>\s*el\.remove\(\)\)/);
  assert.match(source, /const points = featuresOf\(item\)\.length \? featuresOf\(item\) : \[item\.subtitle \|\| item\.category/);
});

test('home service cards and tabs preserve original SVG markup and remain linked to their own service records', () => {
  const source = read('src/site/LegacyPage.jsx');
  assert.match(source, /updateServiceCard\(card, item\)/);
  assert.match(source, /setTextPreservingMarkup\(tab, item\.title\)/);
  assert.match(source, /tab\.setAttribute\("aria-controls", `pn-\$\{key\}`\)/);
  assert.match(source, /panel\.id = `pn-\$\{key\}`/);
  assert.match(source, /href = `services\.html#service-\$\{item\.id\}`/);
});

test('clients feed every client grid, navigation dropdown, footer, counter and network diagram', () => {
  const source = read('src/site/LegacyPage.jsx');
  const network = read('public/assets/net.js');
  for (const marker of ['.vens', '.dd .menu', 'footer .fg > div', 'window.zawareNetworkClients']) assert.ok(source.includes(marker), `Missing ${marker}`);
  assert.match(network, /window\.zawareNetworkClients/);
  assert.match(network, /const divisions = \[\s*\{/);
  assert.match(network, /customBranches/);
  assert.match(network, /client\.branch/);
  assert.match(network, /branches\.forEach\(branch => line\(core\.x/);
  assert.match(network, /c: ORANGE/);
  assert.match(network, /c: TEAL/);
  assert.doesNotMatch(network, /GOLD|#E6A23C|zawareNetworkServices/);
  assert.match(network, /function node\(/);
});

test('service and client collections remain type-scoped in the API; public order preserves seeded layout', () => {
  const api = read('server/index.js');
  assert.match(api, /SELECT \* FROM items WHERE type=\? AND published=1 ORDER BY id ASC/);
  assert.match(api, /UPDATE items SET[\s\S]*WHERE id=\? AND type=\?/);
  assert.match(api, /DELETE FROM items WHERE id=\? AND type=\?/);
  assert.match(api, /INSERT INTO items\(type,title,subtitle,description,url,category,image,published\)/);
});

test('category dropdown is database-backed, separated by content type and retains custom categories', () => {
  const schema = read('server/db.js'), api = read('server/index.js'), admin = read('src/admin/Admin.jsx');
  assert.match(schema, /CREATE TABLE IF NOT EXISTS categories/);
  assert.match(schema, /UNIQUE\(type,name\)/);
  assert.match(schema, /INSERT OR IGNORE INTO categories\(type,name\)[\s\S]*FROM items/);
  assert.match(api, /SELECT name FROM categories WHERE type=\?/);
  assert.match(admin, /api\(`\/admin\/categories\/\$\{type\}`/);
  assert.match(admin, /categories\.map\(c=><option key=\{c\} value=\{c\}>\{c\}<\/option>\)/);
  assert.match(admin, /<option value="__add_custom_category__">Other \(add a new category\)<\/option>/);
  assert.match(api, /INSERT OR IGNORE INTO categories\(type,name\)/);
});


test('older service records are safely backfilled from original service details without overwriting admin edits', () => {
  const seed = read('server/seed.js');
  assert.match(seed, /Older app builds imported only the short homepage service summaries/);
  assert.match(seed, /String\(existing\.description\)\.trim\(\) === summary/);
  assert.match(seed, /features\.join\(" \| "\)/);
});

test('network assets used by the app and original source stay in sync', () => {
  assert.equal(read('legacy/assets/net.js'), read('public/assets/net.js'));
  assert.match(read('src/site/LegacyPage.jsx'), /window\.zawareNetworkClients = clients\.map/);
  assert.doesNotMatch(read('src/site/LegacyPage.jsx'), /window\.zawareNetworkServices/);
});


test('client and service forms collect the website fields and store them in the existing public data model', () => {
  const admin = read('src/admin/Admin.jsx');
  assert.match(admin, /Industry \/ business type/);
  assert.match(admin, /Country \/ location/);
  assert.match(admin, /Network branch \/ category/);
  assert.match(admin, /Products \/ services \/ key points/);
  assert.match(admin, /Client website URL/);
  assert.match(admin, /Delivered by \/ provider/);
  assert.match(admin, /Service features \/ deliverables/);
  assert.match(admin, /featureLines\.join\(" \| "\)/);
  assert.match(admin, /payload\.subtitle=\[form\.industry,form\.country\]/);
});

test('network script initializes with real saved data, adds a branch for an unmatched category, and updates live counters', async () => {
  const vm = await import('node:vm');
  const network = read('public/assets/net.js');
  const attributes = {}, values = { clients: 0, divisions: 0, countries: 0 };
  const ctx = new Proxy({ measureText: text => ({ width: String(text).length * 7 }) }, { get(target, key) { return key in target ? target[key] : () => {}; }, set(target, key, value) { target[key] = value; return true; } });
  const canvas = { style: {}, getContext: () => ctx, setAttribute: (key, value) => { attributes[key] = value; }, addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  const box = { style: {}, getBoundingClientRect() { return { width: 1200, height: Number.parseInt(this.style.height, 10) || 600 }; } };
  const counters = ['clients', 'divisions', 'countries'].map(label => ({
    querySelector(selector) { return selector === 'small' ? { textContent: label } : { dataset: {}, textContent: '', set textContent(value) { values[label] = Number(value); }, get textContent() { return String(values[label]); } }; }
  }));
  const windowObject = {
    devicePixelRatio: 1, addEventListener() {}, removeEventListener() {}, open() {},
    zawareNetworkClients: [
      { title: 'ZevIQ AI', category: 'Artificial Intelligence', subtitle: 'Artificial Intelligence · UK', url: 'https://zeviqai.co.uk/' },
      { title: 'HCA London', category: 'Healthcare Education', subtitle: 'Healthcare Education · UK', url: 'https://hcalondon.co.uk/' },
      { title: 'Inspire Click', category: 'E-commerce', subtitle: 'E-commerce · UK', url: 'https://inspireclick.co.uk/' },
      { title: 'ShadBaad Virsa', category: 'Apparel', subtitle: 'Apparel · Pakistan', url: 'https://shadbaad.pk/' },
      { title: 'New Client', category: 'Renewable Energy', subtitle: 'Renewable Energy · Germany', url: 'https://example.com/' },
      { title: 'Inclick', category: 'E-commerce', subtitle: 'E-commerce · UK', url: 'https://inclicks.co.uk/' }
    ]
  };
  class Observer { observe() {} disconnect() {} }
  const animationQueue = [];
  const sandbox = {
    window: windowObject, document: {
      querySelector(selector) { return selector === '#nc' ? canvas : selector === '#nw' ? box : null; },
      querySelectorAll() { return counters; }, getElementById() { return null; }
    },
    Path2D: class Path2D {}, matchMedia: () => ({ matches: false }),
    IntersectionObserver: Observer, ResizeObserver: Observer,
    requestAnimationFrame: callback => { animationQueue.push(callback); return animationQueue.length; }, cancelAnimationFrame() {},
    location: { href: '' }, Math, Map, Set, Array, String, Number
  };
  vm.runInNewContext(network, sandbox);
  const firstFrame = animationQueue.shift();
  assert.equal(typeof firstFrame, 'function');
  firstFrame(16);
  assert.match(attributes['aria-label'], /5 divisions and 6 clients/);
  assert.equal(values.clients, 6);
  assert.equal(values.divisions, 5);
  assert.equal(values.countries, 3);
  assert.equal(typeof windowObject.__zawareNetworkCleanup, 'function');
  windowObject.__zawareNetworkCleanup();
});


test('network preserves the original four Zaware divisions and excludes service records', () => {
  const network = read('public/assets/net.js');
  for (const division of ['Software', 'Education', 'E-commerce', 'AI & Automation']) assert.ok(network.includes(`n: '${division}'`));
  assert.match(network, /const divisions =/);
  assert.match(network, /customBranches/);
  assert.doesNotMatch(network, /rawServices|zawareNetworkServices|serviceNodes/);
});

test('hero overview carousel is populated from saved services before its auto-advance script runs', () => {
  const source = read('src/site/LegacyPage.jsx');
  assert.match(source, /function renderOverviewSlides\(root, services\)/);
  assert.match(source, /slide\.dataset\.serviceId/);
  assert.match(source, /paragraphs\[1\]\.textContent = points\.length \? points\.join/);
  assert.match(source, /slice\(services\.length\)\.forEach/);
  assert.match(source, /renderOverviewSlides\(root, services\)/);
  assert.match(read('legacy/index.html'), /setTimeout\(\(\)=>go\(\(i\+1\)%sl\.length\),4000\)/);
});

test('network restores the original animated radial canvas, Urbanist font and brand colours', () => {
  const network = read('public/assets/net.js');
  assert.match(network, /function line\(/);
  assert.match(network, /function node\(/);
  assert.match(network, /Urbanist, Arial, sans-serif/);
  assert.match(network, /#102033/);
  assert.match(network, /#10B7A5/);
  assert.match(network, /#F26A3D/);
  assert.doesNotMatch(network, /#E6A23C|color: GOLD/);
});

test('mobile network expands vertically for every branch and client instead of clipping the graph', async () => {
  const vm = await import('node:vm');
  const network = read('public/assets/net.js');
  const attributes = {}, animationQueue = [], nodeArcs = [];
  const ctx = new Proxy({ measureText: value => ({ width: String(value).length * 6 }) }, {
    get(target, key) { if (key === 'arc') return (x,y,r) => { if (r >= 18 && r <= 35) nodeArcs.push({x,y,r}); }; return key in target ? target[key] : () => {}; },
    set(target, key, value) { target[key] = value; return true; }
  });
  const canvas = { style: {}, width: 0, height: 0, getContext: () => ctx,
    setAttribute: (key, value) => { attributes[key] = value; }, addEventListener() {}, removeEventListener() {},
    getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  const box = { style: {}, getBoundingClientRect() { return { width: 253, height: Number.parseInt(this.style.height, 10) || 560 }; } };
  const clients = [
    ['Software Development','Software · UK'], ['Software Development','Software · UK'],
    ['Education & Training','Education · UK'], ['E-commerce & Retail','Retail · UK'],
    ['E-commerce & Retail','Retail · UK'], ['E-commerce & Retail','Retail · UK'],
    ['AI & Automation','AI · Pakistan'], ['Renewable Energy','Energy · Germany'], ['Renewable Energy','Energy · Germany']
  ].map(([category, subtitle], index) => ({ id: index + 1, title: `Client ${index + 1}`, category, subtitle, url: 'https://example.com' }));
  const windowObject = { devicePixelRatio: 2, addEventListener() {}, removeEventListener() {}, open() {}, zawareNetworkClients: clients }; 
  class Observer { observe() {} disconnect() {} }
  const sandbox = {
    window: windowObject,
    document: { querySelector: selector => selector === '#nc' ? canvas : selector === '#nw' ? box : null, querySelectorAll: () => [], getElementById: () => null },
    Path2D: class Path2D {}, matchMedia: () => ({ matches: false }), IntersectionObserver: Observer, ResizeObserver: Observer,
    requestAnimationFrame: callback => { animationQueue.push(callback); return animationQueue.length; }, cancelAnimationFrame() {},
    location: { href: '' }, Math, Map, Set, Array, String, Number
  };
  vm.runInNewContext(network, sandbox);
  assert.ok(Number.parseInt(box.style.height, 10) > 700, 'mobile canvas height should grow to fit extra clients and categories');
  assert.equal(canvas.width, 560, 'narrow mobile canvas should use its minimum logical width at device pixel ratio');
  assert.match(attributes['aria-label'], /5 divisions and 9 clients/);
  animationQueue.shift()(16);
  for (let i = 0; i < nodeArcs.length; i++) for (let j = i + 1; j < nodeArcs.length; j++) {
    const a = nodeArcs[i], b = nodeArcs[j];
    assert.ok(Math.hypot(a.x-b.x, a.y-b.y) >= a.r+b.r-2, `mobile nodes overlap: ${i} ${JSON.stringify(a)} and ${j} ${JSON.stringify(b)}`);
  }
  windowObject.__zawareNetworkCleanup();
});


test('new clients fan outward from their own branch instead of sharing one global orbit', () => {
  const network = read('public/assets/net.js');
  assert.match(network, /const groups = new Map\(\)/);
  assert.match(network, /const direction = mobile \? Math\.atan2\(branch\.y - cy, branch\.x - cx\) : rad\(branch\.angle\)/);
  assert.match(network, /const fanAngle = direction \+ rad\(\(slot - \(ringCount - 1\) \/ 2\) \* angleStep\)/);
  assert.match(network, /client\.px = branch\.x/);
  assert.match(network, /const maxChars = mobile \? 12 : 16/);
  assert.match(network, /lines\.forEach\(\(text, index\) => ctx\.fillText/);
  assert.match(network, /const angle = branch\.a/);
});

test('new project has isolated API and frontend ports so the older 5173 project cannot share its admin database API', () => {
  const api = read('server/index.js'), vite = read('vite.config.js'), env = read('.env.example');
  assert.match(api, /process\.env\.PORT \|\| 5002/);
  assert.match(vite, /port: 5174, strictPort: true/);
  assert.match(vite, /http:\/\/localhost:5002/);
  assert.match(env, /^PORT=5002$/m);
});

test('first visit intro is explicitly made visible before legacy scripts initialize', () => {
  const page = read('src/site/LegacyPage.jsx');
  assert.match(page, /let intro = root\.querySelector\("#pre"\)/);
  assert.match(page, /intro\.innerHTML = '<svg viewBox/);
  assert.match(page, /intro\.style\.display = "grid"/);
  assert.match(page, /intro\.classList\.remove\("out"\)/);
});


test('insights categories and visual icons are generated from every saved insight', () => {
  const page = read('src/site/LegacyPage.jsx');
  assert.match(page, /function renderInsights\(root, insights\)/);
  assert.match(page, /const categories = \[\.\.\.new Set\(insights\.map/);
  assert.match(page, /data-f=\"\$\{esc\(category\)\}\"/);
  assert.match(page, /function insightIcon\(category\)/);
  assert.match(page, /wordpress/);
  assert.match(page, /item\.image/);
  assert.match(page, /renderInsights\(root, insights\)/);
  assert.doesNotMatch(page, /font-size:36px;font-weight:800\">Z/);
});

test('custom client categories use an outer network orbit and reserve mobile label space', () => {
  const network = read('public/assets/net.js');
  assert.match(network, /const outer = branch\.type === 'category'/);
  assert.match(network, /mobile \? W \* \.32/);
  assert.match(network, /Math\.max\(740, 740 \+/);
  assert.match(network, /bottomReserve = mobile \? 112 : 78/);
  assert.match(network, /maxPerRing = mobile \? 3 : 5/);
});
