/**
 * SyncRate - Comprehensive Deterministic Test Suite
 * Tests parser regressions (BUG-01..04, 08, 12), ZIP/build integrity (BUG-05),
 * server endpoints & security headers (BUG-09, 11, 13), and codebase cleanliness (BUG-14, 16, 17).
 *
 * Run: npm test
 *
 * @license Apache-2.0
 */
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import http from 'http';
import vm from 'vm';
import JSZip from 'jszip';
import { createApp } from '../server.ts';

function loadExtensionModules() {
  const sandbox: Record<string, any> = {
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Error,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
    window: { location: { hostname: 'example.com' } },
    module: { exports: {} },
    exports: {}
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(process.cwd(), 'extension', 'currencies.js'), 'utf8'), ctx, { filename: 'currencies.js' });
  const currencies = sandbox.SyncRateCurrencies;
  sandbox.module = { exports: {} };
  sandbox.exports = sandbox.module.exports;
  vm.runInContext(fs.readFileSync(path.join(process.cwd(), 'extension', 'parser.js'), 'utf8'), ctx, { filename: 'parser.js' });
  const parser = sandbox.module.exports;
  return { sandbox, currencies, parser };
}

const { sandbox: parserSandbox, currencies, parser } = loadExtensionModules();
const parseCurrencyString = (text: string) => {
  const res = parser.parseCurrencyString(text);
  return res ? { ...res } : res;
};

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err: any) {
    console.error(`  ❌ ${name}`);
    console.error(`     ${err?.message || err}`);
    failed++;
  }
}

function withHostname(hostname: string, fn: () => void) {
  const prev = parserSandbox.window.location.hostname;
  parserSandbox.window.location.hostname = hostname;
  try {
    fn();
  } finally {
    parserSandbox.window.location.hostname = prev;
  }
}

function request(
  server: http.Server,
  method: string,
  reqPath: string,
  body?: unknown,
  headers: Record<string, string> = {}
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  const addr = server.address() as { port: number };
  const payload = body !== undefined ? JSON.stringify(body) : undefined;
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path: reqPath,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': String(Buffer.byteLength(payload)) } : {}),
          ...headers
        }
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode || 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8')
          });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('\n======================================================');
  console.log('🚀 SyncRate v2.0.1 Deterministic Test Suite');
  console.log('======================================================\n');

  // --- 1. BUG-01: Fractional word numerals ---
  console.log('--- 1. Parser: Fractional Word Numerals (BUG-01) ---');
  await test('two and a half dollars -> 2.5 USD', () => {
    assert.deepStrictEqual(parseCurrencyString('two and a half dollars'), { amount: 2.5, currency: 'USD', isSat: false });
  });
  await test('two and a half thousand dollars -> 2500 USD', () => {
    assert.deepStrictEqual(parseCurrencyString('two and a half thousand dollars'), { amount: 2500, currency: 'USD', isSat: false });
  });
  await test('one and a half million dollars -> 1500000 USD', () => {
    assert.deepStrictEqual(parseCurrencyString('one and a half million dollars'), { amount: 1500000, currency: 'USD', isSat: false });
  });
  await test('a half million dollars -> 500000 USD', () => {
    assert.deepStrictEqual(parseCurrencyString('a half million dollars'), { amount: 500000, currency: 'USD', isSat: false });
  });
  await test('полтора миллиарда рублей -> 1500000000 RUB', () => {
    assert.deepStrictEqual(parseCurrencyString('полтора миллиарда рублей'), { amount: 1500000000, currency: 'RUB', isSat: false });
  });
  await test('полмиллиарда евро -> 500000000 EUR', () => {
    assert.deepStrictEqual(parseCurrencyString('полмиллиарда евро'), { amount: 500000000, currency: 'EUR', isSat: false });
  });
  await test('три с половиной тысячи долларов -> 3500 USD', () => {
    assert.deepStrictEqual(parseCurrencyString('три с половиной тысячи долларов'), { amount: 3500, currency: 'USD', isSat: false });
  });

  // --- 2. BUG-02: Strict word rejection & minor units ---
  console.log('\n--- 2. Parser: Strict Token Validation & Minor Units (BUG-02) ---');
  await test('500 рублей в 2025 году -> null', () => {
    assert.strictEqual(parseCurrencyString('500 рублей в 2025 году'), null);
  });
  await test('2025 год 100 долларов -> null', () => {
    assert.strictEqual(parseCurrencyString('2025 год 100 долларов'), null);
  });
  await test('100 random junk words dollars -> null', () => {
    assert.strictEqual(parseCurrencyString('100 random junk words dollars'), null);
  });
  await test('1000 $ per 2 months -> null', () => {
    assert.strictEqual(parseCurrencyString('1000 $ per 2 months'), null);
  });
  await test('1000 dollars and 50 cents -> 1000.5 USD', () => {
    assert.deepStrictEqual(parseCurrencyString('1000 dollars and 50 cents'), { amount: 1000.5, currency: 'USD', isSat: false });
  });
  await test('100 рублей 50 копеек -> 100.5 RUB', () => {
    assert.deepStrictEqual(parseCurrencyString('100 рублей 50 копеек'), { amount: 100.5, currency: 'RUB', isSat: false });
  });

  // --- 3. BUG-03: Compound symbols & no unsafe symbol stripping ---
  console.log('\n--- 3. Parser: Compound Symbols (BUG-03) ---');
  const compoundCases: Array<[string, number, string]> = [
    ['R$100', 100, 'BRL'],
    ['MX$250', 250, 'MXN'],
    ['HK$100', 100, 'HKD'],
    ['S$100', 100, 'SGD'],
    ['NZ$100', 100, 'NZD'],
    ['CA$100', 100, 'CAD'],
    ['AU$100', 100, 'AUD'],
    ['US$99.99', 99.99, 'USD'],
    ['JP¥500', 500, 'JPY'],
    ['CN¥500', 500, 'CNY'],
    ['1000円', 1000, 'JPY'],
    ['200元', 200, 'CNY']
  ];
  for (const [input, amount, currency] of compoundCases) {
    await test(`${input} -> ${amount} ${currency}`, () => {
      assert.deepStrictEqual(parseCurrencyString(input), { amount, currency, isSat: false });
    });
  }
  await test('ZZ$100 -> null (no unsafe letter stripping)', () => {
    assert.strictEqual(parseCurrencyString('ZZ$100'), null);
  });

  // --- 4. BUG-04: .by domain heuristic ---
  console.log('\n--- 4. Parser: .by Domain Heuristic (BUG-04) ---');
  await test('.by domain preserves explicit ₽, RUB, and российских рублей as RUB', () => {
    withHostname('shop.example.by', () => {
      assert.strictEqual(parseCurrencyString('100 ₽')?.currency, 'RUB');
      assert.strictEqual(parseCurrencyString('100 RUB')?.currency, 'RUB');
      assert.strictEqual(parseCurrencyString('100 российских рублей')?.currency, 'RUB');
      assert.strictEqual(parseCurrencyString('100 руб.')?.currency, 'BYN');
      assert.strictEqual(parseCurrencyString('100 р.')?.currency, 'BYN');
      assert.strictEqual(parseCurrencyString('100р')?.currency, 'BYN');
    });
  });

  // --- 5. BUG-08: Currency catalog completeness ---
  console.log('\n--- 5. Currency Catalog Completeness (BUG-08) ---');
  await test('Shared catalog has 160+ ISO-4217 fiat codes and 33+ crypto codes', () => {
    assert.ok(currencies.FIAT_CODES.length >= 160, `Expected >=160 fiats, got ${currencies.FIAT_CODES.length}`);
    assert.ok(currencies.POPUP_FIAT_CURRENCIES.length >= 160);
    assert.ok(currencies.CRYPTO_CODES.length >= 33);
    assert.ok(currencies.POPUP_CRYPTO_CURRENCIES.includes('TON'));
    assert.ok(currencies.POPUP_CRYPTO_CURRENCIES.includes('USDC'));
    assert.ok(currencies.POPUP_CRYPTO_CURRENCIES.includes('AVAX'));
    assert.ok(currencies.POPUP_CRYPTO_CURRENCIES.includes('POL'));
  });
  await test('Every fiat currency has a localized full name in all 7 locales & cryptos have names', () => {
    const locales = ['ru', 'en', 'uk', 'kk', 'zh', 'de', 'es'];
    for (const loc of locales) {
      for (const code of currencies.FIAT_CODES) {
        const label = currencies.getFiatDisplayName(code, loc);
        assert.ok(label.includes(`(${code})`), `Missing full name for ${code} in ${loc}: got "${label}"`);
      }
    }
    for (const code of currencies.POPUP_CRYPTO_CURRENCIES) {
      const label = currencies.getCryptoDisplayName(code);
      assert.ok(label.length > 0, `Empty crypto label for ${code}`);
      if (code !== 'WAVES') {
        assert.ok(label.includes(`(${code})`), `Missing full crypto name for ${code}: got "${label}"`);
      }
    }
  });
  await test('Parser recognizes extended fiat & crypto codes', () => {
    assert.strictEqual(parseCurrencyString('100 SEK')?.currency, 'SEK');
    assert.strictEqual(parseCurrencyString('100 NOK')?.currency, 'NOK');
    assert.strictEqual(parseCurrencyString('100 CZK')?.currency, 'CZK');
    assert.strictEqual(parseCurrencyString('500 THB')?.currency, 'THB');
    assert.strictEqual(parseCurrencyString('10 TON')?.currency, 'TON');
    assert.strictEqual(parseCurrencyString('500 ATOM')?.currency, 'ATOM');
    assert.strictEqual(parseCurrencyString('200 NEAR')?.currency, 'NEAR');
    assert.strictEqual(parseCurrencyString('15 POL')?.currency, 'POL');
    assert.deepStrictEqual(parseCurrencyString('1000 SAT'), { amount: 0.00001, currency: 'BTC', isSat: true });
  });

  // --- 6. BUG-12: Strict numeric parsing, attached р, т.р., negative values, ¥ on .jp ---
  console.log('\n--- 6. Parser: Strict Numbers, Negatives, т.р., Yen (BUG-12) ---');
  await test('Malformed numbers return null', () => {
    assert.strictEqual(parseCurrencyString('12.34.56 USD'), null);
    assert.strictEqual(parseCurrencyString('1..2 USD'), null);
    assert.strictEqual(parseCurrencyString('0 USD'), null);
    assert.strictEqual(parseCurrencyString('100p'), null);
    assert.strictEqual(parseCurrencyString('100P'), null);
  });
  await test('Valid thousands, negatives, attached Cyrillic р, and т.р.', () => {
    assert.strictEqual(parseCurrencyString('$1,000,000')?.amount, 1000000);
    assert.strictEqual(parseCurrencyString('1,234.56 USD')?.amount, 1234.56);
    assert.strictEqual(parseCurrencyString('1.234,56 EUR')?.amount, 1234.56);
    assert.deepStrictEqual(parseCurrencyString('100р'), { amount: 100, currency: 'RUB', isSat: false });
    assert.deepStrictEqual(parseCurrencyString('100 т.р.'), { amount: 100000, currency: 'RUB', isSat: false });
    assert.deepStrictEqual(parseCurrencyString('2.5 тыс. р.'), { amount: 2500, currency: 'RUB', isSat: false });
    assert.deepStrictEqual(parseCurrencyString('-50 USD'), { amount: -50, currency: 'USD', isSat: false });
    assert.deepStrictEqual(parseCurrencyString('-$100'), { amount: -100, currency: 'USD', isSat: false });
  });
  await test('Bare ¥ resolves to JPY on .jp or with Japanese kana, CNY otherwise', () => {
    withHostname('amazon.co.jp', () => {
      assert.strictEqual(parseCurrencyString('¥1000')?.currency, 'JPY');
    });
    withHostname('example.com', () => {
      assert.strictEqual(parseCurrencyString('¥1000')?.currency, 'CNY');
    });
  });

  // --- 7. Express Server Tests (BUG-05, BUG-09, BUG-11, BUG-13) ---
  console.log('\n--- 7. Server Endpoints & Security Hardening (BUG-05, 09, 11, 13) ---');
  const prevEnv = {
    EXTENSION_ID: process.env.EXTENSION_ID,
    APP_URL: process.env.APP_URL,
    PUBLISH_SECRET: process.env.PUBLISH_SECRET,
    FEEDBACK_WEBHOOK_URL: process.env.FEEDBACK_WEBHOOK_URL
  };
  delete process.env.EXTENSION_ID;
  delete process.env.APP_URL;
  delete process.env.PUBLISH_SECRET;
  delete process.env.FEEDBACK_WEBHOOK_URL;

  const app = await createApp({ withVite: false });
  const server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    await test('GET /api/health returns ok with security headers', async () => {
      const res = await request(server, 'GET', '/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.headers['x-content-type-options'], 'nosniff');
      assert.strictEqual(res.headers['x-frame-options'], 'SAMEORIGIN');
      assert.strictEqual(JSON.parse(res.body).status, 'ok');
    });

    await test('GET /version.json returns 2.0.1', async () => {
      const res = await request(server, 'GET', '/version.json');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(JSON.parse(res.body).version, '2.0.1');
    });

    await test('BUG-05: GET /SyncRate.crx is removed (does not serve fake CRX)', async () => {
      const res = await request(server, 'GET', '/SyncRate.crx');
      assert.ok(res.headers['content-type'] !== 'application/x-chrome-extension');
      assert.ok(!fs.existsSync(path.join(process.cwd(), 'public', 'SyncRate.crx')));
    });

    await test('BUG-09: GET /updates.xml returns 404 when unconfigured and valid XML when configured', async () => {
      const unset = await request(server, 'GET', '/updates.xml');
      assert.strictEqual(unset.status, 404);
      assert.ok(!unset.body.includes('msjrecxeaytix2n65pvx6i'));

      process.env.EXTENSION_ID = 'abcdefghijklmnopabcdefghijklmnop';
      process.env.APP_URL = 'https://syncrate.example.com';
      const set = await request(server, 'GET', '/updates.xml');
      assert.strictEqual(set.status, 200);
      assert.ok(set.body.includes("appid='abcdefghijklmnopabcdefghijklmnop'"));
      assert.ok(set.body.includes('https://syncrate.example.com/SyncRate.zip'));
      delete process.env.EXTENSION_ID;
      delete process.env.APP_URL;
    });

    await test('BUG-13: Unknown /api/* returns 404 JSON instead of HTML', async () => {
      const res = await request(server, 'GET', '/api/nonexistent');
      assert.strictEqual(res.status, 404);
      assert.ok((res.headers['content-type'] || '').includes('application/json'));
    });

    await test('BUG-11: POST /api/feedback validates stars/name/email/text & returns honest delivered:false', async () => {
      const badStars = await request(server, 'POST', '/api/feedback', { text: 'Great!', stars: 9 });
      assert.strictEqual(badStars.status, 400);

      const badName = await request(server, 'POST', '/api/feedback', { text: 'Great!', name: 'x'.repeat(101) });
      assert.strictEqual(badName.status, 400);

      const okRes = await request(server, 'POST', '/api/feedback', { text: 'Awesome tool!', name: 'Alex', stars: 5 });
      assert.strictEqual(okRes.status, 200);
      const data = JSON.parse(okRes.body);
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.delivered, false);
      assert.ok(data.issueUrl.startsWith('https://github.com/askoreebipiatnica-cyber/SyncRate/issues/new?'));
    });

    await test('BUG-13: POST /api/publish rejects invalid auth & non-ZIP magic bytes', async () => {
      const disabled = await request(server, 'POST', '/api/publish', { zipBase64: 'AAAA' });
      assert.strictEqual(disabled.status, 503);

      process.env.PUBLISH_SECRET = 'test-secret-123';
      const unauth = await request(server, 'POST', '/api/publish', { zipBase64: 'AAAA' });
      assert.strictEqual(unauth.status, 401);

      const badZip = await request(
        server,
        'POST',
        '/api/publish',
        { zipBase64: Buffer.from('not-a-zip').toString('base64') },
        { Authorization: 'Bearer test-secret-123' }
      );
      assert.strictEqual(badZip.status, 400);
      delete process.env.PUBLISH_SECRET;
    });
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    for (const [k, v] of Object.entries(prevEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }

  // --- 8. Package & Privacy Audit Checks (BUG-05, 09, 17) ---
  console.log('\n--- 8. Archive Integrity & Zero-Leak Static Checks (BUG-05, 09, 17) ---');
  await test('BUG-05: SyncRate.zip exists, is valid ZIP, and contains no stale/test files', async () => {
    const zipPath = path.join(process.cwd(), 'public', 'SyncRate.zip');
    assert.ok(fs.existsSync(zipPath), 'public/SyncRate.zip missing');
    const buf = fs.readFileSync(zipPath);
    const zip = await JSZip.loadAsync(buf);
    const files = Object.keys(zip.files);
    assert.ok(files.includes('manifest.json'));
    assert.ok(files.includes('currencies.js'));
    assert.ok(files.includes('parser.js'));
    assert.ok(files.includes('background.js'));
    assert.ok(files.includes('popup.html'));
    assert.ok(files.includes('popup.js'));
    assert.ok(files.includes('content.js'));
    for (const f of files) {
      assert.ok(!f.endsWith('.test.js'), `Unexpected test file in ZIP: ${f}`);
      assert.ok(!f.endsWith('.txt'), `Unexpected txt file in ZIP: ${f}`);
      assert.ok(!f.includes('services.js'), `Legacy services.js in ZIP: ${f}`);
    }
    const manifestJson = JSON.parse(await zip.file('manifest.json')!.async('string'));
    assert.strictEqual(manifestJson.version, '2.0.1');
    assert.ok(!JSON.stringify(manifestJson).includes('run.app'));
  });

  await test('Release metadata synced to 2.0.1 across package, manifest, constants, and CHANGELOG', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
    const manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'extension', 'manifest.json'), 'utf8'));
    const constants = fs.readFileSync(path.join(process.cwd(), 'src', 'constants.ts'), 'utf8');
    const changelog = fs.readFileSync(path.join(process.cwd(), 'CHANGELOG.md'), 'utf8');
    assert.strictEqual(pkg.version, '2.0.1');
    assert.strictEqual(manifest.version, '2.0.1');
    assert.ok(constants.includes("VERSION: '2.0.1'"));
    assert.ok(changelog.includes('## [2.0.1]'));
  });

  await test('BUG-09 & BUG-17: No leaked run.app host, installId, or innerHTML in extension/', () => {
    const extFiles = ['manifest.json', 'currencies.js', 'parser.js', 'background.js', 'content.js', 'popup.html', 'popup.js'];
    for (const name of extFiles) {
      const content = fs.readFileSync(path.join(process.cwd(), 'extension', name), 'utf8');
      assert.ok(!content.includes('ais-pre-msjrecxeaytix2n65pvx6i'), `Leaked env ID in ${name}`);
      assert.ok(!content.includes('.run.app'), `Leaked run.app URL in ${name}`);
      assert.ok(!content.includes('installId'), `Tracking installId still in ${name}`);
      assert.ok(!content.includes('innerHTML'), `Unsafe innerHTML still in ${name}`);
    }
  });

  await test('Popup displays version in header/settings/footer and includes update warning banner', () => {
    const popupHtml = fs.readFileSync(path.join(process.cwd(), 'extension', 'popup.html'), 'utf8');
    const popupJs = fs.readFileSync(path.join(process.cwd(), 'extension', 'popup.js'), 'utf8');
    for (const id of ['app-version-header', 'app-version-settings', 'app-version-footer', 'update-banner', 'update-banner-text', 'update-banner-link', 'update-banner-close']) {
      assert.ok(popupHtml.includes(`id="${id}"`), `Missing #${id} in popup.html`);
    }
    assert.ok(popupJs.includes('UPDATE_CHECK_TTL_MS'));
    assert.ok(popupJs.includes("https://github.com/askoreebipiatnica-cyber/SyncRate/"));
    assert.strictEqual((popupJs.match(/update_banner_text:/g) || []).length, 7, 'Expected 7 localized update_banner_text strings');
    assert.strictEqual((popupJs.match(/update_banner_link:/g) || []).length, 7, 'Expected 7 localized update_banner_link strings');
  });

  console.log('\n======================================================');
  console.log(`🎉 Results: ${passed} passed, ${failed} failed`);
  console.log('======================================================\n');
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error('Fatal test suite error:', err);
  process.exit(1);
});
