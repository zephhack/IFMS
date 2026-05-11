// dashboard.js - Complete Working Version

// ============================================================
// UNIQUE CONSTANTS
// ============================================================
const DASH_USERS_KEY = 'ifms_users';
const DASH_SESSION_KEY = 'ifms_session';

const DASH_RATES = {
    USD: 1, EUR: 0.92, GBP: 0.79, ZMW: 26.5, ZAR: 18.5,
    NGN: 1480, KES: 130, JPY: 150, CNY: 7.2, INR: 83,
    CAD: 1.37, AUD: 1.52, BRL: 5.1, MXN: 17.2
};

const DASH_CURRENCIES = [
    { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", flag: "🇿🇲" },
    { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" },
    { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺" },
    { code: "GBP", symbol: "£", name: "British Pound", flag: "🇬🇧" },
    { code: "ZAR", symbol: "R", name: "South African Rand", flag: "🇿🇦" },
    { code: "NGN", symbol: "₦", name: "Nigerian Naira", flag: "🇳🇬" },
    { code: "KES", symbol: "KSh", name: "Kenyan Shilling", flag: "🇰🇪" }
];

let dashCategoryChart = null;
let dashTrendChart = null;

// ============================================================
// USER FUNCTIONS
// ============================================================
function dashGetUser() {
    const session = JSON.parse(localStorage.getItem(DASH_SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(DASH_USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function dashSaveUser(user) {
    let users = JSON.parse(localStorage.getItem(DASH_USERS_KEY) || '[]');
    users = users.map(u => u.email === user.email ? user : u);
    localStorage.setItem(DASH_USERS_KEY, JSON.stringify(users));
}

function dashConvert(amount, fromCurr, toCurr) {
    if (!amount || amount === 0) return 0;
    const fromRate = DASH_RATES[fromCurr] || 1;
    const toRate = DASH_RATES[toCurr] || 1;
    return (amount / fromRate) * toRate;
}

function dashGetCurrency() {
    const user = dashGetUser();
    if (!user) return { code: "ZMW", symbol: "ZK", flag: "🇿🇲" };
    if (user.selectedCurrency) return user.selectedCurrency;
    if (user.preferredCurrency) {
        const found = DASH_CURRENCIES.find(c => c.code === user.preferredCurrency);
        if (found) return found;
    }
    return { code: "ZMW", symbol: "ZK", flag: "🇿🇲" };
}

function dashGetSymbol() { return dashGetCurrency().symbol; }
function dashGetCode() { return dashGetCurrency().code; }

// ============================================================
// CALCULATIONS
// ============================================================
function dashGetSalary() {
    const user = dashGetUser();
    if (!user) return 0;
    return dashConvert(user.salary || 0, user.salaryCurrency || 'ZMW', dashGetCode());
}

function dashGetExpenses() {
    const user = dashGetUser();
    if (!user) return 0;
    const code = dashGetCode();
    let total = 0;
    for (const t of (user.transactions || [])) {
        if (t.category !== 'Savings') {
            total += dashConvert(t.amount, t.currency || 'ZMW', code);
        }
    }
    return total;
}

function dashGetSavings() {
    const user = dashGetUser();
    if (!user) return 0;
    const code = dashGetCode();
    let total = 0;
    for (const t of (user.transactions || [])) {
        if (t.category === 'Savings') {
            total += dashConvert(t.amount, t.currency || 'ZMW', code);
        }
    }
    return total;
}

function dashGetRemaining() {
    return dashGetSalary() - dashGetExpenses() - dashGetSavings();
}

// ============================================================
// UPDATE DISPLAYS
// ============================================================
function dashUpdateKPI() {
    const salary = dashGetSalary();
    const expenses = dashGetExpenses();
    const savings = dashGetSavings();
    const remaining = dashGetRemaining();
    const currency = dashGetCurrency();
    const symbol = currency.symbol;
    const code = currency.code;
    
    console.log('Dashboard:', { salary, expenses, savings, remaining, code });
    
    const incomeEl = document.getElementById('kpiIncome');
    const expensesEl = document.getElementById('kpiExpenses');
    const savingsEl = document.getElementById('kpiSavings');
    const remainingEl = document.getElementById('kpiRemaining');
    const codeSpan = document.getElementById('displayCurrencyCode');
    const symbolSpan = document.getElementById('displayCurrencySymbol');
    const welcome = document.getElementById('welcomeMessage');
    const user = dashGetUser();
    
    if (incomeEl) incomeEl.innerHTML = `${symbol}${salary.toFixed(2)}`;
    if (expensesEl) expensesEl.innerHTML = `${symbol}${expenses.toFixed(2)}`;
    if (savingsEl) {
        savingsEl.innerHTML = `${symbol}${savings.toFixed(2)}`;
        savingsEl.className = 'kpi-value positive';
    }
    if (remainingEl) {
        remainingEl.innerHTML = `${symbol}${remaining.toFixed(2)}`;
        remainingEl.className = `kpi-value ${remaining < 0 ? 'negative' : 'positive'}`;
    }
    if (codeSpan) codeSpan.textContent = code;
    if (symbolSpan) symbolSpan.textContent = `(${symbol})`;
    if (welcome && user?.fullName) {
        welcome.innerHTML = `Welcome back, ${user.fullName}! <span style="background: var(--primary); padding: 2px 8px; border-radius: 20px; font-size: 12px;">${currency.flag} ${code} (${symbol}) | Income: ${symbol}${salary.toFixed(2)}</span>`;
    }
}

function dashUpdateCategoryChart() {
    const user = dashGetUser();
    if (!user) return;
    
    const cats = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare'];
    const code = dashGetCode();
    const data = cats.map(cat => {
        let total = 0;
        for (const t of (user.transactions || [])) {
            if (t.category === cat) total += dashConvert(t.amount, t.currency || 'ZMW', code);
        }
        return total;
    });
    
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;
    if (dashCategoryChart) dashCategoryChart.destroy();
    
    dashCategoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: cats, datasets: [{ data: data, backgroundColor: ['#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4'], borderWidth: 0 }] },
        options: { responsive: true, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${dashGetSymbol()}${ctx.raw.toFixed(2)}` } } } }
    });
}

function dashUpdateTrendChart() {
    const user = dashGetUser();
    if (!user) return;
    
    const code = dashGetCode();
    const monthly = {};
    for (const t of (user.transactions || [])) {
        if (t.category !== 'Savings') {
            const month = t.date.substring(0, 7);
            monthly[month] = (monthly[month] || 0) + dashConvert(t.amount, t.currency || 'ZMW', code);
        }
    }
    
    const months = Object.keys(monthly).sort().slice(-6);
    const amounts = months.map(m => monthly[m]);
    const ctx = document.getElementById('trendChart');
    if (!ctx) return;
    if (dashTrendChart) dashTrendChart.destroy();
    
    dashTrendChart = new Chart(ctx, {
        type: 'line',
        data: { labels: months, datasets: [{ label: `Monthly Spending (${code})`, data: amounts, borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.1)', tension: 0.4, fill: true, pointBackgroundColor: '#6366f1', pointBorderColor: 'white' }] },
        options: { responsive: true, plugins: { tooltip: { callbacks: { label: (ctx) => `Spent: ${dashGetSymbol()}${ctx.raw.toFixed(2)}` } } } }
    });
}

function dashUpdateRecent() {
    const user = dashGetUser();
    const container = document.getElementById('recentTransactions');
    if (!container) return;
    
    const recent = (user.transactions || []).slice(-5).reverse();
    const symbol = dashGetSymbol();
    const code = dashGetCode();
    
    if (recent.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-receipt"></i><p>No transactions yet.</p></div>';
        return;
    }
    
    container.innerHTML = recent.map(t => {
        const amt = dashConvert(t.amount, t.currency || 'ZMW', code);
        const isNeg = t.category !== 'Savings';
        return `<div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border);">
            <div><div style="font-weight:500;">${escapeHtml(t.description)}</div><div style="font-size:11px;color:var(--gray-500);">${t.date}</div></div>
            <div style="font-weight:700;${isNeg ? 'color:#ef4444' : 'color:#10b981'}">${isNeg ? '-' : '+'}${symbol}${amt.toFixed(2)} ${code}</div>
        </div>`;
    }).join('');
}

function dashUpdateAlerts() {
    const user = dashGetUser();
    const container = document.getElementById('budgetAlertContent');
    if (!container) return;
    
    const budgets = user.budgets || {};
    const symbol = dashGetSymbol();
    const code = dashGetCode();
    const alerts = [];
    const cats = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare'];
    
    for (const cat of cats) {
        const budget = budgets[`budget${cat}`] || 0;
        if (budget > 0) {
            let spent = 0;
            for (const t of (user.transactions || [])) {
                if (t.category === cat) spent += dashConvert(t.amount, t.currency || 'ZMW', code);
            }
            const pct = (spent / budget) * 100;
            if (pct >= 100) alerts.push({ cat, level: 'danger', msg: `Exceeded by ${symbol}${(spent - budget).toFixed(2)}` });
            else if (pct >= 90) alerts.push({ cat, level: 'warning', msg: `${pct.toFixed(0)}% used` });
        }
    }
    
    if (alerts.length === 0) {
        container.innerHTML = '<div class="no-alerts"><i class="fas fa-check-circle"></i><p>All budgets on track! 🎉</p></div>';
    } else {
        container.innerHTML = alerts.map(a => `<div style="padding:16px;border-radius:12px;margin-bottom:12px;background:${a.level === 'danger' ? '#fef2f2' : '#fffbeb'};border-left:4px solid ${a.level === 'danger' ? '#ef4444' : '#f59e0b'}">
            <div style="display:flex;justify-content:space-between;"><strong>${a.cat}</strong><span style="color:${a.level === 'danger' ? '#ef4444' : '#f59e0b'}">${a.level === 'danger' ? '⚠️ EXCEEDED' : '⚠️ WARNING'}</span></div>
            <div style="font-size:13px;margin-top:5px;">${a.msg}</div>
        </div>`).join('');
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m] || m));
}

function dashRefreshAll() {
    console.log('Refreshing dashboard...');
    dashUpdateKPI();
    dashUpdateCategoryChart();
    dashUpdateTrendChart();
    dashUpdateRecent();
    dashUpdateAlerts();
}

// ============================================================
// EVENT LISTENERS
// ============================================================
window.addEventListener('currencyChanged', function(e) {
    console.log('Currency changed:', e.detail);
    const user = dashGetUser();
    if (user && e.detail) {
        user.selectedCurrency = { code: e.detail.code, symbol: e.detail.symbol, flag: e.detail.flag || '🇿🇲' };
        user.preferredCurrency = e.detail.code;
        dashSaveUser(user);
    }
    dashRefreshAll();
});

window.addEventListener('storage', function(e) {
    if (e.key === DASH_USERS_KEY || e.key === 'ifms_currency_changed') dashRefreshAll();
});

// ============================================================
// INITIALIZE
// ============================================================
function dashInit() {
    const user = dashGetUser();
    if (!user) { window.location.href = 'login.html'; return; }
    console.log('Dashboard ready for:', user.email);
    dashRefreshAll();
    setInterval(dashRefreshAll, 30000);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', dashInit);
} else {
    dashInit();
}