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

  const SyncRateCurrencies = {
    CRYPTO_CODES,
    POPUP_CRYPTO_CURRENCIES,
    FIAT_CODES,
    POPUP_FIAT_CURRENCIES,
    OFFICIAL_BANKS
  };

  if (root) {
    root.SyncRateCurrencies = SyncRateCurrencies;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SyncRateCurrencies;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
