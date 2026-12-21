/**
 * SyncRate - Deterministic Background API & IPC Unit Tests
 * Uses mocked fetch and mocked chrome.storage.local (no network dependency).
 * Run: node extension/background.api.test.js
 *
 * @license Apache-2.0
 */
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory mock for chrome.storage.local
function createMockChrome() {
  const store = new Map();
  let messageListener = null;

  return {
    store,
    getMessageListener: () => messageListener,
    chrome: {
      storage: {
        local: {
          async get(keys) {
            if (keys === null) {
              return Object.fromEntries(store.entries());
            }
            if (Array.isArray(keys)) {
              const out = {};
              for (const k of keys) {
                if (store.has(k)) out[k] = store.get(k);
              }
              return out;
            }
            const out = { ...keys };
            for (const k of Object.keys(keys)) {
              if (store.has(k)) out[k] = store.get(k);
            }
            return out;
          },
          async set(obj) {
            for (const [k, v] of Object.entries(obj)) {
              store.set(k, v);
            }
          },
          async remove(keys) {
            const list = Array.isArray(keys) ? keys : [keys];
            for (const k of list) store.delete(k);
          }
        }
      },
      alarms: {
        create() {},
        onAlarm: { addListener() {} }
      },
      runtime: {
        onInstalled: { addListener() {} },
        onStartup: { addListener() {} },
        onMessage: {
          addListener(fn) { messageListener = fn; }
        }
      },
      tabs: {
        sendMessage: async () => {}
      }
    }
  };
}

function makeJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() { return body; }
  };
}

async function runTests() {
  const mock = createMockChrome();
  const requestedUrls = [];
  let fetchHandler = async (url) => {
    throw new Error('Unexpected fetch: ' + url);
  };

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    AbortController,
    Date,
    Math,
    Number,
    String,
    Array,
    Object,
    Promise,
    Error,
    RegExp,
    encodeURIComponent,
    parseFloat,
    chrome: mock.chrome,
    fetch: async (url) => {
      requestedUrls.push(String(url));
      return fetchHandler(String(url));
    },
    module: { exports: {} },
    exports: {}
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;

  const ctx = vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'currencies.js'), 'utf8'), ctx, { filename: 'currencies.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'background.js'), 'utf8'), ctx, { filename: 'background.js' });
  const bg = sandbox.module.exports;
  const { getCrossRate, getCryptoUsdPrice, normalizeCurrencyCode, normalizeSource, cleanExpiredCache, CRYPTO_CODES, ECB_API } = bg;

  let passed = 0;
  async function test(name, fn) {
    mock.store.clear();
    requestedUrls.length = 0;
    await fn();
    console.log('  ✅ ' + name);
    passed++;
  }

  console.log('\n🧪 Running deterministic background.js unit tests...\n');

  await test('1. Same currency returns 1 without network call', async () => {
    const res = await getCrossRate('USD', 'USD', 'market');
    assert.deepStrictEqual({ ...res }, { success: true, rate: 1, date: 'Live' });
    assert.strictEqual(requestedUrls.length, 0);
  });

  await test('2. Market Fiat -> Fiat (USD -> RUB)', async () => {
    fetchHandler = async (url) => {
      if (url.includes('open.er-api.com/v6/latest/USD')) {
        return makeJsonResponse({ rates: { RUB: 95.5, EUR: 0.92 } });
      }
      throw new Error('Unexpected URL: ' + url);
    };
    const res = await getCrossRate('USD', 'RUB', 'market');
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.rate, 95.5);
    assert.strictEqual(res.date, 'Live');
  });

  await test('3. Official CBRF Fiat -> RUB with Nominal division (JPY -> RUB)', async () => {
    fetchHandler = async (url) => {
      if (url.includes('cbr-xml-daily.ru')) {
        return makeJsonResponse({
          Valute: {
            JPY: { Value: 62.5, Nominal: 100 },
            USD: { Value: 95.0, Nominal: 1 }
          }
        });
      }
      throw new Error('Unexpected URL: ' + url);
    };
    const res = await getCrossRate('JPY', 'RUB', 'official');
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.rate, 0.625);
    assert.strictEqual(res.date, 'ЦБ РФ');
  });

  await test('4. BUG-07: Official reverse pair (RUB -> USD) uses CBRF', async () => {
    fetchHandler = async (url) => {
      if (url.includes('cbr-xml-daily.ru')) {
        return makeJsonResponse({
          Valute: { USD: { Value: 100.0, Nominal: 1 } }
        });
      }
      throw new Error('Unexpected URL: ' + url);
    };
    const res = await getCrossRate('RUB', 'USD', 'official');
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.rate, 0.01);
    assert.strictEqual(res.date, 'ЦБ РФ');
  });

  await test('5. BUG-07: Official ECB uses real api.frankfurter.app endpoint', async () => {
    assert.ok(ECB_API.startsWith('https://api.frankfurter.app/'), 'ECB_API must use Frankfurter');
    fetchHandler = async (url) => {
      if (url.startsWith('https://api.frankfurter.app/')) {
        return makeJsonResponse({ base: 'EUR', rates: { USD: 1.1 } });
      }
      throw new Error('Unexpected URL: ' + url);
    };
    const res = await getCrossRate('USD', 'EUR', 'official');
    assert.strictEqual(res.success, true);
    assert.ok(Math.abs(res.rate - (1 / 1.1)) < 1e-9);
    assert.strictEqual(res.date, 'ECB');
  });

  await test('6. Official fallback to market caches under official key', async () => {
    fetchHandler = async (url) => {
      if (url.includes('cbr-xml-daily.ru')) return makeJsonResponse({ error: 'down' }, 500);
      if (url.includes('open.er-api.com/v6/latest/USD')) return makeJsonResponse({ rates: { KZT: 490 } });
      throw new Error('Unexpected URL: ' + url);
    };
    const first = await getCrossRate('USD', 'KZT', 'official');
    assert.strictEqual(first.success, true);
    assert.strictEqual(first.rate, 490);
    assert.strictEqual(first.fallback, true);
    assert.ok(mock.store.has('v15_rate_USD_KZT_official'));

    // Second call must hit cache without fetching
    requestedUrls.length = 0;
    const second = await getCrossRate('USD', 'KZT', 'official');
    assert.strictEqual(second.rate, 490);
    assert.strictEqual(second.fallback, true);
    assert.strictEqual(requestedUrls.length, 0);
  });

  await test('7. BUG-07: Invalid HTTP 500 / NaN / 0 crypto prices trigger fallback & are never cached', async () => {
    fetchHandler = async (url) => {
      if (url.includes('api.coinbase.com')) return makeJsonResponse({ data: { amount: 'not-a-number' } });
      if (url.includes('api.binance.com')) return makeJsonResponse({ price: '0' });
      if (url.includes('api.mexc.com')) return makeJsonResponse({ price: '65000.25' });
      throw new Error('Unexpected URL: ' + url);
    };
    const price = await getCryptoUsdPrice('BTC');
    assert.strictEqual(price, 65000.25);

    // Corrupt response across all APIs -> success: false and nothing cached
    fetchHandler = async () => makeJsonResponse({ rates: { EUR: 'NaN' } }, 200);
    const bad = await getCrossRate('USD', 'EUR', 'market');
    assert.strictEqual(bad.success, false);
    assert.strictEqual(mock.store.has('v15_rate_USD_EUR_market'), false);
  });

  await test('8. BUG-08: MATIC falls back to POL alias & all 33+ crypto codes present', async () => {
    assert.ok(CRYPTO_CODES.includes('TON'));
    assert.ok(CRYPTO_CODES.includes('MATIC'));
    assert.ok(CRYPTO_CODES.includes('POL'));
    assert.ok(CRYPTO_CODES.length >= 33);

    fetchHandler = async (url) => {
      if (url.includes('/MATIC-USD/') || url.includes('symbol=MATICUSDT')) {
        return makeJsonResponse({}, 404);
      }
      if (url.includes('/POL-USD/')) {
        return makeJsonResponse({ data: { amount: '0.42' } });
      }
      return makeJsonResponse({}, 404);
    };
    const polPrice = await getCryptoUsdPrice('MATIC');
    assert.strictEqual(polPrice, 0.42);
  });

  await test('9. BUG-07: SAT price derived from BTC * 1e-8', async () => {
    fetchHandler = async (url) => {
      if (url.includes('/BTC-USD/')) return makeJsonResponse({ data: { amount: '100000' } });
      throw new Error('Unexpected URL: ' + url);
    };
    const sat = await getCryptoUsdPrice('SAT');
    assert.strictEqual(sat, 0.001);
  });

  await test('10. BUG-15: IPC validation rejects invalid codes & caps bases to 8', async () => {
    assert.strictEqual(normalizeCurrencyCode('../../x'), null);
    assert.strictEqual(normalizeCurrencyCode('usd'), 'USD');
    assert.strictEqual(normalizeSource('evil'), 'market');
    assert.strictEqual(normalizeSource('official'), 'official');

    const listener = mock.getMessageListener();
    assert.ok(typeof listener === 'function');

    const badResp = await new Promise((resolve) => {
      listener({ action: 'GET_RATE', from: '../../etc', to: 'USD', source: 'market' }, {}, resolve);
    });
    assert.strictEqual(badResp.success, false);

    fetchHandler = async (url) => {
      if (url.includes('open.er-api.com')) return makeJsonResponse({ rates: { USD: 1, EUR: 0.9 } });
      return makeJsonResponse({}, 404);
    };
    const dashResp = await new Promise((resolve) => {
      listener({
        action: 'GET_DASHBOARD',
        target: 'USD',
        source: 'invalid_source',
        bases: Array.from({ length: 20 }, () => 'USD')
      }, {}, resolve);
    });
    assert.strictEqual(dashResp.success, true);
    assert.strictEqual(dashResp.rates.length, 8);
  });

  await test('11. Cache cleanup removes expired & corrupted entries', async () => {
    mock.store.set('v15_rate_USD_EUR_market', { rate: NaN, date: 'Live', timestamp: Date.now() });
    mock.store.set('v15_rate_USD_GBP_market', { rate: 0.8, date: 'Live', timestamp: Date.now() - 25 * 3600 * 1000 });
    mock.store.set('v15_rate_USD_CAD_market', { rate: 1.35, date: 'Live', timestamp: Date.now() });
    await cleanExpiredCache();
    assert.strictEqual(mock.store.has('v15_rate_USD_EUR_market'), false);
    assert.strictEqual(mock.store.has('v15_rate_USD_GBP_market'), false);
    assert.strictEqual(mock.store.has('v15_rate_USD_CAD_market'), true);
  });

  console.log(`\n🎉 Background tests finished: ${passed}/${passed} passed!\n`);
}

runTests().catch((err) => {
  console.error('\n❌ Background test failed:', err);
  process.exit(1);
});
