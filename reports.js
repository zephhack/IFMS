const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function getCurrencySymbol() {
    const user = getCurrentUser();
    return user?.selectedCurrency?.symbol || '$';
}

// ============================================================
// 1. INVESTMENT RETURN CALCULATOR
// ============================================================
function calculateInvestment() {
    const principal = parseFloat(document.getElementById('initialInvestment').value) || 0;
    const monthly = parseFloat(document.getElementById('monthlyContribution').value) || 0;
    const rate = parseFloat(document.getElementById('returnRate').value) / 100;
    const years = parseFloat(document.getElementById('investmentYears').value) || 0;
    const symbol = getCurrencySymbol();
    
    if (principal <= 0 && monthly <= 0) {
        alert('Please enter an initial investment or monthly contribution');
        return;
    }
    
    const monthlyRate = rate / 12;
    const months = years * 12;
    
    // Calculate future value
    let futureValue = principal * Math.pow(1 + monthlyRate, months);
    if (monthly > 0) {
        futureValue += monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    }
    
    const totalContributions = principal + (monthly * months);
    const totalProfit = futureValue - totalContributions;
    
    document.getElementById('investmentResult').style.display = 'block';
    document.getElementById('futureValue').innerHTML = `${symbol}${futureValue.toFixed(2)}`;
    document.getElementById('investmentDetails').innerHTML = `
        <div style="font-size: 14px; margin-top: 10px;">
            <div>Total Contributions: ${symbol}${totalContributions.toFixed(2)}</div>
            <div>Total Profit: ${symbol}${totalProfit.toFixed(2)}</div>
            <div>ROI: ${((totalProfit / totalContributions) * 100).toFixed(1)}%</div>
        </div>
    `;
}

// ============================================================
// 2. EXPENSE SPLITTER / GROUP BILLS
// ============================================================
let participantCount = 2;

function addParticipant() {
    participantCount++;
    const container = document.getElementById('participantsList');
    const newParticipant = document.createElement('div');
    newParticipant.className = 'participant-input';
    newParticipant.innerHTML = `
        <input type="text" placeholder="Name" class="participant-name" value="Person ${participantCount}">
        <input type="number" placeholder="Amount (optional)" class="participant-amount" step="0.01">
        <button class="btn-secondary remove-participant" style="padding: 8px 12px;">✖</button>
    `;
    container.appendChild(newParticipant);
    attachRemoveEvent(newParticipant.querySelector('.remove-participant'));
}

function attachRemoveEvent(button) {
    button.addEventListener('click', function() {
        this.closest('.participant-input').remove();
        participantCount--;
    });
}

function calculateSplit() {
    const totalAmount = parseFloat(document.getElementById('totalAmount').value) || 0;
    const participants = document.querySelectorAll('.participant-input');
    const participantData = [];
    let customTotal = 0;
    
    participants.forEach(p => {
        const name = p.querySelector('.participant-name').value || 'Unknown';
        const amount = parseFloat(p.querySelector('.participant-amount').value) || 0;
        participantData.push({ name, amount });
        customTotal += amount;
    });
    
    const symbol = getCurrencySymbol();
    let splitAmount;
    let resultHtml = '';
    
    if (customTotal > 0 && customTotal !== totalAmount) {
        // Custom amounts entered that don't match total
        resultHtml = `<div style="color: #f59e0b; margin-bottom: 10px;">⚠️ Warning: Custom amounts (${symbol}${customTotal}) don't match total (${symbol}${totalAmount})</div>`;
        splitAmount = totalAmount / participants.length;
    } else if (customTotal === totalAmount && customTotal > 0) {
        // Custom amounts match total
        resultHtml = '<div style="margin-bottom: 10px;">💰 Custom amounts entered:</div>';
        participantData.forEach(p => {
            resultHtml += `<div class="split-item"><span>${p.name}</span><span>${symbol}${p.amount.toFixed(2)}</span></div>`;
        });
        document.getElementById('splitResult').style.display = 'block';
        document.getElementById('splitDetails').innerHTML = resultHtml;
        return;
    } else {
        // Equal split
        splitAmount = totalAmount / participants.length;
    }
    
    resultHtml += '<div style="margin-bottom: 10px;">💰 Each person pays:</div>';
    participantData.forEach(p => {
        const amount = customTotal === totalAmount ? p.amount : splitAmount;
        resultHtml += `<div class="split-item"><span>${p.name}</span><span>${symbol}${amount.toFixed(2)}</span></div>`;
    });
    
    document.getElementById('splitResult').style.display = 'block';
    document.getElementById('splitDetails').innerHTML = resultHtml;
}

// ============================================================
// 3. TAX CALCULATOR
// ============================================================
const taxBrackets = {
    Zambia: [
        { upTo: 48000, rate: 0 },
        { upTo: 84000, rate: 0.25 },
        { upTo: Infinity, rate: 0.375 }
    ],
    USA: [
        { upTo: 11000, rate: 0.10 },
        { upTo: 44725, rate: 0.12 },
        { upTo: 95375, rate: 0.22 },
        { upTo: 182100, rate: 0.24 },
        { upTo: 231250, rate: 0.32 },
        { upTo: 578125, rate: 0.35 },
        { upTo: Infinity, rate: 0.37 }
    ],
    UK: [
        { upTo: 12570, rate: 0 },
        { upTo: 50270, rate: 0.20 },
        { upTo: Infinity, rate: 0.40 }
    ],
    SouthAfrica: [
        { upTo: 237100, rate: 0.18 },
        { upTo: 370500, rate: 0.26 },
        { upTo: 512800, rate: 0.31 },
        { upTo: 673000, rate: 0.36 },
        { upTo: 857900, rate: 0.39 },
        { upTo: 1817000, rate: 0.41 },
        { upTo: Infinity, rate: 0.45 }
    ],
    Nigeria: [
        { upTo: 300000, rate: 0.07 },
        { upTo: 600000, rate: 0.11 },
        { upTo: 1100000, rate: 0.15 },
        { upTo: 1600000, rate: 0.19 },
        { upTo: 3200000, rate: 0.21 },
        { upTo: Infinity, rate: 0.24 }
    ],
    Kenya: [
        { upTo: 288000, rate: 0.10 },
        { upTo: 388000, rate: 0.15 },
        { upTo: 6000000, rate: 0.20 },
        { upTo: 9600000, rate: 0.25 },
        { upTo: Infinity, rate: 0.30 }
    ],
    India: [
        { upTo: 250000, rate: 0 },
        { upTo: 500000, rate: 0.05 },
        { upTo: 1000000, rate: 0.20 },
        { upTo: Infinity, rate: 0.30 }
    ],
    Canada: [
        { upTo: 53359, rate: 0.15 },
        { upTo: 106717, rate: 0.205 },
        { upTo: 165430, rate: 0.26 },
        { upTo: 235675, rate: 0.29 },
        { upTo: Infinity, rate: 0.33 }
    ],
    Australia: [
        { upTo: 18200, rate: 0 },
        { upTo: 45000, rate: 0.19 },
        { upTo: 120000, rate: 0.325 },
        { upTo: 180000, rate: 0.37 },
        { upTo: Infinity, rate: 0.45 }
    ],
    Germany: [
        { upTo: 10908, rate: 0 },
        { upTo: 62809, rate: 0.14 },
        { upTo: 277825, rate: 0.42 },
        { upTo: Infinity, rate: 0.45 }
    ]
};

function calculateTax() {
    const country = document.getElementById('taxCountry').value;
    const income = parseFloat(document.getElementById('taxableIncome').value) || 0;
    const vatRate = parseFloat(document.getElementById('vatRate').value) || 0;
    const symbol = getCurrencySymbol();
    
    // Income Tax Calculation
    const brackets = taxBrackets[country] || taxBrackets.Zambia;
    let tax = 0;
    let remainingIncome = income;
    let previousLimit = 0;
    
    for (const bracket of brackets) {
        const taxableInThisBracket = Math.min(remainingIncome, bracket.upTo - previousLimit);
        tax += taxableInThisBracket * bracket.rate;
        remainingIncome -= taxableInThisBracket;
        previousLimit = bracket.upTo;
        if (remainingIncome <= 0) break;
    }
    
    const effectiveTaxRate = income > 0 ? (tax / income) * 100 : 0;
    const afterTaxIncome = income - tax;
    
    // VAT Calculation
    const vatAmount = income * (vatRate / 100);
    
    const vatCountries = ['USA', 'Canada', 'Australia', 'Germany'];
    const vatNote = vatCountries.includes(country) ? 
        'Note: Sales tax varies by state/province' : 
        `VAT at ${vatRate}%`;
    
    document.getElementById('taxResult').style.display = 'block';
    document.getElementById('taxDetails').innerHTML = `
        <div style="text-align: left;">
            <div class="tax-bracket"><strong>Country:</strong> ${country}</div>
            <div class="tax-bracket"><strong>Annual Income:</strong> ${symbol}${income.toFixed(2)}</div>
            <div class="tax-bracket"><strong>Income Tax:</strong> ${symbol}${tax.toFixed(2)} (${effectiveTaxRate.toFixed(1)}%)</div>
            <div class="tax-bracket"><strong>After-Tax Income:</strong> ${symbol}${afterTaxIncome.toFixed(2)}</div>
            <div class="tax-bracket"><strong>Monthly Take-Home:</strong> ${symbol}${(afterTaxIncome / 12).toFixed(2)}</div>
            <div class="tax-bracket"><strong>VAT (${vatRate}%):</strong> ${symbol}${vatAmount.toFixed(2)}</div>
            <div class="tax-bracket"><small>${vatNote}</small></div>
        </div>
    `;
}

// ============================================================
// REPORT FUNCTIONS (Existing)
// ============================================================
function getFilteredTransactions() {
    const user = getCurrentUser();
    if (!user) return [];
    
    let transactions = user.transactions || [];
    
    const startDate = document.getElementById('reportStart')?.value;
    const endDate = document.getElementById('reportEnd')?.value;
    const categoryFilter = document.getElementById('reportCategory')?.value;
    
    if (startDate) transactions = transactions.filter(t => t.date >= startDate + '-01');
    if (endDate) transactions = transactions.filter(t => t.date <= endDate + '-31');
    if (categoryFilter && categoryFilter !== '') transactions = transactions.filter(t => t.category === categoryFilter);
    
    return transactions;
}

function generateReport() {
    const transactions = getFilteredTransactions();
    const reportType = document.getElementById('reportType')?.value || 'summary';
    const symbol = getCurrencySymbol();
    
    if (transactions.length === 0) {
        document.getElementById('reportContent').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No Transactions Found</h3>
                <p>No transactions found for the selected date range and filters.</p>
            </div>
        `;
        document.getElementById('reportSummary').style.display = 'none';
        return;
    }
    
    const totalExpenses = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const user = getCurrentUser();
    const salary = user?.salary || 0;
    const totalIncome = salary;
    const netSavings = totalIncome - totalExpenses;
    
    document.getElementById('totalIncome').innerHTML = `${symbol}${totalIncome.toFixed(2)}`;
    document.getElementById('totalExpenses').innerHTML = `${symbol}${totalExpenses.toFixed(2)}`;
    document.getElementById('netSavings').innerHTML = `${symbol}${netSavings.toFixed(2)}`;
    document.getElementById('transactionCount').innerHTML = transactions.length;
    document.getElementById('reportSummary').style.display = 'block';
    
    if (reportType === 'summary') {
        generateSummaryReport(transactions, totalExpenses);
    } else if (reportType === 'detailed') {
        generateDetailedReport(transactions);
    } else if (reportType === 'category') {
        generateCategoryReport(transactions);
    }
}

function generateSummaryReport(transactions, totalExpenses) {
    const byCategory = {};
    transactions.forEach(t => { byCategory[t.category] = (byCategory[t.category] || 0) + Number(t.amount); });
    const sortedCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const symbol = getCurrencySymbol();
    
    let html = `<div class="form-card"><h3><i class="fas fa-chart-pie"></i> Spending by Category</h3><div style="margin-top: 16px;">
        ${sortedCategories.map(([cat, amt]) => `<div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
            <span><span class="category-badge category-${cat}">${cat}</span></span>
            <span><strong>${symbol}${amt.toFixed(2)}</strong> (${((amt / totalExpenses) * 100).toFixed(1)}%)</span>
        </div>`).join('')}
    </div></div><div class="form-card"><h3><i class="fas fa-calendar"></i> Monthly Breakdown</h3>${generateMonthlyBreakdown(transactions)}</div>`;
    document.getElementById('reportContent').innerHTML = html;
}

function generateDetailedReport(transactions) {
    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    const symbol = getCurrencySymbol();
    
    let html = `<div class="form-card"><h3><i class="fas fa-list"></i> Detailed Transaction List</h3>
        <div style="overflow-x: auto;"><table class="data-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead><tbody>
        ${sortedTransactions.map(t => `<tr><td>${t.date}</td><td>${escapeHtml(t.description)}</td><td><span class="category-badge category-${t.category}">${t.category}</span></td><td class="transaction-amount negative">-${symbol}${Number(t.amount).toFixed(2)}</td></tr>`).join('')}
    </tbody></table></div></div>`;
    document.getElementById('reportContent').innerHTML = html;
}

function generateCategoryReport(transactions) {
    const byCategory = {};
    transactions.forEach(t => { byCategory[t.category] = (byCategory[t.category] || 0) + Number(t.amount); });
    const sortedCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const symbol = getCurrencySymbol();
    
    let html = `<div class="form-card"><h3><i class="fas fa-chart-bar"></i> Category Analysis</h3>
        ${sortedCategories.map(([cat, amt]) => `<div style="margin-bottom: 24px;"><h4><span class="category-badge category-${cat}">${cat}</span> - Total: ${symbol}${amt.toFixed(2)}</h4>
        <div style="margin-left: 20px; margin-top: 8px;"><ul style="list-style: none; padding: 0;">
            ${transactions.filter(t => t.category === cat).map(t => `<li style="padding: 8px 0; border-bottom: 1px solid #f0f2f5; display: flex; justify-content: space-between;">
                <span>${t.date} - ${escapeHtml(t.description)}</span><span style="font-weight: 600;">${symbol}${Number(t.amount).toFixed(2)}</span>
            </li>`).join('')}
        </ul></div></div>`).join('')}
    </div>`;
    document.getElementById('reportContent').innerHTML = html;
}

function generateMonthlyBreakdown(transactions) {
    const monthly = {};
    transactions.forEach(t => { const month = t.date.substring(0, 7); monthly[month] = (monthly[month] || 0) + Number(t.amount); });
    const sortedMonths = Object.keys(monthly).sort();
    const symbol = getCurrencySymbol();
    
    return `<table class="data-table"><thead><tr><th>Month</th><th>Total Spending</th><th>Transactions</th></tr></thead><tbody>
        ${sortedMonths.map(month => `<tr><td>${month}</td><td>${symbol}${monthly[month].toFixed(2)}</td><td>${transactions.filter(t => t.date.startsWith(month)).length}</td></tr>`).join('')}
    </tbody></table>`;
}

function escapeHtml(str) { if (!str) return ''; return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m] || m)); }

function exportToCSV() {
    const transactions = getFilteredTransactions();
    if (transactions.length === 0) { alert('No data to export'); return; }
    const headers = ['Date', 'Description', 'Category', 'Amount'];
    const rows = transactions.map(t => [t.date, t.description, t.category, t.amount]);
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `ifms_report_${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    alert('Report exported successfully!');
}

function printReport() {
    const reportContent = document.getElementById('reportContent').innerHTML;
    const summaryHTML = document.getElementById('reportSummary').innerHTML;
    if (!reportContent || reportContent.includes('No Report Generated') || reportContent === '') { alert('Please generate a report first'); return; }
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`<html><head><title>IFMS Financial Report</title><link rel="stylesheet" href="style.css"><style>body{padding:20px;}</style></head><body><div class="print-header"><h1 style="color:#6366f1;">IFMS Financial Report</h1><p>Generated on: ${new Date().toLocaleString()}</p><hr></div>${summaryHTML}${reportContent}<div class="no-print" style="text-align:center;margin-top:30px;"><button onclick="window.print()">Print</button><button onclick="window.close()">Close</button></div></body></html>`);
    printWindow.document.close();
}

function setDefaultDates() {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayStr = firstDayOfMonth.toISOString().split('T')[0].substring(0, 7);
    const todayStr = today.toISOString().split('T')[0].substring(0, 7);
    if (document.getElementById('reportStart') && !document.getElementById('reportStart').value) document.getElementById('reportStart').value = firstDayStr;
    if (document.getElementById('reportEnd') && !document.getElementById('reportEnd').value) document.getElementById('reportEnd').value = todayStr;
}

// Event Listeners
document.getElementById('calculateInvestmentBtn')?.addEventListener('click', calculateInvestment);
document.getElementById('addParticipantBtn')?.addEventListener('click', addParticipant);
document.getElementById('calculateSplitBtn')?.addEventListener('click', calculateSplit);
document.getElementById('calculateTaxBtn')?.addEventListener('click', calculateTax);
document.getElementById('generateReportBtn')?.addEventListener('click', generateReport);
document.getElementById('exportCSVBtn')?.addEventListener('click', exportToCSV);
document.getElementById('printReportBtn')?.addEventListener('click', printReport);
document.getElementById('logoutBtn')?.addEventListener('click', () => { localStorage.removeItem(SESSION_KEY); window.location.href = 'login.html'; });

// Initialize remove events for existing participants
document.querySelectorAll('.remove-participant').forEach(btn => attachRemoveEvent(btn));

window.onload = () => {
    if (!getCurrentUser()) { window.location.href = 'login.html'; return; }
    setDefaultDates();
    generateReport();
};
// ============================================================
// EXPORT TO EXCEL & QUICKBOOKS
// ============================================================

function exportToExcel() {
    const user = getCurrentUser();
    if (!user || !user.transactions?.length) { alert('No transactions to export'); return; }
    const symbol = getCurrencySymbol();
    const code = getUserCurrency().code;
    const exportData = user.transactions.map(t => ({
        Date: t.date, Description: t.description, Category: t.category,
        'Original Amount': `${t.amount} ${t.currency || 'USD'}`,
        'Converted Amount': `${symbol}${convertCurrency(t.amount, t.currency || 'USD', code).toFixed(2)} ${code}`
    }));
    const headers = Object.keys(exportData[0]);
    const csvRows = [headers.join(',')];
    for (const row of exportData) {
        csvRows.push(headers.map(h => `"${String(row[h] || '').replace(/"/g, '""')}"`).join(','));
    }
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ifms_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    alert('Exported to CSV! Open in Excel.');
}

function exportToQuickBooks() {
    const user = getCurrentUser();
    if (!user || !user.transactions?.length) { alert('No transactions to export'); return; }
    const code = getUserCurrency().code;
    let iifContent = "!TRNS\tTRNSID\tTRNSTYPE\tDATE\tACCNT\tNAME\tAMOUNT\tMEMO\n!SPL\tTRNID\tTRNSTYPE\tDATE\tACCNT\tAMOUNT\tMEMO\n";
    let id = 1;
    for (const t of user.transactions) {
        const amount = convertCurrency(t.amount, t.currency || 'USD', code);
        const account = t.category === 'Savings' ? 'Income:Savings' : `Expenses:${t.category}`;
        iifContent += `TRNS\t${id}\t${t.category === 'Savings' ? 'DEPOSIT' : 'BILL'}\t${t.date}\t${account}\t\t${t.category === 'Savings' ? amount : -amount}\t${t.description}\n`;
        iifContent += `SPL\t${id}\t${t.category === 'Savings' ? 'DEPOSIT' : 'BILL'}\t${t.date}\tCash\t${t.category === 'Savings' ? -amount : amount}\t${t.description}\n`;
        id++;
    }
    const blob = new Blob([iifContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ifms_quickbooks_${new Date().toISOString().split('T')[0]}.iif`;
    a.click();
    URL.revokeObjectURL(url);
    alert('QuickBooks IIF file exported!');
}

document.getElementById('exportCSVBtn')?.addEventListener('click', exportToExcel);
document.getElementById('quickbooksExportBtn')?.addEventListener('click', exportToQuickBooks);