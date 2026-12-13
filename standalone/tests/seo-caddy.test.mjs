import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { productionConfig } from '../deploy/production-rollout.mjs';
import { SPA_PATH_PATTERN } from '../deploy/seo-routing.mjs';

const frontend = '/srv/eldritch-production/frontend';
// Routing-only fixture of the observed production layout. No credentials,
// customer database, live config reads or production listeners are used.
const fixture = () => ({ admin: { disabled: true }, apps: { http: { servers: { production: {
  listen: ['127.0.0.1:8081'], routes: [
    { handle: [{ handler: 'headers', response: { set: { 'X-Content-Type-Options': ['nosniff'] } } }] },
    { match: [{ path: ['/print-studio', '/print-studio/*', '/api/otto/*'] }],
      handle: [{ handler: 'reverse_proxy', upstreams: [{ dial: '127.0.0.1:3118' }] }], terminal: true },
    { group: 'group2', match: [{ path: ['/api/*'] }], handle: [{ handler: 'subroute', routes: [
      { handle: [{ handler: 'reverse_proxy', upstreams: [{ dial: '127.0.0.1:3102' }] }] }
    ] }] },
    { group: 'group2', handle: [{ handler: 'subroute', routes: [
      { handle: [{ handler: 'vars', root: frontend }] },
      { match: [{ file: { try_files: ['{http.request.uri.path}', '/index.html'] } }],
        handle: [{ handler: 'rewrite', uri: '{http.matchers.file.relative}' }] },
      { handle: [{ handler: 'file_server', hide: ['/etc/caddy/Caddyfile.production'] }] }
    ] }] }
  ]
} } } } });
const serverOf = config => config.apps.http.servers.production;
const staticRoutes = config => serverOf(config).routes.at(-1).handle[0].routes;

test('production generator limits the old SPA fallback and preserves surrounding routes and hidden files', () => {
  const original = fixture(), before = structuredClone(original);
  const result = productionConfig(original, 'seo-test');
  assert.deepEqual(original, before, 'generation must not mutate the loaded config');
  assert.equal(result.config.admin.disabled, true);
  assert.deepEqual(result.listeners, ['127.0.0.1:8081']);
  const routes = serverOf(result.config).routes;
  assert.deepEqual(routes[1], serverOf(original).routes[0], 'existing security headers');
  assert.deepEqual(routes[2], serverOf(original).routes[1], 'exact optional Print Studio route');
  assert.deepEqual(routes[3].match, serverOf(original).routes[2].match, 'API namespace');
  assert.equal(routes[3].handle[0].routes[0].handle[0].upstreams[0].dial, '127.0.0.1:3102');
  assert.deepEqual(staticRoutes(result.config)[0], staticRoutes(original)[0], 'frontend root');
  assert.deepEqual(staticRoutes(result.config)[2], staticRoutes(original)[2], 'file hiding');
  assert.deepEqual(staticRoutes(result.config)[1].match[0].not, [{ file: { try_files: ['{http.request.uri.path}'] } }]);
  assert.equal(staticRoutes(result.config)[1].handle[0].uri, '/index.html');
  assert.deepEqual(productionConfig(result.config, 'seo-test').config, result.config, 'generation is idempotent');
});

test('routing allowlist keeps supported deep links and excludes unknown prefixes and missing assets', () => {
  const pattern = new RegExp(SPA_PATH_PATTERN.replace(/^\(\?i\)/, ''), 'i');
  for (const path of ['/', '//', '/shop', '/shop/', '/shop//', '/SHOP', '/bag', '/wishlist', '/login', '/register', '/account',
    '/checkout', '/checkout/return', '/play', '/stash', '/forgot-password', '/reset-password', '/verify-email',
    '/resend-verification', '/admin', '/newsletter/confirm', '/newsletter/unsubscribe', '/products/example', '/products/example//', '/collections/example/']) {
    assert.equal(pattern.test(path), true, path);
  }
  for (const path of ['/unknown', '/shopper', '/shop/extra', '/products', '/products/example/extra', '/collections',
    '/collections/example/extra', '/api', '/api/example', '/print-studio', '/print-studio/x', '/assets/missing.js',
    '/robots.txt', '/sitemap.xml', '/frontend-release.json']) assert.equal(pattern.test(path), false, path);
  const example = readFileSync(new URL('../deploy/Caddyfile.tunnel.example', import.meta.url), 'utf8');
  assert.ok(example.includes(`path_regexp ef_spa "${SPA_PATH_PATTERN}"`), 'Caddy example and production generator share the reviewed route policy');
});

test('generator refuses unfamiliar or ambiguous fallback configuration without changing its input', () => {
  const mutations = [
    config => serverOf(config).routes.pop(),
    config => serverOf(config).routes.push(structuredClone(serverOf(config).routes.at(-1))),
    config => staticRoutes(config)[1].match[0].file.try_files.push('/another.html'),
    config => staticRoutes(config)[1].match.push({ path: ['/*'] }),
    config => { staticRoutes(config)[1].handle[0].uri = '/different.html'; },
    config => staticRoutes(config).push({ handle: [{ handler: 'static_response', status_code: 200 }] }),
    config => { staticRoutes(config)[2].handle[0].pass_thru = true; },
    config => { staticRoutes(config)[2].handle[0].status_code = 200; },
    config => { staticRoutes(config)[2].handle[0].hide = 'not-an-array'; },
    config => { serverOf(config).errors = { routes: [{ handle: [{ handler: 'static_response', status_code: 200 }] }] }; },
    config => serverOf(config).routes.unshift({ handle: [{ handler: 'rewrite', uri: '/index.html' }] })
  ];
  for (const [index, mutate] of mutations.entries()) {
    const original = fixture(); mutate(original); const before = structuredClone(original);
    assert.throws(() => productionConfig(original, 'refuse'), /UNRECOGNIZED_SPA_FALLBACK|EXPECTED_PRODUCTION_ROUTES/, `mutation ${index}`);
    assert.deepEqual(original, before, `mutation ${index} leaves the loaded config intact`);
  }
});

async function listen(server) {
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  return server.address().port;
}
async function close(server) {
  server.closeAllConnections();
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
function relocate(config, root, port, apiPort, printPort) {
  const copy = structuredClone(config), server = serverOf(copy);
  server.listen = [`127.0.0.1:${port}`];
  server.automatic_https = { disable: true };
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (value.handler === 'vars') { assert.equal(value.root, frontend); value.root = root; }
    if (value.handler === 'reverse_proxy') for (const upstream of value.upstreams) {
      assert.ok(['127.0.0.1:3102', '127.0.0.1:3118'].includes(upstream.dial));
      upstream.dial = `127.0.0.1:${upstream.dial.endsWith(':3102') ? apiPort : printPort}`;
    }
    for (const child of Object.values(value)) visit(child);
  }
  visit(server.routes);
  return copy;
}

// Set CADDY_BIN to an already installed Caddy executable. This test starts only
// disposable loopback fixtures; it does not install Caddy or reload a service.
test('real Caddy serves unknown URLs/assets as 404 while preserving SPA, files and upstreams', {
  skip: !process.env.CADDY_BIN && 'CADDY_BIN is unset; real-Caddy HTTP validation remains required', timeout: 30000
}, async t => {
  const folder = mkdtempSync(join(tmpdir(), 'ef-seo-caddy-'));
  const children = [], upstreams = [];
  t.after(async () => {
    for (const stop of children) await stop();
    for (const upstream of upstreams) await close(upstream);
    rmSync(folder, { recursive: true, force: true });
  });
  const webroot = join(folder, 'web'); mkdirSync(join(webroot, 'assets'), { recursive: true });
  const shell = '<!doctype html><title>SEO fixture</title><main>ef-seo-shell</main>';
  writeFileSync(join(webroot, 'index.html'), shell);
  writeFileSync(join(webroot, 'assets/keep.js'), '/* ef-kept-asset */');
  writeFileSync(join(webroot, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  writeFileSync(join(webroot, 'sitemap.xml'), '<urlset><url><loc>https://example.test/</loc></url></urlset>');
  writeFileSync(join(webroot, 'frontend-release.json'), '{"fixture":"ef-seo"}');
  const api = createServer((req, res) => {
    res.writeHead(req.url.startsWith('/api/missing') ? 404 : 200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ fixture: 'api', url: req.url, clientIP: req.headers['x-eldritch-client-ip'] }));
  });
  const print = createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ fixture: 'print', url: req.url })); });
  const apiPort = await listen(api); upstreams.push(api);
  const printPort = await listen(print); upstreams.push(print);
  const env = { ...process.env, XDG_CONFIG_HOME: join(folder, 'config'), XDG_DATA_HOME: join(folder, 'data') };
  const childOptions = { cwd: folder, env, encoding: 'utf8', timeout: 10000 };
  const examplePath = new URL('../deploy/Caddyfile.tunnel.example', import.meta.url);
  const adapted = spawnSync(process.env.CADDY_BIN, ['adapt', '--config', examplePath.pathname, '--adapter', 'caddyfile'], childOptions);
  assert.equal(adapted.status, 0, adapted.error?.message || adapted.stderr);
  assert.ok(JSON.stringify(JSON.parse(adapted.stdout)).includes(SPA_PATH_PATTERN), 'the example parses with the installed Caddy');

  async function start(config, label) {
    const reservation = createServer(), port = await listen(reservation); await close(reservation);
    const filename = join(folder, `${label}.json`);
    writeFileSync(filename, JSON.stringify(relocate(config, webroot, port, apiPort, printPort)));
    const validation = spawnSync(process.env.CADDY_BIN, ['validate', '--config', filename], childOptions);
    assert.equal(validation.status, 0, validation.error?.message || validation.stderr);
    const child = spawn(process.env.CADDY_BIN, ['run', '--config', filename], { cwd: folder, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '', failure;
    child.on('error', error => { failure = error; });
    for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { output = (output + chunk).slice(-16000); });
    async function stop() {
      if (child.exitCode !== null || child.signalCode !== null) return;
      child.kill('SIGTERM');
      for (let i = 0; i < 40 && child.exitCode === null && child.signalCode === null; i++) await delay(50);
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    }
    children.push(stop);
    const origin = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 80; i++) {
      if (failure || child.exitCode !== null || child.signalCode !== null) assert.fail(failure?.message || output);
      try {
        const response = await fetch(origin + '/frontend-release.json', { signal: AbortSignal.timeout(250) });
        if (response.ok && (await response.json()).fixture === 'ef-seo') return { origin, stop };
      } catch { /* Wait only for our fixture, never reuse an existing service. */ }
      await delay(50);
    }
    assert.fail('Caddy fixture did not become ready: ' + output);
  }
  const old = await start(fixture(), 'before');
  for (const path of ['/ef-missing-page', '/assets/ef-missing.js']) {
    const response = await fetch(old.origin + path);
    assert.equal(response.status, 200, 'original fallback reproduces the defect');
    assert.equal(await response.text(), shell);
  }
  await old.stop();

  const current = await start(productionConfig(fixture(), 'seo-http-test').config, 'after');
  for (const path of ['/', '/shop', '/shop/', '/shop//', '/SHOP', '/%73hop', '/shop?q=dice', '/products/example', '/products/example//', '/products/a%20b',
    '/collections/example/', '/bag', '/wishlist', '/login', '/register', '/account', '/checkout', '/checkout/return',
    '/play', '/stash', '/forgot-password', '/reset-password', '/verify-email', '/resend-verification', '/admin',
    '/newsletter/confirm', '/newsletter/unsubscribe']) {
    const response = await fetch(current.origin + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path); assert.equal(await response.text(), shell, path);
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  }
  for (const path of ['/ef-missing-page', '/ef-missing-page/', '/ef-missing-page?probe=seo', '/assets/ef-missing.js',
    '/assets/ef-missing.css', '/assets/ef-missing.png', '/shopper', '/shop/extra', '/products',
    '/products/example/extra', '/collections/example/extra', '/print-studio-extra', '/api']) {
    for (const method of ['GET', 'HEAD']) {
      const response = await fetch(current.origin + path, { method, redirect: 'manual' });
      assert.equal(response.status, 404, `${method} ${path}`);
      assert.notEqual(await response.text(), shell, path);
    }
  }
  for (const [path, text, type] of [['/assets/keep.js', '/* ef-kept-asset */', 'javascript'],
    ['/robots.txt', 'User-agent: *\nAllow: /\n', 'text/plain'],
    ['/sitemap.xml', '<urlset><url><loc>https://example.test/</loc></url></urlset>', 'xml'],
    ['/frontend-release.json', '{"fixture":"ef-seo"}', 'application/json']]) {
    const response = await fetch(current.origin + path);
    assert.equal(response.status, 200, path); assert.equal(await response.text(), text, path);
    assert.ok(response.headers.get('content-type')?.includes(type), path);
  }
  writeFileSync(join(webroot, 'shop'), 'existing file wins');
  assert.equal(await (await fetch(current.origin + '/shop')).text(), 'existing file wins');
  unlinkSync(join(webroot, 'shop'));
  for (const path of ['/robots.txt', '/sitemap.xml']) {
    unlinkSync(join(webroot, path.slice(1)));
    const response = await fetch(current.origin + path);
    assert.equal(response.status, 404, `absent ${path}`);
    assert.notEqual(await response.text(), shell, `absent ${path}`);
  }
  const apiResponse = await fetch(current.origin + '/api/health?probe=seo', { headers: {
    'CF-Connecting-IP': '198.51.100.7', 'X-Eldritch-Client-IP': 'spoofed'
  } });
  assert.deepEqual(await apiResponse.json(), { fixture: 'api', url: '/api/health?probe=seo', clientIP: '198.51.100.7' });
  assert.equal((await fetch(current.origin + '/api/missing')).status, 404);
  for (const path of ['/print-studio', '/print-studio/', '/print-studio/example', '/api/otto/example']) {
    const response = await fetch(current.origin + path);
    assert.equal(response.status, 200); assert.deepEqual(await response.json(), { fixture: 'print', url: path });
  }
  t.diagnostic('Original fallback returned 200 for both probes; generated configuration returned 404 and preserved deep links, files and proxies.');
});
