const i18n = {
    currentLang: localStorage.getItem('lang') || 'en',
    translations: {},

    async init() {
        await this.loadTranslations(this.currentLang);
        this.applyTranslations();
        this.updateSwitcherUI();
    },

    async loadTranslations(lang) {
        try {
            const response = await fetch(`locales/${lang}.json`);
            this.translations = await response.json();
            this.currentLang = lang;
            localStorage.setItem('lang', lang);
        } catch (error) {
            console.error('Failed to load translations:', error);
        }
    },

    applyTranslations() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (this.translations[key]) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = this.translations[key];
                } else {
                    el.innerHTML = this.translations[key];
                }
            }
        });
        document.documentElement.lang = this.currentLang === 'km' ? 'km' : 'en-US';
    },

    async switchLang(lang) {
        await this.loadTranslations(lang);
        this.applyTranslations();
        this.updateSwitcherUI();
        // 触发自定义事件，通知模板重新应用翻译
        document.dispatchEvent(new CustomEvent('langChanged', { detail: { lang } }));
    },

    updateSwitcherUI() {
        const enSwitchers = document.querySelectorAll('.cpel-switcher__lang a[lang="en-US"]');
        const kmSwitchers = document.querySelectorAll('.cpel-switcher__lang a[lang="th"], .cpel-switcher__lang a[lang="km"]');
        
        const currentCode = document.querySelector('.cpel-switcher__code');
        if (currentCode) {
            currentCode.textContent = this.currentLang.toUpperCase();
        }

        // 更新切换器中的链接和文本
        kmSwitchers.forEach(link => {
            link.setAttribute('lang', 'km');
            link.setAttribute('hreflang', 'km');
            const codeSpan = link.querySelector('.cpel-switcher__code');
            if (codeSpan) codeSpan.textContent = 'KM';
            const flagImg = link.querySelector('.cpel-switcher__flag img');
            if (flagImg) {
                // 这里可以替换为高棉国旗的 SVG 或图片，暂时保留或使用占位符
                flagImg.alt = 'Khmer';
            }
        });
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    i18n.init();
});

// 监听模板加载完成的事件，重新应用翻译
document.addEventListener('templateLoaded', () => {
    i18n.applyTranslations();
    i18n.updateSwitcherUI();
});
