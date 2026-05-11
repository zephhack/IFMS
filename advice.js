const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

// Exchange rates for currency conversion
const exchangeRates = {
    USD: 1, EUR: 0.92, GBP: 0.79, ZMW: 26.5, ZAR: 18.5,
    NGN: 1480, KES: 130, JPY: 150, CNY: 7.2, INR: 83,
    CAD: 1.37, AUD: 1.52, BRL: 5.1, MXN: 17.2
};

function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function getUserCurrency() {
    const user = getCurrentUser();
    if (!user) return { symbol: "$", code: "USD" };
    return user.selectedCurrency || { symbol: "$", code: "USD" };
}

function getCurrencySymbol() {
    return getUserCurrency().symbol;
}

function getCurrencyCode() {
    return getUserCurrency().code;
}

function convertCurrency(amount, fromCurrency, toCurrency) {
    if (!amount || amount === 0) return 0;
    const fromRate = exchangeRates[fromCurrency] || 1;
    const toRate = exchangeRates[toCurrency] || 1;
    const amountInUSD = amount / fromRate;
    return amountInUSD * toRate;
}

// ============ ENHANCED FINANCIAL HEALTH SCORE ============

function calculateMonthlyAverageExpense(user) {
    const transactions = user.transactions || [];
    const expenses = transactions.filter(t => t.category !== 'Savings');
    if (expenses.length === 0) return 1000;
    const total = expenses.reduce((sum, t) => sum + Number(t.amount), 0);
    
    // FIXED: Calculate monthsActive properly
    let monthsActive = 1;
    if (user.createdAt) {
        monthsActive = Math.max(1, Math.ceil((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24 * 30)));
    }
    
    const userCurrency = getUserCurrency().code;
    const monthlyAvg = total / monthsActive;
    return convertCurrency(monthlyAvg, 'USD', userCurrency);
}

function calculateAdvancedFinancialHealthScore(user) {
    let score = 50;
    let detailedMetrics = {};
    
    const salary = user.salary || 0;
    const transactions = user.transactions || [];
    const totalExpenses = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const savingsTransactions = transactions.filter(t => t.category === 'Savings');
    const totalSaved = savingsTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const userCurrency = getUserCurrency().code;
    const convertedSalary = convertCurrency(salary, 'USD', userCurrency);
    const convertedSaved = convertCurrency(totalSaved, 'USD', userCurrency);
    
    // Calculate monthsActive for transaction consistency
    let monthsActive = 1;
    if (user.createdAt) {
        monthsActive = Math.max(1, Math.ceil((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24 * 30)));
    }
    
    // 1. SAVINGS RATE METRIC (25 points max)
    let savingsRateScore = 0;
    let savingsRate = 0;
    if (salary > 0) {
        savingsRate = (totalSaved / salary) * 100;
        if (savingsRate >= 25) savingsRateScore = 25;
        else if (savingsRate >= 20) savingsRateScore = 22;
        else if (savingsRate >= 15) savingsRateScore = 18;
        else if (savingsRate >= 10) savingsRateScore = 14;
        else if (savingsRate >= 5) savingsRateScore = 8;
        else if (savingsRate > 0) savingsRateScore = 4;
        else savingsRateScore = -10;
    }
    score += savingsRateScore;
    detailedMetrics.savingsRate = { score: savingsRateScore, value: savingsRate.toFixed(1), max: 25 };
    
    // 2. EXPENSE TO INCOME RATIO (20 points max)
    let expenseRatioScore = 0;
    let expenseRatio = 0;
    if (salary > 0) {
        expenseRatio = (totalExpenses / salary) * 100;
        if (expenseRatio <= 40) expenseRatioScore = 20;
        else if (expenseRatio <= 50) expenseRatioScore = 18;
        else if (expenseRatio <= 60) expenseRatioScore = 15;
        else if (expenseRatio <= 70) expenseRatioScore = 10;
        else if (expenseRatio <= 80) expenseRatioScore = 5;
        else if (expenseRatio <= 90) expenseRatioScore = -5;
        else expenseRatioScore = -15;
    }
    score += expenseRatioScore;
    detailedMetrics.expenseRatio = { score: expenseRatioScore, value: expenseRatio.toFixed(1), max: 20 };
    
    // 3. EMERGENCY FUND (15 points max)
    let emergencyFundScore = 0;
    let monthlyExpenses = calculateMonthlyAverageExpense(user);
    let monthsCovered = monthlyExpenses > 0 ? totalSaved / monthlyExpenses : 0;
    if (monthsCovered >= 6) emergencyFundScore = 15;
    else if (monthsCovered >= 4) emergencyFundScore = 12;
    else if (monthsCovered >= 3) emergencyFundScore = 10;
    else if (monthsCovered >= 2) emergencyFundScore = 6;
    else if (monthsCovered >= 1) emergencyFundScore = 3;
    else emergencyFundScore = 0;
    score += emergencyFundScore;
    detailedMetrics.emergencyFund = { score: emergencyFundScore, value: monthsCovered.toFixed(1) + " months", max: 15 };
    
    // 4. BUDGET ADHERENCE (10 points max)
    let budgetScore = 0;
    const budgets = user.budgets || {};
    const categories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare', 'Savings', 'Other'];
    let budgetCount = 0;
    let budgetCompliant = 0;
    for (const category of categories) {
        const budgetKey = `budget${category}`;
        const budget = budgets[budgetKey] || 0;
        if (budget > 0) {
            budgetCount++;
            const spent = transactions.filter(t => t.category === category).reduce((sum, t) => sum + Number(t.amount), 0);
            if (spent <= budget) budgetCompliant++;
        }
    }
    if (budgetCount > 0) {
        budgetScore = (budgetCompliant / budgetCount) * 10;
    }
    score += budgetScore;
    detailedMetrics.budgetAdherence = { score: budgetScore.toFixed(1), value: `${budgetCompliant}/${budgetCount} categories`, max: 10 };
    
    // 5. DEBT MANAGEMENT (10 points max)
    let debtScore = 10;
    const debtKeywords = ['loan', 'credit', 'debt', 'mortgage', 'card payment'];
    const debtTransactions = transactions.filter(t => 
        debtKeywords.some(k => t.description.toLowerCase().includes(k))
    );
    const totalDebtPayment = debtTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
    if (totalDebtPayment > salary * 0.3) debtScore = 0;
    else if (totalDebtPayment > salary * 0.2) debtScore = 4;
    else if (totalDebtPayment > salary * 0.1) debtScore = 7;
    score += debtScore;
    detailedMetrics.debtManagement = { score: debtScore, value: `${getCurrencySymbol()}${totalDebtPayment.toFixed(2)}`, max: 10 };
    
    // 6. INCOME STABILITY (5 points max)
    let incomeStabilityScore = 5;
    if (salary === 0) incomeStabilityScore = 0;
    else if (salary < 2000) incomeStabilityScore = 2;
    detailedMetrics.incomeStability = { score: incomeStabilityScore, value: salary > 0 ? "Stable" : "Not set", max: 5 };
    
    // 7. TRANSACTION CONSISTENCY (5 points max) - FIXED: monthsActive is now defined
    let consistencyScore = 0;
    if (transactions.length > 0) {
        const avgTransactionsPerMonth = transactions.length / monthsActive;
        if (avgTransactionsPerMonth >= 15) consistencyScore = 5;
        else if (avgTransactionsPerMonth >= 10) consistencyScore = 4;
        else if (avgTransactionsPerMonth >= 5) consistencyScore = 3;
        else if (avgTransactionsPerMonth >= 2) consistencyScore = 1;
    }
    score += consistencyScore;
    detailedMetrics.transactionConsistency = { score: consistencyScore, value: (transactions.length / monthsActive).toFixed(1) + "/month", max: 5 };
    
    // 8. SAVINGS GOAL PROGRESS (5 points max)
    let goalProgressScore = 0;
    const savingsGoal = user.savingsGoal || 0;
    if (savingsGoal > 0) {
        const goalProgress = (totalSaved / savingsGoal) * 100;
        if (goalProgress >= 100) goalProgressScore = 5;
        else if (goalProgress >= 75) goalProgressScore = 4;
        else if (goalProgress >= 50) goalProgressScore = 3;
        else if (goalProgress >= 25) goalProgressScore = 2;
        else if (goalProgress >= 10) goalProgressScore = 1;
    } else {
        goalProgressScore = 2;
    }
    score += goalProgressScore;
    detailedMetrics.goalProgress = { score: goalProgressScore, value: savingsGoal > 0 ? `${((totalSaved / savingsGoal) * 100).toFixed(0)}%` : "No goal set", max: 5 };
    
    // 9. DIVERSIFICATION (5 points max)
    let diversificationScore = 0;
    const uniqueCategories = new Set(transactions.map(t => t.category)).size;
    if (uniqueCategories >= 6) diversificationScore = 5;
    else if (uniqueCategories >= 4) diversificationScore = 3;
    else if (uniqueCategories >= 2) diversificationScore = 1;
    score += diversificationScore;
    detailedMetrics.diversification = { score: diversificationScore, value: uniqueCategories + " categories", max: 5 };
    
    // Final score cap
    let finalScore = Math.min(Math.max(Math.round(score), 0), 100);
    
    return { score: finalScore, metrics: detailedMetrics };
}

function getDetailedHealthMessage(score, metrics) {
    if (score >= 85) return { message: "Excellent! Your financial health is outstanding! 🎉", color: "#10b981", recommendations: [] };
    if (score >= 70) return { message: "Good! You're on the right track. Keep improving! 👍", color: "#f59e0b", recommendations: getRecommendations(metrics) };
    if (score >= 55) return { message: "Fair! Your finances are stable but room for improvement. 📈", color: "#f59e0b", recommendations: getRecommendations(metrics) };
    if (score >= 40) return { message: "Needs Attention! Review your spending habits. ⚠️", color: "#ef4444", recommendations: getRecommendations(metrics) };
    return { message: "Critical! Immediate action needed to improve your financial health. 🚨", color: "#ef4444", recommendations: getRecommendations(metrics) };
}

function getRecommendations(metrics) {
    const recs = [];
    if (metrics.savingsRate.value < 15) recs.push("Increase your savings rate to at least 15-20% of your income");
    if (metrics.expenseRatio.value > 60) recs.push("Reduce your expenses to below 60% of your income");
    if (metrics.emergencyFund.value < 3) recs.push(`Build an emergency fund covering 3-6 months of expenses (currently ${metrics.emergencyFund.value})`);
    if (metrics.budgetAdherence.value.includes("/") && parseInt(metrics.budgetAdherence.value.split('/')[1]) > 0) {
        const ratio = metrics.budgetAdherence.value;
        if (ratio !== "0/0") recs.push("Improve budget adherence by tracking spending more closely");
    }
    if (metrics.goalProgress.value !== "No goal set" && parseInt(metrics.goalProgress.value) < 50) {
        recs.push("Increase contributions to reach your savings goal faster");
    }
    if (metrics.diversification.value < 4) recs.push("Diversify your spending categories to better track expenses");
    return recs;
}

// ============ AI EXPENSE PREDICTOR ============
function predictNextMonthExpenses() {
    const user = getCurrentUser();
    if (!user) return null;
    
    const transactions = user.transactions || [];
    if (transactions.length < 3) {
        return { error: "Need at least 3 months of data for accurate prediction" };
    }
    
    const monthlyTotals = {};
    transactions.forEach(t => {
        if (t.category !== 'Savings') {
            const month = t.date.substring(0, 7);
            const amount = t.amount;
            const currency = t.currency || 'USD';
            const convertedAmount = convertCurrency(amount, currency, 'USD');
            monthlyTotals[month] = (monthlyTotals[month] || 0) + convertedAmount;
        }
    });
    
    const months = Object.keys(monthlyTotals).sort();
    if (months.length < 3) {
        return { error: "Need at least 3 months of transaction data" };
    }
    
    const lastMonths = months.slice(-6);
    const values = lastMonths.map(m => monthlyTotals[m]);
    
    const n = values.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += values[i];
        sumXY += i * values[i];
        sumX2 += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    const predictedAmountUSD = slope * n + intercept;
    const userCurrency = getUserCurrency().code;
    const predictedAmount = convertCurrency(predictedAmountUSD, 'USD', userCurrency);
    
    const residuals = values.map((y, i) => Math.abs(y - (slope * i + intercept)));
    const avgResidual = residuals.reduce((a,b) => a+b,0) / n;
    const dataRange = Math.max(...values) - Math.min(...values);
    let confidence = 70 - (avgResidual / (dataRange || 1) * 20);
    confidence = Math.min(95, Math.max(50, confidence));
    
    let trend = "stable";
    let trendIcon = "fa-minus";
    if (slope > values[values.length-1] * 0.05) {
        trend = "increasing";
        trendIcon = "fa-arrow-up";
    } else if (slope < -values[values.length-1] * 0.05) {
        trend = "decreasing";
        trendIcon = "fa-arrow-down";
    }
    
    const lastMonth = values[values.length-1] || 0;
    const monthOverMonthChange = ((predictedAmountUSD - lastMonth) / lastMonth * 100).toFixed(1);
    const symbol = getCurrencySymbol();
    const code = getUserCurrency().code;
    
    return {
        predicted: predictedAmount,
        confidence: Math.round(confidence),
        trend: trend,
        trendIcon: trendIcon,
        monthOverMonthChange: monthOverMonthChange,
        lastMonthAmount: convertCurrency(lastMonth, 'USD', code),
        symbol: symbol,
        code: code,
        dataPoints: values.length
    };
}

// ============ SPENDING TREND ANALYSIS ============
function getSpendingTrends(user) {
    const transactions = user.transactions || [];
    const monthlyData = {};
    
    transactions.forEach(t => {
        if (t.category !== 'Savings') {
            const month = t.date.substring(0, 7);
            monthlyData[month] = (monthlyData[month] || 0) + Number(t.amount);
        }
    });
    
    const months = Object.keys(monthlyData).sort();
    if (months.length < 2) return null;
    
    const lastMonth = monthlyData[months[months.length - 1]] || 0;
    const previousMonth = monthlyData[months[months.length - 2]] || 0;
    const change = ((lastMonth - previousMonth) / previousMonth * 100).toFixed(1);
    
    let insight = "";
    if (change > 10) insight = "Your spending increased significantly compared to last month. Review your expenses.";
    else if (change < -10) insight = "Great job! Your spending decreased compared to last month.";
    else insight = "Your spending is stable compared to last month.";
    
    return { change: change, insight: insight, lastMonth: lastMonth, previousMonth: previousMonth };
}

// ============ MAIN DISPLAY FUNCTIONS ============
function updatePredictionDisplay() {
    const prediction = predictNextMonthExpenses();
    const predictedAmountElem = document.getElementById('predictedAmount');
    const confidenceBadge = document.getElementById('confidenceBadge');
    const predictionStats = document.getElementById('predictionStats');
    
    if (!predictedAmountElem) return;
    
    if (prediction?.error) {
        predictedAmountElem.innerHTML = '❓';
        document.getElementById('predictionDescription').innerHTML = prediction.error;
        if (confidenceBadge) confidenceBadge.innerHTML = 'Insufficient Data';
        if (predictionStats) predictionStats.innerHTML = '<div style="text-align: center; padding: 20px;">Add more transactions to enable AI predictions</div>';
        return;
    }
    
    if (prediction) {
        predictedAmountElem.innerHTML = `${prediction.symbol}${prediction.predicted.toFixed(2)} ${prediction.code}`;
        document.getElementById('predictionDescription').innerHTML = `Next month's predicted expenses (${prediction.trend} trend)`;
        if (confidenceBadge) confidenceBadge.innerHTML = `🎯 ${prediction.confidence}% confidence`;
        
        const amountElement = predictedAmountElem;
        if (prediction.trend === 'increasing') amountElement.style.color = '#ef4444';
        else if (prediction.trend === 'decreasing') amountElement.style.color = '#10b981';
        else amountElement.style.color = '#f59e0b';
        
        if (predictionStats) {
            predictionStats.innerHTML = `
                <div class="stat-box">
                    <div class="stat-label">Last Month</div>
                    <div class="stat-value">${prediction.symbol}${prediction.lastMonthAmount.toFixed(2)} ${prediction.code}</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Month-over-Month</div>
                    <div class="stat-value ${prediction.monthOverMonthChange > 0 ? 'trend-up' : 'trend-down'}">
                        <i class="fas ${prediction.trendIcon}"></i> ${Math.abs(prediction.monthOverMonthChange)}%
                    </div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Data Points</div>
                    <div class="stat-value">${prediction.dataPoints} months</div>
                </div>
            `;
        }
    }
}

function refreshFinancialReport() {
    const user = getCurrentUser();
    if (!user) return;
    
    const healthData = calculateAdvancedFinancialHealthScore(user);
    const score = healthData.score;
    const metrics = healthData.metrics;
    const healthInfo = getDetailedHealthMessage(score, metrics);
    const symbol = getCurrencySymbol();
    const code = getUserCurrency().code;
    const spendingTrends = getSpendingTrends(user);
    
    // Update health score display
    const healthScoreElem = document.getElementById('healthScore');
    const healthMessageElem = document.getElementById('healthMessage');
    if (healthScoreElem) healthScoreElem.textContent = score;
    if (healthMessageElem) healthMessageElem.textContent = healthInfo.message;
    
    // Update health card color
    const healthCard = document.getElementById('healthScoreCard');
    if (healthCard) healthCard.style.background = `linear-gradient(135deg, ${healthInfo.color}, ${healthInfo.color === "#10b981" ? "#059669" : healthInfo.color === "#f59e0b" ? "#d97706" : "#dc2626"})`;
    
    // Update detailed metrics display
    const metricsContainer = document.getElementById('healthMetrics');
    if (metricsContainer) {
        metricsContainer.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 20px;">
                <div class="stat-card"><div class="stat-label">Savings Rate</div><div class="stat-value ${metrics.savingsRate.value >= 15 ? 'positive' : 'negative'}">${metrics.savingsRate.value}%</div><div class="stat-sub">Score: ${metrics.savingsRate.score}/${metrics.savingsRate.max}</div></div>
                <div class="stat-card"><div class="stat-label">Expense Ratio</div><div class="stat-value ${metrics.expenseRatio.value <= 60 ? 'positive' : 'negative'}">${metrics.expenseRatio.value}%</div><div class="stat-sub">Score: ${metrics.expenseRatio.score}/${metrics.expenseRatio.max}</div></div>
                <div class="stat-card"><div class="stat-label">Emergency Fund</div><div class="stat-value">${metrics.emergencyFund.value}</div><div class="stat-sub">Score: ${metrics.emergencyFund.score}/${metrics.emergencyFund.max}</div></div>
                <div class="stat-card"><div class="stat-label">Budget Adherence</div><div class="stat-value">${metrics.budgetAdherence.value}</div><div class="stat-sub">Score: ${metrics.budgetAdherence.score}/${metrics.budgetAdherence.max}</div></div>
                <div class="stat-card"><div class="stat-label">Goal Progress</div><div class="stat-value">${metrics.goalProgress.value}</div><div class="stat-sub">Score: ${metrics.goalProgress.score}/${metrics.goalProgress.max}</div></div>
                <div class="stat-card"><div class="stat-label">Diversification</div><div class="stat-value">${metrics.diversification.value}</div><div class="stat-sub">Score: ${metrics.diversification.score}/${metrics.diversification.max}</div></div>
            </div>
        `;
    }
    
    // Update spending insights with trend
    const spendingInsightElem = document.getElementById('spendingInsight');
    if (spendingInsightElem && spendingTrends) {
        spendingInsightElem.innerHTML = getSpendingInsight(user) + `<br><small style="color: ${spendingTrends.change > 0 ? '#ef4444' : '#10b981'}">${spendingTrends.insight}</small>`;
    } else if (spendingInsightElem) {
        spendingInsightElem.innerHTML = getSpendingInsight(user);
    }
    
    // Update savings insight
    const savingsInsightElem = document.getElementById('savingsInsight');
    if (savingsInsightElem) savingsInsightElem.innerHTML = getSavingsInsight(user);
    
    // Update budget insight
    const budgetInsightElem = document.getElementById('budgetInsight');
    if (budgetInsightElem) budgetInsightElem.innerHTML = getBudgetInsight(user);
    
    // Update category breakdown
    const categoryBreakdownElem = document.getElementById('categoryBreakdown');
    if (categoryBreakdownElem) categoryBreakdownElem.innerHTML = generateCategoryBreakdown(user);
    
    // Update recommendations
    const recommendationsElem = document.getElementById('recommendationsList');
    if (recommendationsElem) {
        const recommendations = generateRecommendations(user, healthInfo.recommendations);
        recommendationsElem.innerHTML = recommendations.map(rec => `<li><i class="fas ${rec.icon}"></i> ${rec.text}</li>`).join('');
    }
    
    // Update tips
    const tipsElem = document.getElementById('tipsList');
    if (tipsElem) {
        const tips = generateQuickTips();
        tipsElem.innerHTML = tips.map(tip => `<li><i class="fas ${tip.icon}"></i> ${tip.text}</li>`).join('');
    }
    
    // Update prediction
    updatePredictionDisplay();
}

function getSpendingInsight(user) {
    const salary = user.salary || 0;
    const transactions = user.transactions || [];
    const totalExpenses = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const symbol = getCurrencySymbol();
    
    if (salary === 0) return "⚠️ No income recorded. Add your monthly salary in Profile to get accurate insights.";
    
    const expenseRatio = (totalExpenses / salary) * 100;
    if (expenseRatio <= 50) return `✅ Excellent! You're spending only ${expenseRatio.toFixed(0)}% of your income. Keep this up!`;
    if (expenseRatio <= 70) return `📊 Good! You're spending ${expenseRatio.toFixed(0)}% of your income. You have room to save more.`;
    if (expenseRatio <= 85) return `⚠️ Your spending is at ${expenseRatio.toFixed(0)}% of income. Consider reducing non-essential expenses.`;
    return `🔴 Alert! You're spending ${expenseRatio.toFixed(0)}% of your income. This is unsustainable long-term.`;
}

function getSavingsInsight(user) {
    const salary = user.salary || 0;
    const transactions = user.transactions || [];
    const savingsTransactions = transactions.filter(t => t.category === 'Savings');
    const totalSaved = savingsTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const symbol = getCurrencySymbol();
    
    if (salary === 0) return "💰 Add your income in Profile to track savings rate.";
    
    const savingsRate = (totalSaved / salary) * 100;
    if (savingsRate >= 20) return `🎉 Outstanding! You're saving ${savingsRate.toFixed(0)}% of your income. You're building wealth fast!`;
    if (savingsRate >= 15) return `👍 Great! You're saving ${savingsRate.toFixed(0)}% of your income. The recommended target is 20%.`;
    if (savingsRate >= 10) return `📈 Good start! You're saving ${savingsRate.toFixed(0)}% of your income. Try to increase to 15-20%.`;
    if (savingsRate > 0) return `⚠️ Low savings rate (${savingsRate.toFixed(0)}%). Try to save at least 10% of your income.`;
    return `🔴 No savings detected. Start saving at least 10% of your income for financial security.`;
}

function getBudgetInsight(user) {
    const budgets = user.budgets || {};
    const transactions = user.transactions || [];
    const categories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare'];
    
    let budgetStatus = [];
    for (const category of categories) {
        const budgetKey = `budget${category}`;
        const budget = budgets[budgetKey] || 0;
        if (budget > 0) {
            const spent = transactions.filter(t => t.category === category).reduce((sum, t) => sum + Number(t.amount), 0);
            const percentage = (spent / budget) * 100;
            if (percentage > 100) budgetStatus.push(`${category}: Overspent`);
            else if (percentage > 80) budgetStatus.push(`${category}: Near limit`);
        }
    }
    
    if (budgetStatus.length === 0) return "📋 No budgets set. Go to Budget Planner to set spending limits.";
    if (budgetStatus.length > 0) return `⚠️ Watch these categories: ${budgetStatus.join(', ')}. Consider adjusting budgets.`;
    return "✅ Your budgets are well-managed! Great job.";
}

function generateCategoryBreakdown(user) {
    const transactions = user.transactions || [];
    const categories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare', 'Savings'];
    const spending = {};
    let total = 0;
    
    for (const cat of categories) {
        const amount = transactions.filter(t => t.category === cat).reduce((sum, t) => sum + Number(t.amount), 0);
        spending[cat] = amount;
        total += amount;
    }
    
    if (total === 0) return '<div style="text-align: center; padding: 40px;">No transactions yet. Add transactions to see category breakdown.</div>';
    
    const symbol = getCurrencySymbol();
    const colors = { Food: '#f59e0b', Rent: '#ef4444', Transport: '#10b981', Shopping: '#8b5cf6', Entertainment: '#ec4899', Healthcare: '#06b6d4', Savings: '#10b981' };
    
    let html = '';
    for (const [cat, amount] of Object.entries(spending)) {
        if (amount > 0) {
            const percentage = (amount / total) * 100;
            html += `<div class="category-item"><div class="category-name"><i class="fas fa-${cat === 'Food' ? 'utensils' : cat === 'Rent' ? 'home' : cat === 'Transport' ? 'car' : cat === 'Shopping' ? 'shopping-bag' : cat === 'Entertainment' ? 'film' : cat === 'Healthcare' ? 'heartbeat' : 'piggy-bank'}" style="color: ${colors[cat]}"></i><strong>${cat}</strong></div><div class="category-bar"><div class="category-bar-fill" style="width: ${percentage}%; background: ${colors[cat]}"></div></div><span>${symbol}${amount.toFixed(2)} (${percentage.toFixed(0)}%)</span></div>`;
        }
    }
    return html;
}

function generateRecommendations(user, customRecs = []) {
    const recommendations = [];
    const salary = user.salary || 0;
    const transactions = user.transactions || [];
    const totalExpenses = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const totalSaved = transactions.filter(t => t.category === 'Savings').reduce((sum, t) => sum + Number(t.amount), 0);
    const symbol = getCurrencySymbol();
    
    const prediction = predictNextMonthExpenses();
    if (prediction && !prediction.error && prediction.trend === 'increasing') {
        recommendations.push({ icon: "fa-chart-line", text: `📈 AI predicts your expenses will increase by ${Math.abs(prediction.monthOverMonthChange)}% next month. Start cutting back now!` });
    }
    
    if (salary > 0 && totalSaved < salary * 0.1) recommendations.push({ icon: "fa-piggy-bank", text: "Increase your savings rate to at least 10% of your income. Automate monthly transfers." });
    if (salary > 0 && totalExpenses > salary * 0.7) recommendations.push({ icon: "fa-cut", text: "Your expenses exceed 70% of income. Review and reduce non-essential spending." });
    
    const foodSpending = transactions.filter(t => t.category === 'Food').reduce((sum, t) => sum + Number(t.amount), 0);
    if (salary > 0 && foodSpending > salary * 0.15) recommendations.push({ icon: "fa-utensils", text: "Food expenses are high. Try meal prepping and reducing dining out." });
    
    const hasBudgets = Object.values(user.budgets || {}).some(b => b > 0);
    if (!hasBudgets) recommendations.push({ icon: "fa-wallet", text: "Set up budgets in the Budget Planner to track and control your spending." });
    
    if (salary > 0 && totalSaved < salary * 0.5) recommendations.push({ icon: "fa-shield-alt", text: `Build an emergency fund covering 3-6 months of expenses. Aim to save ${symbol}${(salary * 0.5).toFixed(2)}.` });
    
    customRecs.forEach(rec => recommendations.push({ icon: "fa-lightbulb", text: rec }));
    
    if (recommendations.length === 0) recommendations.push({ icon: "fa-star", text: "Excellent financial habits! Keep tracking your expenses and maintaining your budgets." });
    
    return recommendations.slice(0, 5);
}

function generateQuickTips() {
    return [
        { icon: "fa-chart-line", text: "Track every expense for 30 days to understand your spending patterns." },
        { icon: "fa-piggy-bank", text: "Follow the 50/30/20 rule: 50% needs, 30% wants, 20% savings." },
        { icon: "fa-credit-card", text: "Pay credit cards in full each month to avoid interest charges." },
        { icon: "fa-file-invoice", text: "Review subscriptions monthly - cancel unused ones." },
        { icon: "fa-calculator", text: "Use the 24-hour rule before making non-essential purchases over $50." }
    ];
}

// Refresh button event
document.getElementById('refreshReportBtn')?.addEventListener('click', () => {
    refreshFinancialReport();
    showNotification('Financial report refreshed!', 'success');
});

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; padding: 12px 24px; border-radius: 40px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'}; color: white;
        z-index: 10000; animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Listen for currency changes
window.addEventListener('currencyChanged', () => { refreshFinancialReport(); });
window.addEventListener('storage', (e) => { if (e.key === USERS_KEY) refreshFinancialReport(); });

// Initialize page
window.onload = () => {
    if (!getCurrentUser()) {
        window.location.href = 'login.html';
        return;
    }
    refreshFinancialReport();
};