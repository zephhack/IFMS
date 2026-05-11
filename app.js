const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

let monthlyChart = null;
let categoryChart = null;

function calculateMonthlySpending(months = 6) {
    const user = getCurrentUser();
    if (!user) return { labels: [], data: [] };
    
    const monthlyData = {};
    (user.transactions || []).forEach(t => {
        const month = t.date.substring(0, 7);
        monthlyData[month] = (monthlyData[month] || 0) + Number(t.amount);
    });
    
    const sortedMonths = Object.keys(monthlyData).sort();
    const lastMonths = sortedMonths.slice(-months);
    const amounts = lastMonths.map(m => monthlyData[m]);
    
    return { labels: lastMonths, data: amounts };
}

function calculateCategoryBreakdown() {
    const user = getCurrentUser();
    const categories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare', 'Other'];
    const spending = categories.map(cat => 
        (user.transactions || []).filter(t => t.category === cat).reduce((sum, t) => sum + Number(t.amount), 0)
    );
    return { categories, spending };
}

function updateMonthlyChart(months = 6) {
    const { labels, data } = calculateMonthlySpending(months);
    const ctx = document.getElementById('monthlyTrendChart');
    if (!ctx) return;
    
    if (monthlyChart) monthlyChart.destroy();
    
    monthlyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Monthly Spending',
                data: data,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: 'white',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                tooltip: { callbacks: { label: (ctx) => `$${ctx.raw.toFixed(2)}` } }
            }
        }
    });
}

function updateCategoryChart() {
    const { categories, spending } = calculateCategoryBreakdown();
    const ctx = document.getElementById('categoryBreakdownChart');
    if (!ctx) return;
    
    if (categoryChart) categoryChart.destroy();
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: spending,
                backgroundColor: ['#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#94a3b8'],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { callbacks: { label: (ctx) => `${ctx.label}: $${ctx.raw.toFixed(2)}` } }
            }
        }
    });
}

function updateTopCategories() {
    const user = getCurrentUser();
    const categories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare', 'Other'];
    const spending = categories.map(cat => ({
        name: cat,
        amount: (user.transactions || []).filter(t => t.category === cat).reduce((sum, t) => sum + Number(t.amount), 0)
    }));
    
    spending.sort((a, b) => b.amount - a.amount);
    const top3 = spending.slice(0, 5);
    
    const container = document.getElementById('topCategoriesList');
    if (container) {
        container.innerHTML = top3.map(cat => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                <span><strong>${cat.name}</strong></span>
                <span style="font-weight: 700; color: var(--primary);">$${cat.amount.toFixed(2)}</span>
            </div>
        `).join('');
    }
}

function updateSpendingInsights() {
    const user = getCurrentUser();
    const totalExpenses = (user.transactions || []).reduce((sum, t) => sum + Number(t.amount), 0);
    const salary = user.salary || 0;
    const avgTransaction = (user.transactions || []).length > 0 ? totalExpenses / (user.transactions || []).length : 0;
    
    const categories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare'];
    const categorySpending = categories.map(cat => ({
        name: cat,
        amount: (user.transactions || []).filter(t => t.category === cat).reduce((sum, t) => sum + Number(t.amount), 0)
    }));
    const topCategory = categorySpending.sort((a, b) => b.amount - a.amount)[0];
    
    const insights = [];
    
    if (salary > 0) {
        const savingsRate = ((salary - totalExpenses) / salary * 100).toFixed(1);
        if (savingsRate > 20) {
            insights.push('🎯 Excellent! You\'re saving over 20% of your income.');
        } else if (savingsRate < 0) {
            insights.push('⚠️ You\'re spending more than you earn. Review your expenses immediately.');
        } else if (savingsRate < 10) {
            insights.push('📊 Your savings rate is below 10%. Try to reduce non-essential spending.');
        }
    }
    
    if (topCategory && topCategory.amount > 0) {
        insights.push(`📈 Your highest spending category is ${topCategory.name} at $${topCategory.amount.toFixed(2)}.`);
    }
    
    if (avgTransaction > 100) {
        insights.push('💡 Your average transaction is high. Consider breaking down large purchases.');
    }
    
    if ((user.transactions || []).length === 0) {
        insights.push('📝 Start adding transactions to see personalized insights!');
    }
    
    if (insights.length === 0) {
        insights.push('✨ Great job! Keep tracking your expenses to maintain financial health.');
    }
    
    const container = document.getElementById('spendingInsights');
    if (container) {
        container.innerHTML = insights.map(i => `<div style="padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.2);">${i}</div>`).join('');
    }
}

// Event listeners for time filters
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const months = parseInt(btn.dataset.period);
        updateMonthlyChart(months);
    });
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
});

// Initialize
window.onload = () => {
    if (!getCurrentUser()) {
        window.location.href = 'login.html';
        return;
    }
    updateMonthlyChart(6);
    updateCategoryChart();
    updateTopCategories();
    updateSpendingInsights();
};