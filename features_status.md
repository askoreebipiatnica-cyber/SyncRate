# SyncRate — Feature Status Tracker / Таблица статуса возможностей

This document tracks all implemented functional modules for the SyncRate v2.0.1 Open Source project (Apache-2.0, zero tracking).

В этом документе отражён фактический статус модулей открытого проекта SyncRate v2.0.1 (Apache-2.0, без отслеживания пользователей).

---

## Web Landing Page / Веб-сайт проекта

| ID | Feature Name / Модуль | Expected Behavior (Фактическое поведение) | Status | Notes (Заметки) |
| :--- | :--- | :--- | :--- | :--- |
| **LP-01** | Multi-language UI / Мультиязычность лендинга | Auto-detects browser language. Manual switcher (RU, EN, ZH, KK, DE, ES, UK) updates all UI copy and `<html lang>` instantaneously. | **Completed** | Strictly typed `Translations` dictionary with zero missing keys. |
| **LP-02** | Interactive Live Demo / Демонстрация конвертации | `ConversionAnimation` demonstrates highlighting a price and viewing the converted tooltip. | **Completed** | Smooth animations, responsive layout. |
| **LP-03** | ZIP Download / Скачивание ZIP-архива | Downloads `SyncRate.zip` from GitHub Releases or local `/SyncRate.zip` with `application/zip` MIME type. | **Completed** | `manifest.json` sits directly at the archive root; legacy CRX removed. |
| **LP-04** | Community Feedback Portal / Обратная связь | Validated feedback form with optional server-side HTTPS webhook (`FEEDBACK_WEBHOOK_URL`) and honest prefilled GitHub Issues fallback. | **Completed** | Zero database storage; no telemetry or diagnostics collected. |

---

## Chrome / Edge Extension / Браузерное расширение

| ID | Feature Name / Модуль | Expected Behavior (Фактическое поведение) | Status | Notes (Заметки) |
| :--- | :--- | :--- | :--- | :--- |
| **EXT-01** | Select & Convert / Выдели и Конвертируй | Parses numbers, K/M/B suffixes, spelled-out numerals, minor units (cents/kopecks), and compound currency symbols (`R$`, `MX$`, `HK$`, `JP¥`, `CN¥`), showing a Shadow DOM tooltip. | **Completed** | Monotonic request guard prevents stale tooltip flashes. |
| **EXT-02** | 160+ Fiats & 33+ Crypto / Валюты и криптовалюты | Single shared catalog (`currencies.js`) powers parser, background worker, and popup dropdowns (`POL`/`MATIC` fallback supported). | **Completed** | Zero hardcoded duplicates across modules. |
| **EXT-03** | Official Bank Rates / Официальные курсы ЦБ | Fetches official rates from CBRF (RUB), NBU (UAH), NBRB (BYN), and ECB via Frankfurter API (EUR) in both directions (`USD→RUB` and `RUB→USD`). | **Completed** | Strictly validates HTTP status and numeric payloads; falls back cleanly to market rates. |
| **EXT-04** | Multi-slot Dashboard / Панель мониторинга | 4-slot live currency dashboard inside the popup with dynamic formatting for tiny crypto rates. | **Completed** | All slots unlocked for everyone under Apache-2.0. |
| **EXT-05** | Smart Local Caching / Локальное TTL-кэширование | Stores validated exchange rates locally in `chrome.storage.local` with TTL (1 min crypto, 1 h market fiat, 12 h official banks) and hourly alarm cleanup. | **Completed** | Zero external databases, zero user identifiers (`installId` removed). |
| **EXT-06** | Multi-language Popup / Мультиязычный попап | Popup UI, currency labels, and GitHub Releases update checker messages are localized in RU, EN, UK, KK, DE, ES, and ZH. | **Completed** | Uses safe DOM APIs (`replaceChildren`, SVG `setAttribute`). |
