// Language Manager - Complete Working Version
const LanguageManager = {
    currentLanguage: 'en',
    translations: {},
    rtlLanguages: ['ar', 'he', 'fa', 'ur'],
    
    // Available languages with flags (70+ languages)
    availableLanguages: [
        { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', dir: 'ltr' },
        { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', dir: 'ltr' },
        { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', dir: 'ltr' },
        { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
        { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', dir: 'ltr' },
        { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', dir: 'ltr' },
        { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', dir: 'ltr' },
        { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', dir: 'ltr' },
        { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', dir: 'ltr' },
        { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', dir: 'ltr' },
        { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', dir: 'ltr' },
        { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
        { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', dir: 'ltr' },
        { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', dir: 'ltr' },
        { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇹🇿', dir: 'ltr' },
        { code: 'zu', name: 'Zulu', nativeName: 'isiZulu', flag: '🇿🇦', dir: 'ltr' },
        { code: 'xh', name: 'Xhosa', nativeName: 'isiXhosa', flag: '🇿🇦', dir: 'ltr' },
        { code: 'st', name: 'Sesotho', nativeName: 'Sesotho', flag: '🇱🇸', dir: 'ltr' },
        { code: 'tn', name: 'Tswana', nativeName: 'Setswana', flag: '🇧🇼', dir: 'ltr' },
        { code: 'ny', name: 'Chichewa', nativeName: 'Chichewa', flag: '🇲🇼', dir: 'ltr' },
        { code: 'sn', name: 'Shona', nativeName: 'chiShona', flag: '🇿🇼', dir: 'ltr' },
        { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', flag: '🇳🇬', dir: 'ltr' },
        { code: 'ig', name: 'Igbo', nativeName: 'Igbo', flag: '🇳🇬', dir: 'ltr' },
        { code: 'ha', name: 'Hausa', nativeName: 'Hausa', flag: '🇳🇬', dir: 'ltr' },
        { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹', dir: 'ltr' },
        { code: 'so', name: 'Somali', nativeName: 'Soomaali', flag: '🇸🇴', dir: 'ltr' },
        { code: 'rw', name: 'Kinyarwanda', nativeName: 'Kinyarwanda', flag: '🇷🇼', dir: 'ltr' },
        { code: 'mg', name: 'Malagasy', nativeName: 'Malagasy', flag: '🇲🇬', dir: 'ltr' },
        { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', dir: 'ltr' },
        { code: 'cs', name: 'Czech', nativeName: 'Čeština', flag: '🇨🇿', dir: 'ltr' },
        { code: 'sk', name: 'Slovak', nativeName: 'Slovenčina', flag: '🇸🇰', dir: 'ltr' },
        { code: 'hu', name: 'Hungarian', nativeName: 'Magyar', flag: '🇭🇺', dir: 'ltr' },
        { code: 'ro', name: 'Romanian', nativeName: 'Română', flag: '🇷🇴', dir: 'ltr' },
        { code: 'bg', name: 'Bulgarian', nativeName: 'Български', flag: '🇧🇬', dir: 'ltr' },
        { code: 'sr', name: 'Serbian', nativeName: 'Српски', flag: '🇷🇸', dir: 'ltr' },
        { code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', flag: '🇭🇷', dir: 'ltr' },
        { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', dir: 'ltr' },
        { code: 'he', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', dir: 'rtl' },
        { code: 'sv', name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', dir: 'ltr' },
        { code: 'da', name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰', dir: 'ltr' },
        { code: 'no', name: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴', dir: 'ltr' },
        { code: 'fi', name: 'Finnish', nativeName: 'Suomi', flag: '🇫🇮', dir: 'ltr' },
        { code: 'is', name: 'Icelandic', nativeName: 'Íslenska', flag: '🇮🇸', dir: 'ltr' },
        { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', flag: '🇿🇦', dir: 'ltr' },
        { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', dir: 'ltr' },
        { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭', dir: 'ltr' },
        { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', dir: 'ltr' },
        { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾', dir: 'ltr' },
        { code: 'fil', name: 'Filipino', nativeName: 'Filipino', flag: '🇵🇭', dir: 'ltr' },
        { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
        { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', dir: 'ltr' }
    ],
    
    // Initialize language manager
    init() {
        // Load saved language preference
        const savedLanguage = localStorage.getItem('ifms_language');
        if (savedLanguage && this.availableLanguages.some(l => l.code === savedLanguage)) {
            this.currentLanguage = savedLanguage;
        } else {
            // Auto-detect browser language
            const browserLang = navigator.language.split('-')[0];
            if (this.availableLanguages.some(l => l.code === browserLang)) {
                this.currentLanguage = browserLang;
            }
        }
        
        // Load translations
        this.loadTranslations(this.currentLanguage);
        
        // Update all elements with data-i18n
        this.updatePageContent();
        
        // Setup language selector in settings page if it exists
        this.setupLanguageSelector();
    },
    
    // Load translations for a language
    async loadTranslations(langCode) {
        try {
            // Check if translations are already loaded
            if (this.translations[langCode]) {
                this.currentLanguage = langCode;
                localStorage.setItem('ifms_language', langCode);
                this.updatePageContent();
                this.applyRTL();
                return;
            }
            
            // Try to load from languages folder
            const response = await fetch(`languages/${langCode}.json`);
            if (response.ok) {
                const translations = await response.json();
                this.translations[langCode] = translations;
                this.currentLanguage = langCode;
                localStorage.setItem('ifms_language', langCode);
                this.updatePageContent();
                this.applyRTL();
            } else {
                // Fallback to embedded translations
                this.loadEmbeddedTranslations(langCode);
            }
        } catch (error) {
            console.error(`Failed to load language ${langCode}:`, error);
            // Use embedded translations as fallback
            this.loadEmbeddedTranslations(langCode);
        }
    },
    
    // Load embedded translations (fallback)
    loadEmbeddedTranslations(langCode) {
        const embeddedTranslations = {
            en: {
                "settings_title": "Settings",
                "language_preferences": "Language Preferences",
                "select_language": "Select Language",
                "theme_color": "Theme Color",
                "display_mode": "Display Mode",
                "light_mode": "Light Mode",
                "dark_mode": "Dark Mode",
                "auto_mode": "Auto (System)",
                "currency_preferences": "Currency Preferences",
                "select_currency": "Select Currency",
                "save_settings": "Save Settings",
                "reset_default": "Reset to Default"
            },
            es: {
                "settings_title": "Configuración",
                "language_preferences": "Preferencias de Idioma",
                "select_language": "Seleccionar Idioma",
                "theme_color": "Color del Tema",
                "display_mode": "Modo de Pantalla",
                "light_mode": "Modo Claro",
                "dark_mode": "Modo Oscuro",
                "auto_mode": "Auto (Sistema)",
                "currency_preferences": "Preferencias de Moneda",
                "select_currency": "Seleccionar Moneda",
                "save_settings": "Guardar Configuración",
                "reset_default": "Restablecer"
            },
            fr: {
                "settings_title": "Paramètres",
                "language_preferences": "Préférences de langue",
                "select_language": "Choisir la langue",
                "theme_color": "Couleur du thème",
                "display_mode": "Mode d'affichage",
                "light_mode": "Mode Clair",
                "dark_mode": "Mode Sombre",
                "auto_mode": "Auto (Système)",
                "currency_preferences": "Préférences de devise",
                "select_currency": "Choisir la devise",
                "save_settings": "Enregistrer",
                "reset_default": "Réinitialiser"
            },
            zh: {
                "settings_title": "设置",
                "language_preferences": "语言偏好",
                "select_language": "选择语言",
                "theme_color": "主题颜色",
                "display_mode": "显示模式",
                "light_mode": "亮色模式",
                "dark_mode": "暗色模式",
                "auto_mode": "自动",
                "currency_preferences": "货币偏好",
                "select_currency": "选择货币",
                "save_settings": "保存设置",
                "reset_default": "重置默认"
            },
            ar: {
                "settings_title": "الإعدادات",
                "language_preferences": "تفضيلات اللغة",
                "select_language": "اختر اللغة",
                "theme_color": "لون المظهر",
                "display_mode": "وضع العرض",
                "light_mode": "الوضع الفاتح",
                "dark_mode": "الوضع الداكن",
                "auto_mode": "تلقائي",
                "currency_preferences": "تفضيلات العملة",
                "select_currency": "اختر العملة",
                "save_settings": "حفظ الإعدادات",
                "reset_default": "إعادة تعيين"
            }
        };
        
        this.translations[langCode] = embeddedTranslations[langCode] || embeddedTranslations.en;
        this.currentLanguage = langCode;
        localStorage.setItem('ifms_language', langCode);
        this.updatePageContent();
        this.applyRTL();
    },
    
    // Apply RTL (Right-to-Left) styling
    applyRTL() {
        const isRTL = this.rtlLanguages.includes(this.currentLanguage);
        const html = document.documentElement;
        
        if (isRTL) {
            html.setAttribute('dir', 'rtl');
            html.style.direction = 'rtl';
            
            // Add RTL styles if not present
            if (!document.getElementById('rtl-styles')) {
                const style = document.createElement('style');
                style.id = 'rtl-styles';
                style.textContent = `
                    body { text-align: right; }
                    .nav-item i { margin-left: 12px; margin-right: 0; }
                    .sidebar { text-align: right; }
                    .kpi-card, .form-card, .chart-card { text-align: right; }
                    input, textarea, select { text-align: right; }
                `;
                document.head.appendChild(style);
            }
        } else {
            html.removeAttribute('dir');
            html.style.direction = 'ltr';
            const rtlStyle = document.getElementById('rtl-styles');
            if (rtlStyle) rtlStyle.remove();
        }
    },
    
    // Update all text on the page
    updatePageContent() {
        // Update elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);
            
            if (translation !== key) {
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    if (element.getAttribute('placeholder') !== null && !element.getAttribute('data-placeholder-i18n')) {
                        // Don't override user input
                    } else {
                        element.placeholder = translation;
                    }
                } else if (element.tagName === 'SELECT') {
                    // For select options, update selected option's text
                    const selectedOption = element.options[element.selectedIndex];
                    if (selectedOption && selectedOption.getAttribute('data-i18n')) {
                        selectedOption.text = translation;
                    }
                } else {
                    element.innerHTML = translation;
                }
            }
        });
        
        // Update placeholder-i18n
        document.querySelectorAll('[data-placeholder-i18n]').forEach(element => {
            const key = element.getAttribute('data-placeholder-i18n');
            element.placeholder = this.t(key);
        });
        
        // Update title
        document.title = `IFMS - ${this.t('app_subtitle') || 'Intelligent Finance'}`;
        
        // Update settings page language selector if it exists
        this.updateLanguageSelectorDisplay();
    },
    
    // Translate a key
    t(key, params = {}) {
        const translations = this.translations[this.currentLanguage] || this.translations.en || {};
        let text = translations[key];
        
        if (!text) {
            // Try to find in English as fallback
            const enTranslations = this.translations.en || {};
            text = enTranslations[key];
            if (!text) {
                return key;
            }
        }
        
        // Replace parameters
        for (const [param, value] of Object.entries(params)) {
            text = text.replace(new RegExp(`{{${param}}}`, 'g'), value);
        }
        
        return text;
    },
    
    // Setup language selector on settings page
    setupLanguageSelector() {
        // Only run on settings page
        const languageList = document.getElementById('languageList');
        if (!languageList) return;
        
        this.renderLanguageList();
        
        // Setup search
        const searchInput = document.getElementById('languageSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.renderLanguageList(e.target.value);
            });
        }
    },
    
    // Render language list in settings page
    renderLanguageList(searchTerm = '') {
        const container = document.getElementById('languageList');
        if (!container) return;
        
        let filteredLanguages = this.availableLanguages;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filteredLanguages = this.availableLanguages.filter(lang => 
                lang.name.toLowerCase().includes(term) || 
                lang.nativeName.toLowerCase().includes(term) ||
                lang.code.includes(term)
            );
        }
        
        container.innerHTML = filteredLanguages.map(lang => `
            <div class="language-option ${this.currentLanguage === lang.code ? 'selected' : ''}" 
                 data-lang="${lang.code}"
                 onclick="LanguageManager.changeLanguage('${lang.code}')">
                <span class="language-flag">${lang.flag}</span>
                <div class="language-info">
                    <div class="language-name">${lang.name}</div>
                    <div class="language-native">${lang.nativeName}</div>
                </div>
            </div>
        `).join('');
        
        this.updateLanguageSelectorDisplay();
    },
    
    // Update language selector display
    updateLanguageSelectorDisplay() {
        const currentLang = this.availableLanguages.find(l => l.code === this.currentLanguage);
        if (currentLang) {
            const flagSpan = document.getElementById('currentLanguageFlag');
            const nameSpan = document.getElementById('currentLanguageName');
            if (flagSpan) flagSpan.textContent = currentLang.flag;
            if (nameSpan) nameSpan.textContent = currentLang.name;
            
            // Show/hide RTL note
            const rtlNote = document.getElementById('rtlNote');
            if (rtlNote) {
                rtlNote.style.display = currentLang.dir === 'rtl' ? 'flex' : 'none';
            }
        }
    },
    
    // Change language
    async changeLanguage(langCode) {
        if (langCode === this.currentLanguage) return;
        await this.loadTranslations(langCode);
        this.renderLanguageList();
    },
    
    // Get current language info
    getCurrentLanguage() {
        return this.availableLanguages.find(l => l.code === this.currentLanguage);
    },
    
    // Get all available languages
    getAvailableLanguages() {
        return this.availableLanguages;
    }
};

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => LanguageManager.init());
} else {
    LanguageManager.init();
}

// Make available globally
window.LanguageManager = LanguageManager;
window.t = (key, params) => LanguageManager.t(key, params);