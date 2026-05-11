// login.js - Updated working version
const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return btoa(hash + "IFMS_SALT_2024" + password.length);
}

function initializeDemoUser() {
    let users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const demoExists = users.some(u => u.email === 'demo@ifms.com');
    
    if (!demoExists) {
        const demoUser = {
            id: 'user_demo',
            email: 'demo@ifms.com',
            username: 'demouser',
            fullName: 'Demo User',
            firstName: 'Demo',
            lastName: 'User',
            password: hashPassword('demo123'),
            phoneNumber: '+1234567890',
            salary: 5000,
            salaryCurrency: 'USD',
            securityQuestion: 'What is your favorite color?',
            securityAnswer: 'blue',
            selectedCurrency: { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" },
            preferredCurrency: "USD",
            transactions: [
                { description: "Grocery Shopping", amount: 85.50, category: "Food", date: new Date().toISOString().split('T')[0], currency: "USD" },
                { description: "Monthly Rent", amount: 1500, category: "Rent", date: new Date().toISOString().split('T')[0], currency: "USD" },
                { description: "Uber Ride", amount: 25.00, category: "Transport", date: new Date().toISOString().split('T')[0], currency: "USD" },
                { description: "Netflix Subscription", amount: 15.99, category: "Entertainment", date: new Date().toISOString().split('T')[0], currency: "USD" },
                { description: "Amazon Shopping", amount: 120.00, category: "Shopping", date: new Date().toISOString().split('T')[0], currency: "USD" }
            ],
            budgets: {
                budgetFood: 500, budgetRent: 1500, budgetTransport: 200,
                budgetShopping: 300, budgetEntertainment: 150, budgetHealthcare: 100,
                budgetSavings: 500, budgetOther: 200
            },
            bills: [],
            accounts: [],
            financialGoals: [],
            createdAt: new Date().toISOString(),
            lastLogin: null
        };
        users.push(demoUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        console.log('Demo user created successfully');
    }
}

// Initialize demo user
initializeDemoUser();

document.getElementById('loginForm').onsubmit = function(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    errorDiv.textContent = '';
    if (!email) {
        errorDiv.textContent = 'Please enter your email address.';
        return;
    }
    if (!password) {
        errorDiv.textContent = 'Please enter your password.';
        return;
    }

    // AJAX login to PHP backend
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    fetch('login.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success && data.user) {
            // Save session in localStorage (optional)
            localStorage.setItem(SESSION_KEY, JSON.stringify({
                email: data.user.email,
                name: data.user.name,
                id: data.user.id,
                createdAt: new Date().toISOString()
            }));
            window.location.href = 'dashboard.html';
        } else {
            errorDiv.textContent = data.error || 'Invalid email or password.';
        }
    })
    .catch(err => {
        errorDiv.textContent = 'Error connecting to server.';
    });
};