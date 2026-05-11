// transactions.js - Fixed with unique variable names

// ============================================================
// SAFE CONSTANT DECLARATIONS - Using unique names
// ============================================================
const TXN_USERS_KEY = 'ifms_users';
const TXN_SESSION_KEY = 'ifms_session';

// Exchange rates with ZMW as base
const TXN_EXCHANGE_RATES = {
    USD: 1, EUR: 0.92, GBP: 0.79, ZMW: 26.5, ZAR: 18.5,
    NGN: 1480, KES: 130, JPY: 150, CNY: 7.2, INR: 83,
    CAD: 1.37, AUD: 1.52, BRL: 5.1, MXN: 17.2, SGD: 1.35,
    HKD: 7.82, KRW: 1350, RUB: 92, TRY: 32.5, AED: 3.67,
    SAR: 3.75, CHF: 0.91, SEK: 10.8, NOK: 10.9, DKK: 6.9,
    PLN: 4.0, THB: 36.5, VND: 25400, IDR: 15800, MYR: 4.7,
    PHP: 56.5, PKR: 278, BDT: 117
};

// Complete world currencies list - ZMW at the top
const TXN_CURRENCIES = [
    { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", country: "Zambia", flag: "🇿🇲" },
    { code: "USD", symbol: "$", name: "US Dollar", country: "United States", flag: "🇺🇸" },
    { code: "EUR", symbol: "€", name: "Euro", country: "European Union", flag: "🇪🇺" },
    { code: "GBP", symbol: "£", name: "British Pound", country: "United Kingdom", flag: "🇬🇧" },
    { code: "JPY", symbol: "¥", name: "Japanese Yen", country: "Japan", flag: "🇯🇵" },
    { code: "CNY", symbol: "¥", name: "Chinese Yuan", country: "China", flag: "🇨🇳" },
    { code: "INR", symbol: "₹", name: "Indian Rupee", country: "India", flag: "🇮🇳" },
    { code: "ZAR", symbol: "R", name: "South African Rand", country: "South Africa", flag: "🇿🇦" },
    { code: "NGN", symbol: "₦", name: "Nigerian Naira", country: "Nigeria", flag: "🇳🇬" },
    { code: "KES", symbol: "KSh", name: "Kenyan Shilling", country: "Kenya", flag: "🇰🇪" },
    { code: "CAD", symbol: "C$", name: "Canadian Dollar", country: "Canada", flag: "🇨🇦" },
    { code: "AUD", symbol: "A$", name: "Australian Dollar", country: "Australia", flag: "🇦🇺" }
];

let txnSelectedCurrency = TXN_CURRENCIES.find(c => c.code === "ZMW") || TXN_CURRENCIES[0];

// ============================================================
// CURRENCY CONVERSION FUNCTION
// ============================================================
function txnConvertCurrency(amount, fromCurrency, toCurrency) {
    if (!amount || amount === 0) return 0;
    const fromRate = TXN_EXCHANGE_RATES[fromCurrency] || 1;
    const toRate = TXN_EXCHANGE_RATES[toCurrency] || 1;
    const amountInUSD = amount / fromRate;
    return amountInUSD * toRate;
}

// ============================================================
// USER FUNCTIONS
// ============================================================
function txnGetCurrentUser() {
    const session = JSON.parse(localStorage.getItem(TXN_SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(TXN_USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function txnSaveUser(user) {
    let users = JSON.parse(localStorage.getItem(TXN_USERS_KEY) || '[]');
    const existingIndex = users.findIndex(u => u.email === user.email);
    if (existingIndex >= 0) {
        users[existingIndex] = user;
    } else {
        users.push(user);
    }
    localStorage.setItem(TXN_USERS_KEY, JSON.stringify(users));
}

function txnShowNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; padding: 12px 24px;
        border-radius: 40px; background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white; z-index: 10000; animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// ============================================================
// CURRENCY HELPER FUNCTIONS
// ============================================================
function txnGetCurrencySymbol() {
    const user = txnGetCurrentUser();
    if (user && user.selectedCurrency) {
        return user.selectedCurrency.symbol;
    }
    return 'ZK';
}

function txnGetCurrencyCode() {
    const user = txnGetCurrentUser();
    if (user && user.selectedCurrency) {
        return user.selectedCurrency.code;
    }
    return 'ZMW';
}

function txnGetUserCurrency() {
    const user = txnGetCurrentUser();
    if (!user) return { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", flag: "🇿🇲" };
    if (user.preferredCurrency) {
        const savedCurrency = TXN_CURRENCIES.find(c => c.code === user.preferredCurrency);
        if (savedCurrency) return savedCurrency;
    }
    if (user.selectedCurrency) return user.selectedCurrency;
    return { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", flag: "🇿🇲" };
}

// ============================================================
// SALARY AND SAVINGS CALCULATIONS
// ============================================================
function txnGetCurrentSalary() {
    const user = txnGetCurrentUser();
    if (!user) return 0;
    const salary = user.salary || 0;
    const salaryCurrency = user.salaryCurrency || 'ZMW';
    const userCurrency = txnGetCurrencyCode();
    return txnConvertCurrency(salary, salaryCurrency, userCurrency);
}

function txnGetTotalSavings() {
    const user = txnGetCurrentUser();
    if (!user) return 0;
    const userCurrency = txnGetCurrencyCode();
    const savingsTransactions = (user.transactions || []).filter(t => t.category === 'Savings');
    let total = 0;
    for (const t of savingsTransactions) {
        const converted = txnConvertCurrency(t.amount, t.currency || 'ZMW', userCurrency);
        total += converted;
    }
    return total;
}

// ============================================================
// SAVINGS DISPLAY
// ============================================================
function txnUpdateSavingsDisplay() {
    const user = txnGetCurrentUser();
    if (!user) return;
    
    const selectedCurrency = user.selectedCurrency || TXN_CURRENCIES[0];
    const symbol = selectedCurrency.symbol;
    const code = selectedCurrency.code;
    
    const savingsTransactions = (user.transactions || []).filter(t => t.category === 'Savings');
    let totalSaved = 0;
    
    for (const t of savingsTransactions) {
        const txCurrency = t.currency || 'ZMW';
        const converted = txnConvertCurrency(t.amount, txCurrency, code);
        totalSaved += converted;
    }
    
    const goal = user.savingsGoal || 0;
    const percentage = goal > 0 ? (totalSaved / goal) * 100 : 0;
    const salary = txnGetCurrentSalary();
    
    const savingsDisplay = document.getElementById('savingsDisplay');
    const targetGoal = document.getElementById('targetGoal');
    const savedSoFar = document.getElementById('savedSoFar');
    const remaining = document.getElementById('remainingToSave');
    const progressFill = document.getElementById('savingsProgressFill');
    const currencyCodeSpan = document.getElementById('currentCurrencyCode');
    const currencySymbolSpan = document.getElementById('currentCurrencySymbol');
    
    if (savingsDisplay) savingsDisplay.innerHTML = `${symbol}${totalSaved.toFixed(2)} / ${symbol}${goal.toFixed(2)} (${code})`;
    if (targetGoal) targetGoal.innerHTML = `${symbol}${goal.toFixed(2)} ${code}`;
    if (savedSoFar) savedSoFar.innerHTML = `${symbol}${totalSaved.toFixed(2)} ${code}`;
    if (remaining) remaining.innerHTML = `${symbol}${Math.max(0, goal - totalSaved).toFixed(2)} ${code}`;
    if (progressFill) progressFill.style.width = `${Math.min(percentage, 100)}%`;
    if (currencyCodeSpan) currencyCodeSpan.textContent = code;
    if (currencySymbolSpan) currencySymbolSpan.textContent = symbol;
    
    txnUpdateRemainingBalanceDisplay();
}

function txnUpdateRemainingBalanceDisplay() {
    const salary = txnGetCurrentSalary();
    const totalSaved = txnGetTotalSavings();
    const remaining = salary - totalSaved;
    const symbol = txnGetCurrencySymbol();
    const code = txnGetCurrencyCode();
    
    let remainingDisplay = document.getElementById('remainingBalanceDisplay');
    const savingsCard = document.getElementById('savingsCard');
    
    if (!remainingDisplay && savingsCard) {
        const statsDiv = savingsCard.querySelector('.savings-stats');
        if (statsDiv) {
            const newDiv = document.createElement('div');
            newDiv.className = 'stat-box';
            newDiv.id = 'remainingBalanceDisplay';
            newDiv.innerHTML = `
                <div class="stat-label">Remaining from Salary</div>
                <div class="stat-value" id="remainingBalanceValue">${symbol}${remaining.toFixed(2)}</div>
                <div class="stat-sub">${code}</div>
            `;
            statsDiv.appendChild(newDiv);
        }
    }
    
    const valueSpan = document.getElementById('remainingBalanceValue');
    if (valueSpan) {
        valueSpan.innerHTML = `${symbol}${remaining.toFixed(2)}`;
    }
}

// ============================================================
// TRANSACTIONS FUNCTIONS
// ============================================================
function txnRenderTransactions() {
    const user = txnGetCurrentUser();
    if (!user) return;
    
    const searchTerm = document.getElementById('searchInput')?.value || '';
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    
    let transactions = user.transactions || [];
    if (searchTerm) transactions = transactions.filter(t => t.description.toLowerCase().includes(searchTerm.toLowerCase()));
    if (categoryFilter) transactions = transactions.filter(t => t.category === categoryFilter);
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const tbody = document.getElementById('transactionsTableBody');
    if (!tbody) return;
    
    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px;">No transactions found. Add your first transaction above!</td></tr>';
        return;
    }
    
    tbody.innerHTML = transactions.map((t, index) => {
        const isNegative = t.category !== 'Savings';
        const currency = TXN_CURRENCIES.find(c => c.code === (t.currency || 'ZMW')) || TXN_CURRENCIES[0];
        const symbol = currency.symbol;
        const code = currency.code;
        return `
            <tr>
                <td>${t.date}</td>
                <td><strong>${txnEscapeHtml(t.description)}</strong></td>
                <td><span class="category-badge category-${t.category}">${t.category}</span></td>
                <td class="${isNegative ? 'transaction-amount negative' : 'transaction-amount positive'}">
                    ${isNegative ? '-' : '+'}${symbol}${Number(t.amount).toFixed(2)} ${code}
                </td>
                <td><button class="delete-btn" data-index="${index}"><i class="fas fa-trash-alt"></i></button></td>
            </tr>
        `;
    }).join('');
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(btn.dataset.index);
            if (confirm('Delete this transaction?')) {
                const freshUser = txnGetCurrentUser();
                let txs = freshUser.transactions || [];
                txs.sort((a, b) => new Date(b.date) - new Date(a.date));
                txs.splice(idx, 1);
                freshUser.transactions = txs;
                txnSaveUser(freshUser);
                txnRenderTransactions();
                txnUpdateSavingsDisplay();
                txnShowNotification('Transaction deleted', 'success');
            }
        });
    });
}

function txnEscapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ============================================================
// ADD SAVINGS
// ============================================================
function txnAddToSavings() {
    const amount = parseFloat(document.getElementById('savingsAmount')?.value);
    const currencyCode = txnSelectedCurrency?.code || 'ZMW';
    
    if (isNaN(amount) || amount <= 0) {
        txnShowNotification("Please enter a valid amount to save", 'error');
        return;
    }
    
    const user = txnGetCurrentUser();
    if (!user) return;
    
    const salary = txnGetCurrentSalary();
    const totalSaved = txnGetTotalSavings();
    const userCurrency = txnGetCurrencyCode();
    const symbol = txnGetCurrencySymbol();
    const convertedAmount = txnConvertCurrency(amount, currencyCode, userCurrency);
    
    if (convertedAmount > (salary - totalSaved)) {
        txnShowNotification(`❌ Cannot save ${symbol}${convertedAmount.toFixed(2)}. You only have ${symbol}${(salary - totalSaved).toFixed(2)} remaining.`, 'error');
        return;
    }
    
    if (!confirm(`Save ${symbol}${convertedAmount.toFixed(2)}? Remaining balance will be ${symbol}${(salary - totalSaved - convertedAmount).toFixed(2)}`)) {
        return;
    }
    
    if (!user.transactions) user.transactions = [];
    user.transactions.push({
        description: "Savings Deposit",
        amount: amount,
        category: "Savings",
        date: new Date().toISOString().split('T')[0],
        currency: currencyCode
    });
    
    txnSaveUser(user);
    txnUpdateSavingsDisplay();
    txnRenderTransactions();
    document.getElementById('savingsAmount').value = '';
    
    txnShowNotification(`✅ Saved ${symbol}${convertedAmount.toFixed(2)}!`, 'success');
    
    localStorage.setItem('ifms_data_updated', Date.now().toString());
    window.dispatchEvent(new CustomEvent('dataChanged'));
}

// ============================================================
// ADD EXPENSE
// ============================================================
function txnAddExpense() {
    const desc = document.getElementById('desc').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const currencyCode = document.getElementById('transactionCurrency').value;
    
    if (!desc) { txnShowNotification('Please enter a description', 'error'); return; }
    if (isNaN(amount) || amount <= 0) { txnShowNotification('Please enter a valid amount', 'error'); return; }
    
    const user = txnGetCurrentUser();
    if (!user) { txnShowNotification('Please login', 'error'); return; }
    if (!user.transactions) user.transactions = [];
    
    user.transactions.push({ 
        description: desc, 
        amount: amount, 
        category: category, 
        date: date, 
        currency: currencyCode
    });
    
    txnSaveUser(user);
    document.getElementById('transactionForm').reset();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
    document.getElementById('transactionCurrency').value = txnSelectedCurrency.code;
    document.getElementById('amount').value = '';
    
    txnRenderTransactions();
    txnUpdateSavingsDisplay();
    
    const symbol = txnGetCurrencySymbol();
    txnShowNotification(`✓ Transaction added: ${desc} for ${symbol}${amount}`, 'success');
    
    localStorage.setItem('ifms_data_updated', Date.now().toString());
    window.dispatchEvent(new CustomEvent('dataChanged'));
}

function txnSetSavingsGoal() {
    const user = txnGetCurrentUser();
    const currency = user?.selectedCurrency || TXN_CURRENCIES[0];
    const symbol = currency.symbol;
    const code = currency.code;
    const goal = parseFloat(prompt(`Enter your savings goal in ${code} (${symbol}):`, "5000"));
    if (!isNaN(goal) && goal > 0) {
        if (user) {
            user.savingsGoal = goal;
            txnSaveUser(user);
            txnUpdateSavingsDisplay();
            txnShowNotification(`Savings goal set to ${symbol}${goal} ${code}`, 'success');
        }
    }
}

function txnPopulateCurrencyDropdown() {
    const select = document.getElementById('transactionCurrency');
    if (select) {
        select.innerHTML = TXN_CURRENCIES.map(c => 
            `<option value="${c.code}" ${txnSelectedCurrency.code === c.code ? 'selected' : ''}>
                ${c.flag || '💰'} ${c.code} (${c.symbol})
            </option>`
        ).join('');
    }
}

function txnLoadSavedCurrency() {
    const user = txnGetCurrentUser();
    if (user && user.selectedCurrency) {
        txnSelectedCurrency = user.selectedCurrency;
        const select = document.getElementById('transactionCurrency');
        if (select) select.value = user.selectedCurrency.code;
    } else {
        txnSelectedCurrency = TXN_CURRENCIES.find(c => c.code === "ZMW") || TXN_CURRENCIES[0];
    }
    txnUpdateSavingsDisplay();
}

// ============================================================
// BILL REMINDERS FUNCTIONS
// ============================================================
function txnRenderBills() {
    const user = txnGetCurrentUser();
    const container = document.getElementById('billsList');
    if (!container) return;
    
    const bills = user?.bills || [];
    const symbol = txnGetCurrencySymbol();
    const code = txnGetCurrencyCode();
    
    if (bills.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--gray-500);"><i class="fas fa-calendar-alt"></i><p>No bills added yet. Add your first bill above!</p></div>';
        return;
    }
    
    container.innerHTML = bills.map(bill => `
        <div class="bill-item">
            <div>
                <strong>${txnEscapeHtml(bill.name)}</strong><br>
                <small>Due on ${txnGetDayWithSuffix(bill.dueDay)} of each month | Remind ${bill.reminderDays} day(s) before</small>
            </div>
            <div style="text-align: right;">
                <div><strong>${symbol}${bill.amount.toFixed(2)} ${code}</strong></div>
                <div style="margin-top: 8px;">
                    <button class="btn-secondary" style="padding: 4px 12px; font-size: 12px;" onclick="txnEditBill('${bill.id}')">Edit</button>
                    <button class="btn-danger" style="padding: 4px 12px; font-size: 12px;" onclick="txnDeleteBill('${bill.id}')">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

function txnGetDayWithSuffix(day) {
    if (day > 3 && day < 21) return day + 'th';
    switch (day % 10) {
        case 1: return day + 'st';
        case 2: return day + 'nd';
        case 3: return day + 'rd';
        default: return day + 'th';
    }
}

function txnAddBill() {
    const name = document.getElementById('billName')?.value.trim();
    const amount = parseFloat(document.getElementById('billAmount')?.value);
    const dueDay = parseInt(document.getElementById('billDueDay')?.value);
    const reminderDays = parseInt(document.getElementById('reminderDays')?.value);
    const category = document.getElementById('billCategory')?.value;
    
    if (!name) { txnShowNotification('Please enter a bill name', 'error'); return; }
    if (isNaN(amount) || amount <= 0) { txnShowNotification('Please enter a valid amount', 'error'); return; }
    
    const user = txnGetCurrentUser();
    if (!user) return;
    if (!user.bills) user.bills = [];
    
    user.bills.push({
        id: 'bill_' + Date.now(),
        name: name,
        amount: amount,
        dueDay: dueDay,
        reminderDays: reminderDays,
        category: category,
        createdAt: new Date().toISOString()
    });
    txnSaveUser(user);
    
    if (document.getElementById('billName')) document.getElementById('billName').value = '';
    if (document.getElementById('billAmount')) document.getElementById('billAmount').value = '';
    
    txnRenderBills();
    txnShowNotification(`Bill reminder "${name}" added!`, 'success');
}

function txnEditBill(billId) {
    const user = txnGetCurrentUser();
    const bill = user.bills.find(b => b.id === billId);
    if (!bill) return;
    const newName = prompt('Edit bill name:', bill.name);
    if (newName && newName.trim()) bill.name = newName.trim();
    const newAmount = parseFloat(prompt('Edit amount:', bill.amount));
    if (!isNaN(newAmount) && newAmount > 0) bill.amount = newAmount;
    txnSaveUser(user);
    txnRenderBills();
    txnShowNotification('Bill updated', 'success');
}

function txnDeleteBill(billId) {
    if (confirm('Delete this bill reminder?')) {
        const user = txnGetCurrentUser();
        user.bills = user.bills.filter(b => b.id !== billId);
        txnSaveUser(user);
        txnRenderBills();
        txnShowNotification('Bill deleted', 'success');
    }
}

function txnLoadReminderSettings() {
    const user = txnGetCurrentUser();
    if (!user) return;
    
    const settings = user.reminderSettings || { enableBrowser: true };
    const browserCheckbox = document.getElementById('enableBrowserReminders');
    if (browserCheckbox) browserCheckbox.checked = settings.enableBrowser !== false;
}

// ============================================================
// CURRENCY SELECTION
// ============================================================
function txnSelectTransactionCurrency(code) {
    const selected = TXN_CURRENCIES.find(c => c.code === code);
    if (!selected) return;
    
    txnSelectedCurrency = selected;
    const select = document.getElementById('transactionCurrency');
    if (select) select.value = code;
    
    txnCloseCurrencyModal();
    
    const user = txnGetCurrentUser();
    if (user) {
        user.selectedCurrency = selected;
        user.preferredCurrency = code;
        txnSaveUser(user);
    }
    
    txnUpdateSavingsDisplay();
    
    const currencyCodeSpan = document.getElementById('currentCurrencyCode');
    const currencySymbolSpan = document.getElementById('currentCurrencySymbol');
    if (currencyCodeSpan) currencyCodeSpan.textContent = selected.code;
    if (currencySymbolSpan) currencySymbolSpan.textContent = selected.symbol;
    
    txnShowNotification(`Currency changed to ${selected.code} (${selected.symbol})`, 'success');
    
    const event = new CustomEvent('currencyChanged', { 
        detail: { code: selected.code, symbol: selected.symbol, flag: selected.flag }
    });
    window.dispatchEvent(event);
}

function txnOpenCurrencyModal() {
    const modal = document.getElementById('currencyModal');
    if (modal) modal.style.display = 'flex';
    txnRenderCurrencyList();
}

function txnCloseCurrencyModal() {
    const modal = document.getElementById('currencyModal');
    if (modal) modal.style.display = 'none';
}

function txnRenderCurrencyList(searchTerm = '') {
    const container = document.getElementById('currencyList');
    if (!container) return;
    
    let filtered = TXN_CURRENCIES;
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = TXN_CURRENCIES.filter(c => 
            c.code.toLowerCase().includes(term) || 
            c.name.toLowerCase().includes(term) || 
            c.country.toLowerCase().includes(term)
        );
    }
    
    container.innerHTML = filtered.map(c => `
        <div class="currency-option ${txnSelectedCurrency.code === c.code ? 'selected' : ''}" 
             onclick="txnSelectTransactionCurrency('${c.code}')">
            <div style="font-size: 20px;">${c.flag || '💰'}</div>
            <strong>${c.code}</strong>
            <small>${c.symbol}</small>
            <div style="font-size: 10px; color: #666;">${c.country}</div>
        </div>
    `).join('');
}

// ============================================================
// EVENT LISTENERS & INITIALIZATION
// ============================================================
document.getElementById('addSavingsBtn')?.addEventListener('click', txnAddToSavings);
document.getElementById('setGoalBtn')?.addEventListener('click', txnSetSavingsGoal);
document.getElementById('addBillBtn')?.addEventListener('click', txnAddBill);
document.getElementById('changeCurrencyBtn')?.addEventListener('click', txnOpenCurrencyModal);
document.getElementById('currencySearch')?.addEventListener('input', (e) => txnRenderCurrencyList(e.target.value));
document.getElementById('currencySelectorBtn')?.addEventListener('click', txnOpenCurrencyModal);
document.getElementById('searchInput')?.addEventListener('input', () => txnRenderTransactions());
document.getElementById('categoryFilter')?.addEventListener('change', () => txnRenderTransactions());

const txnForm = document.getElementById('transactionForm');
if (txnForm) {
    const newForm = txnForm.cloneNode(true);
    txnForm.parentNode.replaceChild(newForm, txnForm);
    newForm.addEventListener('submit', function(e) {
        e.preventDefault();
        txnAddExpense();
    });
}

// Make functions global for onclick handlers
window.txnSelectTransactionCurrency = txnSelectTransactionCurrency;
window.txnCloseCurrencyModal = txnCloseCurrencyModal;
window.txnEditBill = txnEditBill;
window.txnDeleteBill = txnDeleteBill;

// ============================================================
// INITIALIZE PAGE
// ============================================================
window.addEventListener('DOMContentLoaded', function() {
    if (!txnGetCurrentUser()) {
        window.location.href = 'login.html';
        return;
    }
    
    const dateInput = document.getElementById('date');
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
    
    txnLoadSavedCurrency();
    txnPopulateCurrencyDropdown();
    txnRenderTransactions();
    txnRenderBills();
    txnLoadReminderSettings();
    
    const codeSpan = document.getElementById('currentCurrencyCode');
    const symbolSpan = document.getElementById('currentCurrencySymbol');
    if (codeSpan) codeSpan.textContent = txnSelectedCurrency.code;
    if (symbolSpan) symbolSpan.textContent = txnSelectedCurrency.symbol;
});