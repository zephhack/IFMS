// settings.js - Complete Working Version

// ============================================================
// SAFE CONSTANT DECLARATIONS
// ============================================================
const STORAGE_USERS_KEY = 'ifms_users';
const STORAGE_SESSION_KEY = 'ifms_session';
const STORAGE_SETTINGS_KEY = 'ifms_settings';

// Exchange rates for currency preview
const PREVIEW_RATES = {
    ZMW: 26.5, USD: 1, EUR: 0.92, GBP: 0.79, ZAR: 18.5,
    NGN: 1480, KES: 130, JPY: 150, CNY: 7.2, INR: 83,
    CAD: 1.37, AUD: 1.52, BRL: 5.1, MXN: 17.2, SGD: 1.35,
    CHF: 0.91, SEK: 10.8, NOK: 10.9, DKK: 6.9, PLN: 4.0,
    THB: 36.5, VND: 25400, IDR: 15800, MYR: 4.7, PHP: 56.5,
    PKR: 278, BDT: 117
};

const CURRENCY_INFO = {
    ZMW: { symbol: "ZK", name: "Zambian Kwacha", flag: "🇿🇲" },
    USD: { symbol: "$", name: "US Dollar", flag: "🇺🇸" },
    EUR: { symbol: "€", name: "Euro", flag: "🇪🇺" },
    GBP: { symbol: "£", name: "British Pound", flag: "🇬🇧" },
    ZAR: { symbol: "R", name: "South African Rand", flag: "🇿🇦" },
    NGN: { symbol: "₦", name: "Nigerian Naira", flag: "🇳🇬" },
    KES: { symbol: "KSh", name: "Kenyan Shilling", flag: "🇰🇪" },
    JPY: { symbol: "¥", name: "Japanese Yen", flag: "🇯🇵" },
    CNY: { symbol: "¥", name: "Chinese Yuan", flag: "🇨🇳" },
    INR: { symbol: "₹", name: "Indian Rupee", flag: "🇮🇳" },
    CAD: { symbol: "C$", name: "Canadian Dollar", flag: "🇨🇦" },
    AUD: { symbol: "A$", name: "Australian Dollar", flag: "🇦🇺" },
    BRL: { symbol: "R$", name: "Brazilian Real", flag: "🇧🇷" },
    MXN: { symbol: "$", name: "Mexican Peso", flag: "🇲🇽" },
    SGD: { symbol: "S$", name: "Singapore Dollar", flag: "🇸🇬" },
    CHF: { symbol: "Fr", name: "Swiss Franc", flag: "🇨🇭" },
    SEK: { symbol: "kr", name: "Swedish Krona", flag: "🇸🇪" },
    NOK: { symbol: "kr", name: "Norwegian Krone", flag: "🇳🇴" },
    DKK: { symbol: "kr", name: "Danish Krone", flag: "🇩🇰" },
    PLN: { symbol: "zł", name: "Polish Złoty", flag: "🇵🇱" },
    THB: { symbol: "฿", name: "Thai Baht", flag: "🇹🇭" },
    VND: { symbol: "₫", name: "Vietnamese Dong", flag: "🇻🇳" },
    IDR: { symbol: "Rp", name: "Indonesian Rupiah", flag: "🇮🇩" },
    MYR: { symbol: "RM", name: "Malaysian Ringgit", flag: "🇲🇾" },
    PHP: { symbol: "₱", name: "Philippine Peso", flag: "🇵🇭" },
    PKR: { symbol: "₨", name: "Pakistani Rupee", flag: "🇵🇰" },
    BDT: { symbol: "৳", name: "Bangladeshi Taka", flag: "🇧🇩" }
};

// ============================================================
// USER FUNCTIONS
// ============================================================

function getSettingsUser() {
    const session = JSON.parse(localStorage.getItem(STORAGE_SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function saveSettingsUser(user) {
    let users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
    users = users.map(u => u.email === user.email ? user : u);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

function showSettingsNotification(message, type) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; padding: 12px 24px;
        border-radius: 40px; background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white; z-index: 10000;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// ============================================================
// CURRENCY FUNCTIONS
// ============================================================

function updateCurrencyPreview() {
    const select = document.getElementById('currencySelect');
    if (!select) return;
    
    const selected = select.value;
    const info = CURRENCY_INFO[selected] || CURRENCY_INFO.ZMW;
    const rate = PREVIEW_RATES[selected] || 26.5;
    
    const previewSymbol = document.getElementById('previewSymbol');
    const previewCode = document.getElementById('previewCode');
    const previewRate = document.getElementById('previewRate');
    const previewRateCode = document.getElementById('previewRateCode');
    const previewSample = document.getElementById('previewSampleIncome');
    
    if (previewSymbol) previewSymbol.textContent = info.symbol;
    if (previewCode) previewCode.textContent = selected;
    if (previewRate) previewRate.textContent = rate.toFixed(2);
    if (previewRateCode) previewRateCode.textContent = selected;
    if (previewSample) previewSample.innerHTML = `${info.symbol} 5,000.00`;
}

function saveCurrencySettings() {
    const select = document.getElementById('currencySelect');
    if (!select) return;
    
    const selected = select.value;
    const user = getSettingsUser();
    
    if (!user) {
        showSettingsNotification('Please login first', 'error');
        return;
    }
    
    const info = CURRENCY_INFO[selected] || CURRENCY_INFO.ZMW;
    
    user.preferredCurrency = selected;
    user.selectedCurrency = {
        code: selected,
        symbol: info.symbol,
        name: info.name,
        flag: info.flag
    };
    
    saveSettingsUser(user);
    
    // Broadcast currency change
    const eventData = { code: selected, symbol: info.symbol, flag: info.flag };
    localStorage.setItem('ifms_currency_changed', JSON.stringify(eventData));
    window.dispatchEvent(new CustomEvent('currencyChanged', { detail: eventData }));
    
    showSettingsNotification(`Currency changed to ${selected} (${info.symbol})`, 'success');
    
    setTimeout(() => {
        if (confirm('Currency changed. Refresh to see updates?')) location.reload();
    }, 500);
}

// ============================================================
// THEME FUNCTIONS
// ============================================================

function applyTheme(color) {
    const themes = {
        purple: { primary: '#6366f1', secondary: '#8b5cf6' },
        blue: { primary: '#3b82f6', secondary: '#2dd4bf' },
        green: { primary: '#10b981', secondary: '#34d399' },
        orange: { primary: '#f59e0b', secondary: '#f97316' },
        red: { primary: '#ef4444', secondary: '#f43f5e' },
        pink: { primary: '#ec4899', secondary: '#f472b6' }
    };
    
    const theme = themes[color] || themes.purple;
    document.documentElement.style.setProperty('--primary', theme.primary);
    document.documentElement.style.setProperty('--secondary', theme.secondary);
    
    document.querySelectorAll('.color-option').forEach(opt => {
        opt.classList.toggle('active', opt.dataset.color === color);
    });
    
    localStorage.setItem('ifms_theme_color', color);
}

function applyDisplayMode(mode) {
    const body = document.body;
    
    if (mode === 'dark') {
        body.classList.add('dark-mode');
    } else if (mode === 'light') {
        body.classList.remove('dark-mode');
    } else if (mode === 'auto') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        body.classList.toggle('dark-mode', isDark);
    }
    
    document.querySelectorAll('input[name="theme"]').forEach(radio => {
        radio.checked = radio.value === mode;
    });
    
    localStorage.setItem('ifms_display_mode', mode);
}

// ============================================================
// LOAD SETTINGS
// ============================================================

function loadAllSettings() {
    const user = getSettingsUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    
    // Load currency
    const savedCurrency = user.preferredCurrency || user.selectedCurrency?.code || 'ZMW';
    const currencySelect = document.getElementById('currencySelect');
    if (currencySelect) {
        currencySelect.value = savedCurrency;
        updateCurrencyPreview();
    }
    
    // Load theme
    const savedTheme = localStorage.getItem('ifms_theme_color') || 'purple';
    applyTheme(savedTheme);
    
    // Load display mode
    const savedMode = localStorage.getItem('ifms_display_mode') || 'light';
    applyDisplayMode(savedMode);
    
    // Load notification settings
    const settings = JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || '{}');
    const userSettings = settings[user.email] || {};
    
    const budgetAlerts = document.getElementById('budgetAlerts');
    const weeklyReports = document.getElementById('weeklyReports');
    const goalReminders = document.getElementById('goalReminders');
    
    if (budgetAlerts) budgetAlerts.checked = userSettings.budgetAlerts !== false;
    if (weeklyReports) weeklyReports.checked = userSettings.weeklyReports || false;
    if (goalReminders) goalReminders.checked = userSettings.goalReminders !== false;
    
    // Load language display
    const savedLang = localStorage.getItem('ifms_language') || 'en';
    const langNames = { en: 'English', es: 'Español', fr: 'Français', zh: '中文', ar: 'العربية' };
    const langFlags = { en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', zh: '🇨🇳', ar: '🇸🇦' };
    
    const flagSpan = document.getElementById('currentLanguageFlag');
    const nameSpan = document.getElementById('currentLanguageName');
    if (flagSpan) flagSpan.textContent = langFlags[savedLang] || '🌐';
    if (nameSpan) nameSpan.textContent = langNames[savedLang] || 'English';
}

function saveNotificationSettings() {
    const user = getSettingsUser();
    if (!user) return;
    
    const budgetAlerts = document.getElementById('budgetAlerts')?.checked || false;
    const weeklyReports = document.getElementById('weeklyReports')?.checked || false;
    const goalReminders = document.getElementById('goalReminders')?.checked || false;
    
    const settings = JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || '{}');
    settings[user.email] = {
        budgetAlerts, weeklyReports, goalReminders
    };
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
}

// ============================================================
// INITIALIZE
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    loadAllSettings();
    
    // Currency events
    const currencySelect = document.getElementById('currencySelect');
    if (currencySelect) {
        currencySelect.addEventListener('change', updateCurrencyPreview);
    }
    
    const saveCurrencyBtn = document.getElementById('saveCurrencyBtn');
    if (saveCurrencyBtn) {
        saveCurrencyBtn.addEventListener('click', saveCurrencySettings);
    }
    
    // Theme events
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', function() {
            const color = this.dataset.color;
            applyTheme(color);
            saveSettingsUser(getSettingsUser()); // Save to user if needed
            showSettingsNotification('Theme updated', 'success');
        });
    });
    
    // Display mode events
    document.querySelectorAll('input[name="theme"]').forEach(radio => {
        radio.addEventListener('change', function(e) {
            if (e.target.checked) {
                applyDisplayMode(e.target.value);
                showSettingsNotification('Display mode updated', 'success');
            }
        });
    });
    
    // Notification events
    const budgetAlerts = document.getElementById('budgetAlerts');
    const weeklyReports = document.getElementById('weeklyReports');
    const goalReminders = document.getElementById('goalReminders');
    
    if (budgetAlerts) budgetAlerts.addEventListener('change', saveNotificationSettings);
    if (weeklyReports) weeklyReports.addEventListener('change', saveNotificationSettings);
    if (goalReminders) goalReminders.addEventListener('change', saveNotificationSettings);
    
    // Reset theme button
    const resetThemeBtn = document.getElementById('resetThemeBtn');
    if (resetThemeBtn) {
        resetThemeBtn.addEventListener('click', function() {
            applyTheme('purple');
            showSettingsNotification('Theme reset to default', 'success');
        });
    }
    
    // Test notification button
    const testBtn = document.getElementById('testNotificationBtn');
    if (testBtn) {
        testBtn.addEventListener('click', function() {
            if (Notification.permission === 'granted') {
                new Notification('IFMS Test', { body: 'Notifications are working!' });
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission();
            } else {
                alert('Notifications are blocked. Please enable in browser settings.');
            }
        });
    }
    
    // Push notification settings
    const enablePush = document.getElementById('enablePushNotifications');
    const enableBudgetAlerts = document.getElementById('enableBudgetAlertsPush');
    
    if (enablePush) {
        enablePush.addEventListener('change', function(e) {
            if (e.target.checked && Notification.permission !== 'granted') {
                Notification.requestPermission();
            }
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem(STORAGE_SESSION_KEY);
            window.location.href = 'login.html';
        });
    }
});