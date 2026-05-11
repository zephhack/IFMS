// ============================================================
// AUTHENTICATION SYSTEM FOR IFMS
// ============================================================

const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes inactivity timeout

// ============================================================
// PASSWORD HASHING (Simple but effective for localStorage)
// ============================================================

function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    // Add salt for extra security
    const salt = "IFMS_SALT_2024";
    return btoa(hash + salt + password.length);
}

function verifyPassword(inputPassword, storedHash) {
    return hashPassword(inputPassword) === storedHash;
}

// ============================================================
// USER MANAGEMENT
// ============================================================

function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getUserByEmail(email) {
    const users = getUsers();
    return users.find(u => u.email === email);
}

function getUserByUsername(username) {
    const users = getUsers();
    return users.find(u => u.username === username);
}

function createUser(userData) {
    const users = getUsers();
    
    // Check if email exists
    if (users.some(u => u.email === userData.email)) {
        return { success: false, error: 'Email already registered' };
    }
    
    // Check if username exists
    if (users.some(u => u.username === userData.username)) {
        return { success: false, error: 'Username already taken' };
    }
    
    // Hash password
    const hashedPassword = hashPassword(userData.password);
    
    const newUser = {
        id: 'user_' + Date.now(),
        email: userData.email,
        username: userData.username,
        fullName: userData.fullName,
        firstName: userData.firstName,
        lastName: userData.lastName,
        password: hashedPassword,
        phoneNumber: userData.phoneNumber || '',
        salary: userData.salary || 0,
        salaryCurrency: userData.salaryCurrency || 'ZMW',
        securityQuestion: userData.securityQuestion,
        securityAnswer: userData.securityAnswer.toLowerCase(),
        selectedCurrency: { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", flag: "🇿🇲" },
        preferredCurrency: "ZMW",
        transactions: [],
        budgets: {},
        bills: [],
        accounts: [],
        financialGoals: [],
        reminderSettings: {
            enableEmail: false,
            enableSMS: false,
            enableBrowser: true,
            email: userData.email,
            phone: userData.phoneNumber || ''
        },
        createdAt: new Date().toISOString(),
        lastLogin: null,
        lastActivity: null,
        loginAttempts: 0,
        lockedUntil: null
    };
    
    users.push(newUser);
    saveUsers(users);
    
    return { success: true, user: newUser };
}

// ============================================================
// SESSION MANAGEMENT
// ============================================================

function createSession(email, rememberMe = false) {
    const session = {
        email: email,
        createdAt: new Date().toISOString(),
        expiresAt: rememberMe ? null : new Date(Date.now() + SESSION_TIMEOUT).toISOString(),
        rememberMe: rememberMe,
        sessionId: 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
    };
    
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    
    // Update user's last login
    const users = getUsers();
    const userIndex = users.findIndex(u => u.email === email);
    if (userIndex !== -1) {
        users[userIndex].lastLogin = new Date().toISOString();
        users[userIndex].lastActivity = new Date().toISOString();
        users[userIndex].loginAttempts = 0;
        users[userIndex].lockedUntil = null;
        saveUsers(users);
    }
    
    return session;
}

function getCurrentSession() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    
    // Check if session expired
    if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
        destroySession();
        return null;
    }
    
    return session;
}

function getCurrentUser() {
    const session = getCurrentSession();
    if (!session) return null;
    
    const users = getUsers();
    const user = users.find(u => u.email === session.email);
    
    if (user) {
        // Update last activity
        user.lastActivity = new Date().toISOString();
        saveUsers(users);
    }
    
    return user;
}

function updateLastActivity() {
    const session = getCurrentSession();
    if (!session) return;
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.email === session.email);
    if (userIndex !== -1) {
        users[userIndex].lastActivity = new Date().toISOString();
        saveUsers(users);
    }
    
    // Refresh session expiry if not remember me
    if (!session.rememberMe && session.expiresAt) {
        session.expiresAt = new Date(Date.now() + SESSION_TIMEOUT).toISOString();
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
}

function destroySession() {
    localStorage.removeItem(SESSION_KEY);
}

function logout() {
    const user = getCurrentUser();
    if (user) {
        user.lastActivity = new Date().toISOString();
        const users = getUsers();
        const userIndex = users.findIndex(u => u.email === user.email);
        if (userIndex !== -1) {
            users[userIndex] = user;
            saveUsers(users);
        }
    }
    destroySession();
    window.location.href = 'login.html';
}

// ============================================================
// LOGIN FUNCTION
// ============================================================

function login(email, password, rememberMe = false) {
    const users = getUsers();
    const user = users.find(u => u.email === email);
    
    // Check if account is locked
    if (user && user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const remainingMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
        return { success: false, error: `Account locked. Try again in ${remainingMinutes} minutes.` };
    }
    
    if (!user) {
        return { success: false, error: 'Invalid email or password' };
    }
    
    if (!verifyPassword(password, user.password)) {
        // Increment failed attempts
        user.loginAttempts = (user.loginAttempts || 0) + 1;
        
        // Lock after 5 failed attempts
        if (user.loginAttempts >= 5) {
            user.lockedUntil = new Date(Date.now() + 15 * 60000).toISOString();
            saveUsers(users);
            return { success: false, error: 'Too many failed attempts. Account locked for 15 minutes.' };
        }
        
        saveUsers(users);
        return { success: false, error: 'Invalid email or password' };
    }
    
    // Reset attempts on successful login
    user.loginAttempts = 0;
    user.lockedUntil = null;
    saveUsers(users);
    
    createSession(email, rememberMe);
    
    return { success: true, user: user };
}

// ============================================================
// REGISTRATION FUNCTION
// ============================================================

function register(userData) {
    // Validation
    if (!userData.email || !userData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        return { success: false, error: 'Please enter a valid email address' };
    }
    
    if (!userData.username || userData.username.length < 3) {
        return { success: false, error: 'Username must be at least 3 characters' };
    }
    
    if (!userData.password || userData.password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
    }
    
    if (userData.password !== userData.confirmPassword) {
        return { success: false, error: 'Passwords do not match' };
    }
    
    if (!userData.securityAnswer || userData.securityAnswer.length < 2) {
        return { success: false, error: 'Please provide a security answer' };
    }
    
    return createUser(userData);
}

// ============================================================
// PASSWORD RESET FUNCTIONS
// ============================================================

function getUserSecurityQuestion(email) {
    const user = getUserByEmail(email);
    if (!user) return null;
    return user.securityQuestion;
}

function verifySecurityAnswer(email, answer) {
    const user = getUserByEmail(email);
    if (!user) return false;
    return user.securityAnswer === answer.toLowerCase().trim();
}

function resetPassword(email, newPassword) {
    if (!newPassword || newPassword.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
    }
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.email === email);
    
    if (userIndex === -1) {
        return { success: false, error: 'User not found' };
    }
    
    users[userIndex].password = hashPassword(newPassword);
    saveUsers(users);
    
    return { success: true };
}

function updatePassword(email, currentPassword, newPassword) {
    const user = getUserByEmail(email);
    if (!user) return { success: false, error: 'User not found' };
    
    if (!verifyPassword(currentPassword, user.password)) {
        return { success: false, error: 'Current password is incorrect' };
    }
    
    if (!newPassword || newPassword.length < 6) {
        return { success: false, error: 'New password must be at least 6 characters' };
    }
    
    user.password = hashPassword(newPassword);
    saveUsers([...getUsers().filter(u => u.email !== email), user]);
    
    return { success: true };
}

// ============================================================
// AUTO-LOGOUT ON INACTIVITY
// ============================================================

let activityTimeout;

function resetActivityTimeout() {
    if (activityTimeout) clearTimeout(activityTimeout);
    
    const session = getCurrentSession();
    if (session && !session.rememberMe) {
        activityTimeout = setTimeout(() => {
            const user = getCurrentUser();
            if (user) {
                showNotification('Session expired due to inactivity', 'warning');
                logout();
            }
        }, SESSION_TIMEOUT);
    }
}

function setupActivityTracking() {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
        document.addEventListener(event, () => {
            updateLastActivity();
            resetActivityTimeout();
        });
    });
    resetActivityTimeout();
}

// ============================================================
// DEMO ACCOUNT with ZMW currency
// ============================================================

function createDemoAccount() {
    const users = getUsers();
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
            phoneNumber: '+260123456789',
            salary: 5000,
            salaryCurrency: 'ZMW',
            securityQuestion: 'What is your favorite color?',
            securityAnswer: hashPassword('blue'),
            selectedCurrency: { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", flag: "🇿🇲" },
            preferredCurrency: "ZMW",
            transactions: [
                { description: "Grocery Shopping", amount: 850, category: "Food", date: new Date().toISOString().split('T')[0], currency: "ZMW" },
                { description: "Monthly Rent", amount: 3000, category: "Rent", date: new Date().toISOString().split('T')[0], currency: "ZMW" },
                { description: "Transport", amount: 200, category: "Transport", date: new Date().toISOString().split('T')[0], currency: "ZMW" },
                { description: "Shopping", amount: 500, category: "Shopping", date: new Date().toISOString().split('T')[0], currency: "ZMW" },
                { description: "Entertainment", amount: 150, category: "Entertainment", date: new Date().toISOString().split('T')[0], currency: "ZMW" }
            ],
            budgets: {
                budgetFood: 1500, budgetRent: 3000, budgetTransport: 500,
                budgetShopping: 800, budgetEntertainment: 400, budgetHealthcare: 300,
                budgetSavings: 1000, budgetOther: 500
            },
            bills: [
                { id: 'bill_demo1', name: 'Netflix', amount: 100, dueDay: 15, reminderDays: 3, category: 'Subscription' },
                { id: 'bill_demo2', name: 'Electricity Bill', amount: 250, dueDay: 10, reminderDays: 5, category: 'Utilities' }
            ],
            accounts: [
                { id: 'acc1', name: 'Main Bank Account', type: 'bank', balance: 5000, currency: 'ZMW' },
                { id: 'acc2', name: 'Cash Wallet', type: 'cash', balance: 1000, currency: 'ZMW' }
            ],
            createdAt: new Date().toISOString(),
            lastLogin: null,
            lastActivity: null,
            loginAttempts: 0,
            lockedUntil: null
        };
        users.push(demoUser);
        saveUsers(users);
        console.log('Demo user created with ZMW currency');
    }
}

function demoLogin() {
    const result = login('demo@ifms.com', 'demo123', false);
    if (result.success) {
        window.location.href = 'dashboard.html';
    } else {
        const errorDiv = document.getElementById('loginError');
        if (errorDiv) errorDiv.textContent = result.error;
    }
}

// ============================================================
// AUTH GUARD - Protect pages
// ============================================================

function requireAuth() {
    const user = getCurrentUser();
    const publicPages = ['login.html', 'register.html', 'index.html', 'forgot-password.html', 'logout.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (!user && !publicPages.includes(currentPage)) {
        window.location.href = 'login.html';
        return false;
    }
    
    if (user && !publicPages.includes(currentPage)) {
        setupActivityTracking();
    }
    
    return true;
}

// ============================================================
// EXPORT FUNCTIONS
// ============================================================

function exportUserData() {
    const user = getCurrentUser();
    if (!user) return;
    
    const exportData = {
        profile: {
            fullName: user.fullName,
            email: user.email,
            username: user.username,
            phoneNumber: user.phoneNumber,
            salary: user.salary,
            preferredCurrency: user.preferredCurrency,
            createdAt: user.createdAt
        },
        transactions: user.transactions || [],
        budgets: user.budgets || {},
        bills: user.bills || [],
        accounts: user.accounts || [],
        financialGoals: user.financialGoals || []
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ifms_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported successfully!', 'success');
}

function importUserData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            const user = getCurrentUser();
            if (!user) return;
            
            if (importedData.transactions) user.transactions = importedData.transactions;
            if (importedData.budgets) user.budgets = importedData.budgets;
            if (importedData.bills) user.bills = importedData.bills;
            if (importedData.accounts) user.accounts = importedData.accounts;
            if (importedData.financialGoals) user.financialGoals = importedData.financialGoals;
            
            const users = getUsers();
            const userIndex = users.findIndex(u => u.email === user.email);
            if (userIndex !== -1) users[userIndex] = user;
            saveUsers(users);
            
            showNotification('Data imported successfully!', 'success');
            setTimeout(() => location.reload(), 1500);
        } catch (error) {
            showNotification('Invalid file format', 'error');
        }
    };
    reader.readAsText(file);
}

function clearAllUserData() {
    if (confirm('⚠️ WARNING: This will delete ALL your financial data! This action cannot be undone. Are you sure?')) {
        const user = getCurrentUser();
        if (user) {
            user.transactions = [];
            user.budgets = {};
            user.bills = [];
            user.accounts = [];
            user.financialGoals = [];
            user.savingsGoal = 0;
            
            const users = getUsers();
            const userIndex = users.findIndex(u => u.email === user.email);
            if (userIndex !== -1) users[userIndex] = user;
            saveUsers(users);
            
            showNotification('All data cleared successfully!', 'success');
            setTimeout(() => location.reload(), 1500);
        }
    }
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.background = type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#ef4444';
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// ============================================================
// INITIALIZE
// ============================================================

// Create demo account on first load
createDemoAccount();

// Make functions globally available
window.auth = {
    login,
    register,
    logout,
    getCurrentUser,
    getCurrentSession,
    resetPassword,
    updatePassword,
    getUserSecurityQuestion,
    verifySecurityAnswer,
    exportUserData,
    importUserData,
    clearAllUserData,
    demoLogin
};

window.getCurrentUser = getCurrentUser;
window.getCurrentSession = getCurrentSession;
window.logout = logout;
window.requireAuth = requireAuth;
window.exportUserData = exportUserData;
window.clearAllUserData = clearAllUserData;

// Auto redirect if logged in and on login page
if (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html')) {
    const user = getCurrentUser();
    if (user) {
        window.location.href = 'dashboard.html';
    }
}

// ============================================================
// LOGIN FORM HANDLER
// ============================================================
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;
        
        const errorDiv = document.getElementById('loginError');
        const successDiv = document.getElementById('loginSuccess');
        if (errorDiv) errorDiv.textContent = '';
        if (successDiv) successDiv.textContent = '';
        
        if (!email) {
            if (errorDiv) errorDiv.textContent = 'Please enter your email';
            return;
        }
        if (!password) {
            if (errorDiv) errorDiv.textContent = 'Please enter your password';
            return;
        }
        
        const result = login(email, password, rememberMe);
        
        if (result.success) {
            if (successDiv) successDiv.textContent = 'Login successful! Redirecting...';
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            if (errorDiv) errorDiv.textContent = result.error;
        }
    });
    
    document.getElementById('demoLoginBtn')?.addEventListener('click', demoLogin);
}