const manifestVersion = chrome.runtime?.getManifest?.()?.version || '2.0.1';
const REPO_URL_PREFIX = 'https://github.com/askoreebipiatnica-cyber/SyncRate/';
const UPDATE_CHECK_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const DEFAULT_DASHBOARD_BASES = ['USD', 'EUR', 'RUB', 'GBP'];
const CONFIG = {
    RELEASES_API_URL: 'https://api.github.com/repos/askoreebipiatnica-cyber/SyncRate/releases/latest',
    RELEASES_PAGE_URL: 'https://github.com/askoreebipiatnica-cyber/SyncRate/releases/latest',
    ISSUES_URL: 'https://github.com/askoreebipiatnica-cyber/SyncRate/issues/new',
    VERSION: manifestVersion
};

const SHARED_CURRENCIES = (typeof globalThis !== 'undefined' && globalThis.SyncRateCurrencies) || {};
const FIAT_CURRENCIES = SHARED_CURRENCIES.POPUP_FIAT_CURRENCIES || [
    'RUB', 'USD', 'EUR', 'GBP', 'CNY', 'KZT', 'UAH', 'BYN',
    'TRY', 'CHF', 'JPY', 'CAD', 'AUD', 'PLN', 'AED'
];
const CRYPTO_CURRENCIES = SHARED_CURRENCIES.POPUP_CRYPTO_CURRENCIES || [
    'USDT', 'BTC', 'ETH', 'SOL', 'TON', 'BNB', 'XRP', 'USDC',
    'ADA', 'AVAX', 'DOGE', 'DOT', 'TRX', 'LINK', 'MATIC', 'POL',
    'SHIB', 'LTC'
];
const BANK_NAMES = SHARED_CURRENCIES.OFFICIAL_BANKS || {
    RUB: 'ЦБ РФ',
    UAH: 'НБУ',
    BYN: 'НБРБ',
    EUR: 'ECB'
};
const getFiatDisplayName = SHARED_CURRENCIES.getFiatDisplayName || ((code) => code);
const getCryptoDisplayName = SHARED_CURRENCIES.getCryptoDisplayName || ((code) => code);

const DICT = {
    ru: {
        opt_auto: 'Авто (Браузер)',
        lbl_lang: 'Язык интерфейса',
        tab_rates: 'Курсы',
        tab_settings: 'Настройки',
        your_currency: 'Ваша валюта:',
        lbl_target: 'Целевая валюта',
        lbl_source: 'Источник курса',
        lbl_dash: 'Валюты дашборда',
        btn_save: 'Сохранить настройки',
        btn_donate: '❤️ Донат',
        opt_market: '🌐 Рыночный (Биржи)',
        opt_official: '🏛 Официальный Нацбанк',
        opt_fiat: '🌍 Фиатные',
        opt_crypto: '🪙 Крипта',
        cur_rub: '🇷🇺 Российский рубль (RUB)',
        cur_eur: '🇪🇺 Евро (EUR)',
        cur_usd: '🇺🇸 Доллар США (USD)',
        cur_cny: '🇨🇳 Китайский юань (CNY)',
        cur_kzt: '🇰🇿 Казахский тенге (KZT)',
        cur_uah: '🇺🇦 Украинская гривна (UAH)',
        cur_byn: '🇧🇾 Белорусский рубль (BYN)',
        cur_gbp: '🇬🇧 Британский фунт (GBP)',
        cur_try: '🇹🇷 Турецкая лира (TRY)',
        cur_chf: '🇨🇭 Швейцарский франк (CHF)',
        cur_jpy: '🇯🇵 Японская иена (JPY)',
        cur_cad: '🇨🇦 Канадский доллар (CAD)',
        cur_aud: '🇦🇺 Австралийский доллар (AUD)',
        cur_pln: '🇵🇱 Польский злотый (PLN)',
        cur_aed: '🇦🇪 Дирхам ОАЭ (AED)',
        check_updates: 'Проверить обновления',
        update_available: 'Доступно обновление!',
        update_latest: 'Установлена последняя версия',
        update_error: 'Открыть релизы GitHub',
        update_banner_text: 'Доступно обновление {ver}. ',
        update_banner_link: 'Скачать на GitHub →',
        ready: 'Готово!'
    },
    uk: {
        opt_auto: 'Авто (Браузер)',
        lbl_lang: 'Мова інтерфейсу',
        tab_rates: 'Курси',
        tab_settings: 'Налаштування',
        your_currency: 'Ваша валюта:',
        lbl_target: 'Цільова валюта',
        lbl_source: 'Джерело курсу',
        lbl_dash: 'Валюти дашборду',
        btn_save: 'Зберегти налаштування',
        btn_donate: '❤️ Підтримати',
        opt_market: '🌐 Ринковий (Біржі)',
        opt_official: '🏛 Офіційний Нацбанк',
        opt_fiat: '🌍 Фіатні',
        opt_crypto: '🪙 Крипта',
        cur_rub: '🇷🇺 Російський рубль (RUB)',
        cur_eur: '🇪🇺 Євро (EUR)',
        cur_usd: '🇺🇸 Долар США (USD)',
        cur_cny: '🇨🇳 Китайський юань (CNY)',
        cur_kzt: '🇰🇿 Казахський тенге (KZT)',
        cur_uah: '🇺🇦 Українська гривня (UAH)',
        cur_byn: '🇧🇾 Білоруський рубль (BYN)',
        cur_gbp: '🇬🇧 Британський фунт (GBP)',
        cur_try: '🇹🇷 Турецька ліра (TRY)',
        cur_chf: '🇨🇭 Швейцарський франк (CHF)',
        cur_jpy: '🇯🇵 Японська єна (JPY)',
        cur_cad: '🇨🇦 Канадський долар (CAD)',
        cur_aud: '🇦🇺 Австралійський долар (AUD)',
        cur_pln: '🇵🇱 Польський злотий (PLN)',
        cur_aed: '🇦🇪 Дирхам ОАЕ (AED)',
        check_updates: 'Перевірити оновлення',
        update_available: 'Доступне оновлення!',
        update_latest: 'Встановлено останню версію',
        update_error: 'Відкрити релізи GitHub',
        update_banner_text: 'Доступне оновлення {ver}. ',
        update_banner_link: 'Завантажити на GitHub →',
        ready: 'Готово!'
    },
    kk: {
        opt_auto: 'Авто (Браузер)',
        lbl_lang: 'Интерфейс тілі',
        tab_rates: 'Бағамдар',
        tab_settings: 'Параметрлер',
        your_currency: 'Сіздің валютаңыз:',
        lbl_target: 'Мақсатты валюта',
        lbl_source: 'Курс көзі',
        lbl_dash: 'Дашборд валюталары',
        btn_save: 'Сақтау',
        btn_donate: '❤️ Қолдау',
        opt_market: '🌐 Нарықтық (Биржалар)',
        opt_official: '🏛 Ресми Ұлттық банк',
        opt_fiat: '🌍 Фиат',
        opt_crypto: '🪙 Криптовалюта',
        cur_rub: '🇷🇺 Ресей рублі (RUB)',
        cur_eur: '🇪🇺 Еуро (EUR)',
        cur_usd: '🇺🇸 АҚШ доллары (USD)',
        cur_cny: '🇨🇳 Қытай юані (CNY)',
        cur_kzt: '🇰🇿 Қазақстан теңгесі (KZT)',
        cur_uah: '🇺🇦 Украин гривнасы (UAH)',
        cur_byn: '🇧🇾 Беларусь рублі (BYN)',
        cur_gbp: '🇬🇧 Британ фунты (GBP)',
        cur_try: '🇹🇷 Түрік лирасы (TRY)',
        cur_chf: '🇨🇭 Швейцария франкі (CHF)',
        cur_jpy: '🇯🇵 Жапон иенасы (JPY)',
        cur_cad: '🇨🇦 Канада доллары (CAD)',
        cur_aud: '🇦🇺 Австралия доллары (AUD)',
        cur_pln: '🇵🇱 Польша злоты (PLN)',
        cur_aed: '🇦🇪 БАӘ дирхамы (AED)',
        check_updates: 'Жаңартуларды тексеру',
        update_available: 'Жаңарту бар!',
        update_latest: 'Соңғы нұсқа орнатылған',
        update_error: 'GitHub релиздерін ашу',
        update_banner_text: '{ver} жаңартуы қолжетімді. ',
        update_banner_link: 'GitHub-тан жүктеу →',
        ready: 'Дайын!'
    },
    en: {
        opt_auto: 'Auto (Browser)',
        lbl_lang: 'Language',
        tab_rates: 'Rates',
        tab_settings: 'Settings',
        your_currency: 'Your Currency:',
        lbl_target: 'Target Currency',
        lbl_source: 'Rate Source',
        lbl_dash: 'Dashboard Currencies',
        btn_save: 'Save Settings',
        btn_donate: '❤️ Support Project',
        opt_market: '🌐 Market (Live)',
        opt_official: '🏛 Official National Bank',
        opt_fiat: '🌍 Fiat Currencies',
        opt_crypto: '🪙 Crypto',
        cur_rub: '🇷🇺 Russian Ruble (RUB)',
        cur_eur: '🇪🇺 Euro (EUR)',
        cur_usd: '🇺🇸 US Dollar (USD)',
        cur_cny: '🇨🇳 Chinese Yuan (CNY)',
        cur_kzt: '🇰🇿 Kazakh Tenge (KZT)',
        cur_uah: '🇺🇦 Ukrainian Hryvnia (UAH)',
        cur_byn: '🇧🇾 Belarusian Ruble (BYN)',
        cur_gbp: '🇬🇧 British Pound (GBP)',
        cur_try: '🇹🇷 Turkish Lira (TRY)',
        cur_chf: '🇨🇭 Swiss Franc (CHF)',
        cur_jpy: '🇯🇵 Japanese Yen (JPY)',
        cur_cad: '🇨🇦 Canadian Dollar (CAD)',
        cur_aud: '🇦🇺 Australian Dollar (AUD)',
        cur_pln: '🇵🇱 Polish Zloty (PLN)',
        cur_aed: '🇦🇪 UAE Dirham (AED)',
        check_updates: 'Check for Updates',
        update_available: 'New update available!',
        update_latest: 'Latest version installed',
        update_error: 'Open GitHub Releases',
        update_banner_text: 'Update {ver} is available. ',
        update_banner_link: 'Get it on GitHub →',
        ready: 'Ready!'
    },
    zh: {
        opt_auto: '自动 (浏览器)',
        lbl_lang: '语言 / Language',
        tab_rates: '汇率',
        tab_settings: '设置',
        your_currency: '您的货币:',
        lbl_target: '目标货币',
        lbl_source: '汇率来源',
        lbl_dash: '仪表板货币',
        btn_save: '保存设置',
        btn_donate: '❤️ 支持项目',
        opt_market: '🌐 市场 (外汇)',
        opt_official: '🏛 官方国家银行',
        opt_fiat: '🌍 法定货币 (Fiat)',
        opt_crypto: '🪙 加密货币 (Crypto)',
        cur_rub: '🇷🇺 俄罗斯卢布 (RUB)',
        cur_eur: '🇪🇺 欧元 (EUR)',
        cur_usd: '🇺🇸 美元 (USD)',
        cur_cny: '🇨🇳 人民币 (CNY)',
        cur_kzt: '🇰🇿 哈萨克斯坦坚戈 (KZT)',
        cur_uah: '🇺🇦 乌克兰格里夫纳 (UAH)',
        cur_byn: '🇧🇾 白俄罗斯卢布 (BYN)',
        cur_gbp: '🇬🇧 英镑 (GBP)',
        cur_try: '🇹🇷 土耳其里拉 (TRY)',
        cur_chf: '🇨🇭 瑞士法郎 (CHF)',
        cur_jpy: '🇯🇵 日元 (JPY)',
        cur_cad: '🇨🇦 加拿大元 (CAD)',
        cur_aud: '🇦🇺 澳大利亚元 (AUD)',
        cur_pln: '🇵🇱 波兰兹罗提 (PLN)',
        cur_aed: '🇦🇪 阿联酋迪拉姆 (AED)',
        check_updates: '检查更新',
        update_available: '发现新版本！',
        update_latest: '已是最新版本',
        update_error: '打开 GitHub 发布页',
        update_banner_text: '发现新版本 {ver}。',
        update_banner_link: '前往 GitHub 更新 →',
        ready: '完成！'
    },
    de: {
        opt_auto: 'Auto (Browser)',
        lbl_lang: 'Sprache / Language',
        tab_rates: 'Kurse',
        tab_settings: 'Einstell.',
        your_currency: 'Ihre Währung:',
        lbl_target: 'Zielwährung',
        lbl_source: 'Kursquelle',
        lbl_dash: 'Dashboard-Währungen',
        btn_save: 'Speichern',
        btn_donate: '❤️ Spenden',
        opt_market: '🌐 Markt (Forex)',
        opt_official: '🏛 Offizielle Nationalbank',
        opt_fiat: '🌍 Fiat',
        opt_crypto: '🪙 Krypto',
        cur_rub: '🇷🇺 Russischer Rubel (RUB)',
        cur_eur: '🇪🇺 Euro (EUR)',
        cur_usd: '🇺🇸 US-Dollar (USD)',
        cur_cny: '🇨🇳 Chinesischer Yuan (CNY)',
        cur_kzt: '🇰🇿 Kasachischer Tenge (KZT)',
        cur_uah: '🇺🇦 Ukrainische Hrywnja (UAH)',
        cur_byn: '🇧🇾 Weißrussischer Rubel (BYN)',
        cur_gbp: '🇬🇧 Britisches Pfund (GBP)',
        cur_try: '🇹🇷 Türkische Lira (TRY)',
        cur_chf: '🇨🇭 Schweizer Franken (CHF)',
        cur_jpy: '🇯🇵 Japanischer Yen (JPY)',
        cur_cad: '🇨🇦 Kanadischer Dollar (CAD)',
        cur_aud: '🇦🇺 Australischer Dollar (AUD)',
        cur_pln: '🇵🇱 Polnischer Zloty (PLN)',
        cur_aed: '🇦🇪 VAE-Dirham (AED)',
        check_updates: 'Auf Updates prüfen',
        update_available: 'Neues Update verfügbar!',
        update_latest: 'Aktuellste Version installiert',
        update_error: 'GitHub Releases öffnen',
        update_banner_text: 'Update {ver} verfügbar. ',
        update_banner_link: 'Auf GitHub laden →',
        ready: 'Fertig!'
    },
    es: {
        opt_auto: 'Auto (Navegador)',
        lbl_lang: 'Idioma / Language',
        tab_rates: 'Tasas',
        tab_settings: 'Ajustes',
        your_currency: 'Tu moneda:',
        lbl_target: 'Moneda objetivo',
        lbl_source: 'Fuente de la tasa',
        lbl_dash: 'Monedas del panel',
        btn_save: 'Guardar ajustes',
        btn_donate: '❤️ Apoyar',
        opt_market: '🌐 Mercado (Bolsas)',
        opt_official: '🏛 Banco Nacional Oficial',
        opt_fiat: '🌍 Fiat',
        opt_crypto: '🪙 Cripto',
        cur_rub: '🇷🇺 Rublo ruso (RUB)',
        cur_eur: '🇪🇺 Euro (EUR)',
        cur_usd: '🇺🇸 Dólar (USD)',
        cur_cny: '🇨🇳 Yuan chino (CNY)',
        cur_kzt: '🇰🇿 Tenge kazajo (KZT)',
        cur_uah: '🇺🇦 Grivna ucraniana (UAH)',
        cur_byn: '🇧🇾 Rublo bielorruso (BYN)',
        cur_gbp: '🇬🇧 Libra británica (GBP)',
        cur_try: '🇹🇷 Lira turca (TRY)',
        cur_chf: '🇨🇭 Franco suizo (CHF)',
        cur_jpy: '🇯🇵 Yen japonés (JPY)',
        cur_cad: '🇨🇦 Dólar canadiense (CAD)',
        cur_aud: '🇦🇺 Dólar australiano (AUD)',
        cur_pln: '🇵🇱 Zloty polaco (PLN)',
        cur_aed: '🇦🇪 Dirham de los EAU (AED)',
        check_updates: 'Buscar actualizaciones',
        update_available: '¡Actualización disponible!',
        update_latest: 'Última versión instalada',
        update_error: 'Abrir GitHub Releases',
        update_banner_text: 'Actualización {ver} disponible. ',
        update_banner_link: 'Descargar en GitHub →',
        ready: '¡Listo!'
    }
};

function formatDashboardRate(rate) {
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) return '---';
    if (rate < 0.01) {
        return new Intl.NumberFormat(undefined, {
            minimumSignificantDigits: 2,
            maximumSignificantDigits: 4,
            maximumFractionDigits: 10
        }).format(rate);
    }
    return rate.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function isNewerVersion(remote, current) {
    const clean = (v) => String(v || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    const r = clean(remote);
    const c = clean(current);
    for (let i = 0; i < Math.max(r.length, c.length); i++) {
        if ((r[i] || 0) > (c[i] || 0)) return true;
        if ((r[i] || 0) < (c[i] || 0)) return false;
    }
    return false;
}

document.addEventListener('DOMContentLoaded', async () => {
    const headerVerEl = document.getElementById('app-version-header');
    if (headerVerEl) headerVerEl.textContent = 'v' + manifestVersion;

    const settingsVerEl = document.getElementById('app-version-settings');
    if (settingsVerEl) settingsVerEl.textContent = 'SyncRate Community v' + manifestVersion;

    const footerVerEl = document.getElementById('app-version-footer');
    if (footerVerEl) footerVerEl.textContent = 'SyncRate Community Edition v' + manifestVersion;

    const state = await chrome.storage.local.get({
        lang: 'auto',
        targetCurrency: 'RUB',
        rateSource: 'market',
        dashboardBases: DEFAULT_DASHBOARD_BASES,
        theme: 'dark',
        updateCheckCache: null,
        dismissedUpdateVersion: ''
    });
    if (!Array.isArray(state.dashboardBases) || state.dashboardBases.length < 4) {
        state.dashboardBases = DEFAULT_DASHBOARD_BASES.map((def, i) =>
            (Array.isArray(state.dashboardBases) && typeof state.dashboardBases[i] === 'string' && state.dashboardBases[i])
                ? state.dashboardBases[i]
                : def
        );
    }

    const resolveLang = (raw) => {
        let code = raw === 'auto' ? (navigator.language.split('-')[0] || 'en') : raw;
        if (code === 'ua') code = 'uk';
        return DICT[code] ? code : 'en';
    };

    let currentLang = resolveLang(state.lang);
    const i18n = (key) => DICT[currentLang]?.[key] || DICT.en[key] || key;

    // UI Elements
    const tabs = document.querySelectorAll('.tab');
    const contents = document.querySelectorAll('.tab-content');
    const themeBtn = document.getElementById('theme-btn');
    const themeIconPath = document.getElementById('theme-icon-path');
    const langSel = document.getElementById('sel-lang');
    const targetSel = document.getElementById('sel-target');
    const sourceSel = document.getElementById('sel-source');
    const dashSels = [
        document.getElementById('dash-1'),
        document.getElementById('dash-2'),
        document.getElementById('dash-3'),
        document.getElementById('dash-4')
    ];
    const saveBtn = document.getElementById('btn-save-settings');
    const saveLabel = document.getElementById('btn-save-label');
    const dashGrid = document.getElementById('dashboard-grid');
    const targetLbl = document.getElementById('lbl-target-currency');

    const DARK_ICON_PATH = 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-11.314l.707.707m11.314 11.314l.707.707M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z';
    const LIGHT_ICON_PATH = 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z';

    // Apply Theme safely via SVG path attribute
    const applyTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        if (themeIconPath) {
            themeIconPath.setAttribute('d', theme === 'dark' ? DARK_ICON_PATH : LIGHT_ICON_PATH);
        }
    };
    applyTheme(state.theme);

    const translateUI = () => {
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            el.textContent = i18n(el.getAttribute('data-i18n'));
        });
        if (targetLbl) targetLbl.textContent = state.targetCurrency;
    };
    translateUI();

    // Populate currency dropdowns safely via replaceChildren()
    const populateCurrencies = (select, selected) => {
        if (!select) return;
        const fg = document.createElement('optgroup');
        fg.label = i18n('opt_fiat');
        FIAT_CURRENCIES.forEach((c) => {
            const opt = document.createElement('option');
            opt.value = c;
            const key = 'cur_' + c.toLowerCase();
            opt.textContent = (DICT[currentLang] && DICT[currentLang][key])
                ? DICT[currentLang][key]
                : getFiatDisplayName(c, currentLang);
            if (c === selected) opt.selected = true;
            fg.appendChild(opt);
        });

        const cg = document.createElement('optgroup');
        cg.label = i18n('opt_crypto');
        CRYPTO_CURRENCIES.forEach((c) => {
            const opt = document.createElement('option');
            opt.value = c;
            opt.textContent = getCryptoDisplayName(c);
            if (c === selected) opt.selected = true;
            cg.appendChild(opt);
        });

        select.replaceChildren(fg, cg);
    };

    langSel.value = state.lang;
    populateCurrencies(targetSel, state.targetCurrency);
    targetSel.value = state.targetCurrency;
    sourceSel.value = state.rateSource;
    dashSels.forEach((sel, i) => {
        populateCurrencies(sel, state.dashboardBases[i]);
    });

    // Tabs
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-target');
            tabs.forEach((t) => t.classList.remove('active'));
            contents.forEach((c) => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(target)?.classList.add('active');
        });
    });

    // Theme Toggle
    themeBtn.addEventListener('click', () => {
        const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        chrome.storage.local.set({ theme: newTheme });
    });

    // Load Dashboard
    const loadDashboard = async () => {
        dashGrid.replaceChildren();
        const loader = document.createElement('div');
        loader.style.cssText = 'grid-column: span 2; text-align: center; padding: 20px; opacity: 0.5;';
        loader.textContent = '...';
        dashGrid.appendChild(loader);
        try {
            const res = await chrome.runtime.sendMessage({
                action: "GET_DASHBOARD",
                bases: state.dashboardBases,
                target: state.targetCurrency,
                source: state.rateSource
            });
            if (res && res.success && Array.isArray(res.rates)) {
                dashGrid.replaceChildren();
                const maxSlots = 4;
                state.dashboardBases.slice(0, maxSlots).forEach((base, i) => {
                    const rate = res.rates[i];
                    const card = document.createElement('div');
                    card.className = 'dash-card';

                    const titleDiv = document.createElement('div');
                    titleDiv.className = 'dash-card-title';
                    titleDiv.textContent = base + ' / ' + state.targetCurrency;

                    const valueDiv = document.createElement('div');
                    valueDiv.className = 'dash-card-value';
                    valueDiv.textContent = formatDashboardRate(rate);

                    card.appendChild(titleDiv);
                    card.appendChild(valueDiv);

                    if (state.rateSource === 'official') {
                        const bank = BANK_NAMES[state.targetCurrency] || BANK_NAMES[base];
                        if (bank) {
                            const metaDiv = document.createElement('div');
                            metaDiv.className = 'dash-card-meta';
                            metaDiv.textContent = '🏛 ' + bank;
                            card.appendChild(metaDiv);
                        }
                    }

                    dashGrid.appendChild(card);
                });
            }
        } catch (e) {
            dashGrid.replaceChildren();
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = 'grid-column: span 2; text-align: center; padding: 20px; color: #ef4444;';
            errorDiv.textContent = 'Error';
            dashGrid.appendChild(errorDiv);
        }
    };
    loadDashboard();

    // Save Settings: apply immediately, restore button label after brief confirmation
    let saveResetTimer = null;
    saveBtn.addEventListener('click', () => {
        const newSettings = {
            lang: langSel.value,
            targetCurrency: targetSel.value,
            rateSource: sourceSel.value,
            dashboardBases: dashSels.map((s) => s.value)
        };
        chrome.storage.local.set(newSettings, () => {
            state.lang = newSettings.lang;
            state.targetCurrency = newSettings.targetCurrency;
            state.rateSource = newSettings.rateSource;
            state.dashboardBases = newSettings.dashboardBases;
            currentLang = resolveLang(state.lang);

            translateUI();
            populateCurrencies(targetSel, state.targetCurrency);
            targetSel.value = state.targetCurrency;
            sourceSel.value = state.rateSource;
            dashSels.forEach((sel, i) => populateCurrencies(sel, state.dashboardBases[i]));
            loadDashboard();

            if (saveLabel) saveLabel.textContent = i18n('ready');
            if (saveResetTimer) clearTimeout(saveResetTimer);
            saveResetTimer = setTimeout(() => {
                if (saveLabel) saveLabel.textContent = i18n('btn_save');
            }, 1000);
        });
    });

    // Feedback -> GitHub Issues (Open Source, zero tracking)
    const feedbackBtn = document.getElementById('feedback-btn');
    if (feedbackBtn) {
        feedbackBtn.addEventListener('click', () => {
            const title = encodeURIComponent(`[Feedback v${CONFIG.VERSION}] `);
            chrome.tabs.create({ url: `${CONFIG.ISSUES_URL}?title=${title}` });
        });
    }

    // Optional donation link
    const donateBtn = document.getElementById('donate-btn');
    if (donateBtn) {
        donateBtn.addEventListener('click', () => {
            chrome.tabs.create({ url: 'https://pay.cloudtips.ru/p/59a0c662' });
        });
    }

    // Update notification banner & checker -> GitHub Releases API (6h cache, zero tracking)
    const updateBanner = document.getElementById('update-banner');
    const updateBannerText = document.getElementById('update-banner-text');
    const updateBannerLink = document.getElementById('update-banner-link');
    const updateBannerClose = document.getElementById('update-banner-close');
    const newVersionBadge = document.getElementById('new-version-badge');
    const updateLink = document.getElementById('update-link');
    let availableUpdate = null; // { tag, url }
    let isCheckingUpdates = false;

    const sanitizeReleaseUrl = (raw) =>
        (typeof raw === 'string' && raw.startsWith(REPO_URL_PREFIX)) ? raw : CONFIG.RELEASES_PAGE_URL;

    const renderUpdateBanner = () => {
        if (!updateBanner) return;
        const shouldShow = availableUpdate &&
            isNewerVersion(availableUpdate.tag, CONFIG.VERSION) &&
            state.dismissedUpdateVersion !== availableUpdate.tag;

        if (shouldShow) {
            const labelVer = availableUpdate.tag.startsWith('v') ? availableUpdate.tag : ('v' + availableUpdate.tag);
            if (updateBannerText) {
                updateBannerText.textContent = i18n('update_banner_text').replace('{ver}', labelVer);
            }
            if (updateBannerLink) {
                updateBannerLink.textContent = i18n('update_banner_link');
                updateBannerLink.setAttribute('href', availableUpdate.url);
            }
            updateBanner.classList.add('visible');
            if (newVersionBadge) newVersionBadge.style.display = 'inline-block';
        } else {
            updateBanner.classList.remove('visible');
            if (newVersionBadge && (!availableUpdate || !isNewerVersion(availableUpdate.tag, CONFIG.VERSION))) {
                newVersionBadge.style.display = 'none';
            }
        }
    };

    if (updateBannerLink) {
        updateBannerLink.addEventListener('click', (e) => {
            e.preventDefault();
            const targetUrl = sanitizeReleaseUrl(availableUpdate?.url || updateBannerLink.getAttribute('href'));
            chrome.tabs.create({ url: targetUrl });
        });
    }

    if (updateBannerClose) {
        updateBannerClose.addEventListener('click', () => {
            if (availableUpdate?.tag) {
                state.dismissedUpdateVersion = availableUpdate.tag;
                chrome.storage.local.set({ dismissedUpdateVersion: availableUpdate.tag });
            }
            renderUpdateBanner();
        });
    }

    // Re-localize banner text when user switches language
    saveBtn.addEventListener('click', () => {
        setTimeout(renderUpdateBanner, 0);
    });

    const fetchLatestRelease = async () => {
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
        try {
            const res = await fetch(CONFIG.RELEASES_API_URL, {
                headers: { Accept: 'application/vnd.github+json' },
                signal: controller ? controller.signal : undefined
            });
            if (!res.ok) throw new Error('GitHub API HTTP ' + res.status);
            const data = await res.json();
            const remoteTag = typeof data?.tag_name === 'string' ? data.tag_name.trim() : '';
            const releaseUrl = sanitizeReleaseUrl(data?.html_url);
            const entry = { tag: remoteTag, url: releaseUrl, checkedAt: Date.now() };
            chrome.storage.local.set({ updateCheckCache: entry });
            return entry;
        } finally {
            if (timer) clearTimeout(timer);
        }
    };

    // Automatic throttled background check on popup open
    (async () => {
        const cache = state.updateCheckCache;
        const now = Date.now();
        if (cache && typeof cache.tag === 'string' && typeof cache.checkedAt === 'number' && (now - cache.checkedAt) < UPDATE_CHECK_TTL_MS) {
            if (isNewerVersion(cache.tag, CONFIG.VERSION)) {
                availableUpdate = { tag: cache.tag, url: sanitizeReleaseUrl(cache.url) };
                renderUpdateBanner();
            }
            return;
        }
        try {
            const latest = await fetchLatestRelease();
            if (latest.tag && isNewerVersion(latest.tag, CONFIG.VERSION)) {
                availableUpdate = { tag: latest.tag, url: latest.url };
                renderUpdateBanner();
            }
        } catch (err) {
            // Silent fail on offline/rate-limited environments
        }
    })();

    if (updateLink) {
        updateLink.addEventListener('click', async (e) => {
            e.preventDefault();
            if (isCheckingUpdates) return;
            isCheckingUpdates = true;
            updateLink.textContent = '...';

            const restoreLabel = (delay) => {
                setTimeout(() => {
                    updateLink.textContent = i18n('check_updates');
                    isCheckingUpdates = false;
                }, delay);
            };

            try {
                const latest = await fetchLatestRelease();
                if (latest.tag && isNewerVersion(latest.tag, CONFIG.VERSION)) {
                    availableUpdate = { tag: latest.tag, url: latest.url };
                    state.dismissedUpdateVersion = '';
                    chrome.storage.local.set({ dismissedUpdateVersion: '' });
                    renderUpdateBanner();
                    updateLink.textContent = i18n('update_available');
                    restoreLabel(2500);
                } else {
                    availableUpdate = null;
                    renderUpdateBanner();
                    updateLink.textContent = i18n('update_latest');
                    restoreLabel(2000);
                }
            } catch (err) {
                updateLink.textContent = i18n('update_error');
                setTimeout(() => {
                    chrome.tabs.create({ url: CONFIG.RELEASES_PAGE_URL });
                    updateLink.textContent = i18n('check_updates');
                    isCheckingUpdates = false;
                }, 1000);
            }
        });
    }
});
