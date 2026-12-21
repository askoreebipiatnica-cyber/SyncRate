/**
 * SyncRate - Background Service Worker (Manifest V3)
 * Handles live market & official central bank exchange rates with strict validation and local TTL caching.
 * Zero tracking, zero telemetry, 100% open source.
 *
 * @license Apache-2.0
 */

if (typeof importScripts === 'function') {
    try { importScripts('currencies.js'); } catch (e) {}
}

const _bgCurrencies = (typeof globalThis !== 'undefined' && globalThis.SyncRateCurrencies)
    ? globalThis.SyncRateCurrencies
    : (typeof require === 'function' ? (() => {
        try { return require('./currencies.js'); } catch (e) { return null; }
    })() : null);

const API_FIAT = "https://open.er-api.com/v6/latest/";
const ECB_API = "https://api.frankfurter.app/latest?from=EUR";
const CBRF_API = "https://www.cbr-xml-daily.ru/daily_json.js";
const NBU_API = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json";
const NBRB_API = "https://api.nbrb.by/exrates/rates?periodicity=0";

const CRYPTO_CODES = _bgCurrencies?.CRYPTO_CODES || [
    'BTC', 'ETH', 'USDT', 'BNB', 'SOL', 'XRP', 'USDC', 'ADA',
    'AVAX', 'DOGE', 'DOT', 'TRX', 'LINK', 'MATIC', 'POL', 'TON',
    'SHIB', 'LTC', 'BCH', 'ATOM', 'XLM', 'NEAR', 'UNI', 'XMR',
    'ETC', 'ICP', 'FIL', 'APT', 'LDO', 'ARB', 'VET', 'MKR',
    'SAT', 'WAVES'
];

const VALID_CODE_REGEX = /^[A-Z0-9]{2,10}$/;
const MAX_DASHBOARD_BASES = 8;

function normalizeCurrencyCode(code) {
    if (typeof code !== 'string') return null;
    const clean = code.trim().toUpperCase();
    return VALID_CODE_REGEX.test(clean) ? clean : null;
}

function normalizeSource(source) {
    return source === 'official' ? 'official' : 'market';
}

function isValidRate(value) {
    return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function parsePositiveNumber(raw) {
    const val = typeof raw === 'number' ? raw : parseFloat(raw);
    return isValidRate(val) ? val : null;
}

async function fetchWithTimeout(resource, options = {}) {
    const { timeout = 5000 } = options;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(resource, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(id);
        return response;
    } catch (error) {
        clearTimeout(id);
        throw error;
    }
}

// Schedule periodic local cache cleanup (no user tracking or persistent identifiers)
if (typeof chrome !== 'undefined' && chrome.runtime?.onInstalled) {
    chrome.runtime.onInstalled.addListener(() => {
        try {
            if (chrome.alarms?.create) {
                chrome.alarms.create("cleanupCache", { periodInMinutes: 60 });
            }
        } catch (e) {}
    });
}

if (typeof chrome !== 'undefined' && chrome.alarms?.onAlarm) {
    chrome.alarms.onAlarm.addListener((alarm) => {
        if (alarm && alarm.name === "cleanupCache") {
            cleanExpiredCache();
        }
    });
}

if (typeof chrome !== 'undefined' && chrome.runtime?.onStartup) {
    chrome.runtime.onStartup.addListener(() => {
        cleanExpiredCache();
    });
}

// Runtime message listener with strict IPC input validation
if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (!request || typeof request !== 'object') return;

        if (request.action === "RENDER_IN_TOP_FRAME") {
            if (typeof request.text !== 'string' || request.text.length > 80) return;
            if (sender && sender.tab && sender.tab.id !== undefined && chrome.tabs?.sendMessage) {
                try {
                    chrome.tabs.sendMessage(sender.tab.id, {
                        action: "RENDER_IN_TOP_FRAME",
                        text: request.text
                    }, { frameId: 0 }).catch(() => {});
                } catch (e) {}
            }
            return;
        }

        if (request.action === "GET_RATE") {
            const from = normalizeCurrencyCode(request.from);
            const to = normalizeCurrencyCode(request.to);
            const source = normalizeSource(request.source);
            if (!from || !to) {
                sendResponse({ success: false, error: 'Invalid currency code' });
                return;
            }
            getCrossRate(from, to, source)
                .then((res) => sendResponse(res))
                .catch(() => sendResponse({ success: false }));
            return true;
        }

        if (request.action === "GET_DASHBOARD") {
            const target = normalizeCurrencyCode(request.target);
            const source = normalizeSource(request.source);
            const rawBases = Array.isArray(request.bases) ? request.bases.slice(0, MAX_DASHBOARD_BASES) : [];
            if (!target) {
                sendResponse({ success: false, rates: [], error: 'Invalid target currency' });
                return;
            }
            const bases = rawBases.map((b) => normalizeCurrencyCode(b));
            Promise.all(bases.map((b) => {
                if (!b) return Promise.resolve({ success: false });
                return getCrossRate(b, target, source).catch(() => ({ success: false }));
            })).then((results) => {
                sendResponse({
                    success: true,
                    rates: results.map((r) => (r && r.success && isValidRate(r.rate)) ? r.rate : null)
                });
            }).catch(() => sendResponse({ success: false, rates: [] }));
            return true;
        }
    });
}

async function cleanExpiredCache() {
    try {
        if (typeof chrome === 'undefined' || !chrome.storage?.local) return;
        const all = await chrome.storage.local.get(null);
        const now = Date.now();
        const keysToDelete = [];
        for (const key in all) {
            if (key.startsWith("v15_rate_")) {
                const item = all[key];
                if (!item || !item.timestamp || !isValidRate(item.rate) || (now - item.timestamp > 24 * 60 * 60 * 1000)) {
                    keysToDelete.push(key);
                }
            }
        }
        if (keysToDelete.length > 0) {
            await chrome.storage.local.remove(keysToDelete);
        }
    } catch (e) {}
}

async function fetchCryptoSymbolPrice(symbol) {
    // 1. Coinbase ("BTC-USD")
    try {
        const res = await fetchWithTimeout("https://api.coinbase.com/v2/prices/" + encodeURIComponent(symbol) + "-USD/spot", { timeout: 2500 });
        if (!res.ok) throw new Error("Coinbase failed for " + symbol);
        const data = await res.json();
        const price = parsePositiveNumber(data?.data?.amount);
        if (price !== null) return price;
    } catch (e) {}

    // 2. Binance ("BTCUSDT")
    try {
        const res = await fetchWithTimeout("https://api.binance.com/api/v3/ticker/price?symbol=" + encodeURIComponent(symbol) + "USDT", { timeout: 2500 });
        if (!res.ok) throw new Error("Binance failed for " + symbol);
        const data = await res.json();
        const price = parsePositiveNumber(data?.price);
        if (price !== null) return price;
    } catch (e) {}

    // 3. MEXC ("BTCUSDT")
    try {
        const res = await fetchWithTimeout("https://api.mexc.com/api/v3/ticker/price?symbol=" + encodeURIComponent(symbol) + "USDT", { timeout: 2500 });
        if (!res.ok) throw new Error("MEXC failed for " + symbol);
        const data = await res.json();
        const price = parsePositiveNumber(data?.price);
        if (price !== null) return price;
    } catch (e) {}

    return null;
}

async function getCryptoUsdPrice(coin) {
    const cleanCoin = normalizeCurrencyCode(coin);
    if (!cleanCoin) {
        throw new Error("Invalid crypto symbol");
    }

    if (cleanCoin === 'SAT') {
        const btcPrice = await getCryptoUsdPrice('BTC');
        const satPrice = btcPrice * 0.00000001;
        if (!isValidRate(satPrice)) throw new Error("Invalid SAT price");
        return satPrice;
    }

    // Polygon migration: try MATIC <-> POL alias as fallback
    const candidates = cleanCoin === 'MATIC'
        ? ['MATIC', 'POL']
        : (cleanCoin === 'POL' ? ['POL', 'MATIC'] : [cleanCoin]);

    for (const sym of candidates) {
        const price = await fetchCryptoSymbolPrice(sym);
        if (price !== null) return price;
    }

    throw new Error("All crypto API fallbacks failed for " + cleanCoin);
}

async function fetchOfficialBankRate(bankCode, fromCode, targetCode) {
    if (bankCode === 'RUB') {
        const res = await fetchWithTimeout(CBRF_API);
        if (!res.ok) throw new Error("CBRF HTTP " + res.status);
        const data = await res.json();
        if (!data || typeof data !== 'object' || !data.Valute || typeof data.Valute !== 'object') {
            throw new Error("Invalid CBRF payload");
        }
        const getRateInRUB = (code) => {
            if (code === 'RUB') return 1;
            const entry = data.Valute[code];
            if (!entry || typeof entry !== 'object') return null;
            const val = parsePositiveNumber(entry.Value);
            const nom = parsePositiveNumber(entry.Nominal || 1);
            return (val !== null && nom !== null) ? (val / nom) : null;
        };
        const rFrom = getRateInRUB(fromCode);
        const rTarget = getRateInRUB(targetCode);
        if (rFrom !== null && rTarget !== null) {
            const rate = rFrom / rTarget;
            if (isValidRate(rate)) return { rate, bankName: "ЦБ РФ" };
        }
        return null;
    }

    if (bankCode === 'UAH') {
        const res = await fetchWithTimeout(NBU_API);
        if (!res.ok) throw new Error("NBU HTTP " + res.status);
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("Invalid NBU payload");
        const getRateInUAH = (code) => {
            if (code === 'UAH') return 1;
            const entry = data.find((c) => c && c.cc === code);
            return entry ? parsePositiveNumber(entry.rate) : null;
        };
        const rFrom = getRateInUAH(fromCode);
        const rTarget = getRateInUAH(targetCode);
        if (rFrom !== null && rTarget !== null) {
            const rate = rFrom / rTarget;
            if (isValidRate(rate)) return { rate, bankName: "НБУ" };
        }
        return null;
    }

    if (bankCode === 'BYN') {
        const res = await fetchWithTimeout(NBRB_API);
        if (!res.ok) throw new Error("NBRB HTTP " + res.status);
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("Invalid NBRB payload");
        const getRateInBYN = (code) => {
            if (code === 'BYN') return 1;
            const entry = data.find((c) => c && c.Cur_Abbreviation === code);
            if (!entry) return null;
            const val = parsePositiveNumber(entry.Cur_OfficialRate);
            const scale = parsePositiveNumber(entry.Cur_Scale || 1);
            return (val !== null && scale !== null) ? (val / scale) : null;
        };
        const rFrom = getRateInBYN(fromCode);
        const rTarget = getRateInBYN(targetCode);
        if (rFrom !== null && rTarget !== null) {
            const rate = rFrom / rTarget;
            if (isValidRate(rate)) return { rate, bankName: "НБРБ" };
        }
        return null;
    }

    if (bankCode === 'EUR') {
        const res = await fetchWithTimeout(ECB_API);
        if (!res.ok) throw new Error("ECB HTTP " + res.status);
        const data = await res.json();
        if (!data || typeof data !== 'object' || !data.rates || typeof data.rates !== 'object') {
            throw new Error("Invalid ECB payload");
        }
        const getRateInEUR = (code) => {
            if (code === 'EUR') return 1;
            const entry = parsePositiveNumber(data.rates[code]);
            return entry !== null ? (1 / entry) : null;
        };
        const rFrom = getRateInEUR(fromCode);
        const rTarget = getRateInEUR(targetCode);
        if (rFrom !== null && rTarget !== null) {
            const rate = rFrom / rTarget;
            if (isValidRate(rate)) return { rate, bankName: "ECB" };
        }
        return null;
    }

    return null;
}

const _rateInflight = {};

async function getCrossRate(rawFrom, rawTarget, rawSource) {
    const fromCode = normalizeCurrencyCode(rawFrom);
    const targetCode = normalizeCurrencyCode(rawTarget);
    if (!fromCode || !targetCode) {
        return { success: false, error: 'Invalid currency code' };
    }

    let sourceCode = normalizeSource(rawSource);
    if (fromCode === targetCode) return { success: true, rate: 1, date: "Live" };

    const isFromCrypto = CRYPTO_CODES.includes(fromCode);
    const isTargetCrypto = CRYPTO_CODES.includes(targetCode);
    const isCrypto = isFromCrypto || isTargetCrypto;

    // Official National Banks have no crypto rates; automatically route to market
    if (isCrypto && sourceCode === 'official') {
        sourceCode = 'market';
    }

    const cacheKey = `v15_rate_${fromCode}_${targetCode}_${sourceCode}`;

    if (_rateInflight[cacheKey]) {
        return _rateInflight[cacheKey];
    }

    const promise = (async () => {
        try {
            if (typeof chrome !== 'undefined' && chrome.storage?.local) {
                const cachedWrap = await chrome.storage.local.get([cacheKey]);
                const cachedItem = cachedWrap ? cachedWrap[cacheKey] : null;
                const CACHE_TTL = isCrypto ? 60 * 1000 : (sourceCode === 'official' ? 12 * 60 * 60 * 1000 : 60 * 60 * 1000);

                if (
                    cachedItem &&
                    isValidRate(cachedItem.rate) &&
                    cachedItem.timestamp &&
                    (Date.now() - cachedItem.timestamp < CACHE_TTL)
                ) {
                    return {
                        success: true,
                        rate: cachedItem.rate,
                        date: cachedItem.date,
                        ...(cachedItem.fallback ? { fallback: true } : {})
                    };
                }
            }

            let finalRate = null;
            let dateToReturn = "";

            if (sourceCode === 'official') {
                try {
                    const officialCodes = ['RUB', 'UAH', 'BYN', 'EUR'];
                    let bankCode = null;
                    if (officialCodes.includes(targetCode)) {
                        bankCode = targetCode;
                    } else if (officialCodes.includes(fromCode)) {
                        bankCode = fromCode;
                    }

                    if (!bankCode) {
                        throw new Error("Pair not covered by supported official banks");
                    }

                    const official = await fetchOfficialBankRate(bankCode, fromCode, targetCode);
                    if (!official || !isValidRate(official.rate)) {
                        throw new Error("Official rate lookup failed");
                    }
                    finalRate = official.rate;
                    dateToReturn = official.bankName;
                } catch (e) {
                    const fallbackResult = await getCrossRate(fromCode, targetCode, 'market');
                    if (fallbackResult && fallbackResult.success && isValidRate(fallbackResult.rate)) {
                        const fallbackWithMeta = { ...fallbackResult, fallback: true };
                        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
                            await chrome.storage.local.set({
                                [cacheKey]: {
                                    rate: fallbackWithMeta.rate,
                                    date: fallbackWithMeta.date,
                                    fallback: true,
                                    timestamp: Date.now()
                                }
                            });
                        }
                        return fallbackWithMeta;
                    }
                    return { success: false, fallback: true };
                }
            }

            if (sourceCode === 'market') {
                if (isFromCrypto && isTargetCrypto) {
                    const [fromUsd, targetUsd] = await Promise.all([
                        getCryptoUsdPrice(fromCode),
                        getCryptoUsdPrice(targetCode)
                    ]);
                    finalRate = fromUsd / targetUsd;
                    dateToReturn = "Live";
                } else if (isFromCrypto && !isTargetCrypto) {
                    const cryptoUsd = await getCryptoUsdPrice(fromCode);
                    if (targetCode === 'USD') {
                        finalRate = cryptoUsd;
                        dateToReturn = "Live";
                    } else {
                        const res = await fetchWithTimeout(API_FIAT + "USD");
                        if (!res.ok) throw new Error("Fiat API HTTP " + res.status);
                        const data = await res.json();
                        const targetRate = parsePositiveNumber(data?.rates?.[targetCode]);
                        if (targetRate === null) throw new Error("Missing fiat target rate");
                        finalRate = cryptoUsd * targetRate;
                        dateToReturn = "Live";
                    }
                } else if (!isFromCrypto && isTargetCrypto) {
                    const targetCryptoUsd = await getCryptoUsdPrice(targetCode);
                    if (fromCode === 'USD') {
                        finalRate = 1 / targetCryptoUsd;
                        dateToReturn = "Live";
                    } else {
                        const res = await fetchWithTimeout(API_FIAT + encodeURIComponent(fromCode));
                        if (!res.ok) throw new Error("Fiat API HTTP " + res.status);
                        const data = await res.json();
                        const fiatToUsd = parsePositiveNumber(data?.rates?.USD);
                        if (fiatToUsd === null) throw new Error("Missing fiat USD rate");
                        finalRate = fiatToUsd / targetCryptoUsd;
                        dateToReturn = "Live";
                    }
                } else {
                    const res = await fetchWithTimeout(API_FIAT + encodeURIComponent(fromCode));
                    if (!res.ok) throw new Error("Fiat API HTTP " + res.status);
                    const data = await res.json();
                    finalRate = parsePositiveNumber(data?.rates?.[targetCode]);
                    dateToReturn = "Live";
                }
            }

            if (isValidRate(finalRate)) {
                if (typeof chrome !== 'undefined' && chrome.storage?.local) {
                    await chrome.storage.local.set({
                        [cacheKey]: { rate: finalRate, date: dateToReturn, timestamp: Date.now() }
                    });
                }
                return { success: true, rate: finalRate, date: dateToReturn };
            }
            throw new Error("Unable to determine valid rate");
        } catch (error) {
            return { success: false };
        }
    })().finally(() => {
        delete _rateInflight[cacheKey];
    });

    _rateInflight[cacheKey] = promise;
    return promise;
}

if (typeof globalThis !== 'undefined') {
    globalThis.getCrossRate = getCrossRate;
    globalThis.getCryptoUsdPrice = getCryptoUsdPrice;
}
if (typeof module !== 'undefined' && typeof exports !== 'undefined') {
    module.exports = {
        getCrossRate,
        getCryptoUsdPrice,
        normalizeCurrencyCode,
        normalizeSource,
        isValidRate,
        cleanExpiredCache,
        CRYPTO_CODES,
        ECB_API
    };
}
