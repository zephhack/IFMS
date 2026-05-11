// navigation.js - Complete Navigation with All Items

// Make sure USERS_KEY and SESSION_KEY are defined
const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function generateNavigation(currentPage) {
    const pages = [
        { name: 'Dashboard', icon: 'fa-tachometer-alt', file: 'dashboard.html' },
        { name: 'Transactions', icon: 'fa-exchange-alt', file: 'transactions.html' },
        { name: 'Budget Planner', icon: 'fa-wallet', file: 'budget.html' },
        { name: 'Analysis', icon: 'fa-chart-pie', file: 'analysis.html' },
        { name: 'Smart Advice', icon: 'fa-lightbulb', file: 'advice.html' },
        { name: 'Reports', icon: 'fa-file-alt', file: 'reports.html' },
        { name: 'Profile', icon: 'fa-user-circle', file: 'profile.html' },
        { name: 'Security', icon: 'fa-shield-alt', file: 'security.html' },
        { name: 'Settings', icon: 'fa-cog', file: 'settings.html' },
        { name: 'FAQ', icon: 'fa-question-circle', file: 'faq.html' },
        { name: 'Content Manager', icon: 'fa-folder-open', file: 'content-manager.html' }
    ];
    
    return pages.map(page => `
        <a href="${page.file}" class="nav-item ${currentPage === page.file ? 'active' : ''}">
            <i class="fas ${page.icon}"></i>
            <span>${page.name}</span>
        </a>
    `).join('');
}

function updateNavigationOnAllPages() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    const navMenu = document.querySelector('.nav-menu');
    
    console.log('Updating navigation. Current page:', currentPage);
    console.log('Nav menu element found:', navMenu);
    
    if (navMenu) {
        navMenu.innerHTML = generateNavigation(currentPage);
        console.log('Navigation loaded successfully');
    } else {
        console.error('Navigation menu container (.nav-menu) not found!');
        // Try again after a short delay
        setTimeout(() => {
            const retryNav = document.querySelector('.nav-menu');
            if (retryNav) {
                retryNav.innerHTML = generateNavigation(currentPage);
                console.log('Navigation loaded on retry');
            }
        }, 100);
    }
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        const newLogoutBtn = logoutBtn.cloneNode(true);
        logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);
        newLogoutBtn.onclick = function(e) {
            e.preventDefault();
            localStorage.removeItem(SESSION_KEY);
            window.location.href = 'login.html';
        };
    }
}

// Check if user is authenticated
function checkAuth() {
    const user = getCurrentUser();
    const currentPage = window.location.pathname.split('/').pop();
    const publicPages = ['login.html', 'register.html', 'index.html', 'logout.html', 'forgot-password.html'];
    
    if (!user && !publicPages.includes(currentPage)) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Initialize navigation when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - checking auth');
    if (checkAuth()) {
        updateNavigationOnAllPages();
    }
});

// Also run immediately if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        if (checkAuth()) updateNavigationOnAllPages();
    });
} else {
    // DOM already loaded, run now
    if (checkAuth()) {
        updateNavigationOnAllPages();
    }
}