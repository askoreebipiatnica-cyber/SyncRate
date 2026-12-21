/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Download, ShieldCheck, RefreshCw, Sparkles, CheckCircle2,
  AlertCircle, FileCode, Layout, MousePointer2,
  Coins, Landmark, ChevronRight, Languages, Star,
  Monitor, Laptop, Terminal, Chrome, Cpu, Info, Heart, FolderArchive,
  FolderOpen, ToggleRight, Pin, ArrowRight, ArrowLeft,
  Sliders, X, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { APP_CONFIG } from './constants';

type Language = 'ru' | 'en' | 'zh' | 'kk' | 'de' | 'uk' | 'es';

interface Translations {
  title: string;
  hero_title: string;
  hero_desc: string;
  btn_download: string;
  btn_donate_nav: string;
  features_title: string;
  product_desc_title: string;
  product_desc_text: string;
  enterprise_grade_title: string;
  enterprise_grade_desc: string;
  instant_conversion: string;
  demo_price: string;
  demo_result: string;
  feature_1_title: string;
  feature_1_desc: string;
  feature_2_title: string;
  feature_2_desc: string;
  feature_3_title: string;
  feature_3_desc: string;
  opensource_badge: string;
  opensource_heading: string;
  opensource_subtext: string;
  support_badge: string;
  support_heading: string;
  support_lead: string;
  support_body: string;
  support_btn: string;
  download_heading: string;
  download_subtext: string;
  download_btn_label: string;
  btn_instructions: string;
  btn_capabilities: string;
  modal_instructions_title: string;
  modal_instructions_subtitle: string;
  modal_capabilities_title: string;
  modal_close_label: string;
  step_labels: [string, string, string, string, string, string, string, string];
  step_prev: string;
  step_next: string;
  step_summary_title: string;
  step_ready_label: string;
  instruction_step_1: string;
  instruction_step_2: string;
  instruction_step_3: string;
  instruction_step_4: string;
  instruction_step_5: string;
  instruction_step_6: string;
  instruction_step_7: string;
  instruction_step_8: string;
  feedback_title: string;
  feedback_desc: string;
  btn_feedback: string;
  feedback_modal_title: string;
  feedback_modal_subtitle: string;
  feedback_rating_label: string;
  feedback_name_label: string;
  feedback_name_placeholder: string;
  feedback_email_label: string;
  feedback_message_label: string;
  feedback_message_placeholder: string;
  feedback_cancel: string;
  feedback_send: string;
  feedback_sent_title: string;
  feedback_sent_delivered: string;
  feedback_sent_github_notice: string;
  feedback_open_github: string;
  feedback_error_generic: string;
  feedback_error_network: string;
  footer_support_link: string;
  footer_feedback_link: string;
  update_title: string;
  update_desc: string;
  capability_1: string;
  capability_2: string;
  capability_3: string;
  capability_4: string;
  capability_5: string;
  capability_6: string;
  capability_7: string;
  capability_8: string;
  legal_notice: string;
  legal_desc: string;
  copyright: string;
  supported_os_title: string;
  sys_req_title: string;
  browsers_title: string;
  browsers_desc: string;
  os_desc: string;
  browser_note: string;
  release_highlights_title: string;
  release_highlights_items: [string, string, string];
  release_highlights_link: string;
}

const translations: Record<Language, Translations> = {
  ru: {
    title: 'SyncRate',
    hero_title: 'Магия конвертации в 1 клик.',
    hero_desc: 'Мгновенно переводит любую валюту на сайте в ваши деньги при выделении текста. 160+ фиатных валют, Нацбанки и Топ-30 крипты.',
    btn_download: 'Установить',
    btn_donate_nav: 'Поддержать',
    features_title: 'Почему SyncRate?',
    product_desc_title: 'Что такое SyncRate?',
    product_desc_text: 'SyncRate — это мощное расширение для браузера, которое избавляет вас от необходимости копировать цены и открывать калькулятор. Просто выделите любую сумму на любом сайте, и расширение мгновенно покажет эквивалент в вашей валюте прямо возле курсора. Идеально для онлайн-шопинга, работы с криптой и анализа зарубежных рынков.',
    enterprise_grade_title: 'Точность и скорость',
    enterprise_grade_desc: 'Расчеты происходят локально с использованием актуальных курсов ЦБ и крупнейших бирж.',
    instant_conversion: 'МГНОВЕННАЯ КОНВЕРТАЦИЯ',
    demo_price: 'Цена: 129.99 $',
    demo_result: '≈ 12 345 ₽',
    feature_1_title: 'Умный парсинг',
    feature_1_desc: 'Распознает суффиксы K, M, B, тыс, млн, млрд, трлн, числительные прописью и составные символы валют.',
    feature_2_title: 'Нацбанки и Крипта',
    feature_2_desc: 'Интеграция с ЦБ РФ, НБУ, НБРБ, ЕЦБ и курсы 33+ криптовалют в реальном времени.',
    feature_3_title: 'Конфиденциальность',
    feature_3_desc: 'Никакого сбора данных и идентификаторов. Все вычисления происходят локально в вашем браузере.',
    opensource_badge: '100% Free & Open Source',
    opensource_heading: 'Полностью бесплатно и открыто',
    opensource_subtext: 'Все возможности расширения доступны абсолютно бесплатно каждому пользователю навсегда.',
    support_badge: 'Добровольная поддержка',
    support_heading: 'Поддержать разработку',
    support_lead: 'SyncRate — полностью бесплатный Open Source-проект.',
    support_body: 'Все возможности доступны каждому пользователю без ограничений и навсегда останутся бесплатными. Если расширение оказалось полезным, вы можете добровольно поддержать дальнейшую разработку. Донат не открывает дополнительных функций или привилегий — это исключительно способ помочь развитию проекта.',
    support_btn: 'Поддержать проект',
    download_heading: 'Скачать SyncRate',
    download_subtext: 'Скачайте и установите расширение из официального репозитория GitHub.',
    download_btn_label: 'Скачать с GitHub',
    btn_instructions: 'Инструкция по установке',
    btn_capabilities: 'Возможности',
    modal_instructions_title: 'Как установить SyncRate?',
    modal_instructions_subtitle: 'Следуйте пошаговому руководству для запуска расширения в любом Chromium-браузере',
    modal_capabilities_title: 'Полный список возможностей',
    modal_close_label: 'Закрыть',
    step_labels: ['Скачать', 'Распаковать', 'Вкладка', 'Режим разр.', 'Выбрать', 'Закрепить', 'Настройки', 'Готово'],
    step_prev: 'Назад',
    step_next: 'Далее',
    step_summary_title: 'Полный список шагов',
    step_ready_label: 'Готово к работе!',
    instruction_step_1: 'Скачайте ZIP-архив SyncRate.zip кнопкой выше.',
    instruction_step_2: 'Распакуйте архив в любую постоянную папку на диске.',
    instruction_step_3: 'Откройте страницу расширений в браузере (введите chrome://extensions в адресную строку).',
    instruction_step_4: 'Включите «Режим разработчика» (Developer mode) в правом верхнем углу.',
    instruction_step_5: 'Нажмите «Загрузить распакованное расширение» и выберите распакованную папку SyncRate, где лежит manifest.json (для архива всего репозитория — подпапку extension).',
    instruction_step_6: 'Закрепите иконку расширения в верхней панели браузера для быстрого доступа.',
    instruction_step_7: 'Все настройки (валюта, язык, источник курса, дашборд) находятся в этом меню.',
    instruction_step_8: 'Новые версии публикуются в официальном репозитории GitHub в разделе Releases.',
    feedback_title: 'Обратная связь',
    feedback_desc: 'Есть идеи по улучшению или нашли ошибку? Мы всегда рады критике и предложениям!',
    btn_feedback: 'Написать разработчику',
    feedback_modal_title: 'Обратная связь',
    feedback_modal_subtitle: 'Поделитесь впечатлениями, предложите функцию или сообщите об ошибке',
    feedback_rating_label: 'Ваша оценка',
    feedback_name_label: 'Имя (опционально)',
    feedback_name_placeholder: 'Алексей',
    feedback_email_label: 'Email (опционально)',
    feedback_message_label: 'Сообщение *',
    feedback_message_placeholder: 'Что понравилось, какую валюту добавить или какую ошибку вы заметили?',
    feedback_cancel: 'Отмена',
    feedback_send: 'Отправить',
    feedback_sent_title: 'Спасибо за отзыв!',
    feedback_sent_delivered: 'Ваше сообщение успешно отправлено разработчикам.',
    feedback_sent_github_notice: 'Для защиты приватности сообщения не сохраняются на сервере. Нажмите кнопку ниже, чтобы отправить отзыв напрямую через GitHub Issues.',
    feedback_open_github: 'Открыть в GitHub Issues',
    feedback_error_generic: 'Не удалось обработать отзыв.',
    feedback_error_network: 'Нет связи с сервером. Отправьте отзыв напрямую через GitHub Issues.',
    footer_support_link: 'Поддержать проект',
    footer_feedback_link: 'Портал обратной связи',
    update_title: 'Обновления',
    update_desc: 'Новые версии публикуются в официальном репозитории GitHub. Для получения обновлений скачайте последний релиз из раздела Releases.',
    capability_1: 'Конвертация 160+ фиатных валют',
    capability_2: 'Курсы Нацбанков (ЦБ РФ, ЕЦБ, НБУ, НБРБ)',
    capability_3: '33+ криптовалют в реальном времени',
    capability_4: 'Умный парсинг текста (K, M, B, прописью, символы)',
    capability_5: 'Настраиваемый 4-слотовый дашборд в поп-апе',
    capability_6: 'Локальное кэширование с TTL',
    capability_7: 'Тёмная и светлая темы',
    capability_8: 'Поддержка 7 языков интерфейса',
    legal_notice: 'ОТКРЫТЫЙ ИСХОДНЫЙ КОД (APACHE 2.0)',
    legal_desc: 'SyncRate — проект с открытым исходным кодом, распространяемый по свободной лицензии Apache 2.0. Все вычисления и конвертации выполняются локально в браузере. Мы уважаем вашу конфиденциальность: расширение не собирает личные данные и не содержит скрытой телеметрии.',
    copyright: '© 2026 SyncRate. Open Source under Apache-2.0 License.',
    supported_os_title: 'Поддерживаемые ОС:',
    sys_req_title: 'Системные требования',
    browsers_title: 'Поддерживаемые браузеры',
    browsers_desc: 'Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi (все браузеры на базе Chromium)',
    os_desc: 'Windows 10/11, macOS (последние версии), современные дистрибутивы Linux',
    browser_note: 'Для корректной работы убедитесь, что ваш браузер обновлен до последней версии.',
    release_highlights_title: 'Что нового в релизе',
    release_highlights_items: [
      'Исправлены все 17 ошибок аудита: дробные числительные, составные символы и строгий разбор чисел',
      'Единый каталог из 164+ фиатных и 33+ криптовалют, рабочие курсы ЕЦБ и обратные пары ЦБ РФ',
      'Усилена защита, удалены лишние зависимости (0 уязвимостей), добавлены тесты и SHA-256 чексумма'
    ],
    release_highlights_link: 'История изменений на GitHub'
  },
  en: {
    title: 'SyncRate',
    hero_title: 'Magic conversion in 1 click.',
    hero_desc: 'Instantly convert any currency on a website to your money by highlighting text. 160+ fiats, National Banks, and 33+ Crypto.',
    btn_download: 'Install',
    btn_donate_nav: 'Donate',
    features_title: 'Why SyncRate?',
    product_desc_title: 'What is SyncRate?',
    product_desc_text: 'SyncRate is a powerful browser extension that eliminates the need to copy prices and open a calculator. Simply highlight any amount on any website, and the extension will instantly show the equivalent in your currency right next to the cursor. Perfect for online shopping, crypto tracking, and analyzing foreign markets.',
    enterprise_grade_title: 'Fast & Accurate',
    enterprise_grade_desc: 'All calculations run locally using live central bank and major exchange rates.',
    instant_conversion: 'INSTANT CONVERSION',
    demo_price: 'Price: 129.99 $',
    demo_result: '≈ 120.50 €',
    feature_1_title: 'Smart Parsing',
    feature_1_desc: 'Recognizes K, M, B suffixes, spelled-out numbers, and compound currency symbols.',
    feature_2_title: 'Banks & Crypto',
    feature_2_desc: 'Integration with ECB, CBRF, NBU, NBRB and real-time rates for 33+ cryptocurrencies.',
    feature_3_title: 'Privacy First',
    feature_3_desc: 'No data collection or tracking IDs. All calculations happen locally in your browser.',
    opensource_badge: '100% Free & Open Source',
    opensource_heading: 'Completely Free & Open Source',
    opensource_subtext: 'All features of the extension are available completely free to every user forever.',
    support_badge: 'Voluntary Support',
    support_heading: 'Support Development',
    support_lead: 'SyncRate is a completely free Open Source project.',
    support_body: 'All features are available to every user without limitations and will remain free forever. If the extension has been helpful, you can voluntarily support its development. Donations do not unlock extra features or privileges — they simply help the project grow.',
    support_btn: 'Support Development',
    download_heading: 'Download SyncRate',
    download_subtext: 'Download and install the extension from the official GitHub repository.',
    download_btn_label: 'Download from GitHub',
    btn_instructions: 'Installation Guide',
    btn_capabilities: 'Capabilities',
    modal_instructions_title: 'How to install SyncRate?',
    modal_instructions_subtitle: 'Follow this step-by-step walkthrough to load the extension in any Chromium browser',
    modal_capabilities_title: 'Full List of Capabilities',
    modal_close_label: 'Close',
    step_labels: ['Download', 'Unpack', 'Extensions', 'Dev Mode', 'Select', 'Pin', 'Settings', 'Done'],
    step_prev: 'Previous',
    step_next: 'Next',
    step_summary_title: 'Full step summary',
    step_ready_label: 'Ready to highlight prices!',
    instruction_step_1: 'Download the SyncRate.zip archive using the button above.',
    instruction_step_2: 'Unpack the archive into any permanent folder on your drive.',
    instruction_step_3: 'Open the extensions page in your browser (type chrome://extensions in the address bar).',
    instruction_step_4: 'Enable "Developer mode" in the top right corner.',
    instruction_step_5: 'Click "Load unpacked" and select the extracted SyncRate folder containing manifest.json (if downloading the full repo archive, select its extension subfolder).',
    instruction_step_6: 'Pin the extension icon to the top toolbar for quick access.',
    instruction_step_7: 'All settings (currency, language, rate source, dashboard) are located in this menu.',
    instruction_step_8: 'New versions are published in the official GitHub repository under Releases.',
    feedback_title: 'Feedback',
    feedback_desc: 'Have ideas for improvement or found a bug? We always welcome suggestions and reports!',
    btn_feedback: 'Contact Developer',
    feedback_modal_title: 'Feedback & Ideas',
    feedback_modal_subtitle: 'Share your impressions, suggest a feature, or report an issue',
    feedback_rating_label: 'Rating',
    feedback_name_label: 'Name (optional)',
    feedback_name_placeholder: 'Alex',
    feedback_email_label: 'Email (optional)',
    feedback_message_label: 'Message *',
    feedback_message_placeholder: 'What did you like, what currency should we add, or what issue did you encounter?',
    feedback_cancel: 'Cancel',
    feedback_send: 'Send Feedback',
    feedback_sent_title: 'Thank you for your feedback!',
    feedback_sent_delivered: 'Your message has been delivered to the maintainers.',
    feedback_sent_github_notice: 'For privacy, messages are not stored on a server. Use the button below to post your feedback directly on GitHub Issues.',
    feedback_open_github: 'Open on GitHub Issues',
    feedback_error_generic: 'Failed to submit feedback.',
    feedback_error_network: 'Could not reach the server. You can submit your feedback directly on GitHub Issues.',
    footer_support_link: 'Support Development',
    footer_feedback_link: 'Feedback Portal',
    update_title: 'Updates',
    update_desc: 'New versions are published in the official GitHub repository. To update, download the latest release from the Releases section.',
    capability_1: '160+ Fiat Currencies Conversion',
    capability_2: 'National Banks (ECB, CBRF, NBU, NBRB)',
    capability_3: '33+ Cryptocurrencies in Real-Time',
    capability_4: 'Smart Text Parsing (K, M, B, words, symbols)',
    capability_5: 'Customizable 4-Slot Popup Dashboard',
    capability_6: 'Smart Local TTL Caching',
    capability_7: 'Dark and Light Themes',
    capability_8: 'Support for 7 Interface Languages',
    legal_notice: 'OPEN SOURCE LICENSE (APACHE-2.0)',
    legal_desc: 'SyncRate is a free and open-source project distributed under the Apache-2.0 License. All conversions and parsing occur strictly locally within your browser. We respect your privacy: zero telemetry and no tracking data are collected.',
    copyright: '© 2026 SyncRate. Open Source under Apache-2.0 License.',
    supported_os_title: 'Supported OS:',
    sys_req_title: 'System Requirements',
    browsers_title: 'Supported Browsers',
    browsers_desc: 'Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi (all Chromium-based browsers)',
    os_desc: 'Windows 10/11, macOS (latest versions), modern Linux distributions',
    browser_note: 'For correct operation, please make sure your browser is updated to the latest version.',
    release_highlights_title: "What's new in this release",
    release_highlights_items: [
      'Resolved all 17 audit issues: fractional numerals, compound symbols, and strict number parsing',
      'Unified catalog of 164+ fiats & 33+ crypto, working ECB official rates, and reverse CBRF pairs',
      'Hardened privacy & security (0 vulnerabilities), automated release tests, and SHA-256 checksums'
    ],
    release_highlights_link: 'View changelog on GitHub'
  },
  zh: {
    title: 'SyncRate',
    hero_title: '一键魔力转换',
    hero_desc: '突出显示网站上的任何货币，即可立即将其转换为您的本地货币。支持 160+ 法定货币、国家银行和 33+ 加密货币。',
    btn_download: '安装',
    btn_donate_nav: '支持项目',
    features_title: '为什么选择 SyncRate？',
    product_desc_title: '什么是 SyncRate？',
    product_desc_text: 'SyncRate 是一款功能强大的浏览器扩展，无需复制价格和打开计算器。只需突出显示任何网站上的金额，扩展程序就会立即在光标旁边显示等值货币。非常适合在线购物、加密货币追踪和海外市场分析。',
    enterprise_grade_title: '快速且精准',
    enterprise_grade_desc: '所有计算均在本地进行，结合央行及主流交易所实时汇率。',
    instant_conversion: '即时转换',
    demo_price: '价格: 129.99 $',
    demo_result: '≈ 935.50 ¥',
    feature_1_title: '智能解析',
    feature_1_desc: '识别 K、M、B 后缀、英文/俄文数词以及复合货币符号。',
    feature_2_title: '银行与加密货币',
    feature_2_desc: '集成 ECB、CBRF、NBU、NBRB 以及 33+ 加密货币实时汇率。',
    feature_3_title: '隐私至上',
    feature_3_desc: '不收集数据或追踪标识。所有计算都在您的浏览器本地完成。',
    opensource_badge: '100% 免费开源',
    opensource_heading: '完全免费且开源',
    opensource_subtext: '扩展程序的所有功能均永久免费向所有用户开放。',
    support_badge: '自愿支持',
    support_heading: '支持项目开发',
    support_lead: 'SyncRate 是一个完全免费的开源项目。',
    support_body: '所有功能均无限制且永久免费。如果本扩展对您有帮助，欢迎自愿支持后续开发。捐赠不会解锁额外功能或特权，仅用于助力项目成长。',
    support_btn: '支持项目',
    download_heading: '下载 SyncRate',
    download_subtext: '从官方 GitHub 仓库下载并安装扩展程序。',
    download_btn_label: '从 GitHub 下载',
    btn_instructions: '安装指南',
    btn_capabilities: '功能介绍',
    modal_instructions_title: '如何安装 SyncRate？',
    modal_instructions_subtitle: '按照分步指南在任意 Chromium 浏览器中加载扩展程序',
    modal_capabilities_title: '完整功能列表',
    modal_close_label: '关闭',
    step_labels: ['下载', '解压', '扩展页', '开发模式', '选择', '固定', '设置', '完成'],
    step_prev: '上一步',
    step_next: '下一步',
    step_summary_title: '完整步骤汇总',
    step_ready_label: '可以开始划词换算！',
    instruction_step_1: '使用上方按钮下载 SyncRate.zip 压缩包。',
    instruction_step_2: '将压缩包解压到磁盘上的永久文件夹中。',
    instruction_step_3: '在浏览器中打开扩展程序页面（地址栏输入 chrome://extensions）。',
    instruction_step_4: '打开右上角的“开发者模式”。',
    instruction_step_5: '点击“加载已解压的扩展程序”，选择包含 manifest.json 的 SyncRate 解压文件夹（若下载的是完整仓库压缩包，请选择其中的 extension 子文件夹）。',
    instruction_step_6: '将扩展图标固定到顶部工具栏以便快速访问。',
    instruction_step_7: '所有设置（货币、语言、汇率来源、仪表板）均在此菜单中。',
    instruction_step_8: '新版本发布在官方 GitHub 仓库的 Releases 页面。',
    feedback_title: '反馈',
    feedback_desc: '有改进建议或发现问题？欢迎随时告诉我们！',
    btn_feedback: '联系开发者',
    feedback_modal_title: '反馈与建议',
    feedback_modal_subtitle: '分享使用体验、提出新功能建议或报告问题',
    feedback_rating_label: '评分',
    feedback_name_label: '姓名（可选）',
    feedback_name_placeholder: 'Alex',
    feedback_email_label: '邮箱（可选）',
    feedback_message_label: '消息 *',
    feedback_message_placeholder: '您喜欢哪些功能、希望新增哪些货币或遇到了什么问题？',
    feedback_cancel: '取消',
    feedback_send: '发送反馈',
    feedback_sent_title: '感谢您的反馈！',
    feedback_sent_delivered: '您的反馈已成功发送给维护团队。',
    feedback_sent_github_notice: '为保护隐私，服务器不会保存您的消息。请点击下方按钮直接前往 GitHub Issues 提交。',
    feedback_open_github: '前往 GitHub Issues',
    feedback_error_generic: '提交反馈失败。',
    feedback_error_network: '无法连接到服务器，请直接通过 GitHub Issues 提交反馈。',
    footer_support_link: '支持项目',
    footer_feedback_link: '反馈入口',
    update_title: '更新',
    update_desc: '新版本发布在官方 GitHub 仓库中。如需更新，请从 Releases 页面下载最新版本。',
    capability_1: '支持 160+ 法定货币换算',
    capability_2: '央行官方汇率（ECB、CBRF、NBU、NBRB）',
    capability_3: '33+ 加密货币实时汇率',
    capability_4: '智能文本解析（K、M、B、数词、符号）',
    capability_5: '可自定义 4 槽位仪表板',
    capability_6: '本地 TTL 智能缓存',
    capability_7: '深色与浅色主题',
    capability_8: '支持 7 种界面语言',
    legal_notice: '开源许可证 (APACHE-2.0)',
    legal_desc: 'SyncRate 是基于 Apache-2.0 许可证分发的自由开源项目。所有货币转换和数据解析均在浏览器本地进行。我们尊重您的隐私：不收集个人信息，零遥测，无后台追踪。',
    copyright: '© 2026 SyncRate. Open Source under Apache-2.0 License.',
    supported_os_title: '支持的系统:',
    sys_req_title: '系统要求',
    browsers_title: '支持的浏览器',
    browsers_desc: 'Google Chrome、Microsoft Edge、Brave、Opera、Vivaldi（所有基于 Chromium 的浏览器）',
    os_desc: 'Windows 10/11、macOS（最新版本）、现代 Linux 发行版',
    browser_note: '为确保正常运行，请确保您的浏览器已更新至最新版本。',
    release_highlights_title: '本版本更新亮点',
    release_highlights_items: [
      '修复全部 17 项审计问题：小数词解析、复合货币符号及严格数字校验',
      '统一 164+ 法币与 33+ 加密货币目录，恢复欧洲央行官方汇率与双向汇率',
      '强化隐私与安全（0 漏洞），新增自动化测试与 SHA-256 校验和'
    ],
    release_highlights_link: '在 GitHub 查看更新日志'
  },
  kk: {
    title: 'SyncRate',
    hero_title: '1 рет басу арқылы сиқырлы конвертация.',
    hero_desc: 'Мәтінді белгілеу арқылы сайттағы кез келген валютаны өз ақшаңызға лезде аударыңыз. 160+ фиаттық валюта, Ұлттық банктер және 33+ крипто.',
    btn_download: 'Орнату',
    btn_donate_nav: 'Қолдау',
    features_title: 'Неліктен SyncRate?',
    product_desc_title: 'SyncRate дегеніміз не?',
    product_desc_text: 'SyncRate — бағаларды көшіру және калькуляторды ашу қажеттілігін жоятын қуатты браузер кеңейтімі. Кез келген сайттағы кез келген соманы белгілеңіз, сонда кеңейтім курсордың жанында өз валютаңыздағы баламаны лезде көрсетеді.',
    enterprise_grade_title: 'Жылдамдық пен дәлдік',
    enterprise_grade_desc: 'Барлық есептеулер орталық банктер мен биржалардың нақты бағамдарымен жергілікті орындалады.',
    instant_conversion: 'ЛЕЗДЕ КОНВЕРТАЦИЯЛАУ',
    demo_price: 'Бағасы: 129.99 $',
    demo_result: '≈ 58 450 ₸',
    feature_1_title: 'Ақылды парсинг',
    feature_1_desc: 'K, M, B суффикстерін, жазбаша сандарды және күрделі валюта белгілерін таниды.',
    feature_2_title: 'Ұлттық банктер және Крипто',
    feature_2_desc: 'РФ Орталық банкі, ҰБ, БРҰБ, ЕОБ интеграциясы және 33+ криптовалюта бағамдары.',
    feature_3_title: 'Құпиялылық',
    feature_3_desc: 'Деректер жиналмайды. Барлық есептеулер браузеріңізде жергілікті түрде орындалады.',
    opensource_badge: '100% Тегін & Open Source',
    opensource_heading: 'Толық тегін және ашық',
    opensource_subtext: 'Кеңейтімнің барлық мүмкіндіктері әр пайдаланушыға мәңгі тегін қолжетімді.',
    support_badge: 'Ерікті қолдау',
    support_heading: 'Жобаны қолдау',
    support_lead: 'SyncRate — толық тегін Open Source жоба.',
    support_body: 'Барлық мүмкіндіктер шектеусіз және мәңгі тегін қалады. Егер кеңейтім пайдалы болса, дамуды ерікті түрде қолдай аласыз.',
    support_btn: 'Жобаны қолдау',
    download_heading: 'SyncRate жүктеу',
    download_subtext: 'Кеңейтімді ресми GitHub репозиторийінен жүктеп орнатыңыз.',
    download_btn_label: 'GitHub-тан жүктеу',
    btn_instructions: 'Орнату нұсқаулығы',
    btn_capabilities: 'Мүмкіндіктер',
    modal_instructions_title: 'SyncRate қалай орнатылады?',
    modal_instructions_subtitle: 'Кез келген Chromium браузерінде іске қосу үшін қадамдық нұсқаулықты орындаңыз',
    modal_capabilities_title: 'Мүмкіндіктердің толық тізімі',
    modal_close_label: 'Жабу',
    step_labels: ['Жүктеу', 'Шығару', 'Кеңейтім', 'Әзірл. реж.', 'Таңдау', 'Бекіту', 'Баптау', 'Дайын'],
    step_prev: 'Артқа',
    step_next: 'Келесі',
    step_summary_title: 'Барлық қадамдар тізімі',
    step_ready_label: 'Бағаларды белгілеуге дайын!',
    instruction_step_1: 'Жоғарыдағы батырма арқылы SyncRate.zip мұрағатын жүктеңіз.',
    instruction_step_2: 'Мұрағатты дискідегі кез келген тұрақты қалтаға шығарыңыз.',
    instruction_step_3: 'Браузерде кеңейтімдер бетін ашыңыз (chrome://extensions).',
    instruction_step_4: 'Жоғарғы оң жақ бұрыштағы «Әзірлеуші режимін» қосыңыз.',
    instruction_step_5: '«Load unpacked» басып, ішінде manifest.json бар SyncRate қалтасын таңдаңыз (толық репозиторий мұрағаты үшін — extension ішкі қалтасын).',
    instruction_step_6: 'Жылдам қол жеткізу үшін кеңейтім белгішесін жоғарғы панельге бекітіңіз.',
    instruction_step_7: 'Барлық баптаулар (валюта, тіл, курс көзі, дашборд) осы мәзірде.',
    instruction_step_8: 'Жаңа нұсқалар ресми GitHub репозиторийінің Releases бөлімінде жарияланады.',
    feedback_title: 'Кері байланыс',
    feedback_desc: 'Жақсарту бойынша идеяларыңыз бар ма немесе қате таптыңыз ба? Хабарласыңыз!',
    btn_feedback: 'Әзірлеушіге жазу',
    feedback_modal_title: 'Кері байланыс',
    feedback_modal_subtitle: 'Пікіріңізбен бөлісіңіз, функция ұсыныңыз немесе қате туралы хабарлаңыз',
    feedback_rating_label: 'Бағаңыз',
    feedback_name_label: 'Аты (міндетті емес)',
    feedback_name_placeholder: 'Әли',
    feedback_email_label: 'Email (міндетті емес)',
    feedback_message_label: 'Хабарлама *',
    feedback_message_placeholder: 'Нені жақсартуға болады немесе қандай қате байқадыңыз?',
    feedback_cancel: 'Бас тарту',
    feedback_send: 'Жіберу',
    feedback_sent_title: 'Пікіріңізге рахмет!',
    feedback_sent_delivered: 'Хабарламаңыз әзірлеушілерге жіберілді.',
    feedback_sent_github_notice: 'Құпиялылық үшін хабарламалар серверде сақталмайды. Төмендегі батырма арқылы GitHub Issues-қа тікелей жіберіңіз.',
    feedback_open_github: 'GitHub Issues-та ашу',
    feedback_error_generic: 'Пікір жіберу сәтсіз аяқталды.',
    feedback_error_network: 'Серверге қосылу мүмкін емес. GitHub Issues арқылы жіберіңіз.',
    footer_support_link: 'Жобаны қолдау',
    footer_feedback_link: 'Кері байланыс порталы',
    update_title: 'Жаңартулар',
    update_desc: 'Жаңа нұсқалар ресми GitHub репозиторийінде жарияланады. Жаңарту үшін Releases бөлімінен жүктеңіз.',
    capability_1: '160+ фиаттық валютаны конвертациялау',
    capability_2: 'Ұлттық банктер бағамдары (ЕОБ, РФ ОБ, ҰБ, БРҰБ)',
    capability_3: '33+ криптовалюта нақты уақытта',
    capability_4: 'Ақылды мәтін парсингі (K, M, B, жазбаша сандар)',
    capability_5: 'Бапталатын 4-слотты дашборд',
    capability_6: 'Жергілікті TTL кэштеу',
    capability_7: 'Қараңғы және жарық тақырыптар',
    capability_8: '7 интерфейс тілін қолдау',
    legal_notice: 'АШЫҚ БАСТАПҚЫ КОД (APACHE-2.0)',
    legal_desc: 'SyncRate — Apache-2.0 лицензиясы бойынша еркін таратылатын ашық бастапқы кодты жоба. Барлық есептеулер браузеріңізде жергілікті түрде орындалады. Жоба жеке деректерді немесе телеметрияны жинамайды.',
    copyright: '© 2026 SyncRate. Open Source under Apache-2.0 License.',
    supported_os_title: 'Қолдау көрсетілетін ОЖ:',
    sys_req_title: 'Жүйелік талаптар',
    browsers_title: 'Қолдау көрсетілетін браузерлер',
    browsers_desc: 'Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi (барлығы Chromium негізінде)',
    os_desc: 'Windows 10/11, macOS (соңғы нұсқалары), заманауи Linux дистрибутивтері',
    browser_note: 'Дұрыс жұмыс істеуі үшін браузеріңіз соңғы нұсқаға дейін жаңартылғанына көз жеткізіңіз.',
    release_highlights_title: 'Бұл шығарылымдағы жаңалықтар',
    release_highlights_items: [
      'Аудиттің барлық 17 қатесі түзетілді: бөлшек сандар, құрама белгілер және нақты талдау',
      '164+ фиат және 33+ криптовалютаға ортақ каталог, ЕОБ бағамдары және кері жұптар',
      'Қауіпсіздік күшейтілді (0 осалдық), автотесттер және SHA-256 бақылау сомасы қосылды'
    ],
    release_highlights_link: 'GitHub желісіндегі өзгерістер тарихы'
  },
  de: {
    title: 'SyncRate',
    hero_title: 'Magische Konvertierung mit 1 Klick.',
    hero_desc: 'Konvertieren Sie jede Währung auf einer Website sofort in Ihr Geld, indem Sie Text markieren. 160+ Fiats, Nationalbanken und 33+ Krypto.',
    btn_download: 'Installieren',
    btn_donate_nav: 'Spenden',
    features_title: 'Warum SyncRate?',
    product_desc_title: 'Was ist SyncRate?',
    product_desc_text: 'SyncRate ist eine leistungsstarke Browser-Erweiterung, die das Kopieren von Preisen überflüssig macht. Markieren Sie einfach einen Betrag, und der Gegenwert erscheint sofort neben dem Cursor.',
    enterprise_grade_title: 'Schnell & Präzise',
    enterprise_grade_desc: 'Alle Berechnungen erfolgen lokal mit aktuellen Kursen von Zentralbanken und Börsen.',
    instant_conversion: 'SOFORTIGE KONVERTIERUNG',
    demo_price: 'Preis: 129.99 $',
    demo_result: '≈ 120.50 €',
    feature_1_title: 'Intelligentes Parsing',
    feature_1_desc: 'Erkennt Suffixe wie K, M, B, ausgeschriebene Zahlen und zusammengesetzte Währungssymbole.',
    feature_2_title: 'Banken & Krypto',
    feature_2_desc: 'Integration mit EZB, CBRF, NBU, NBRB und Echtzeitkursen für 33+ Kryptowährungen.',
    feature_3_title: 'Datenschutz zuerst',
    feature_3_desc: 'Keine Datenerfassung oder Tracking-IDs. Alle Berechnungen erfolgen lokal im Browser.',
    opensource_badge: '100% Kostenlos & Open Source',
    opensource_heading: 'Vollständig kostenlos & Open Source',
    opensource_subtext: 'Alle Funktionen der Erweiterung stehen jedem Nutzer dauerhaft kostenlos zur Verfügung.',
    support_badge: 'Freiwillige Unterstützung',
    support_heading: 'Entwicklung unterstützen',
    support_lead: 'SyncRate ist ein komplett kostenloses Open-Source-Projekt.',
    support_body: 'Alle Funktionen bleiben für immer frei verfügbar. Wenn Ihnen die Erweiterung hilft, können Sie die Weiterentwicklung freiwillig unterstützen.',
    support_btn: 'Projekt unterstützen',
    download_heading: 'SyncRate herunterladen',
    download_subtext: 'Laden Sie die Erweiterung aus dem offiziellen GitHub-Repository herunter.',
    download_btn_label: 'Von GitHub laden',
    btn_instructions: 'Installationsanleitung',
    btn_capabilities: 'Funktionen',
    modal_instructions_title: 'Wie installiere ich SyncRate?',
    modal_instructions_subtitle: 'Folgen Sie dieser Schritt-für-Schritt-Anleitung für jeden Chromium-Browser',
    modal_capabilities_title: 'Vollständige Funktionsliste',
    modal_close_label: 'Schließen',
    step_labels: ['Laden', 'Entpacken', 'Erweit.', 'Entw.-Mod.', 'Wählen', 'Fixieren', 'Optionen', 'Fertig'],
    step_prev: 'Zurück',
    step_next: 'Weiter',
    step_summary_title: 'Alle Schritte im Überblick',
    step_ready_label: 'Bereit zum Markieren von Preisen!',
    instruction_step_1: 'Laden Sie das Archiv SyncRate.zip über die Schaltfläche oben herunter.',
    instruction_step_2: 'Entpacken Sie das Archiv in einen dauerhaften Ordner auf Ihrer Festplatte.',
    instruction_step_3: 'Öffnen Sie chrome://extensions in Ihrem Browser.',
    instruction_step_4: 'Aktivieren Sie den „Entwicklermodus“ oben rechts.',
    instruction_step_5: 'Klicken Sie auf „Entpackte Erweiterung laden“ und wählen Sie den entpackten SyncRate-Ordner mit manifest.json (beim vollständigen Repository-Archiv den Unterordner extension).',
    instruction_step_6: 'Fixieren Sie das Symbol in der Symbolleiste für schnellen Zugriff.',
    instruction_step_7: 'Alle Einstellungen (Währung, Sprache, Kursquelle, Dashboard) finden Sie in diesem Menü.',
    instruction_step_8: 'Neue Versionen erscheinen im offiziellen GitHub-Repository unter Releases.',
    feedback_title: 'Feedback',
    feedback_desc: 'Verbesserungsvorschläge oder einen Fehler gefunden? Wir freuen uns auf Ihre Nachricht!',
    btn_feedback: 'Entwickler kontaktieren',
    feedback_modal_title: 'Feedback & Ideen',
    feedback_modal_subtitle: 'Teilen Sie Ihre Erfahrungen, schlagen Sie Funktionen vor oder melden Sie Fehler',
    feedback_rating_label: 'Bewertung',
    feedback_name_label: 'Name (optional)',
    feedback_name_placeholder: 'Max',
    feedback_email_label: 'E-Mail (optional)',
    feedback_message_label: 'Nachricht *',
    feedback_message_placeholder: 'Was gefällt Ihnen, welche Währung fehlt oder welchen Fehler haben Sie gefunden?',
    feedback_cancel: 'Abbrechen',
    feedback_send: 'Absenden',
    feedback_sent_title: 'Vielen Dank für Ihr Feedback!',
    feedback_sent_delivered: 'Ihre Nachricht wurde erfolgreich übermittelt.',
    feedback_sent_github_notice: 'Aus Datenschutzgründen werden keine Nachrichten auf einem Server gespeichert. Senden Sie Ihr Feedback direkt über GitHub Issues.',
    feedback_open_github: 'In GitHub Issues öffnen',
    feedback_error_generic: 'Feedback konnte nicht gesendet werden.',
    feedback_error_network: 'Server nicht erreichbar. Bitte senden Sie Ihr Feedback direkt über GitHub Issues.',
    footer_support_link: 'Projekt unterstützen',
    footer_feedback_link: 'Feedback-Portal',
    update_title: 'Updates',
    update_desc: 'Neue Versionen werden im offiziellen GitHub-Repository unter Releases veröffentlicht.',
    capability_1: '160+ Fiat-Währungen umrechnen',
    capability_2: 'Offizielle Kurse (EZB, CBRF, NBU, NBRB)',
    capability_3: '33+ Kryptowährungen in Echtzeit',
    capability_4: 'Intelligentes Text-Parsing (K, M, B, Wörter)',
    capability_5: 'Anpassbares 4-Slot-Dashboard',
    capability_6: 'Lokales TTL-Caching',
    capability_7: 'Dunkles und helles Design',
    capability_8: 'Unterstützung für 7 Sprachen',
    legal_notice: 'OPEN-SOURCE-LIZENZ (APACHE-2.0)',
    legal_desc: 'SyncRate ist ein freies Open-Source-Projekt unter der Apache-2.0-Lizenz. Alle Berechnungen erfolgen lokal in Ihrem Browser. Es werden keinerlei Telemetrie- oder Tracking-Daten gesammelt.',
    copyright: '© 2026 SyncRate. Open Source under Apache-2.0 License.',
    supported_os_title: 'Unterstützte OS:',
    sys_req_title: 'Systemanforderungen',
    browsers_title: 'Unterstützte Browser',
    browsers_desc: 'Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi (alle Chromium-basierten Browser)',
    os_desc: 'Windows 10/11, macOS (neueste Versionen), moderne Linux-Distributionen',
    browser_note: 'Stellen Sie sicher, dass Ihr Browser auf die neueste Version aktualisiert ist.',
    release_highlights_title: 'Neu in diesem Release',
    release_highlights_items: [
      'Alle 17 Audit-Fehler behoben: Bruchzahlen, zusammengesetzte Symbole und strenge Zahlenprüfung',
      'Einheitlicher Katalog mit 164+ Fiat- und 33+ Kryptowährungen sowie EZB- und Rückwärtskursen',
      'Verbesserte Sicherheit (0 Schwachstellen), automatische Tests und SHA-256-Prüfsummen'
    ],
    release_highlights_link: 'Changelog auf GitHub ansehen'
  },
  uk: {
    title: 'SyncRate',
    btn_download: 'Завантажити',
    btn_donate_nav: 'Підтримати',
    hero_title: 'Миттєва конвертація валют у вашому браузері',
    hero_desc: 'Просто виділіть суму на будь-якому сайті, і SyncRate миттєво покаже еквівалент у вашій валюті. 160+ фіатних валют, Нацбанки та 33+ крипто.',
    features_title: 'Можливості',
    product_desc_title: 'Що таке SyncRate?',
    product_desc_text: 'SyncRate — це потужне розширення для браузера, яке позбавляє необхідності копіювати ціни та відкривати калькулятор. Просто виділіть суму на будь-якому сайті, і еквівалент з’явиться біля курсору.',
    enterprise_grade_title: 'Швидкість і точність',
    enterprise_grade_desc: 'Всі розрахунки виконуються локально з актуальними курсами Нацбанків та бірж.',
    instant_conversion: 'МИТТЄВА КОНВЕРТАЦІЯ',
    demo_price: 'Ціна: 129.99 $',
    demo_result: '≈ 5 432.10 ₴',
    feature_1_title: 'Розумний парсинг',
    feature_1_desc: 'Розпізнає суфікси K, M, B, числа прописом та складені символи валют.',
    feature_2_title: 'Банки та Крипто',
    feature_2_desc: 'Інтеграція з ЄЦБ, ЦБРФ, НБУ, НБРБ та актуальні курси 33+ криптовалют.',
    feature_3_title: 'Приватність перш за все',
    feature_3_desc: 'Ніякого збору даних чи трекерів. Всі розрахунки відбуваються локально у браузері.',
    opensource_badge: '100% Безкоштовно & Open Source',
    opensource_heading: 'Повністю безкоштовно та відкрито',
    opensource_subtext: 'Усі можливості розширення доступні безкоштовно кожному користувачу назавжди.',
    support_badge: 'Добровільна підтримка',
    support_heading: 'Підтримати розробку',
    support_lead: 'SyncRate — повністю безкоштовний Open Source-проєкт.',
    support_body: 'Усі можливості доступні без обмежень і назавжди залишаться безкоштовними. Якщо розширення було корисним, ви можете добровільно підтримати його розвиток.',
    support_btn: 'Підтримати проєкт',
    download_heading: 'Завантажити SyncRate',
    download_subtext: 'Завантажте та встановіть розширення з офіційного репозиторію GitHub.',
    download_btn_label: 'Завантажити з GitHub',
    btn_instructions: 'Інструкція зі встановлення',
    btn_capabilities: 'Можливості',
    modal_instructions_title: 'Як встановити SyncRate?',
    modal_instructions_subtitle: 'Дотримуйтеся покрокового посібника для запуску в будь-якому Chromium-браузері',
    modal_capabilities_title: 'Повний список можливостей',
    modal_close_label: 'Закрити',
    step_labels: ['Завантаж.', 'Розпакув.', 'Вкладка', 'Режим розр.', 'Вибрати', 'Закріпити', 'Налашт.', 'Готово'],
    step_prev: 'Назад',
    step_next: 'Далі',
    step_summary_title: 'Повний список кроків',
    step_ready_label: 'Готово до роботи!',
    instruction_step_1: 'Завантажте архів SyncRate.zip кнопкою вище.',
    instruction_step_2: 'Розпакуйте архів у будь-яку постійну папку на диску.',
    instruction_step_3: 'Відкрийте сторінку розширень у браузері (chrome://extensions).',
    instruction_step_4: 'Увімкніть «Режим розробника» у верхньому правому куті.',
    instruction_step_5: 'Натисніть «Завантажити розпаковане розширення» та виберіть розпаковану папку SyncRate із файлом manifest.json (для архіву всього репозиторію — підпапку extension).',
    instruction_step_6: 'Закріпіть іконку розширення у верхній панелі для швидкого доступу.',
    instruction_step_7: 'Всі налаштування (валюта, мова, джерело курсу, дашборд) знаходяться в цьому меню.',
    instruction_step_8: 'Нові версії публікуються в офіційному репозиторії GitHub у розділі Releases.',
    feedback_title: "Зворотній зв'язок",
    feedback_desc: 'Маєте ідеї щодо покращення або знайшли помилку? Будемо раді відгукам!',
    btn_feedback: 'Написати розробнику',
    feedback_modal_title: "Зворотній зв'язок",
    feedback_modal_subtitle: 'Поділіться враженнями, запропонуйте функцію або повідомте про помилку',
    feedback_rating_label: 'Ваша оцінка',
    feedback_name_label: "Ім'я (опціонально)",
    feedback_name_placeholder: 'Олексій',
    feedback_email_label: 'Email (опціонально)',
    feedback_message_label: 'Повідомлення *',
    feedback_message_placeholder: 'Що сподобалося, яку валюту додати або яку помилку ви помітили?',
    feedback_cancel: 'Скасувати',
    feedback_send: 'Надіслати',
    feedback_sent_title: 'Дякуємо за відгук!',
    feedback_sent_delivered: 'Ваше повідомлення успішно надіслано розробникам.',
    feedback_sent_github_notice: 'Для захисту приватності повідомлення не зберігаються на сервері. Натисніть кнопку нижче, щоб надіслати відгук через GitHub Issues.',
    feedback_open_github: 'Відкрити в GitHub Issues',
    feedback_error_generic: 'Не вдалося надіслати відгук.',
    feedback_error_network: "Немає зв'язку із сервером. Надішліть відгук через GitHub Issues.",
    footer_support_link: 'Підтримати проєкт',
    footer_feedback_link: "Портал зворотного зв'язку",
    update_title: 'Оновлення',
    update_desc: 'Нові версії публікуються в офіційному репозиторії GitHub у розділі Releases.',
    capability_1: 'Миттєва конвертація 160+ фіатних валют',
    capability_2: 'Офіційні курси нацбанків (ЄЦБ, ЦБРФ, НБУ, НБРБ)',
    capability_3: '33+ криптовалют у реальному часі',
    capability_4: 'Розумний парсинг (K, M, B, числа прописом, символи)',
    capability_5: 'Налаштовуваний 4-слотовий дашборд',
    capability_6: 'Локальне TTL-кешування',
    capability_7: 'Темна і світла теми',
    capability_8: 'Підтримка 7 мов інтерфейсу',
    legal_notice: 'ВІДКРИТИЙ ВИХІДНИЙ КОД (APACHE-2.0)',
    legal_desc: 'SyncRate — вільний проєкт із відкритим вихідним кодом за ліцензією Apache-2.0. Усі розрахунки відбуваються локально у вашому браузері. Розширення не збирає персональні дані та не використовує трекінг.',
    copyright: '© 2026 SyncRate. Open Source under Apache-2.0 License.',
    supported_os_title: 'Підтримувані ОС:',
    sys_req_title: 'Системні вимоги',
    browsers_title: 'Підтримувані браузери',
    browsers_desc: 'Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi (всі браузери на базі Chromium)',
    os_desc: 'Windows 10/11, macOS (останні версії), сучасні дистрибутиви Linux',
    browser_note: 'Для коректної роботи переконайтеся, що ваш браузер оновлено до останньої версії.',
    release_highlights_title: 'Що нового у цьому релізі',
    release_highlights_items: [
      'Виправлено всі 17 помилок аудиту: дробові числівники, складені символи та суворий розбір чисел',
      'Єдиний каталог 164+ фіатних і 33+ криптовалют, робочі курси ЄЦБ та зворотні пари банків',
      'Посилено захист (0 вразливостей), додано автотести та контрольну суму SHA-256'
    ],
    release_highlights_link: 'Історія змін на GitHub'
  },
  es: {
    title: 'SyncRate',
    hero_title: 'Magia de conversión en 1 clic.',
    hero_desc: 'Convierte instantáneamente cualquier divisa en una página web a tu moneda al seleccionar el texto. 160+ divisas fiat, Bancos Nacionales y 33+ cripto.',
    demo_price: 'Precio: 129.99 USD',
    demo_result: '≈ 121.50 €',
    btn_download: 'Instalar',
    btn_donate_nav: 'Apoyar',
    features_title: '¿Por qué SyncRate?',
    product_desc_title: '¿Qué es SyncRate?',
    product_desc_text: 'SyncRate es una potente extensión de navegador que elimina la necesidad de copiar precios y abrir una calculadora. Selecciona cualquier importe en cualquier sitio web y el equivalente aparecerá junto al cursor.',
    enterprise_grade_title: 'Rápido y preciso',
    enterprise_grade_desc: 'Todos los cálculos se ejecutan localmente con tasas de bancos centrales y bolsas.',
    instant_conversion: 'CONVERSIÓN INSTANTÁNEA',
    feature_1_title: 'Análisis Inteligente',
    feature_1_desc: 'Reconoce sufijos K, M, B, números escritos y símbolos de moneda compuestos.',
    feature_2_title: 'Bancos y Cripto',
    feature_2_desc: 'Integración con BCE, CBRF, NBU, NBRB y tasas actualizadas de 33+ criptomonedas.',
    feature_3_title: 'Privacidad Primero',
    feature_3_desc: 'Sin recolección de datos ni rastreadores. Todos los cálculos ocurren localmente.',
    opensource_badge: '100% Gratis & Open Source',
    opensource_heading: 'Completamente gratis y de código abierto',
    opensource_subtext: 'Todas las funciones están disponibles gratis para todos los usuarios para siempre.',
    support_badge: 'Apoyo voluntario',
    support_heading: 'Apoyar el desarrollo',
    support_lead: 'SyncRate es un proyecto de código abierto totalmente gratuito.',
    support_body: 'Todas las funciones seguirán siendo gratuitas sin límites. Si la extensión te resulta útil, puedes apoyar voluntariamente su desarrollo.',
    support_btn: 'Apoyar el proyecto',
    download_heading: 'Descargar SyncRate',
    download_subtext: 'Descarga e instala la extensión desde el repositorio oficial de GitHub.',
    download_btn_label: 'Descargar desde GitHub',
    btn_instructions: 'Guía de Instalación',
    btn_capabilities: 'Capacidades',
    modal_instructions_title: '¿Cómo instalar SyncRate?',
    modal_instructions_subtitle: 'Sigue esta guía paso a paso para cargar la extensión en cualquier navegador Chromium',
    modal_capabilities_title: 'Lista Completa de Capacidades',
    modal_close_label: 'Cerrar',
    step_labels: ['Descargar', 'Descomp.', 'Extensiones', 'Modo des.', 'Elegir', 'Fijar', 'Ajustes', 'Listo'],
    step_prev: 'Anterior',
    step_next: 'Siguiente',
    step_summary_title: 'Resumen de todos los pasos',
    step_ready_label: '¡Listo para convertir precios!',
    instruction_step_1: 'Descarga el archivo SyncRate.zip usando el botón de arriba.',
    instruction_step_2: 'Descomprime el archivo en cualquier carpeta permanente de tu disco.',
    instruction_step_3: 'Abre chrome://extensions en tu navegador.',
    instruction_step_4: 'Activa el «Modo de desarrollador» en la esquina superior derecha.',
    instruction_step_5: 'Haz clic en «Cargar descomprimida» y selecciona la carpeta SyncRate extraída donde está manifest.json (si descargaste todo el repositorio, elige la subcarpeta extension).',
    instruction_step_6: 'Fija el icono en la barra superior para un acceso rápido.',
    instruction_step_7: 'Todos los ajustes (moneda, idioma, fuente, panel) están en este menú.',
    instruction_step_8: 'Las nuevas versiones se publican en el repositorio oficial de GitHub en la sección Releases.',
    feedback_title: 'Comentarios',
    feedback_desc: '¿Tienes ideas para mejorar o encontraste un error? ¡Escríbenos!',
    btn_feedback: 'Contactar al desarrollador',
    feedback_modal_title: 'Comentarios e ideas',
    feedback_modal_subtitle: 'Comparte tu opinión, sugiere una función o informa de un error',
    feedback_rating_label: 'Valoración',
    feedback_name_label: 'Nombre (opcional)',
    feedback_name_placeholder: 'Carlos',
    feedback_email_label: 'Email (opcional)',
    feedback_message_label: 'Mensaje *',
    feedback_message_placeholder: '¿Qué te gustó, qué divisa deberíamos añadir o qué error encontraste?',
    feedback_cancel: 'Cancelar',
    feedback_send: 'Enviar',
    feedback_sent_title: '¡Gracias por tus comentarios!',
    feedback_sent_delivered: 'Tu mensaje se envió correctamente al equipo.',
    feedback_sent_github_notice: 'Por privacidad, los mensajes no se almacenan en ningún servidor. Usa el botón de abajo para enviarlo en GitHub Issues.',
    feedback_open_github: 'Abrir en GitHub Issues',
    feedback_error_generic: 'No se pudieron enviar los comentarios.',
    feedback_error_network: 'Error de red. Puedes enviarlo directamente en GitHub Issues.',
    footer_support_link: 'Apoyar el proyecto',
    footer_feedback_link: 'Portal de comentarios',
    update_title: 'Actualizaciones',
    update_desc: 'Las nuevas versiones se publican en el repositorio oficial de GitHub en Releases.',
    capability_1: 'Conversión de más de 160 monedas fiat',
    capability_2: 'Tipos oficiales (BCE, CBRF, NBU, NBRB)',
    capability_3: '33+ criptomonedas en tiempo real',
    capability_4: 'Análisis inteligente (K, M, B, palabras, símbolos)',
    capability_5: 'Panel personalizable de 4 ranuras',
    capability_6: 'Caché local TTL',
    capability_7: 'Temas oscuro y claro',
    capability_8: 'Soporte para 7 idiomas',
    legal_notice: 'LICENCIA DE CÓDIGO ABIERTO (APACHE-2.0)',
    legal_desc: 'SyncRate es un proyecto libre y de código abierto distribuido bajo la Licencia Apache-2.0. Todas las conversiones se realizan localmente en su navegador. Cero telemetría y sin seguimiento de datos personales.',
    copyright: '© 2026 SyncRate. Open Source under Apache-2.0 License.',
    supported_os_title: 'Sistemas operativos compatibles:',
    sys_req_title: 'Requisitos del sistema',
    browsers_title: 'Navegadores compatibles',
    browsers_desc: 'Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi (todos los navegadores basados en Chromium)',
    os_desc: 'Windows 10/11, macOS (últimas versiones), distribuciones de Linux modernas',
    browser_note: 'Para un correcto funcionamiento, asegúrese de que su navegador esté actualizado.',
    release_highlights_title: 'Novedades de esta versión',
    release_highlights_items: [
      '17 correcciones de auditoría: numerales fraccionarios, símbolos compuestos y validación estricta',
      'Catálogo unificado de 164+ monedas fiat y 33+ cripto con tasas oficiales del BCE e inversas',
      'Seguridad reforzada (0 vulnerabilidades), pruebas automáticas y suma SHA-256'
    ],
    release_highlights_link: 'Ver registro de cambios en GitHub'
  }
};

const ConversionAnimation = ({ price, result }: { price: string; result: string }) => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-8">
      <div className="bg-[#0d1117] border border-[#30363d] rounded-2xl p-6 shadow-2xl relative overflow-hidden w-full max-w-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-[#30363d] pb-2">
          <div className="w-3 h-3 rounded-full bg-red-500/50" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
          <div className="w-3 h-3 rounded-full bg-green-500/50" />
        </div>

        <div className="relative text-xl font-medium text-[#c9d1d9] mb-8 py-2">
          {price.split(' ').map((word, i) => {
            const isTarget = word.includes('129.99') || word.includes('$') || word.includes('€') || word.includes('₽') || word.includes('₴');
            return (
              <span key={i} className="relative inline-block mr-2">
                {isTarget ? (
                  <motion.span
                    initial={{ backgroundColor: '#00000000' }}
                    animate={{ backgroundColor: ['#00000000', '#6e40c9', '#6e40c9', '#00000000'] }}
                    transition={{ duration: 4, repeat: Infinity, times: [0, 0.3, 0.8, 1] }}
                    className="px-1 rounded text-white"
                  >
                    {word}
                  </motion.span>
                ) : word}
              </span>
            );
          })}

          <motion.div
            initial={{ x: -30, y: 25, opacity: 0 }}
            animate={{
              x: [-30, 40, 160, 160, -30],
              y: [25, 25, 12, 12, 25],
              opacity: [0, 1, 1, 1, 0]
            }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.12, 0.82, 0.9, 1], ease: 'easeInOut' }}
            className="absolute top-1 left-0 pointer-events-none z-20"
          >
            <motion.div
              animate={{ y: [0, -3, 0], rotate: [0, 2, -2, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <MousePointer2 className="w-5 h-5 text-white fill-white shadow-lg" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 15 }}
            animate={{
              opacity: [0, 0, 1, 1, 0],
              scale: [0.85, 0.85, 1, 1, 0.85],
              y: [15, 15, 0, 0, 15]
            }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.38, 0.46, 0.82, 1], ease: 'easeInOut' }}
            className="absolute left-[140px] top-[45px] z-20 min-w-[120px]"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              className="bg-[#161b22] border border-[#30363d] p-3 rounded-xl shadow-2xl"
            >
              <div className="text-sm font-bold text-[#f0f6fc] mb-1">{result}</div>
              <div className="text-[10px] text-[#8b949e] flex items-center gap-1">
                <span>⚡</span> Live Market
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="space-y-2 opacity-20">
          <div className="h-2 bg-[#30363d] rounded w-3/4" />
          <div className="h-2 bg-[#30363d] rounded w-1/2" />
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [lang, setLang] = useState<Language>('ru');
  const [showInstructions, setShowInstructions] = useState(false);
  const [activeInstructionStep, setActiveInstructionStep] = useState(0);
  const [showCapabilities, setShowCapabilities] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackStars, setFeedbackStars] = useState(5);
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackDelivered, setFeedbackDelivered] = useState(false);
  const [feedbackIssueUrl, setFeedbackIssueUrl] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  const feedbackCloseTimerRef = useRef<number | null>(null);
  const downloadUrl = `${APP_CONFIG.REPOSITORY_URL}/releases/latest/download/SyncRate.zip`;

  const clearFeedbackTimer = useCallback(() => {
    if (feedbackCloseTimerRef.current !== null) {
      window.clearTimeout(feedbackCloseTimerRef.current);
      feedbackCloseTimerRef.current = null;
    }
  }, []);

  const closeFeedbackModal = useCallback(() => {
    clearFeedbackTimer();
    setShowFeedbackModal(false);
    setFeedbackSent(false);
    setFeedbackDelivered(false);
    setFeedbackError('');
    setFeedbackIssueUrl('');
    if (window.location.hash === '#feedback') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [clearFeedbackTimer]);

  const buildLocalIssueUrl = useCallback((name: string, stars: number, text: string) => {
    const title = encodeURIComponent(`[Feedback v${APP_CONFIG.VERSION}] (${stars}/5)${name ? ' ' + name : ''}`.slice(0, 120));
    const body = encodeURIComponent([
      `Rating: ${stars}/5`,
      name ? `From: ${name}` : null,
      '',
      text.trim()
    ].filter((line): line is string => line !== null).join('\n').slice(0, 1800));
    return `${APP_CONFIG.REPOSITORY_URL}/issues/new?title=${title}&body=${body}`;
  }, []);

  useEffect(() => {
    const browserLang = (navigator.language || 'en').split('-')[0];
    if (browserLang === 'ru') setLang('ru');
    else if (browserLang === 'de') setLang('de');
    else if (browserLang === 'uk' || browserLang === 'ua') setLang('uk');
    else if (browserLang === 'zh') setLang('zh');
    else if (browserLang === 'kk') setLang('kk');
    else if (browserLang === 'es') setLang('es');
    else setLang('en');

    if (window.location.hash === '#feedback' || window.location.pathname.startsWith('/feedback')) {
      setShowFeedbackModal(true);
    }
    const onHashChange = () => {
      if (window.location.hash === '#feedback') {
        setShowFeedbackModal(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      clearFeedbackTimer();
    };
  }, [clearFeedbackTimer]);

  // Sync <html lang="..."> with selected UI language
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Close active modal on Escape key
  useEffect(() => {
    if (!showInstructions && !showCapabilities && !showFeedbackModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showFeedbackModal) closeFeedbackModal();
        else if (showInstructions) setShowInstructions(false);
        else if (showCapabilities) setShowCapabilities(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showInstructions, showCapabilities, showFeedbackModal, closeFeedbackModal]);

  const t = translations[lang];

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    clearFeedbackTimer();
    setFeedbackSending(true);
    setFeedbackError('');
    const fallbackUrl = buildLocalIssueUrl(feedbackName.trim(), feedbackStars, feedbackText);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: feedbackName.trim() || undefined,
          email: feedbackEmail.trim() || undefined,
          text: feedbackText.trim(),
          stars: feedbackStars
        })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Static hosting fallback (e.g., GitHub Pages)
        setFeedbackIssueUrl(fallbackUrl);
        setFeedbackDelivered(false);
        setFeedbackSent(true);
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        const safeIssueUrl = (typeof data.issueUrl === 'string' && data.issueUrl.startsWith('https://github.com/'))
          ? data.issueUrl
          : fallbackUrl;
        setFeedbackIssueUrl(safeIssueUrl);
        setFeedbackDelivered(Boolean(data.delivered));
        setFeedbackSent(true);
        if (data.delivered) {
          feedbackCloseTimerRef.current = window.setTimeout(() => {
            setFeedbackText('');
            setFeedbackName('');
            setFeedbackEmail('');
            closeFeedbackModal();
          }, 2200);
        }
      } else {
        setFeedbackError(data.error || t.feedback_error_generic);
      }
    } catch {
      setFeedbackIssueUrl(fallbackUrl);
      setFeedbackDelivered(false);
      setFeedbackSent(true);
    } finally {
      setFeedbackSending(false);
    }
  };

  const stepIcons = [Download, FolderArchive, Chrome, ToggleRight, FolderOpen, Pin, Sliders, RefreshCw];
  const instructionSteps = [
    t.instruction_step_1,
    t.instruction_step_2,
    t.instruction_step_3,
    t.instruction_step_4,
    t.instruction_step_5,
    t.instruction_step_6,
    t.instruction_step_7,
    t.instruction_step_8
  ];

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#f0f6fc] font-sans selection:bg-[#6e40c9]/30 overflow-x-hidden">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-[#6e40c9]/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-[#8957e5]/10 blur-[120px] rounded-full animate-pulse delay-700" />
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#0d1117]/80 backdrop-blur-xl border-b border-[#30363d] px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#6e40c9] to-[#8957e5] rounded-lg flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-white animate-spin-slow" />
            </div>
            <span className="text-xl font-black tracking-tighter">{t.title}</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#6e40c9]/20 text-[#a371f7] border border-[#6e40c9]/30">
              v{APP_CONFIG.VERSION}
            </span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2 bg-[#161b22] border border-[#30363d] rounded-full px-3 py-1 hover:border-[#6e40c9] transition-colors relative group">
              <Languages className="w-4 h-4 text-[#8b949e]" />
              <select
                value={lang}
                aria-label="Language"
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-[#161b22] text-sm font-bold outline-none cursor-pointer pr-4 text-[#f0f6fc] relative z-10 border-none"
                style={{ colorScheme: 'dark' }}
              >
                <option value="ru" className="bg-[#161b22] text-[#f0f6fc]">RU</option>
                <option value="en" className="bg-[#161b22] text-[#f0f6fc]">EN</option>
                <option value="zh" className="bg-[#161b22] text-[#f0f6fc]">ZH</option>
                <option value="kk" className="bg-[#161b22] text-[#f0f6fc]">KK</option>
                <option value="de" className="bg-[#161b22] text-[#f0f6fc]">DE</option>
                <option value="es" className="bg-[#161b22] text-[#f0f6fc]">ES</option>
                <option value="uk" className="bg-[#161b22] text-[#f0f6fc]">UK</option>
              </select>
            </div>
            <a
              href={APP_CONFIG.SUPPORT_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1.5 bg-[#21262d] border border-[#30363d] hover:border-[#8b949e] text-white px-4 py-2 rounded-full text-sm font-bold transition-all cursor-pointer"
            >
              <Heart className="w-4 h-4 text-red-500 fill-red-500" />
              <span>{t.btn_donate_nav}</span>
            </a>
            <button
              type="button"
              onClick={() => document.getElementById('download')?.scrollIntoView({ behavior: 'smooth' })}
              className="hidden md:block bg-[#6e40c9] hover:bg-[#8957e5] text-white px-5 py-2 rounded-full text-sm font-bold transition-all cursor-pointer"
            >
              {t.btn_download}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-24 pb-16 px-6 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl md:text-8xl font-black tracking-tighter mb-8 bg-gradient-to-b from-white to-[#8b949e] bg-clip-text text-transparent leading-tight"
        >
          {t.hero_title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl md:text-2xl text-[#8b949e] max-w-3xl mx-auto leading-relaxed mb-8"
        >
          {t.hero_desc}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-2xl bg-[#161b22]/60 border border-[#30363d] text-sm text-[#8b949e] mb-8 hover:border-[#6e40c9]/40 transition-colors mx-auto"
        >
          <span className="font-semibold text-[#f0f6fc]/80">{t.supported_os_title}</span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 bg-[#0d1117] px-2.5 py-1 rounded-xl border border-[#30363d] text-xs font-bold text-[#c9d1d9]">
              <Monitor className="w-3.5 h-3.5 text-[#51a1fc]" />
              Windows
            </span>
            <span className="flex items-center gap-1 bg-[#0d1117] px-2.5 py-1 rounded-xl border border-[#30363d] text-xs font-bold text-[#c9d1d9]">
              <Laptop className="w-3.5 h-3.5 text-[#a371f7]" />
              macOS
            </span>
            <span className="flex items-center gap-1 bg-[#0d1117] px-2.5 py-1 rounded-xl border border-[#30363d] text-xs font-bold text-[#c9d1d9]">
              <Terminal className="w-3.5 h-3.5 text-[#3fb950]" />
              Linux
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center"
        >
          <button
            type="button"
            onClick={() => document.getElementById('download')?.scrollIntoView({ behavior: 'smooth' })}
            className="w-full md:w-auto bg-white text-black px-8 py-4 rounded-2xl font-black text-lg hover:bg-[#f0f6fc] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {t.btn_download}
            <ChevronRight className="w-5 h-5" />
          </button>
        </motion.div>
      </section>

      {/* Product Description Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-[#30363d]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-black tracking-tight mb-6">{t.product_desc_title}</h2>
            <p className="text-xl text-[#8b949e] leading-relaxed">
              {t.product_desc_text}
            </p>
          </div>
          <div className="relative">
            <div className="aspect-video bg-[#161b22] border border-[#30363d] rounded-3xl overflow-hidden flex items-center justify-center group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#6e40c9]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <ConversionAnimation price={t.demo_price} result={t.demo_result} />
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-black text-[#8b949e] uppercase tracking-[0.3em] opacity-50 group-hover:opacity-100 transition-opacity">
                {t.instant_conversion}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-4xl font-black tracking-tight mb-12 text-center">{t.features_title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-[#161b22] border border-[#30363d] p-10 rounded-[2.5rem] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <MousePointer2 className="w-32 h-32 text-[#6e40c9]" />
            </div>
            <h3 className="text-3xl font-black mb-4">{t.feature_1_title}</h3>
            <p className="text-lg text-[#8b949e] max-w-md">{t.feature_1_desc}</p>
          </div>
          <div className="bg-[#6e40c9]/10 border border-[#6e40c9]/30 p-10 rounded-[2.5rem] flex flex-col justify-between">
            <Coins className="w-12 h-12 text-[#a371f7] mb-8" />
            <div>
              <h3 className="text-2xl font-black mb-2">{t.feature_2_title}</h3>
              <p className="text-[#8b949e]">{t.feature_2_desc}</p>
            </div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] p-10 rounded-[2.5rem] flex flex-col justify-between">
            <ShieldCheck className="w-12 h-12 text-green-500 mb-8" />
            <div>
              <h3 className="text-2xl font-black mb-2">{t.feature_3_title}</h3>
              <p className="text-[#8b949e]">{t.feature_3_desc}</p>
            </div>
          </div>
          <div className="md:col-span-2 bg-[#161b22] border border-[#30363d] p-10 rounded-[2.5rem] flex items-center gap-8">
            <div className="hidden md:flex w-24 h-24 bg-[#0d1117] rounded-3xl items-center justify-center border border-[#30363d]">
              <Landmark className="w-12 h-12 text-[#a371f7]" />
            </div>
            <div>
              <h3 className="text-2xl font-black mb-2">{t.enterprise_grade_title}</h3>
              <p className="text-[#8b949e]">{t.enterprise_grade_desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Open Source Banner Section */}
      <section id="opensource" className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-[#30363d]/50 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-8">
            <ShieldCheck className="w-4 h-4" />
            {t.opensource_badge}
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter leading-tight bg-gradient-to-b from-white to-[#8b949e] bg-clip-text text-transparent">
            {t.opensource_heading}
          </h2>
          <p className="text-xl text-[#8b949e] leading-relaxed max-w-2xl mx-auto mb-12">
            <strong>{t.opensource_subtext}</strong>
          </p>

          <div className="mt-12 p-8 md:p-12 rounded-[2.5rem] bg-[#161b22] border border-[#30363d] relative overflow-hidden text-center max-w-3xl mx-auto shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Heart className="w-32 h-32 text-red-500" />
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold uppercase tracking-wider mb-6">
              <Heart className="w-3.5 h-3.5 fill-red-400 text-red-400" />
              {t.support_badge}
            </div>
            <h3 className="text-2xl md:text-3xl font-black mb-4">
              {t.support_heading}
            </h3>
            <p className="text-[#8b949e] text-base md:text-lg leading-relaxed max-w-2xl mx-auto mb-8 text-justify md:text-center">
              <strong>{t.support_lead}</strong> {t.support_body}
            </p>
            <a
              href={APP_CONFIG.SUPPORT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-red-500 hover:bg-red-600 text-white font-black text-lg transition-all shadow-lg shadow-red-500/20 cursor-pointer hover:scale-[1.02] active:scale-[0.98] relative z-10"
            >
              <Heart className="w-5 h-5 fill-white" />
              {t.support_btn}
            </a>
          </div>
        </div>
      </section>

      {/* Download Section */}
      <section id="download" className="relative z-10 max-w-4xl mx-auto px-6 py-24">
        <div className="bg-[#161b22] border border-[#30363d] rounded-[3rem] p-12 text-center shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Terminal className="w-32 h-32 text-[#6e40c9]" />
          </div>
          <h2 className="text-4xl font-black mb-6">{t.download_heading}</h2>
          <p className="text-[#8b949e] text-lg mb-12 max-w-xl mx-auto leading-relaxed">
            {t.download_subtext}
          </p>

          <div className="flex items-center justify-center gap-6 mt-8 max-w-md mx-auto">
            <a
              href={downloadUrl}
              className="flex items-center justify-center gap-3 px-8 py-5 rounded-2xl bg-[#6e40c9] text-white font-black hover:bg-[#8957e5] transition-all w-full cursor-pointer shadow-lg shadow-[#6e40c9]/20 active:scale-[0.98] relative z-10 animate-pulse hover:animate-none"
            >
              <Download className="w-6 h-6 text-white" />
              <div className="text-left">
                <div className="text-xs text-purple-200 font-bold uppercase tracking-wider">GitHub Releases · v{APP_CONFIG.VERSION}</div>
                <div className="text-sm font-black">{t.download_btn_label}</div>
              </div>
            </a>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-4 relative z-10">
            <button
              type="button"
              onClick={() => setShowInstructions(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#161b22] border border-[#30363d] hover:border-[#6e40c9] transition-all text-sm font-bold cursor-pointer"
            >
              <FileCode className="w-4 h-4 text-[#6e40c9]" />
              {t.btn_instructions}
            </button>
            <button
              type="button"
              onClick={() => setShowCapabilities(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#161b22] border border-[#30363d] hover:border-[#6e40c9] transition-all text-sm font-bold cursor-pointer"
            >
              <Layout className="w-4 h-4 text-[#6e40c9]" />
              {t.btn_capabilities}
            </button>
          </div>

          <div className="mt-10 max-w-2xl mx-auto text-left bg-[#0d1117]/70 border border-[#30363d] rounded-2xl p-6 relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#6e40c9]/20 text-[#a371f7] border border-[#6e40c9]/30">
                  v{APP_CONFIG.VERSION}
                </span>
                <span className="text-sm font-bold text-[#f0f6fc]">{t.release_highlights_title}</span>
              </div>
              <span className="text-xs text-[#8b949e] font-mono">{APP_CONFIG.RELEASE_DATE}</span>
            </div>
            <ul className="space-y-2.5 text-sm text-[#c9d1d9]">
              {t.release_highlights_items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#3fb950] mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <a
              href={`${APP_CONFIG.REPOSITORY_URL}/blob/main/CHANGELOG.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-4 text-xs font-bold text-[#a371f7] hover:text-[#c9b3ff] transition-colors"
            >
              {t.release_highlights_link}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Modals */}
      <AnimatePresence>
        {showInstructions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-instructions-heading"
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#0d1117]/90 backdrop-blur-sm"
            onClick={() => setShowInstructions(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#161b22] border border-[#30363d] rounded-[2.5rem] p-8 md:p-12 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 id="modal-instructions-heading" className="text-2xl md:text-3xl font-black tracking-tight text-[#f0f6fc]">
                    {t.modal_instructions_title}
                  </h3>
                  <p className="text-sm text-[#8b949e] mt-1">
                    {t.modal_instructions_subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInstructions(false)}
                  className="p-2 -mr-2 rounded-xl text-[#8b949e] hover:text-white hover:bg-[#30363d]/40 transition-all cursor-pointer"
                  aria-label={t.modal_close_label}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Progress Indicator Tabs */}
              <div className="mb-6 bg-[#0d1117] p-3 rounded-2xl border border-[#30363d]/80">
                <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 scrollbar-none">
                  {t.step_labels.map((label, idx) => {
                    const IconComp = stepIcons[idx];
                    const isActive = activeInstructionStep === idx;
                    const isCompleted = idx < activeInstructionStep;
                    return (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setActiveInstructionStep(idx)}
                        className={`flex-1 min-w-[70px] flex flex-col items-center py-2 px-1.5 rounded-xl transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#6e40c9] text-white shadow-lg shadow-[#6e40c9]/30 font-bold scale-105'
                            : isCompleted
                              ? 'text-[#58a6ff] hover:bg-[#161b22]'
                              : 'text-[#8b949e] hover:bg-[#161b22] hover:text-[#c9d1d9]'
                        }`}
                      >
                        <div className="flex items-center justify-center w-6 h-6 mb-1">
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-[#3fb950]" />
                          ) : (
                            <IconComp className="w-4 h-4" />
                          )}
                        </div>
                        <span className="text-[10px] tracking-tight truncate w-full text-center leading-tight">
                          {idx + 1}. {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Step Visual Showcase Card */}
              <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-[#0d1117] border border-[#6e40c9]/40 relative overflow-hidden shadow-xl">
                <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#6e40c9]/10 rounded-full blur-2xl pointer-events-none" />

                <div className="mb-5 rounded-xl bg-[#161b22] border border-[#30363d] p-4 flex flex-col items-center justify-center min-h-[140px] text-center relative overflow-hidden">
                  {activeInstructionStep === 0 && (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-[#6e40c9]/20 border border-[#6e40c9]/40 flex items-center justify-center text-[#a371f7]">
                        <Download className="w-6 h-6 animate-bounce" />
                      </div>
                      <div className="text-xs font-mono px-3 py-1 bg-[#0d1117] rounded-lg border border-[#30363d] text-[#58a6ff]">
                        SyncRate.zip ({APP_CONFIG.VERSION})
                      </div>
                    </div>
                  )}

                  {activeInstructionStep === 1 && (
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-[#0d1117] rounded-xl border border-[#30363d] text-[#8b949e] text-center">
                        <FolderArchive className="w-7 h-7 mx-auto mb-1 text-[#e3b341]" />
                        <span className="text-[10px] block font-mono">SyncRate.zip</span>
                      </div>
                      <ArrowRight className="w-5 h-5 text-[#8b949e]" />
                      <div className="p-3 bg-[#0d1117] rounded-xl border border-[#3fb950]/50 text-center shadow-lg">
                        <FolderOpen className="w-7 h-7 mx-auto mb-1 text-[#3fb950]" />
                        <span className="text-[10px] block font-mono font-bold text-[#f0f6fc]">SyncRate/manifest.json</span>
                      </div>
                    </div>
                  )}

                  {activeInstructionStep === 2 && (
                    <div className="w-full max-w-sm">
                      <div className="flex items-center gap-2 px-3 py-2 bg-[#0d1117] rounded-lg border border-[#30363d] text-left">
                        <Chrome className="w-4 h-4 text-[#58a6ff]" />
                        <span className="text-xs font-mono text-[#f0f6fc] select-all">chrome://extensions/</span>
                      </div>
                    </div>
                  )}

                  {activeInstructionStep === 3 && (
                    <div className="flex items-center gap-3 bg-[#0d1117] px-4 py-3 rounded-xl border border-[#30363d]">
                      <span className="text-xs text-[#c9d1d9] font-medium">Developer mode</span>
                      <div className="w-10 h-5 bg-[#6e40c9] rounded-full p-0.5 flex justify-end shadow-inner">
                        <div className="w-4 h-4 bg-white rounded-full shadow" />
                      </div>
                    </div>
                  )}

                  {activeInstructionStep === 4 && (
                    <div className="flex flex-col items-center gap-2">
                      <div className="px-4 py-2 bg-[#21262d] border border-[#58a6ff]/50 rounded-xl text-xs font-bold text-[#58a6ff] flex items-center gap-2 shadow">
                        <FolderOpen className="w-4 h-4" />
                        Load unpacked
                      </div>
                      <span className="text-[11px] text-[#3fb950] font-mono">
                        SyncRate.zip → .../SyncRate/manifest.json
                      </span>
                    </div>
                  )}

                  {activeInstructionStep === 5 && (
                    <div className="flex items-center gap-3 bg-[#0d1117] px-4 py-2.5 rounded-xl border border-[#30363d]">
                      <Pin className="w-5 h-5 text-[#e3b341] fill-[#e3b341]/30 rotate-45" />
                      <span className="text-xs text-[#c9d1d9]">SyncRate</span>
                      <span className="px-2 py-0.5 bg-[#6e40c9]/30 text-[#a371f7] text-[10px] rounded font-bold">v{APP_CONFIG.VERSION}</span>
                    </div>
                  )}

                  {activeInstructionStep === 6 && (
                    <div className="flex items-center gap-4 text-xs font-mono text-[#8b949e]">
                      <span className="px-2 py-1 bg-[#0d1117] rounded border border-[#30363d] text-[#f0f6fc]">RUB / USD / EUR</span>
                      <span className="px-2 py-1 bg-[#0d1117] rounded border border-[#30363d] text-[#f0f6fc]">ECB / CBRF / NBU / NBRB</span>
                    </div>
                  )}

                  {activeInstructionStep === 7 && (
                    <div className="flex items-center gap-2 text-xs text-[#3fb950] font-medium">
                      <CheckCircle2 className="w-5 h-5 text-[#3fb950]" />
                      <span>{t.step_ready_label}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-[#6e40c9] flex items-center justify-center font-black text-base text-white shadow-lg shadow-[#6e40c9]/40">
                    {activeInstructionStep + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-base text-[#f0f6fc] font-medium leading-relaxed">
                      {instructionSteps[activeInstructionStep]}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#30363d]/60">
                  <button
                    type="button"
                    onClick={() => setActiveInstructionStep((prev) => Math.max(0, prev - 1))}
                    disabled={activeInstructionStep === 0}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeInstructionStep === 0
                        ? 'opacity-40 cursor-not-allowed text-[#8b949e]'
                        : 'bg-[#161b22] text-[#c9d1d9] hover:bg-[#21262d] hover:text-white border border-[#30363d]'
                    }`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {t.step_prev}
                  </button>

                  <div className="text-xs text-[#8b949e] font-mono">
                    {activeInstructionStep + 1} / 8
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveInstructionStep((prev) => Math.min(7, prev + 1))}
                    disabled={activeInstructionStep === 7}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeInstructionStep === 7
                        ? 'opacity-40 cursor-not-allowed text-[#8b949e]'
                        : 'bg-[#6e40c9] text-white hover:bg-[#7e4fdb] shadow-md shadow-[#6e40c9]/30'
                    }`}
                  >
                    {t.step_next}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#8b949e] uppercase tracking-wider mb-2">
                  {t.step_summary_title}
                </h4>
                {instructionSteps.map((step, i) => {
                  const isCurrent = activeInstructionStep === i;
                  return (
                    <div
                      key={i}
                      onClick={() => setActiveInstructionStep(i)}
                      className={`flex gap-3.5 p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#6e40c9]/10 border-[#6e40c9]/50 shadow-sm'
                          : 'bg-[#0d1117] border-[#30363d] hover:border-[#6e40c9]/30'
                      }`}
                    >
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        isCurrent
                          ? 'bg-[#6e40c9] text-white'
                          : i < activeInstructionStep
                            ? 'bg-[#3fb950]/20 text-[#3fb950]'
                            : 'bg-[#21262d] text-[#8b949e]'
                      }`}>
                        {i < activeInstructionStep ? '✓' : i + 1}
                      </div>
                      <p className={`text-xs sm:text-sm leading-relaxed ${
                        isCurrent ? 'text-white font-medium' : 'text-[#8b949e]'
                      }`}>
                        {step}
                      </p>
                    </div>
                  );
                })}

                <div className="mt-8 border-t border-[#30363d]/80 pt-8">
                  <h4 className="text-xl font-bold mb-5 text-[#f0f6fc] flex items-center gap-2.5">
                    <Cpu className="w-5 h-5 text-[#a371f7]" />
                    {t.sys_req_title}
                  </h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-5 rounded-2xl bg-[#0d1117] border border-[#30363d] items-start hover:border-[#6e40c9]/30 transition-colors">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#f0f6fc]/90">
                        <Chrome className="w-4 h-4 text-[#51a1fc]" />
                        {t.browsers_title}
                      </div>
                      <div className="sm:col-span-2 text-sm text-[#8b949e] leading-relaxed">
                        {t.browsers_desc}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-5 rounded-2xl bg-[#0d1117] border border-[#30363d] items-start hover:border-[#6e40c9]/30 transition-colors">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#f0f6fc]/90">
                        <Monitor className="w-4 h-4 text-[#a371f7]" />
                        {t.supported_os_title.replace(':', '')}
                      </div>
                      <div className="sm:col-span-2 text-sm text-[#8b949e] leading-relaxed">
                        {t.os_desc}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 p-4 rounded-xl bg-[#6e40c9]/5 border border-[#6e40c9]/15 flex items-start gap-3">
                    <Info className="w-4 h-4 text-[#a371f7] flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-[#8b949e] font-medium leading-relaxed">
                      {t.browser_note}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showCapabilities && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-capabilities-heading"
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#0d1117]/90 backdrop-blur-sm"
            onClick={() => setShowCapabilities(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#161b22] border border-[#30363d] rounded-[2.5rem] p-8 md:p-12 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-8">
                <h3 id="modal-capabilities-heading" className="text-3xl font-black tracking-tight">
                  {t.modal_capabilities_title}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCapabilities(false)}
                  className="p-2 rounded-xl text-[#8b949e] hover:text-white hover:bg-[#30363d]/40 transition-colors cursor-pointer"
                  aria-label={t.modal_close_label}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  t.capability_1, t.capability_2, t.capability_3, t.capability_4,
                  t.capability_5, t.capability_6, t.capability_7, t.capability_8
                ].map((cap, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-[#0d1117] border border-[#30363d] flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-[#c9d1d9] font-medium">{cap}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {showFeedbackModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-feedback-heading"
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#0d1117]/90 backdrop-blur-sm"
            onClick={closeFeedbackModal}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#161b22] border border-[#30363d] rounded-[2.5rem] p-8 md:p-10 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6e40c9]/10 border border-[#6e40c9]/30 text-[#a371f7] text-xs font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    SyncRate Community
                  </div>
                  <h3 id="modal-feedback-heading" className="text-2xl md:text-3xl font-black tracking-tight text-[#f0f6fc]">
                    {t.feedback_modal_title}
                  </h3>
                  <p className="text-sm text-[#8b949e] mt-1">
                    {t.feedback_modal_subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeFeedbackModal}
                  className="text-[#8b949e] hover:text-white transition-colors p-2 rounded-xl hover:bg-[#30363d] cursor-pointer"
                  aria-label={t.modal_close_label}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {feedbackSent ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-4 text-green-400">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">
                    {t.feedback_sent_title}
                  </h4>
                  <p className="text-sm text-[#8b949e] max-w-sm mx-auto mb-6">
                    {feedbackDelivered ? t.feedback_sent_delivered : t.feedback_sent_github_notice}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {!feedbackDelivered && feedbackIssueUrl && (
                      <a
                        href={feedbackIssueUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6e40c9] hover:bg-[#8957e5] text-white font-bold text-sm transition-all"
                      >
                        <ExternalLink className="w-4 h-4" />
                        {t.feedback_open_github}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={closeFeedbackModal}
                      className="px-6 py-2.5 rounded-xl bg-[#21262d] hover:bg-[#30363d] text-white font-bold text-sm transition-all cursor-pointer"
                    >
                      {t.modal_close_label}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  {feedbackError && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {feedbackError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#8b949e] uppercase tracking-wider mb-1.5">
                      {t.feedback_rating_label}
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          aria-label={`${star} / 5`}
                          aria-pressed={star <= feedbackStars}
                          onClick={() => setFeedbackStars(star)}
                          className="p-1 hover:scale-110 transition-transform focus:outline-none cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= feedbackStars
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-[#30363d]'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs text-[#8b949e] ml-2 font-mono">
                        {feedbackStars}/5
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#8b949e] uppercase tracking-wider mb-1.5">
                        {t.feedback_name_label}
                      </label>
                      <input
                        type="text"
                        maxLength={100}
                        value={feedbackName}
                        onChange={(e) => setFeedbackName(e.target.value)}
                        placeholder={t.feedback_name_placeholder}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#0d1117] border border-[#30363d] focus:border-[#6e40c9] text-sm text-[#f0f6fc] placeholder-[#484f58] outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#8b949e] uppercase tracking-wider mb-1.5">
                        {t.feedback_email_label}
                      </label>
                      <input
                        type="email"
                        maxLength={120}
                        value={feedbackEmail}
                        onChange={(e) => setFeedbackEmail(e.target.value)}
                        placeholder="alex@example.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#0d1117] border border-[#30363d] focus:border-[#6e40c9] text-sm text-[#f0f6fc] placeholder-[#484f58] outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#8b949e] uppercase tracking-wider mb-1.5">
                      {t.feedback_message_label}
                    </label>
                    <textarea
                      required
                      rows={4}
                      maxLength={2000}
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder={t.feedback_message_placeholder}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0d1117] border border-[#30363d] focus:border-[#6e40c9] text-sm text-[#f0f6fc] placeholder-[#484f58] outline-none transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeFeedbackModal}
                      className="px-5 py-2.5 rounded-xl bg-[#21262d] hover:bg-[#30363d] text-sm font-bold text-[#c9d1d9] transition-all cursor-pointer"
                    >
                      {t.feedback_cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={feedbackSending || !feedbackText.trim()}
                      className="px-6 py-2.5 rounded-xl bg-[#6e40c9] hover:bg-[#8957e5] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold text-white transition-all flex items-center gap-2 shadow-lg shadow-[#6e40c9]/20 cursor-pointer"
                    >
                      {feedbackSending && <RefreshCw className="w-4 h-4 animate-spin" />}
                      {t.feedback_send}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback & Updates Section */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="p-10 rounded-[2.5rem] bg-[#161b22] border border-[#30363d] flex flex-col justify-between"
            >
              <div>
                <h2 className="text-4xl font-black mb-4 tracking-tight">{t.feedback_title}</h2>
                <p className="text-[#8b949e] text-lg leading-relaxed mb-8">
                  {t.feedback_desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFeedbackModal(true)}
                className="inline-flex items-center justify-center gap-3 bg-white text-black px-8 py-4 rounded-2xl font-black text-lg hover:bg-[#c9d1d9] transition-all active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-6 h-6" />
                {t.btn_feedback}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="p-10 rounded-[2.5rem] bg-[#6e40c9]/5 border border-[#6e40c9]/20 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-4xl font-black mb-4 tracking-tight">{t.update_title}</h2>
                <p className="text-[#8b949e] text-lg leading-relaxed mb-8">
                  {t.update_desc}
                </p>
              </div>
              <a
                href={`${APP_CONFIG.REPOSITORY_URL}/releases`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 text-[#a371f7] hover:text-white transition-colors font-black text-lg"
              >
                <RefreshCw className="w-6 h-6 animate-spin-slow" />
                SyncRate v{APP_CONFIG.VERSION}
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 mt-24 pt-12 pb-24 border-t border-[#30363d] text-center px-6">
        <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-[#6e40c9]/5 border border-[#6e40c9]/20 mb-12">
          <h4 className="text-[#a371f7] font-bold flex items-center justify-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5" />
            {t.legal_notice}
          </h4>
          <p className="text-sm text-[#8b949e] leading-relaxed text-justify">
            {t.legal_desc}
          </p>
        </div>
        <div className="mt-8 mb-4 flex justify-center gap-6 text-sm text-[#8b949e]">
          <a
            href={APP_CONFIG.SUPPORT_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors underline decoration-red-500 cursor-pointer flex items-center gap-1"
          >
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            {t.footer_support_link}
          </a>
          <span>•</span>
          <button
            type="button"
            onClick={() => setShowFeedbackModal(true)}
            className="hover:text-white transition-colors underline decoration-[#6e40c9] cursor-pointer"
          >
            {t.footer_feedback_link}
          </button>
        </div>
        <p className="text-sm text-[#8b949e] font-medium">
          {t.copyright}
        </p>
      </footer>
    </div>
  );
}
