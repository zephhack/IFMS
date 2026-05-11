const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

// Exchange rates (same as transactions page)
const exchangeRates = {
    USD: 1, EUR: 0.92, GBP: 0.79, ZMW: 26.5, ZAR: 18.5,
    NGN: 1480, KES: 130, JPY: 150, CNY: 7.2, INR: 83,
    CAD: 1.37, AUD: 1.52, BRL: 5.1, MXN: 17.2, SGD: 1.35,
    HKD: 7.82, KRW: 1350, RUB: 92, TRY: 32.5, AED: 3.67,
    SAR: 3.75, CHF: 0.91, SEK: 10.8, NOK: 10.9, DKK: 6.9,
    PLN: 4.0, THB: 36.5, VND: 25400, IDR: 15800, MYR: 4.7,
    PHP: 56.5, PKR: 278, BDT: 117
};

const worldCurrencies = [
    { code: "USD", symbol: "$", name: "US Dollar", country: "United States", flag: "🇺🇸" },
    { code: "EUR", symbol: "€", name: "Euro", country: "European Union", flag: "🇪🇺" },
    { code: "GBP", symbol: "£", name: "British Pound", country: "United Kingdom", flag: "🇬🇧" },
    { code: "JPY", symbol: "¥", name: "Japanese Yen", country: "Japan", flag: "🇯🇵" },
    { code: "CNY", symbol: "¥", name: "Chinese Yuan", country: "China", flag: "🇨🇳" },
    { code: "INR", symbol: "₹", name: "Indian Rupee", country: "India", flag: "🇮🇳" },
    { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", country: "Zambia", flag: "🇿🇲" },
    { code: "ZAR", symbol: "R", name: "South African Rand", country: "South Africa", flag: "🇿🇦" },
    { code: "NGN", symbol: "₦", name: "Nigerian Naira", country: "Nigeria", flag: "🇳🇬" },
    { code: "KES", symbol: "KSh", name: "Kenyan Shilling", country: "Kenya", flag: "🇰🇪" },
    { code: "CAD", symbol: "C$", name: "Canadian Dollar", country: "Canada", flag: "🇨🇦" },
    { code: "AUD", symbol: "A$", name: "Australian Dollar", country: "Australia", flag: "🇦🇺" }
];

function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function saveUser(user) {
    let users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    users = users.map(u => u.email === user.email ? user : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function convertCurrency(amount, fromCurrency, toCurrency) {
    if (!amount || amount === 0) return 0;
    const fromRate = exchangeRates[fromCurrency] || 1;
    const toRate = exchangeRates[toCurrency] || 1;
    const amountInUSD = amount / fromRate;
    return amountInUSD * toRate;
}

function getUserCurrency() {
    const user = getCurrentUser();
    if (!user) return { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" };
    if (user.preferredCurrency) {
        const savedCurrency = worldCurrencies.find(c => c.code === user.preferredCurrency);
        if (savedCurrency) return savedCurrency;
    }
    if (user.selectedCurrency) return user.selectedCurrency;
    return { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" };
}

function getCurrencySymbol() { return getUserCurrency().symbol; }
function getCurrencyCode() { return getUserCurrency().code; }

// Convert salary/income to selected currency
function getConvertedSalary() {
    const user = getCurrentUser();
    if (!user) return 0;
    const salary = user.salary || 0;
    const userCurrency = getUserCurrency().code;
    // Salary is typically stored in USD, convert to selected currency
    return convertCurrency(salary, 'USD', userCurrency);
}

function calculateTotalExpenses(user) {
    const userCurrency = getUserCurrency().code;
    let total = 0;
    for (const t of (user.transactions || [])) {
        if (t.category !== 'Savings') {
            const txCurrency = t.currency || 'USD';
            const converted = convertCurrency(t.amount, txCurrency, userCurrency);
            total += converted;
        }
    }
    return total;
}

function calculateTotalSavings(user) {
    const userCurrency = getUserCurrency().code;
    let total = 0;
    for (const t of (user.transactions || [])) {
        if (t.category === 'Savings') {
            const txCurrency = t.currency || 'USD';
            const converted = convertCurrency(t.amount, txCurrency, userCurrency);
            total += converted;
        }
    }
    return total;
}

function calculateCategorySpending(user, category) {
    const userCurrency = getUserCurrency().code;
    let total = 0;
    for (const t of (user.transactions || [])) {
        if (t.category === category) {
            const txCurrency = t.currency || 'USD';
            const converted = convertCurrency(t.amount, txCurrency, userCurrency);
            total += converted;
        }
    }
    return total;
}

function updateCurrencyBadge() {
    const currency = getUserCurrency();
    const codeElem = document.getElementById('displayCurrencyCode');
    const symbolElem = document.getElementById('displayCurrencySymbol');
    const welcomeMsg = document.getElementById('welcomeMessage');
    const user = getCurrentUser();
    
    if (codeElem) codeElem.textContent = currency.code;
    if (symbolElem) symbolElem.textContent = `(${currency.symbol})`;
    
    if (welcomeMsg && user?.fullName) {
        const convertedSalary = getConvertedSalary();
        const currencyFlag = currency.flag || '💰';
        welcomeMsg.innerHTML = `Welcome back, ${user.fullName}! <span style="background: var(--primary); padding: 2px 8px; border-radius: 20px; font-size: 12px;">${currencyFlag} ${currency.code} (${currency.symbol}) | Income: ${currency.symbol}${convertedSalary.toFixed(2)}</span>`;
    }
}

function updateKPICards() {
    const user = getCurrentUser();
    if (!user) return;
    
    const totalExpenses = calculateTotalExpenses(user);
    const totalSavings = calculateTotalSavings(user);
    const convertedSalary = getConvertedSalary();  // ← CONVERTED INCOME
    const remaining = convertedSalary - totalExpenses;
    const savingsRate = convertedSalary > 0 ? ((totalSavings / convertedSalary) * 100).toFixed(1) : 0;
    const currency = getUserCurrency();
    const symbol = currency.symbol;
    const code = currency.code;
    
    const kpiGrid = document.getElementById('kpiGrid');
    if (kpiGrid) {
        kpiGrid.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-title"><i class="fas fa-dollar-sign"></i> Monthly Income</div>
                <div class="kpi-value">${symbol}${convertedSalary.toFixed(2)}</div>
                <div class="kpi-sub">${code}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-title"><i class="fas fa-chart-line"></i> Total Expenses</div>
                <div class="kpi-value">${symbol}${totalExpenses.toFixed(2)}</div>
                <div class="kpi-sub">${code} (${convertedSalary > 0 ? ((totalExpenses/convertedSalary)*100).toFixed(0) : 0}% of income)</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-title"><i class="fas fa-piggy-bank"></i> Total Savings</div>
                <div class="kpi-value positive">${symbol}${totalSavings.toFixed(2)}</div>
                <div class="kpi-sub">${code} (${savingsRate}% savings rate)</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-title"><i class="fas fa-percent"></i> Remaining Balance</div>
                <div class="kpi-value ${remaining < 0 ? 'negative' : 'positive'}">${symbol}${remaining.toFixed(2)}</div>
                <div class="kpi-sub">${code} after expenses</div>
            </div>
        `;
    }
    updateCurrencyBadge();
}

function initCategoryChart() {
    const user = getCurrentUser();
    const categories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare'];
    const spending = categories.map(cat => calculateCategorySpending(user, cat));
    const currency = getUserCurrency();
    const symbol = currency.symbol;
    const code = currency.code;
    
    const ctx = document.getElementById('categoryChart');
    if (ctx) {
        if (window.categoryChartInstance) window.categoryChartInstance.destroy();
        window.categoryChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: spending,
                    backgroundColor: ['#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4'],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 12 } } },
                    tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${symbol}${ctx.raw.toFixed(2)} ${code}` } }
                }
            }
        });
    }
}

function initTrendChart() {
    const user = getCurrentUser();
    const userCurrency = getUserCurrency().code;
    const monthlyData = {};
    
    for (const t of (user.transactions || [])) {
        if (t.category !== 'Savings') {
            const month = t.date.substring(0, 7);
            const converted = convertCurrency(t.amount, t.currency || 'USD', userCurrency);
            monthlyData[month] = (monthlyData[month] || 0) + converted;
        }
    }
    
    const months = Object.keys(monthlyData).sort().slice(-6);
    const amounts = months.map(m => monthlyData[m]);
    const currency = getUserCurrency();
    const symbol = currency.symbol;
    const code = currency.code;
    
    const ctx = document.getElementById('trendChart');
    if (ctx) {
        if (window.trendChartInstance) window.trendChartInstance.destroy();
        window.trendChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: `Monthly Spending (${code})`,
                    data: amounts,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: 'white',
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: { callbacks: { label: (ctx) => `Spent: ${symbol}${ctx.raw.toFixed(2)} ${code}` } }
                }
            }
        });
    }
}

function displayRecentTransactions() {
    const user = getCurrentUser();
    const recent = (user.transactions || []).slice(-5).reverse();
    const container = document.getElementById('recentTransactions');
    const userCurrency = getUserCurrency();
    const symbol = userCurrency.symbol;
    const code = userCurrency.code;
    
    if (container) {
        if (recent.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-receipt"></i><p>No transactions yet. Add your first expense!</p></div>';
        } else {
            container.innerHTML = recent.map(t => {
                const txCurrency = t.currency || 'USD';
                const convertedAmount = convertCurrency(t.amount, txCurrency, code);
                const isNegative = t.category !== 'Savings';
                return `
                    <div class="transaction-item">
                        <div class="transaction-info">
                            <div class="desc">${escapeHtml(t.description)}</div>
                            <div class="date">${t.date}</div>
                            <div style="font-size: 10px; color: #666;">Original: ${t.currency || 'USD'}</div>
                        </div>
                        <div class="transaction-amount ${isNegative ? 'negative' : 'positive'}">${isNegative ? '-' : '+'}${symbol}${convertedAmount.toFixed(2)} ${code}</div>
                    </div>
                `;
            }).join('');
        }
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m] || m));
}

function checkAlerts() {
    const user = getCurrentUser();
    const convertedSalary = getConvertedSalary();
    const totalExpenses = calculateTotalExpenses(user);
    const alerts = [];
    const currency = getUserCurrency();
    const symbol = currency.symbol;
    const code = currency.code;
    
    if (totalExpenses > convertedSalary * 0.7 && convertedSalary > 0) {
        alerts.push(`⚠️ You've spent ${((totalExpenses/convertedSalary)*100).toFixed(0)}% of your income (${symbol}${totalExpenses.toFixed(2)} ${code})!`);
    }
    
    const alertsSection = document.getElementById('alertsSection');
    if (alertsSection && alerts.length > 0) {
        alertsSection.innerHTML = `<div class="chart-card" style="margin-top: 24px;"><div class="chart-header"><h3><i class="fas fa-bell"></i> Smart Alerts</h3></div>${alerts.map(a => `<div class="alert-card" style="background:#fffbeb; border-left:4px solid #f59e0b; padding:16px; border-radius:16px; margin-bottom:12px;">${a}</div>`).join('')}</div>`;
    }
}

function refreshDashboard() {
    console.log('Refreshing dashboard...');
    updateKPICards();
    initCategoryChart();
    initTrendChart();
    displayRecentTransactions();
    checkAlerts();
}

// Listen for currency changes from transactions page
window.addEventListener('currencyChanged', function(e) {
    console.log('Dashboard received currency changed event:', e.detail);
    refreshDashboard();
});

// Listen for localStorage changes (for cross-tab sync)
window.addEventListener('storage', function(e) {
    console.log('Storage event detected:', e.key);
    if (e.key === USERS_KEY || e.key === 'ifms_currency_changed') {
        refreshDashboard();
    }
});

// Periodically check for currency changes (fallback)
let lastCurrencyCheck = localStorage.getItem('ifms_currency_changed');
setInterval(() => {
    const currentCurrency = localStorage.getItem('ifms_currency_changed');
    if (currentCurrency !== lastCurrencyCheck) {
        lastCurrencyCheck = currentCurrency;
        console.log('Currency change detected via interval');
        refreshDashboard();
    }
}, 1000);

window.onload = () => {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    refreshDashboard();
};