/**
 * SyncRate - Shared Currency Catalog (Single Source of Truth)
 * Shared by parser.js, background.js, popup.js, and Node.js test scripts.
 *
 * @license Apache-2.0
 */
(function (root) {
  'use strict';

  // Complete crypto list aligned with background.js API integrations (+ POL alias for MATIC)
  const CRYPTO_CODES = [
    'BTC', 'ETH', 'USDT', 'BNB', 'SOL', 'XRP', 'USDC', 'ADA',
    'AVAX', 'DOGE', 'DOT', 'TRX', 'LINK', 'MATIC', 'POL', 'TON',
    'SHIB', 'LTC', 'BCH', 'ATOM', 'XLM', 'NEAR', 'UNI', 'XMR',
    'ETC', 'ICP', 'FIL', 'APT', 'LDO', 'ARB', 'VET', 'MKR',
    'SAT', 'WAVES'
  ];

  // Selectable cryptocurrencies in the popup UI (33 coins, ordered by popularity)
  const POPUP_CRYPTO_CURRENCIES = [
    'USDT', 'BTC', 'ETH', 'SOL', 'TON', 'BNB', 'XRP', 'USDC',
    'ADA', 'AVAX', 'DOGE', 'DOT', 'TRX', 'LINK', 'MATIC', 'POL',
    'SHIB', 'LTC', 'BCH', 'ATOM', 'XLM', 'NEAR', 'UNI', 'XMR',
    'ETC', 'ICP', 'FIL', 'APT', 'LDO', 'ARB', 'VET', 'MKR', 'WAVES'
  ];

  // 160+ active ISO-4217 fiat currency codes
  const FIAT_CODES = [
    'AED', 'AFN', 'ALL', 'AMD', 'ANG', 'AOA', 'ARS', 'AUD', 'AWG', 'AZN',
    'BAM', 'BBD', 'BDT', 'BGN', 'BHD', 'BIF', 'BMD', 'BND', 'BOB', 'BRL',
    'BSD', 'BTN', 'BWP', 'BYN', 'BZD', 'CAD', 'CDF', 'CHF', 'CLP', 'CNY',
    'COP', 'CRC', 'CUC', 'CUP', 'CVE', 'CZK', 'DJF', 'DKK', 'DOP', 'DZD',
    'EGP', 'ERN', 'ETB', 'EUR', 'FJD', 'FKP', 'GBP', 'GEL', 'GGP', 'GHS',
    'GIP', 'GMD', 'GNF', 'GTQ', 'GYD', 'HKD', 'HNL', 'HRK', 'HTG', 'HUF',
    'IDR', 'ILS', 'IMP', 'INR', 'IQD', 'IRR', 'ISK', 'JEP', 'JMD', 'JOD',
    'JPY', 'KES', 'KGS', 'KHR', 'KID', 'KMF', 'KPW', 'KRW', 'KWD', 'KYD',
    'KZT', 'LAK', 'LBP', 'LKR', 'LRD', 'LSL', 'LYD', 'MAD', 'MDL', 'MGA',
    'MKD', 'MMK', 'MNT', 'MOP', 'MRU', 'MUR', 'MVR', 'MWK', 'MXN', 'MYR',
    'MZN', 'NAD', 'NGN', 'NIO', 'NOK', 'NPR', 'NZD', 'OMR', 'PAB', 'PEN',
    'PGK', 'PHP', 'PKR', 'PLN', 'PYG', 'QAR', 'RON', 'RSD', 'RUB', 'RWF',
    'SAR', 'SBD', 'SCR', 'SDG', 'SEK', 'SGD', 'SHP', 'SLE', 'SLL', 'SOS',
    'SRD', 'SSP', 'STN', 'SVC', 'SYP', 'SZL', 'THB', 'TJS', 'TMT', 'TND',
    'TOP', 'TRY', 'TTD', 'TVD', 'TWD', 'TZS', 'UAH', 'UGX', 'USD', 'UYU',
    'UZS', 'VES', 'VND', 'VUV', 'WST', 'XAF', 'XCD', 'XDR', 'XOF', 'XPF',
    'YER', 'ZAR', 'ZMW', 'ZWL'
  ];

  // Popular fiat currencies shown first in the popup selector, followed by all remaining ISO-4217 codes
  const POPULAR_FIAT_CODES = [
    'RUB', 'USD', 'EUR', 'GBP', 'CNY', 'KZT', 'UAH', 'BYN',
    'TRY', 'CHF', 'JPY', 'CAD', 'AUD', 'PLN', 'AED', 'CZK',
    'SEK', 'NOK', 'DKK', 'HUF', 'BRL', 'MXN', 'SGD', 'HKD',
    'NZD', 'INR', 'KRW', 'THB', 'GEL', 'AMD', 'AZN', 'UZS',
    'KGS', 'MDL', 'TJS', 'ILS', 'ZAR', 'TWD', 'ARS', 'CLP',
    'COP', 'DOP'
  ];

  const POPUP_FIAT_CURRENCIES = [
    ...POPULAR_FIAT_CODES,
    ...FIAT_CODES.filter((code) => !POPULAR_FIAT_CODES.includes(code))
  ];

  const OFFICIAL_BANKS = {
    RUB: 'ЦБ РФ',
    UAH: 'НБУ',
    BYN: 'НБРБ',
    EUR: 'ECB'
  };

  // Human-readable names for all supported cryptocurrencies
  const CRYPTO_NAMES = {
    USDT: 'Tether',
    BTC: 'Bitcoin',
    ETH: 'Ethereum',
    SOL: 'Solana',
    TON: 'Toncoin',
    BNB: 'Binance Coin',
    XRP: 'Ripple',
    USDC: 'USD Coin',
    ADA: 'Cardano',
    AVAX: 'Avalanche',
    DOGE: 'Dogecoin',
    DOT: 'Polkadot',
    TRX: 'TRON',
    LINK: 'Chainlink',
    MATIC: 'Polygon (legacy)',
    POL: 'Polygon',
    SHIB: 'Shiba Inu',
    LTC: 'Litecoin',
    BCH: 'Bitcoin Cash',
    ATOM: 'Cosmos',
    XLM: 'Stellar',
    NEAR: 'NEAR Protocol',
    UNI: 'Uniswap',
    XMR: 'Monero',
    ETC: 'Ethereum Classic',
    ICP: 'Internet Computer',
    FIL: 'Filecoin',
    APT: 'Aptos',
    LDO: 'Lido DAO',
    ARB: 'Arbitrum',
    VET: 'VeChain',
    MKR: 'Maker',
    SAT: 'Satoshi',
    WAVES: 'Waves'
  };

  // Fallback localized names for codes absent from Intl.DisplayNames in some locales
  const FIAT_FALLBACK_NAMES = {
    GGP: { en: 'Guernsey Pound', ru: 'Фунт Гернси', uk: 'Фунт Гернсі', kk: 'Гернси фунты', zh: '根西岛镑', de: 'Guernsey-Pfund', es: 'Libra de Guernsey' },
    IMP: { en: 'Manx Pound', ru: 'Фунт Острова Мэн', uk: 'Фунт Острова Мен', kk: 'Мэн аралы фунты', zh: '马恩岛镑', de: 'Manx-Pfund', es: 'Libra de Man' },
    JEP: { en: 'Jersey Pound', ru: 'Фунт Джерси', uk: 'Фунт Джерсі', kk: 'Джерси фунты', zh: '泽西岛镑', de: 'Jersey-Pfund', es: 'Libra de Jersey' },
    KID: { en: 'Kiribati Dollar', ru: 'Доллар Кирибати', uk: 'Долар Кірибаті', kk: 'Кирибати доллары', zh: '基里巴斯元', de: 'Kiribati-Dollar', es: 'Dólar de Kiribati' },
    TVD: { en: 'Tuvaluan Dollar', ru: 'Доллар Тувалу', uk: 'Долар Тувалу', kk: 'Тувалу доллары', zh: '图瓦卢元', de: 'Tuvalu-Dollar', es: 'Dólar de Tuvalu' },
    SVC: { en: 'Salvadoran Colón', ru: 'Сальвадорский колон', uk: 'Сальвадорський колон', kk: 'Сальвадор колоны', zh: '萨尔瓦多科朗', de: 'El-Salvador-Colón', es: 'Colón salvadoreño' },
    XDR: { en: 'Special Drawing Rights', ru: 'Специальные права заимствования', uk: 'Спеціальні права запозичення', kk: 'Арнайы қарыз алу құқығы', zh: '特别提款权', de: 'Sonderziehungsrechte', es: 'Derechos especiales de giro' },
    ZWL: { en: 'Zimbabwean Dollar', ru: 'Доллар Зимбабве', uk: 'Долар Зімбабве', kk: 'Зимбабве доллары', zh: '津巴布韦元', de: 'Simbabwe-Dollar', es: 'Dólar zimbabuense' }
  };

  const SPECIAL_FLAGS = {
    EUR: '🇪🇺',
    ANG: '🇨🇼',
    XAF: '🌍',
    XOF: '🌍',
    XCD: '🌎',
    XPF: '🌏',
    XDR: '🌐',
    KID: '🇰🇮',
    TVD: '🇹🇻',
    GGP: '🇬🇬',
    IMP: '🇮🇲',
    JEP: '🇯🇪'
  };

  function getFiatFlag(code) {
    if (SPECIAL_FLAGS[code]) return SPECIAL_FLAGS[code];
    if (typeof code !== 'string' || code.length < 2) return '';
    const cc = code.slice(0, 2).toUpperCase();
    if (!/^[A-Z]{2}$/.test(cc) || cc[0] === 'X') return '🌐';
    const base = 0x1f1e6 - 65;
    return String.fromCodePoint(base + cc.charCodeAt(0), base + cc.charCodeAt(1));
  }

  function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  const displayNamesCache = {};
  function getDisplayNames(locale) {
    if (typeof Intl === 'undefined' || typeof Intl.DisplayNames !== 'function') return null;
    if (!(locale in displayNamesCache)) {
      try {
        displayNamesCache[locale] = new Intl.DisplayNames([locale], { type: 'currency' });
      } catch (e) {
        displayNamesCache[locale] = null;
      }
    }
    return displayNamesCache[locale];
  }

  function getFiatDisplayName(code, lang) {
    const upper = String(code || '').toUpperCase();
    const locale = lang === 'ua' ? 'uk' : (lang || 'en');
    let name = '';

    const dn = getDisplayNames(locale);
    if (dn) {
      try {
        const resolved = dn.of(upper);
        if (resolved && resolved.toUpperCase() !== upper) {
          name = capitalizeFirst(resolved);
        }
      } catch (e) {}
    }

    if (!name && FIAT_FALLBACK_NAMES[upper]) {
      name = FIAT_FALLBACK_NAMES[upper][locale] || FIAT_FALLBACK_NAMES[upper].en;
    }

    if (!name && locale !== 'en') {
      const dnEn = getDisplayNames('en');
      if (dnEn) {
        try {
          const resolvedEn = dnEn.of(upper);
          if (resolvedEn && resolvedEn.toUpperCase() !== upper) {
            name = capitalizeFirst(resolvedEn);
          }
        } catch (e) {}
      }
    }

    const flag = getFiatFlag(upper);
    if (!name) return flag ? `${flag} ${upper}` : upper;
    return flag ? `${flag} ${name} (${upper})` : `${name} (${upper})`;
  }

  function getCryptoDisplayName(code) {
    const upper = String(code || '').toUpperCase();
    const name = CRYPTO_NAMES[upper];
    if (!name || name.toUpperCase() === upper) return upper;
    return `${name} (${upper})`;
  }

  const SyncRateCurrencies = {
    CRYPTO_CODES,
    POPUP_CRYPTO_CURRENCIES,
    CRYPTO_NAMES,
    FIAT_CODES,
    POPUP_FIAT_CURRENCIES,
    FIAT_FALLBACK_NAMES,
    OFFICIAL_BANKS,
    getFiatFlag,
    getFiatDisplayName,
    getCryptoDisplayName
  };

  if (root) {
    root.SyncRateCurrencies = SyncRateCurrencies;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SyncRateCurrencies;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
