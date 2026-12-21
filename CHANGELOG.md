# Changelog / История изменений

Все заметные изменения в открытом проекте **SyncRate** (Apache-2.0, без трекинга) документируются в этом файле. Формат следует принципам [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/) и [Semantic Versioning](https://semver.org/).

---

## [2.0.1] — 2026-12-21

### 🇷🇺 Русский
- **Полные названия всех валют и криптовалют в попапе**: все **164 фиатные валюты** теперь отображаются с полным локализованным названием и флагом на всех 7 языках (включая редкие коды `GGP`, `IMP`, `JEP`, `KID`, `TVD`, `SVC`, `XDR`, `ZWL`), а все **33 криптовалюты** — с понятными названиями (например, `Tether (USDT)`, `Bitcoin (BTC)`, `Binance Coin (BNB)`, `Ripple (XRP)`, `Toncoin (TON)`).
- **Кэширование `Intl.DisplayNames`**: мгновенная отрисовка всех выпадающих списков попапа.
- **GitHub README**: добавлена анимированная демонстрация `assets/syncrate-demo.gif`.

### 🇬🇧 English
- **Full names for all fiat & crypto currencies in popup**: all **164 fiat currencies** now display full localized names with flags across all 7 languages (including rare codes `GGP`, `IMP`, `JEP`, `KID`, `TVD`, `SVC`, `XDR`, `ZWL`), and all **33 cryptocurrencies** show descriptive names (e.g., `Tether (USDT)`, `Bitcoin (BTC)`, `Binance Coin (BNB)`, `Ripple (XRP)`, `Toncoin (TON)`).
- **Cached `Intl.DisplayNames`**: instant rendering across all popup dropdowns.
- **GitHub README**: added animated demo preview `assets/syncrate-demo.gif`.

---

## [2.0.0] — 2026-12-20

### 🇷🇺 Русский

Крупный релиз стабильности, точности и безопасности: исправлены все 17 замечаний аудита, проведена ревизия зависимостей и серверных маршрутов, сохранён принцип 100% Open Source и Zero-Tracking.

#### Исправлено и улучшено
- **Точность парсера валют**:
  - Корректный разбор дробных числительных прописью (`two and a half`, `полтора миллиарда`, `полмиллиона`, `три с половиной тысячи`).
  - Строгая проверка токенов вокруг сумм (отсеиваются ложные срабатывания вроде `500 рублей в 2025 году`), добавлена поддержка мелких единиц (`cents`, `копеек`).
  - Добавлены составные символы валют (`US$`, `CA$`, `AU$`, `NZ$`, `HK$`, `S$`, `R$`, `MX$`, `JP¥`, `CN¥`, `円`, `元`); небезопасное обрезание букв удалено (`ZZ$100` → игнорируется).
  - Уточнена эвристика домена `.by`: не перезаписывает явные `₽`, `RUB` и «российских рублей».
  - Усилена валидация форматов чисел: разделители тысяч, отрицательные значения, `т.р.`, слитное кириллическое `100р`, контекстное разрешение `¥` для `.jp`/японской каны.
- **Единый справочник валют и курсы ЦБ**:
  - Общий модуль `currencies.js` (164 фиатных ISO-4217 и 33+ криптовалюты) используется в парсере, фоновом сервисе и выпадающих списках попапа; добавлен фолбэк `MATIC`/`POL`.
  - Официальные курсы ЕЦБ переведены на рабочий `api.frankfurter.app`, исправлены обратные пары (`RUB → USD` через ЦБ РФ), добавлены проверка HTTP-статуса и валидация положительных конечных значений перед кэшированием.
- **Стабильность интерфейса**:
  - Убрано дублирование событий выделения текста (`pointerup`) и добавлена защита от устаревших ответов.
  - Динамическое форматирование малых курсов, немедленное применение настроек и безопасное обновление DOM/SVG без вставки сырого HTML.
  - Синхронизированы переводы сайта на всех 7 языках (RU, EN, ZH, KK, DE, UK, ES), улучшена доступность диалогов и очистка таймеров.
- **Приватность и безопасность**:
  - Удалены временный хост предпросмотра, поддельный `/SyncRate.crx`, генерация `installId` и остатки старых платных баннеров/текстов.
  - В `manifest.json` оставлены только официальные API и GitHub Releases; усилена фильтрация полей ввода карт, паролей и кодов.
  - В `server.ts` добавлены проверка сигнатуры ZIP и атомарная перезапись в `/api/publish`, строгая валидация `/api/feedback` (с честным переходом на GitHub Issues без вебхука), защита от локальных/приватных URL вебхука, `404` для неконфигурированного `/updates.xml` и JSON-`404` для неизвестных `/api/*`.
  - Обновлены и очищены зависимости (`npm audit --omit=dev`: **0 уязвимостей**).
  - В сценарий авторелиза GitHub добавлены автоматические тесты и публикация контрольной суммы `SyncRate.zip.sha256`.

### 🇬🇧 English

Major stability, parsing accuracy, and security release resolving all 17 audit findings while keeping SyncRate 100% Open Source (Apache-2.0) and Zero-Tracking.

#### Fixed & Improved
- **Currency Parser Accuracy**:
  - Accurate handling of fractional word numerals (`two and a half`, `полтора миллиарда`, `полмиллиона`, `три с половиной тысячи`).
  - Strict token validation around amounts (rejecting false positives like `500 рублей в 2025 году`) plus minor unit support (`cents`, `копеек`).
  - Added compound currency symbols (`US$`, `CA$`, `AU$`, `NZ$`, `HK$`, `S$`, `R$`, `MX$`, `JP¥`, `CN¥`, `円`, `元`) and removed unsafe symbol stripping (`ZZ$100` → ignored).
  - Scoped `.by` domain heuristic to ambiguous ruble tokens only, preserving explicit `₽`, `RUB`, and Russian ruble wording.
  - Stricter number validation covering thousands separators, negatives, `т.р.`, attached Cyrillic `100р`, and context-aware `¥` resolution on `.jp`/kana pages.
- **Unified Currency Catalog & Central Banks**:
  - Single shared `currencies.js` catalog (164 ISO-4217 fiats and 33+ cryptocurrencies) wired into parser, background worker, and popup dropdowns with `MATIC`/`POL` fallback.
  - Switched ECB official rates to `api.frankfurter.app`, enabled reverse official pairs (`RUB → USD` via CBRF), and validated HTTP responses and finite positive rates before caching.
- **UI & UX Reliability**:
  - Deduplicated text-selection events (`pointerup`) and guarded against stale async tooltip updates.
  - Dynamic formatting for small crypto values, immediate settings persistence, and safe DOM/SVG rendering without raw HTML injection.
  - Completed and aligned all 7 website locales (RU, EN, ZH, KK, DE, UK, ES), improved modal accessibility, and cleaned up timers.
- **Privacy & Security Hardening**:
  - Removed temporary preview hostnames, legacy `/SyncRate.crx`, `installId` generation, and obsolete paid-tier remnants.
  - Scoped `manifest.json` host permissions strictly to official rate APIs and GitHub Releases; tightened sensitive input exclusion (card/password/code fields).
  - Hardened `server.ts` with ZIP magic-byte verification and atomic writes on `/api/publish`, strict `/api/feedback` validation with honest GitHub Issues fallback, HTTPS public-host webhook checks, `404` for unconfigured `/updates.xml`, and JSON `404` for unknown `/api/*` paths.
  - Cleaned up dependencies and resolved vulnerabilities (`npm audit --omit=dev`: **0 vulnerabilities**).
  - Updated GitHub Release automation to run tests and publish `SyncRate.zip.sha256` alongside `SyncRate.zip`.

---

## [1.1.0] — 2026-10-22

- Added 160+ fiat and 30+ crypto currencies, official central banks (CBRF, NBU, NBRB, ECB), spelled-out number parsing, and 7-language localization.
- Добавлено более 160 фиатных и 30+ криптовалют, официальные курсы ЦБ (ЦБ РФ, НБУ, НБРБ, ЕЦБ), разбор числительных прописью и локализация на 7 языков.
