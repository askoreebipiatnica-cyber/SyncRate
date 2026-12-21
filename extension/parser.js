/**
 * SyncRate - Universal Currency & Numeral Parsing Engine
 * Clean Architecture implementation with Strategy and Chain of Responsibility patterns.
 *
 * Pipeline:
 *  Raw Text -> TextNormalizer -> [StandardRegexStrategy | LexicalWordStrategy] -> MoneyValueExtractor
 *
 * @license Apache-2.0
 */

// Load shared currency catalog when available (browser global or Node.js require)
const _sharedCurrencies = (typeof globalThis !== 'undefined' && globalThis.SyncRateCurrencies)
  ? globalThis.SyncRateCurrencies
  : (typeof require === 'function' ? (() => {
      try { return require('./currencies.js'); } catch (e) { return null; }
    })() : null);

// ============================================================================
// 1. DOMAIN DATA: CURRENCY DICTIONARIES & LEXICAL DECLENSIONS
// ============================================================================

const CRYPTO_CODES_LIST = _sharedCurrencies?.CRYPTO_CODES || [
  'BTC', 'ETH', 'USDT', 'BNB', 'SOL', 'XRP', 'USDC', 'ADA',
  'AVAX', 'DOGE', 'DOT', 'TRX', 'LINK', 'MATIC', 'POL', 'TON',
  'SHIB', 'LTC', 'BCH', 'ATOM', 'XLM', 'NEAR', 'UNI', 'XMR',
  'ETC', 'ICP', 'FIL', 'APT', 'LDO', 'ARB', 'VET', 'MKR',
  'SAT', 'WAVES'
];

const FIAT_CODES_LIST = _sharedCurrencies?.FIAT_CODES || [
  'USD', 'EUR', 'GBP', 'CNY', 'JPY', 'CHF', 'AUD', 'CAD', 'NZD', 'HKD', 'SGD',
  'BRL', 'MXN', 'TWD', 'ARS', 'CLP', 'COP', 'DOP', 'TRY', 'AED', 'UAH', 'KZT',
  'AZN', 'BGN', 'BYN', 'INR', 'KGS', 'KRW', 'MDL', 'TJS', 'TMT', 'UZS', 'ILS',
  'RUB', 'PLN', 'GEL', 'AMD', 'SEK', 'NOK', 'DKK', 'CZK', 'HUF', 'THB', 'ZAR'
];

const CRYPTO_MAP = {
  'BITCOIN': 'BTC', 'БИТКОИН': 'BTC', 'БИТОК': 'BTC', 'БИТКА': 'BTC', 'БИТКОВ': 'BTC',
  'ETHEREUM': 'ETH', 'ЭФИРИУМ': 'ETH', 'ЭФИР': 'ETH', 'ЭФИРА': 'ETH', 'ЭФИРОВ': 'ETH',
  'TETHER': 'USDT', 'ТЕЗЕР': 'USDT', 'ТИЗЕР': 'USDT',
  'BINANCECOIN': 'BNB',
  'SOLANA': 'SOL', 'СОЛАНА': 'SOL', 'СОЛАНЫ': 'SOL',
  'RIPPLE': 'XRP', 'РИПЛ': 'XRP', 'РИПЛА': 'XRP',
  'USDCOIN': 'USDC',
  'CARDANO': 'ADA', 'КАРДАНО': 'ADA',
  'AVALANCHE': 'AVAX', 'АВАКС': 'AVAX',
  'DOGECOIN': 'DOGE', 'ДОГИ': 'DOGE', 'ДОГИКОИН': 'DOGE',
  'POLKADOT': 'DOT', 'ПОЛКАДОТ': 'DOT',
  'TRON': 'TRX', 'ТРОН': 'TRX',
  'CHAINLINK': 'LINK', 'ЛИНК': 'LINK',
  'POLYGON': 'MATIC', 'МАТИК': 'MATIC',
  'TONCOIN': 'TON', 'ТОН': 'TON', 'ТОНКОИН': 'TON',
  'SHIBAINU': 'SHIB', 'ШИБА': 'SHIB',
  'LITECOIN': 'LTC', 'ЛАЙТКОИН': 'LTC',
  'BITCOINCASH': 'BCH',
  'SATOSHI': 'SAT', 'САТОШИ': 'SAT', 'SATS': 'SAT',
  'ВЕЙВС': 'WAVES'
};
for (const code of CRYPTO_CODES_LIST) {
  CRYPTO_MAP[code] = code;
}

const FIAT_MAP = {
  // Symbols & compound dollar/yen symbols
  '$': 'USD', 'US$': 'USD', '¢': 'USD',
  'CA$': 'CAD', 'C$': 'CAD',
  'AU$': 'AUD', 'A$': 'AUD',
  'NZ$': 'NZD',
  'HK$': 'HKD',
  'S$': 'SGD', 'SG$': 'SGD',
  'R$': 'BRL',
  'MX$': 'MXN',
  'NT$': 'TWD',
  'AR$': 'ARS',
  'CL$': 'CLP',
  'CO$': 'COP',
  'RD$': 'DOP',
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'CNY', // Disambiguated in resolveYenSymbol() for .jp / kana
  'JP¥': 'JPY', '円': 'JPY',
  'CN¥': 'CNY', '元': 'CNY',
  '₣': 'CHF', 'FR': 'CHF',
  '₺': 'TRY',
  '₴': 'UAH', 'ГРН': 'UAH', 'ГРИВНА': 'UAH', 'ГРИВЕН': 'UAH',
  '₸': 'KZT', 'ТНГ': 'KZT', 'ТЕНГЕ': 'KZT',
  '₼': 'AZN',
  'LEV': 'BGN',
  'BR': 'BYN', 'БР': 'BYN', 'БЕЛРУБ': 'BYN', 'BYR': 'BYN', 'РБ': 'BYN',
  '₹': 'INR',
  '₩': 'KRW',
  'SM': 'TJS',
  'SUM': 'UZS',
  '₪': 'ILS',
  '₽': 'RUB', 'Р': 'RUB', 'РУБ': 'RUB', 'РУБ.': 'RUB', 'РУБЛЕЙ': 'RUB', 'RUR': 'RUB',
  'ДОЛЛАР': 'USD', 'ДОЛЛАРА': 'USD', 'ДОЛЛАРОВ': 'USD',
  'ЕВРО': 'EUR',
  'ЮАНЬ': 'CNY',
  'ИЕНА': 'JPY', 'ЙЕНА': 'JPY',
  'РУБЛЬ': 'RUB', 'РУБЛЯ': 'RUB',
  'ZŁ': 'PLN', 'ZL': 'PLN'
};
for (const code of FIAT_CODES_LIST) {
  FIAT_MAP[code] = code;
}

const CRYPTO_CODE_SET = new Set(CRYPTO_CODES_LIST);

/**
 * Comprehensive lexical dictionary mapping word declensions & slang to ISO-4217 / crypto codes.
 * Supports Russian, Ukrainian, and English words in all cases.
 */
const LEXICAL_CURRENCY_DICTIONARY = {
  // USD
  'доллар': 'USD', 'доллара': 'USD', 'долларов': 'USD', 'долларах': 'USD', 'долларами': 'USD',
  'доллары': 'USD', 'долларе': 'USD', 'бакс': 'USD', 'бакса': 'USD', 'баксов': 'USD',
  'баксам': 'USD', 'баксах': 'USD', 'баксами': 'USD', 'баксы': 'USD', 'зеленых': 'USD',
  'зелёных': 'USD', 'грин': 'USD', 'dollar': 'USD', 'dollars': 'USD', 'buck': 'USD', 'bucks': 'USD',
  'greenback': 'USD', 'greenbacks': 'USD', 'долар': 'USD', 'долара': 'USD', 'доларів': 'USD',

  // EUR
  'евро': 'EUR', 'эвро': 'EUR', 'еврика': 'EUR', 'евриков': 'EUR', 'euro': 'EUR', 'euros': 'EUR', 'євро': 'EUR',

  // RUB
  'рубль': 'RUB', 'рубля': 'RUB', 'рублей': 'RUB', 'рублям': 'RUB', 'рублях': 'RUB', 'рублями': 'RUB',
  'рубли': 'RUB', 'руб': 'RUB', 'руб.': 'RUB', 'р': 'RUB', 'р.': 'RUB',
  'деревянный': 'RUB', 'деревянных': 'RUB', 'деревянные': 'RUB', 'рублик': 'RUB',
  'рубликов': 'RUB', 'ruble': 'RUB', 'rubles': 'RUB', 'rouble': 'RUB', 'roubles': 'RUB',

  // GBP
  'фунт': 'GBP', 'фунта': 'GBP', 'фунтов': 'GBP', 'фунтам': 'GBP', 'фунтах': 'GBP', 'фунтами': 'GBP',
  'фунты': 'GBP', 'стерлинг': 'GBP', 'стерлинга': 'GBP', 'стерлингов': 'GBP', 'pound': 'GBP',
  'pounds': 'GBP', 'quid': 'GBP',

  // UAH
  'гривна': 'UAH', 'гривны': 'UAH', 'гривен': 'UAH', 'гривнам': 'UAH', 'гривнах': 'UAH',
  'гривня': 'UAH', 'гривні': 'UAH', 'гривень': 'UAH', 'грн': 'UAH', 'грн.': 'UAH',
  'hryvnia': 'UAH', 'hryvnias': 'UAH',

  // KZT
  'тенге': 'KZT', 'теньге': 'KZT', 'тнг': 'KZT', 'tenge': 'KZT',

  // BYN
  'белрубль': 'BYN', 'белрубля': 'BYN', 'белрублей': 'BYN', 'зайчик': 'BYN', 'зайчика': 'BYN', 'зайчиков': 'BYN',

  // CNY
  'юань': 'CNY', 'юаня': 'CNY', 'юаней': 'CNY', 'юани': 'CNY', 'yuan': 'CNY', 'rmb': 'CNY', '元': 'CNY',

  // JPY
  'иена': 'JPY', 'иены': 'JPY', 'иен': 'JPY', 'йена': 'JPY', 'йены': 'JPY', 'йен': 'JPY', 'yen': 'JPY', '円': 'JPY',

  // TRY
  'лира': 'TRY', 'лиры': 'TRY', 'лир': 'TRY', 'lira': 'TRY', 'liras': 'TRY',

  // PLN
  'злотый': 'PLN', 'злотых': 'PLN', 'злотого': 'PLN', 'zloty': 'PLN', 'zlote': 'PLN', 'zlotych': 'PLN',

  // ILS
  'шекель': 'ILS', 'шекеля': 'ILS', 'шекелей': 'ILS', 'shekel': 'ILS', 'shekels': 'ILS',

  // CHF
  'франк': 'CHF', 'франка': 'CHF', 'франков': 'CHF', 'franc': 'CHF', 'francs': 'CHF',

  // Crypto
  'биткоин': 'BTC', 'биткоина': 'BTC', 'биткоинов': 'BTC', 'биток': 'BTC', 'битка': 'BTC',
  'битком': 'BTC', 'биткоины': 'BTC', 'bitcoin': 'BTC', 'bitcoins': 'BTC',
  'сатоши': 'SAT', 'сатошей': 'SAT', 'сатошиков': 'SAT', 'satoshi': 'SAT', 'sats': 'SAT',
  'эфир': 'ETH', 'эфира': 'ETH', 'эфириум': 'ETH', 'эфириума': 'ETH', 'ethereum': 'ETH',
  'тезер': 'USDT', 'тизер': 'USDT', 'tether': 'USDT',
  'солана': 'SOL', 'соланы': 'SOL', 'solana': 'SOL',
  'тон': 'TON', 'тона': 'TON', 'тонов': 'TON', 'тону': 'TON', 'тонами': 'TON',
  'ton': 'TON', 'toncoin': 'TON', 'тонкоин': 'TON', 'тонкоинов': 'TON',
  'лайткоин': 'LTC', 'litecoin': 'LTC',
  'кардано': 'ADA', 'cardano': 'ADA',
  'доги': 'DOGE', 'догикоин': 'DOGE', 'dogecoin': 'DOGE',
  'рипл': 'XRP', 'рипла': 'XRP', 'ripple': 'XRP',
  'полкадот': 'DOT', 'polkadot': 'DOT',
  'авакс': 'AVAX', 'avalanche': 'AVAX',
  'полигон': 'MATIC', 'матик': 'MATIC', 'polygon': 'MATIC',
  'шиба': 'SHIB', 'вейвс': 'WAVES'
};

// Ambiguous Russian/Belarusian ruble tokens eligible for the .by domain heuristic
const AMBIGUOUS_RUBLE_TOKENS = new Set([
  'Р', 'Р.', 'РУБ', 'РУБ.', 'РУБЛЬ', 'РУБЛЯ', 'РУБЛЕЙ', 'РУБЛЯМ', 'РУБЛЯХ', 'РУБЛЯМИ', 'РУБЛИ'
]);

// Optional nationality adjectives allowed strictly before a matching currency noun
const CURRENCY_ADJECTIVES = {
  'российский': 'RUB', 'российских': 'RUB', 'российского': 'RUB', 'российские': 'RUB', 'российским': 'RUB', 'рос': 'RUB', 'рос.': 'RUB',
  'белорусский': 'BYN', 'белорусских': 'BYN', 'белорусского': 'BYN', 'белорусские': 'BYN', 'бел': 'BYN', 'бел.': 'BYN',
  'американский': 'USD', 'американских': 'USD', 'американского': 'USD', 'сша': 'USD',
  'канадский': 'CAD', 'канадских': 'CAD',
  'австралийский': 'AUD', 'австралийских': 'AUD',
  'швейцарский': 'CHF', 'швейцарских': 'CHF',
  'турецкий': 'TRY', 'турецких': 'TRY',
  'китайский': 'CNY', 'китайских': 'CNY',
  'японский': 'JPY', 'японских': 'JPY',
  'польский': 'PLN', 'польских': 'PLN',
  'британский': 'GBP', 'британских': 'GBP',
  'украинский': 'UAH', 'украинских': 'UAH',
  'казахский': 'KZT', 'казахстанский': 'KZT', 'казахских': 'KZT', 'казахстанских': 'KZT'
};

// Minor units (cents / kopecks) allowed after a main amount
const MINOR_UNIT_MAP = {
  'cent': ['USD', 'EUR', 'CAD', 'AUD', 'NZD', 'SGD', 'HKD'],
  'cents': ['USD', 'EUR', 'CAD', 'AUD', 'NZD', 'SGD', 'HKD'],
  'цент': ['USD', 'EUR', 'CAD', 'AUD', 'NZD', 'SGD', 'HKD'],
  'цента': ['USD', 'EUR', 'CAD', 'AUD', 'NZD', 'SGD', 'HKD'],
  'центов': ['USD', 'EUR', 'CAD', 'AUD', 'NZD', 'SGD', 'HKD'],
  'копейка': ['RUB', 'BYN'],
  'копейки': ['RUB', 'BYN'],
  'копеек': ['RUB', 'BYN'],
  'коп': ['RUB', 'BYN'],
  'коп.': ['RUB', 'BYN'],
  'копійка': ['UAH'],
  'копійки': ['UAH'],
  'копійок': ['UAH']
};

const ALL_CURRENCY_MAP = { ...FIAT_MAP, ...CRYPTO_MAP };
const MAX_REASONABLE_AMOUNT = 1e15;

// ============================================================================
// 2. DOMAIN & SYMBOL HELPERS
// ============================================================================

function getCurrentHostname() {
  if (typeof window !== 'undefined' && window.location && typeof window.location.hostname === 'string') {
    return window.location.hostname.toLowerCase();
  }
  return '';
}

function isByDomain() {
  const host = getCurrentHostname();
  return host === 'by' || host.endsWith('.by');
}

function isJpDomain() {
  const host = getCurrentHostname();
  return host === 'jp' || host.endsWith('.jp');
}

function containsExplicitRussianMarker(rawText) {
  if (!rawText) return false;
  if (rawText.includes('₽')) return true;
  const upper = rawText.toUpperCase();
  return /(?:^|[^A-ZА-ЯЁ])(?:RUB|RUR|РОС\.|РОССИЙСК[А-ЯЁ]*)(?=$|[^A-ZА-ЯЁ])/.test(upper);
}

function shouldRewriteToByn(isoCode, curToken, rawText) {
  if (isoCode !== 'RUB' || !isByDomain()) return false;
  if (containsExplicitRussianMarker(rawText)) return false;
  const normalizedToken = (curToken || '').trim().toUpperCase().replace(/\s+/g, ' ');
  return AMBIGUOUS_RUBLE_TOKENS.has(normalizedToken);
}

function resolveYenSymbol(rawCurToken, rawText) {
  const upper = (rawCurToken || '').trim().toUpperCase();
  if (upper === 'JP¥' || upper === '円') return 'JPY';
  if (upper === 'CN¥' || upper === '元') return 'CNY';
  if (isJpDomain() || /[\u3040-\u30ff]/.test(rawText || '')) return 'JPY';
  return 'CNY';
}

/**
 * Strictly parses a numeric string with optional leading minus, proper thousands grouping,
 * and single decimal separator. Rejects malformed inputs like "12.34.56", "1..2", "0".
 * @param {string} numStr
 * @param {boolean} isCrypto
 * @returns {number|null}
 */
function parseStrictNumber(numStr, isCrypto = false) {
  if (!numStr || typeof numStr !== 'string') return null;
  let normalized = numStr.trim().replace(/\u2212/g, '-');
  if (!normalized) return null;

  let sign = 1;
  if (normalized.startsWith('-')) {
    sign = -1;
    normalized = normalized.slice(1).trim();
  }
  if (!normalized || normalized.startsWith('-') || normalized.startsWith('+')) return null;

  // Reject consecutive dots/commas or mixed adjacent separators
  if (/[.,]{2,}/.test(normalized)) return null;
  // Reject leading or trailing separators
  if (/^[.,]|[.,]$/.test(normalized)) return null;
  // Allow only digits, spaces, dots, commas
  if (!/^[0-9\s.,]+$/.test(normalized)) return null;

  // Validate space grouping if spaces are present inside the number
  if (/\s/.test(normalized)) {
    const spaceParts = normalized.split(/\s+/);
    if (spaceParts.length < 2) return null;
    if (!/^\d{1,3}$/.test(spaceParts[0])) return null;
    for (let i = 1; i < spaceParts.length; i++) {
      const part = spaceParts[i];
      if (i < spaceParts.length - 1) {
        if (!/^\d{3}$/.test(part)) return null;
      } else {
        // Last space chunk: either 3 digits or 3 digits + decimal part (e.g. "1 000.50" or "1 000,50")
        if (!/^\d{3}(?:[.,]\d+)?$/.test(part)) return null;
      }
    }
    normalized = normalized.replace(/\s+/g, '');
  }

  const separators = normalized.match(/[.,]/g);
  let value = NaN;

  if (!separators) {
    if (!/^\d+$/.test(normalized)) return null;
    value = parseFloat(normalized);
  } else if (separators.length === 1) {
    const sep = separators[0];
    const parts = normalized.split(sep);
    if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) return null;
    if (parts[1].length === 3 && parts[0] !== '0' && !isCrypto) {
      value = parseFloat(parts[0] + parts[1]);
    } else {
      value = parseFloat(parts[0] + '.' + parts[1]);
    }
  } else {
    const allSameSep = separators.every((s) => s === separators[0]);
    if (allSameSep) {
      const sep = separators[0];
      const escaped = sep === '.' ? '\\.' : ',';
      // All identical separators must form strict 3-digit thousands groups
      const groupRegex = new RegExp(`^\\d{1,3}(?:${escaped}\\d{3})+$`);
      if (!groupRegex.test(normalized)) return null;
      value = parseFloat(normalized.replace(/[.,]/g, ''));
    } else {
      const lastSepIdx = Math.max(normalized.lastIndexOf('.'), normalized.lastIndexOf(','));
      const intPart = normalized.slice(0, lastSepIdx);
      const fracPart = normalized.slice(lastSepIdx + 1);
      const lastSep = normalized[lastSepIdx];
      const thouSep = lastSep === '.' ? ',' : '.';
      const escapedThou = thouSep === '.' ? '\\.' : ',';
      const intRegex = new RegExp(`^\\d{1,3}(?:${escapedThou}\\d{3})+$`);
      if (!intRegex.test(intPart) || !/^\d+$/.test(fracPart)) return null;
      value = parseFloat(intPart.replace(/[.,]/g, '') + '.' + fracPart);
    }
  }

  if (!Number.isFinite(value) || value === 0) return null;
  const result = sign * value;
  if (!Number.isFinite(result) || Math.abs(result) > MAX_REASONABLE_AMOUNT) return null;
  return result;
}

// ============================================================================
// 3. TEXT NORMALIZER
// ============================================================================

class TextNormalizer {
  /**
   * Sanitizes, strips non-breaking/zero-width spaces and cleans extraneous characters.
   * @param {string} text
   * @returns {string}
   */
  static clean(text) {
    if (!text || typeof text !== 'string') return '';
    return text
      .replace(/[\u00A0\u202F\u200B-\u200D\uFEFF]/g, ' ')
      .replace(/[«»"'()[\]{}<>]/g, ' ')
      .replace(/\u2212/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Tokenizes text into normalized words and symbols.
   * @param {string} text
   * @returns {string[]}
   */
  static tokenize(text) {
    const cleaned = TextNormalizer.clean(text);
    return cleaned.split(/\s+/).filter(Boolean);
  }
}

// ============================================================================
// 4. NUMBER WORDS CONVERTER (Russian & English words to numeric value)
// ============================================================================

class NumberWordsConverter {
  static RU_NUMS = {
    'ноль': 0, 'нуль': 0,
    'один': 1, 'одна': 1, 'одно': 1, 'одни': 1, 'единица': 1, 'единицу': 1,
    'два': 2, 'две': 2, 'двое': 2,
    'три': 3, 'трое': 3,
    'четыре': 4, 'четверо': 4,
    'пять': 5, 'пятеро': 5,
    'шесть': 6, 'шестеро': 6,
    'семь': 7, 'семеро': 7,
    'восемь': 8, 'восьмеро': 8,
    'девять': 9, 'девятеро': 9,
    'десять': 10,
    'одиннадцать': 11, 'двенадцать': 12, 'тринадцать': 13, 'четырнадцать': 14,
    'пятнадцать': 15, 'шестнадцать': 16, 'семнадцать': 17, 'восемнадцать': 18,
    'девятнадцать': 19,
    'двадцать': 20, 'тридцать': 30, 'сорок': 40, 'пятьдесят': 50,
    'шестьдесят': 60, 'семьдесят': 70, 'восемьдесят': 80, 'девяносто': 90,
    'сто': 100, 'двести': 200, 'триста': 300, 'четыреста': 400, 'пятьсот': 500,
    'шестьсот': 600, 'семьсот': 700, 'восемьсот': 800, 'девятьсот': 900
  };

  static EN_NUMS = {
    'zero': 0,
    'one': 1, 'a': 1, 'two': 2, 'three': 3, 'four': 4,
    'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9,
    'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13,
    'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17,
    'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30,
    'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70,
    'eighty': 80, 'ninety': 90
  };

  static MULTIPLIERS = {
    // 100
    'hundred': 100, 'hundreds': 100,

    // 1,000
    'тысяч': 1000, 'тысяча': 1000, 'тысячи': 1000, 'тысячу': 1000, 'тысячам': 1000,
    'тысячами': 1000, 'тысячах': 1000, 'тыс': 1000, 'тыс.': 1000, 'к': 1000,
    'thousand': 1000, 'thousands': 1000, 'grand': 1000, 'k': 1000,

    // 1,000,000
    'миллион': 1000000, 'миллиона': 1000000, 'миллионов': 1000000, 'миллиону': 1000000,
    'миллионами': 1000000, 'миллионах': 1000000, 'млн': 1000000, 'млн.': 1000000,
    'million': 1000000, 'millions': 1000000, 'm': 1000000,

    // 1,000,000,000
    'миллиард': 1000000000, 'миллиарда': 1000000000, 'миллиардов': 1000000000,
    'млрд': 1000000000, 'млрд.': 1000000000, 'billion': 1000000000, 'billions': 1000000000,
    'b': 1000000000,

    // 1,000,000,000,000
    'триллион': 1000000000000, 'триллиона': 1000000000000, 'триллионов': 1000000000000,
    'трлн': 1000000000000, 'трлн.': 1000000000000, 'trillion': 1000000000000, 'trillions': 1000000000000,
    't': 1000000000000, 'т': 1000000000000
  };

  /**
   * Evaluates an array of words representing numbers/multipliers and returns numeric value.
   * Rejects any unrecognized token immediately so junk text cannot corrupt parsed amounts.
   * @param {string[]} words
   * @returns {number|null}
   */
  static wordsToNumber(words) {
    if (!words || words.length === 0) return null;

    let total = 0;
    let currentGroup = 0;
    let hasNumericMatch = false;

    const norm = (w) => (w || '').toLowerCase().replace(/[.,]$/, '');

    for (let i = 0; i < words.length; i++) {
      const word = norm(words[i]);
      if (!word) return null;

      // Handle fractional phrases BEFORE skipping conjunctions ('and' / 'и')
      if (word === 'and' && i + 2 < words.length && norm(words[i + 1]) === 'a' && norm(words[i + 2]) === 'half') {
        currentGroup += 0.5;
        hasNumericMatch = true;
        i += 2;
        continue;
      }
      if (word === 'с' && i + 1 < words.length && norm(words[i + 1]).startsWith('половин')) {
        currentGroup += 0.5;
        hasNumericMatch = true;
        i += 1;
        continue;
      }
      if ((word === 'a' && i + 1 < words.length && norm(words[i + 1]) === 'half') ||
          (word === 'half' && i + 1 < words.length && norm(words[i + 1]) === 'a')) {
        currentGroup += 0.5;
        hasNumericMatch = true;
        i += 1;
        continue;
      }
      if (word === 'half') {
        currentGroup += 0.5;
        hasNumericMatch = true;
        continue;
      }

      // Skip conjunctions only between valid number phrases
      if (word === 'and' || word === 'и') {
        if (!hasNumericMatch || i === words.length - 1) return null;
        continue;
      }

      // Special Russian compound words
      if (word === 'полтора' || word === 'полторы' || word === 'полутора') {
        currentGroup += 1.5;
        hasNumericMatch = true;
        continue;
      }
      if (word === 'полмиллиарда') {
        total += 500000000;
        hasNumericMatch = true;
        continue;
      }
      if (word === 'полмиллиона') {
        total += 500000;
        hasNumericMatch = true;
        continue;
      }
      if (word === 'полтысячи') {
        total += 500;
        hasNumericMatch = true;
        continue;
      }
      if (word === 'четверть') {
        currentGroup += 0.25;
        hasNumericMatch = true;
        continue;
      }

      // Numeric token (integer or decimal)
      if (/^-?[0-9]+(?:[.,][0-9]+)?$/.test(word)) {
        const val = parseFloat(word.replace(',', '.'));
        if (!Number.isFinite(val)) return null;
        currentGroup += val;
        hasNumericMatch = true;
        continue;
      }

      // Single words: RU or EN number tables
      if (Object.prototype.hasOwnProperty.call(NumberWordsConverter.RU_NUMS, word)) {
        currentGroup += NumberWordsConverter.RU_NUMS[word];
        hasNumericMatch = true;
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(NumberWordsConverter.EN_NUMS, word)) {
        currentGroup += NumberWordsConverter.EN_NUMS[word];
        hasNumericMatch = true;
        continue;
      }

      // Multipliers (hundred, thousand, million, billion, trillion)
      if (Object.prototype.hasOwnProperty.call(NumberWordsConverter.MULTIPLIERS, word)) {
        const mult = NumberWordsConverter.MULTIPLIERS[word];
        if (mult === 100) {
          currentGroup = (currentGroup === 0 ? 1 : currentGroup) * 100;
        } else {
          total += (currentGroup === 0 ? 1 : currentGroup) * mult;
          currentGroup = 0;
        }
        hasNumericMatch = true;
        continue;
      }

      // Immediately fail on any unrecognized token
      return null;
    }

    total += currentGroup;
    if (!hasNumericMatch || !Number.isFinite(total)) return null;
    return total;
  }
}

// ============================================================================
// 5. LEXICAL CURRENCY RESOLVER
// ============================================================================

class LexicalCurrencyResolver {
  /**
   * Resolves a token/word to an ISO currency code or crypto identifier.
   * Never strips arbitrary letters around symbols (so "ZZ$" returns null).
   * @param {string} token
   * @param {string} [rawText]
   * @returns {string|null}
   */
  static resolve(token, rawText = '') {
    if (!token || typeof token !== 'string') return null;
    // Trim only outer whitespace and trailing/leading punctuation (keep '.' inside abbrevs like 'руб.', 'р.')
    const trimmed = token.trim().replace(/^[,.;:!?'"«»()[\]{}]+|[,;:!?'"«»()[\]{}]+$/g, '');
    if (!trimmed) return null;

    const noTrailingDot = trimmed.endsWith('.') ? trimmed.slice(0, -1) : trimmed;
    const upperFull = trimmed.toUpperCase();
    const upperNoDot = noTrailingDot.toUpperCase();
    const lowerFull = trimmed.toLowerCase();
    const lowerNoDot = noTrailingDot.toLowerCase();

    if (upperFull === '¥' || upperNoDot === '¥') {
      return resolveYenSymbol(upperFull, rawText || token);
    }

    // 1. Direct match in symbol/code maps (including compound symbols like US$, R$, MX$, HK$, JP¥, CN¥)
    if (Object.prototype.hasOwnProperty.call(ALL_CURRENCY_MAP, upperFull)) {
      return ALL_CURRENCY_MAP[upperFull];
    }
    if (Object.prototype.hasOwnProperty.call(ALL_CURRENCY_MAP, upperNoDot)) {
      return ALL_CURRENCY_MAP[upperNoDot];
    }
    if (Object.prototype.hasOwnProperty.call(ALL_CURRENCY_MAP, trimmed)) {
      return ALL_CURRENCY_MAP[trimmed];
    }

    // 2. Lexical word dictionary (declensions, plural forms, slang)
    if (Object.prototype.hasOwnProperty.call(LEXICAL_CURRENCY_DICTIONARY, lowerFull)) {
      return LEXICAL_CURRENCY_DICTIONARY[lowerFull];
    }
    if (Object.prototype.hasOwnProperty.call(LEXICAL_CURRENCY_DICTIONARY, lowerNoDot)) {
      return LEXICAL_CURRENCY_DICTIONARY[lowerNoDot];
    }

    return null;
  }
}

// ============================================================================
// 6. PARSING STRATEGIES (Chain of Responsibility)
// ============================================================================

/**
 * Strategy 1: Standard Numeric + Symbol/Code Parser (Regex Fast Path)
 * Handles: $100, -$100, R$100, 50.50 €, 1500 руб, 100р, 100 т.р., 25k USD, 1.5 млн RUB, 0.05 BTC, $1,000,000
 */
class StandardRegexStrategy {
  parse(text) {
    // Dedicated fast-path for Russian "т.р." / "тыс. р." / "тыс.р." / "тр."
    const trMatch = text.match(/^(-?[0-9\s.,]+)\s*(?:т\.\s*р\.?|тыс\.\s*р\.?|тыс\s+р\.?|тр\.)(?=$)/i);
    if (trMatch) {
      const amount = parseStrictNumber(trMatch[1], false);
      if (amount === null) return null;
      const finalCur = shouldRewriteToByn('RUB', 'р.', text) ? 'BYN' : 'RUB';
      return { amount: amount * 1000, currency: finalCur, isSat: false };
    }

    const symChars = '$€£¥₽₺₴₸₼₹₩₪¢₣円元';
    const curClass = `[${symChars}A-Za-zА-Яа-яЁёІіЇїЄєŁł.]{1,25}`;
    const numClass = `(-?[0-9][0-9\\s.,]*)`;
    const multClass = `((?:[KMBTКМБТ](?![A-Za-zА-Яа-яЁё])|тыс\\.?|млн\\.?|млрд\\.?|трлн\\.?))`;

    // Suffix: "100 USD", "100р", "1.5 млн RUB", "100円", "100元"
    const suffixRegex = new RegExp(`^${numClass}\\s*${multClass}?\\s*(${curClass})$`, 'i');
    // Prefix: "$100", "R$100", "US$ 100", "JP¥500", "-$100"
    const prefixRegex = new RegExp(`^(-)?\\s*(${curClass})\\s*${numClass}\\s*${multClass}?$`, 'i');

    let match = text.match(suffixRegex);
    let isSuffix = true;
    let prefixSign = 1;
    let numStr = '';
    let multStr = '';
    let originalMatchedCur = '';

    if (match) {
      numStr = match[1];
      multStr = match[2] || '';
      originalMatchedCur = match[3];
    } else {
      match = text.match(prefixRegex);
      if (!match) return null;
      isSuffix = false;
      prefixSign = match[1] === '-' ? -1 : 1;
      originalMatchedCur = match[2];
      numStr = match[3];
      multStr = match[4] || '';
      if (numStr.startsWith('-') && prefixSign === -1) return null;
    }

    const rawCurTrimmed = originalMatchedCur.trim();
    // Guard against ambiguous single-letter Latin 'p'/'P' (e.g. "100p" or "100 px")
    if (rawCurTrimmed === 'p' || rawCurTrimmed === 'P' || rawCurTrimmed === 'p.' || rawCurTrimmed === 'P.') {
      return null;
    }
    // Single Cyrillic 'р'/'р.' is only valid as a suffix (e.g. "100р", "100р.", "100 р.")
    if ((rawCurTrimmed === 'р' || rawCurTrimmed === 'Р' || rawCurTrimmed === 'р.' || rawCurTrimmed === 'Р.') && !isSuffix) {
      return null;
    }

    const curNoDot = rawCurTrimmed.endsWith('.') ? rawCurTrimmed.slice(0, -1) : rawCurTrimmed;
    const upperCur = curNoDot.toUpperCase();

    // Prevent trailing letters glued to symbols from silently stripping (e.g., "ZZ$100" -> null)
    let isoCode = null;
    if (upperCur === '¥') {
      isoCode = resolveYenSymbol(upperCur, text);
    } else if (Object.prototype.hasOwnProperty.call(ALL_CURRENCY_MAP, upperCur)) {
      isoCode = ALL_CURRENCY_MAP[upperCur];
    } else if (Object.prototype.hasOwnProperty.call(ALL_CURRENCY_MAP, curNoDot)) {
      isoCode = ALL_CURRENCY_MAP[curNoDot];
    } else {
      isoCode = LexicalCurrencyResolver.resolve(rawCurTrimmed, text);
    }

    if (!isoCode) return null;

    if (shouldRewriteToByn(isoCode, rawCurTrimmed, text)) {
      isoCode = 'BYN';
    }

    const isCrypto = CRYPTO_CODE_SET.has(isoCode);
    let amount = parseStrictNumber(numStr, isCrypto);
    if (amount === null) return null;
    amount *= prefixSign;

    multStr = multStr.trim().toLowerCase().replace(/\.$/, '');
    if (multStr === 'k' || multStr === 'тыс' || multStr === 'к') amount *= 1000;
    else if (multStr === 'm' || multStr === 'млн' || multStr === 'м') amount *= 1000000;
    else if (multStr === 'b' || multStr === 'млрд' || multStr === 'б') amount *= 1000000000;
    else if (multStr === 't' || multStr === 'трлн' || multStr === 'т') amount *= 1000000000000;

    if (!isCrypto && curNoDot === '¢') {
      amount *= 0.01;
    }

    if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount) > MAX_REASONABLE_AMOUNT) return null;

    const isSatVal = isoCode === 'SAT';
    if (isSatVal) amount *= 0.00000001;
    const finalCur = isSatVal ? 'BTC' : isoCode;

    return { amount, currency: finalCur, isSat: isSatVal };
  }
}

/**
 * Strategy 2: Lexical Verbal Expression Strategy
 * Handles: "90 тысяч долларов", "три тысячи евро", "two and a half thousand dollars",
 * "1000 dollars and 50 cents", "полтора миллиарда рублей", "100 российских рублей"
 */
class LexicalWordStrategy {
  parse(text) {
    const tokens = TextNormalizer.tokenize(text);
    if (tokens.length < 2) return null;

    const normLower = (tok) => tok.trim().toLowerCase().replace(/[,;:!?]+$/g, '');

    // Check for minor unit phrase at the end (e.g. "1000 dollars and 50 cents")
    let mainTokens = tokens;
    let minorAmount = 0;
    let minorAllowedCurrencies = null;

    const lastLower = normLower(tokens[tokens.length - 1]);
    if (Object.prototype.hasOwnProperty.call(MINOR_UNIT_MAP, lastLower) && tokens.length >= 4) {
      // Find main currency token before the minor unit
      let mainCurIdx = -1;
      for (let i = tokens.length - 3; i >= 1; i--) {
        const resolved = LexicalCurrencyResolver.resolve(tokens[i], text);
        if (resolved) {
          mainCurIdx = i;
          break;
        }
      }
      if (mainCurIdx === -1) return null;
      const minorSlice = tokens.slice(mainCurIdx + 1, tokens.length - 1);
      // Allow optional leading 'and' / 'и' right before minor number
      const cleanedMinor = (minorSlice.length > 1 && (normLower(minorSlice[0]) === 'and' || normLower(minorSlice[0]) === 'и'))
        ? minorSlice.slice(1)
        : minorSlice;
      const minorVal = NumberWordsConverter.wordsToNumber(cleanedMinor);
      if (minorVal === null || minorVal < 0 || minorVal >= 100) return null;
      minorAmount = minorVal * 0.01;
      minorAllowedCurrencies = MINOR_UNIT_MAP[lastLower];
      mainTokens = tokens.slice(0, mainCurIdx + 1);
    }

    // Currency token must be either the last token (suffix) or the first token (prefix)
    const lastToken = mainTokens[mainTokens.length - 1];
    const firstToken = mainTokens[0];

    let currencyCode = LexicalCurrencyResolver.resolve(lastToken, text);
    let currencyTokenRaw = lastToken;
    let numberTokens = null;

    if (currencyCode) {
      numberTokens = mainTokens.slice(0, -1);
      // Allow a single matching nationality adjective right before the currency noun
      if (numberTokens.length >= 2) {
        const adjCandidate = normLower(numberTokens[numberTokens.length - 1]);
        const adjCurrency = CURRENCY_ADJECTIVES[adjCandidate];
        if (adjCurrency) {
          if (adjCurrency === currencyCode || (currencyCode === 'RUB' && adjCurrency === 'BYN')) {
            currencyCode = adjCurrency;
            numberTokens = numberTokens.slice(0, -1);
          } else {
            return null;
          }
        }
      }
    } else {
      currencyCode = LexicalCurrencyResolver.resolve(firstToken, text);
      if (!currencyCode) return null;
      currencyTokenRaw = firstToken;
      numberTokens = mainTokens.slice(1);
    }

    // Reject single ambiguous Latin 'p' / 'P'
    const rawTrim = currencyTokenRaw.trim();
    if (rawTrim === 'p' || rawTrim === 'P' || rawTrim === 'p.' || rawTrim === 'P.') return null;

    if (minorAllowedCurrencies && !minorAllowedCurrencies.includes(currencyCode)) {
      return null;
    }

    const baseAmount = NumberWordsConverter.wordsToNumber(numberTokens);
    if (baseAmount === null || !Number.isFinite(baseAmount) || baseAmount === 0) return null;

    const totalAmount = baseAmount + (baseAmount < 0 ? -minorAmount : minorAmount);
    if (!Number.isFinite(totalAmount) || totalAmount === 0 || Math.abs(totalAmount) > MAX_REASONABLE_AMOUNT) return null;

    if (shouldRewriteToByn(currencyCode, currencyTokenRaw, text)) {
      currencyCode = 'BYN';
    }

    const isSatVal = currencyCode === 'SAT';
    const finalAmount = isSatVal ? totalAmount * 0.00000001 : totalAmount;
    const finalCur = isSatVal ? 'BTC' : currencyCode;

    return { amount: finalAmount, currency: finalCur, isSat: isSatVal };
  }
}

// ============================================================================
// 7. CURRENCY PARSER FACADE (Chain of Responsibility Runner)
// ============================================================================

class CurrencyParser {
  static strategies = [
    new StandardRegexStrategy(),
    new LexicalWordStrategy()
  ];

  /**
   * Main entry point: parses text through pipeline and strategies.
   * @param {string} text
   * @returns {{ amount: number, currency: string, isSat?: boolean } | null}
   */
  static parse(text) {
    if (!text || typeof text !== 'string') return null;
    const sanitized = TextNormalizer.clean(text);
    if (!sanitized || sanitized.length > 80) return null;

    for (const strategy of CurrencyParser.strategies) {
      try {
        const result = strategy.parse(sanitized);
        if (
          result &&
          Number.isFinite(result.amount) &&
          result.amount !== 0 &&
          Math.abs(result.amount) <= MAX_REASONABLE_AMOUNT &&
          result.currency
        ) {
          return result;
        }
      } catch (e) {
        // Strategy failed, continue to next in chain
      }
    }

    return null;
  }
}

// Global exposure for browser extension contexts & Node.js environment
if (typeof window !== 'undefined') {
  window.SyncRateParser = CurrencyParser;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TextNormalizer,
    LexicalCurrencyResolver,
    NumberWordsConverter,
    StandardRegexStrategy,
    LexicalWordStrategy,
    CurrencyParser,
    parseCurrencyString: CurrencyParser.parse,
    CRYPTO_CODES: CRYPTO_CODES_LIST,
    FIAT_CODES: FIAT_CODES_LIST
  };
}
