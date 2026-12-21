/**
 * SyncRate - Content Script (DOM & Selection Engine)
 * Robust selection detection for popups, modal subscription overlays, Shadow DOM & iframes.
 * Features Shadow DOM encapsulation for tooltip isolation against host page CSS !important.
 *
 * @license Apache-2.0
 */

let hideTimeout = null;
let currentTooltipHost = null;
let activeRequestId = 0;
let selectionDebounceTimer = null;
let lastHandledText = '';
let lastHandledTime = 0;

const SENSITIVE_ATTR_REGEX = /(^|[-_\s])(cc|cvv|cvc|card|pan|secret|token|pin)($|[-_\s0-9])/i;
const SENSITIVE_AUTOCOMPLETE_REGEX = /(cc-|current-password|new-password|one-time-code)/i;

// ============================================================================
// 1. SELECTION & SHADOW DOM RESOLVER
// ============================================================================

/**
 * Recursively locates the deep active element through open ShadowRoots.
 * @param {Document|ShadowRoot} root
 * @returns {Element|null}
 */
function getDeepActiveElement(root = document) {
    let active = root.activeElement;
    while (active && active.shadowRoot && active.shadowRoot.activeElement) {
        active = active.shadowRoot.activeElement;
    }
    return active;
}

/**
 * Extracts text selection from normal DOM, open ShadowRoots, or input/textarea elements.
 * @returns {{ text: string, rect: DOMRect | null }}
 */
function getDeepSelection() {
    let text = '';
    let rect = null;

    // 1. Standard window selection
    const winSel = window.getSelection();
    if (winSel && winSel.rangeCount > 0) {
        const candidate = winSel.toString();
        if (candidate && candidate.trim()) {
            text = candidate;
            try {
                rect = winSel.getRangeAt(0).getBoundingClientRect();
            } catch (e) {}
        }
    }

    // 2. ShadowRoot selection if standard selection is empty
    if (!text.trim()) {
        let el = document.activeElement;
        while (el) {
            if (el.shadowRoot) {
                const sRoot = el.shadowRoot;
                if (typeof sRoot.getSelection === 'function') {
                    const sSel = sRoot.getSelection();
                    if (sSel && sSel.rangeCount > 0 && sSel.toString().trim()) {
                        text = sSel.toString();
                        try {
                            rect = sSel.getRangeAt(0).getBoundingClientRect();
                        } catch (e) {}
                        break;
                    }
                }
                el = sRoot.activeElement;
            } else {
                break;
            }
        }
    }

    // 3. Selected text inside active input or textarea
    if (!text.trim()) {
        const deepActive = getDeepActiveElement(document);
        if (deepActive && (deepActive.tagName === 'INPUT' || deepActive.tagName === 'TEXTAREA')) {
            const input = deepActive;
            const start = input.selectionStart;
            const end = input.selectionEnd;
            if (typeof start === 'number' && typeof end === 'number' && start !== end) {
                text = input.value.substring(start, end);
                try {
                    rect = input.getBoundingClientRect();
                } catch (e) {}
            }
        }
    }

    return { text, rect };
}

function isSensitiveInputElement(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    if (tag !== 'input' && tag !== 'textarea') return false;

    const type = (el.getAttribute('type') || el.type || '').toLowerCase();
    const name = el.getAttribute('name') || el.name || '';
    const id = el.getAttribute('id') || el.id || '';
    const autocomplete = el.getAttribute('autocomplete') || '';

    if (type === 'password' || type === 'hidden') return true;
    if (SENSITIVE_ATTR_REGEX.test(name) || SENSITIVE_ATTR_REGEX.test(id)) return true;
    if (SENSITIVE_AUTOCOMPLETE_REGEX.test(autocomplete)) return true;
    return false;
}

/**
 * Checks if the selection or active element resides inside sensitive fields.
 * Uses word-boundary matching so fields like "account" or "success" are not falsely blocked.
 * @returns {boolean}
 */
function isSelectionInSensitiveField() {
    const deepActive = getDeepActiveElement(document);
    if (isSensitiveInputElement(deepActive)) return true;

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
        const node = sel.getRangeAt(0).commonAncestorContainer;
        const el = node && (node.nodeType === 1 ? node : node.parentElement);
        if (el) {
            const closestInput = el.closest('input, textarea');
            if (isSensitiveInputElement(closestInput)) return true;
        }
    }

    return false;
}

// ============================================================================
// 2. PARSER INTEGRATION & FORMATTING
// ============================================================================

function parseCurrency(text) {
    if (typeof window !== 'undefined' && window.SyncRateParser && typeof window.SyncRateParser.parse === 'function') {
        return window.SyncRateParser.parse(text);
    }
    return null;
}

function formatConvertedValue(val, locale) {
    const absVal = Math.abs(val);
    if (!Number.isFinite(val)) return '---';
    if (absVal > 0 && absVal < 0.01) {
        return new Intl.NumberFormat(locale, {
            style: 'decimal',
            minimumSignificantDigits: 2,
            maximumSignificantDigits: 4,
            maximumFractionDigits: 10
        }).format(val);
    }
    return new Intl.NumberFormat(locale, {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(val);
}

// ============================================================================
// 3. EVENT HANDLERS & MODAL/IFRAME PIPELINE
// ============================================================================

async function handleSelectionEvent(event) {
    try {
        if (!chrome.runtime?.id) return;
        if (isSelectionInSensitiveField()) return;

        const { text, rect } = getDeepSelection();
        const cleanedText = (text || '').replace(/[\u00A0\u202F\u200B-\u200D\uFEFF]/g, ' ').trim();
        if (!cleanedText || cleanedText.length > 80) return;

        // Deduplicate rapid duplicate events for the same selection
        const now = Date.now();
        if (cleanedText === lastHandledText && (now - lastHandledTime) < 60) return;
        lastHandledText = cleanedText;
        lastHandledTime = now;

        const parseResult = parseCurrency(cleanedText);
        if (!parseResult) return;

        let posX = 0;
        let posY = 0;

        if (rect && (rect.width > 0 || rect.height > 0)) {
            posX = rect.left + (window.scrollX || window.pageXOffset || 0);
            posY = rect.bottom + (window.scrollY || window.pageYOffset || 0);
        } else if (event && (event.pageX !== undefined || event.clientX !== undefined)) {
            posX = event.pageX || (event.clientX + (window.scrollX || 0));
            posY = event.pageY || (event.clientY + (window.scrollY || 0));
        }

        const isIframe = window !== window.top;
        if (isIframe) {
            chrome.runtime.sendMessage({
                action: "RENDER_IN_TOP_FRAME",
                text: cleanedText
            }).catch(() => {});
            return;
        }

        const reqId = ++activeRequestId;
        await processSelectionText(cleanedText, posX, posY, false, reqId);
    } catch (e) {
        // Suppress extension context lifecycle errors
    }
}

async function processSelectionText(text, x, y, fromIframe = false, reqId = ++activeRequestId) {
    try {
        const parseResult = parseCurrency(text);
        if (!parseResult || reqId !== activeRequestId) return;

        const settings = await chrome.storage.local.get({
            targetCurrency: 'RUB',
            rateSource: 'market',
            lang: 'auto'
        });
        if (reqId !== activeRequestId) return;

        let currentLang = settings.lang === 'auto' ? (navigator.language.split('-')[0] || 'en') : settings.lang;
        if (currentLang === 'ua') currentLang = 'uk';

        const targetCurrencyUpper = (settings.targetCurrency || "RUB").trim().toUpperCase();
        if (parseResult.currency === targetCurrencyUpper) {
            showTooltip(x, y, parseResult.amount, "Live", targetCurrencyUpper, currentLang, fromIframe, reqId);
            return;
        }

        const actualSource = settings.rateSource === 'official' ? 'official' : 'market';
        const res = await chrome.runtime.sendMessage({
            action: "GET_RATE",
            from: parseResult.currency,
            to: targetCurrencyUpper,
            source: actualSource
        });
        if (reqId !== activeRequestId) return;

        if (res && res.success && typeof res.rate === 'number' && Number.isFinite(res.rate) && res.rate > 0) {
            const displayDate = res.fallback ? ((res.date || 'Live') + ' ⚠️') : (res.date || 'Live');
            showTooltip(x, y, parseResult.amount * res.rate, displayDate, targetCurrencyUpper, currentLang, fromIframe, reqId);
        }
    } catch (e) {}
}

// ============================================================================
// 4. CROSS-FRAME COMMUNICATION & SUBSCRIPTION MODAL SUPPORT
// ============================================================================

chrome.runtime.onMessage.addListener((message) => {
    if (message && message.action === "RENDER_IN_TOP_FRAME" && typeof message.text === 'string') {
        const isIframe = window !== window.top;
        if (!isIframe) {
            const reqId = ++activeRequestId;
            processSelectionText(message.text, 0, 0, true, reqId);
        }
    }
});

// Single deduplicated pointerup listener in CAPTURE phase
const captureOptions = { capture: true, passive: true };

document.addEventListener('pointerup', handleSelectionEvent, captureOptions);
document.addEventListener('keyup', (e) => {
    if (!e || typeof e.key !== 'string') return;
    if (e.key === 'Shift' || e.key.startsWith('Arrow')) {
        clearTimeout(selectionDebounceTimer);
        selectionDebounceTimer = setTimeout(() => handleSelectionEvent(e), 200);
    }
}, captureOptions);

// Tooltip has pointer-events: none, so any mousedown dismisses it and invalidates pending requests
document.addEventListener('mousedown', () => {
    removeTooltip();
}, captureOptions);

// ============================================================================
// 5. TOOLTIP RENDERER (Shadow DOM Isolation & High Z-Index Overlays)
// ============================================================================

function clearTooltipDom() {
    if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
    }
    const existing = document.getElementById('edge-currency-converter-tooltip');
    if (existing) existing.remove();
    if (currentTooltipHost && currentTooltipHost.parentNode) {
        try { currentTooltipHost.remove(); } catch (err) {}
    }
    currentTooltipHost = null;
}

function createBase(x, y, callback, fromIframe = false, reqId = activeRequestId) {
    if (reqId !== activeRequestId) return;
    clearTooltipDom();

    const host = document.createElement('div');
    host.id = 'edge-currency-converter-tooltip';

    const hostBaseStyle = 'all: initial; pointer-events: none !important; z-index: 2147483647 !important; display: block !important;';
    if (fromIframe) {
        host.style.cssText = hostBaseStyle + ' position: fixed !important; bottom: 20px !important; left: 50% !important; transform: translate(-50%, 0) !important;';
    } else {
        host.style.cssText = hostBaseStyle + ' position: absolute !important; left: 0px !important; top: 0px !important;';
    }

    const shadow = host.attachShadow({ mode: 'open' });
    const t = document.createElement('div');
    t.className = 'syncrate-tooltip-card';
    t.style.cssText = 'box-sizing: border-box; visibility: hidden; padding: 12px 16px; border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.3); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; opacity: 0; transition: opacity 0.2s ease, transform 0.2s ease; display: flex; flex-direction: column; min-width: 140px; pointer-events: none;';

    chrome.storage.local.get({ theme: 'dark' }, (res) => {
        if (reqId !== activeRequestId) {
            if (host.parentNode) host.remove();
            return;
        }

        const isDark = res.theme === 'dark';
        const bgColor = isDark ? '#161b22' : '#ffffff';
        const textColor = isDark ? '#f0f6fc' : '#1a1a1a';
        const borderColor = isDark ? '#30363d' : '#e0e0e0';

        t.style.backgroundColor = bgColor;
        t.style.color = textColor;
        t.style.border = '1px solid ' + borderColor;

        callback(t, textColor);
        shadow.appendChild(t);

        const hostContainer = document.fullscreenElement || document.body || document.documentElement;
        if (!hostContainer) return;
        hostContainer.appendChild(host);
        currentTooltipHost = host;
        hideTimeout = setTimeout(removeTooltip, 7000);

        requestAnimationFrame(() => {
            if (reqId !== activeRequestId || currentTooltipHost !== host) return;

            if (fromIframe) {
                t.style.opacity = '1';
                t.style.visibility = 'visible';
                t.style.transform = 'translateY(0)';
            } else {
                const rect = t.getBoundingClientRect();
                const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
                const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
                const scrollX = window.scrollX || window.pageXOffset || 0;
                const scrollY = window.scrollY || window.pageYOffset || 0;

                let targetX = x + 10;
                let targetY = y + 15;
                const clientXVal = targetX - scrollX;
                const clientYVal = targetY - scrollY;

                if (clientXVal + rect.width > viewportWidth) {
                    targetX = Math.max(scrollX + 10, scrollX + viewportWidth - rect.width - 20);
                }
                if (targetX < scrollX) {
                    targetX = scrollX + 10;
                }
                if (clientYVal + rect.height > viewportHeight) {
                    const aboveY = y - rect.height - 15;
                    if (aboveY - scrollY > 10) {
                        targetY = aboveY;
                    } else {
                        targetY = Math.max(scrollY + 10, scrollY + viewportHeight - rect.height - 20);
                    }
                }
                if (targetY < scrollY) {
                    targetY = scrollY + 10;
                }

                host.style.setProperty('left', targetX + 'px', 'important');
                host.style.setProperty('top', targetY + 'px', 'important');
                t.style.opacity = '1';
                t.style.visibility = 'visible';
                t.style.transform = 'translateY(0)';
            }
        });
    });
}

function showTooltip(x, y, val, date, target, lang, fromIframe = false, reqId = activeRequestId) {
    if (reqId !== activeRequestId || !Number.isFinite(val)) return;
    const locales = { 'uk': 'uk-UA', 'ru': 'ru-RU', 'de': 'de-DE', 'es': 'es-ES', 'zh': 'zh-CN', 'kk': 'kk-KZ' };
    const locale = locales[lang] || 'en-US';

    createBase(x, y, (t, textColor) => {
        const formatted = formatConvertedValue(val, locale);

        const icon = date.includes('⚠️') ? '⚠️' : (date === 'Live' ? '⚡' : '🏛');
        const mainSpan = document.createElement('span');
        mainSpan.style.cssText = 'color: ' + textColor + '; font-family: inherit; font-size: 16px; font-weight: 800; margin-bottom: 4px; display: block;';
        mainSpan.textContent = formatted + ' ' + target;

        const subSpan = document.createElement('span');
        subSpan.style.cssText = 'font-family: inherit; font-size: 11px; color: #8b949e; display: block;';
        subSpan.textContent = icon + ' ' + date;

        t.appendChild(mainSpan);
        t.appendChild(subSpan);
    }, fromIframe, reqId);
}

function removeTooltip() {
    activeRequestId++;
    lastHandledText = '';
    clearTooltipDom();
}
