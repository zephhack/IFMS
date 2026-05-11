const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

// ============ AI CHAT ASSISTANT KNOWLEDGE BASE ============
const aiKnowledge = {
    // General questions
    "what is ifms": "IFMS (Intelligent Financial Management System) is a personal finance tool that helps you track expenses, manage budgets, set financial goals, and get AI-powered insights. All your data stays locally in your browser - no sharing with external servers!",
    
    "how to add transaction": "To add a transaction:\n1. Go to the Transactions page\n2. Fill in the description (e.g., 'Grocery shopping')\n3. Enter the amount\n4. Select a category (Food, Rent, Transport, etc.)\n5. Pick the date\n6. Click 'Add Transaction'\nYour transaction will appear in the history list below.",
    
    "how to create budget": "To create a budget:\n1. Go to the Budget Planner page\n2. Enter your monthly budget for each category (Food, Rent, Transport, Shopping, etc.)\n3. Click 'Save Budgets'\n4. The system will show progress bars comparing your actual spending against your budget.",
    
    "pay day tracker": "The Pay Day Tracker helps you manage money between paychecks:\n1. Go to Budget Planner\n2. Set your pay day date (e.g., 15th or last day)\n3. Enter your monthly income\n4. Choose pay frequency (monthly, bi-weekly, or weekly)\n5. The system shows:\n   - Days until next pay day\n   - Daily spending limit\n   - Remaining budget for the cycle\n   - Upcoming pay dates",
    
    "50 30 20 rule": "The 50/30/20 rule is a simple budgeting method:\n• 50% of income goes to NEEDS (rent, groceries, utilities, transportation)\n• 30% goes to WANTS (dining out, entertainment, shopping)\n• 20% goes to SAVINGS & DEBT (emergency fund, investments, paying off debt)\n\nIFMS helps you track spending across categories to follow this rule!",
    
    "save money": "Here are proven money-saving tips:\n1. Track every expense for a month (IFMS helps with this!)\n2. Use the 50/30/20 budget rule\n3. Cancel unused subscriptions\n4. Cook at home instead of dining out\n5. Use the Pay Day Tracker to avoid overspending\n6. Set specific savings goals in your Profile\n7. Review the Smart Advice page for personalized tips",
    
    "investment": "Before investing:\n1. Build an emergency fund (3-6 months of expenses)\n2. Pay off high-interest debt\n3. Set clear financial goals\n4. Start with low-cost index funds or ETFs\n5. Consider consulting a financial advisor\n\nIFMS helps you track savings and budget for investments!",
    
    "credit card debt": "To tackle credit card debt:\n1. List all debts with interest rates\n2. Use avalanche method (highest interest first) or snowball method (smallest balance first)\n3. Pay more than minimum payment\n4. Consider balance transfer to lower interest card\n5. Stop using cards while paying down debt\n6. Use IFMS to track debt payments in transactions",
    
    "emergency fund": "An emergency fund is money set aside for unexpected expenses (job loss, medical bills, car repairs).\n\nRecommended amount: 3-6 months of living expenses.\n\nHow to build it:\n1. Start with $1,000 goal\n2. Automate small monthly transfers\n3. Use IFMS to track progress in your goals",
    
    "export data": "To export your data:\n1. Go to Reports page\n2. Select date range and report type\n3. Click 'Export CSV' for transaction reports\n\nFor complete backup:\n1. Go to Security page\n2. Click 'Export All Data'\n3. Save the JSON file\n\nTo restore: Use 'Import Data' on Security page",
    
    "change password": "To change your password:\n1. Go to Security page\n2. Enter your current password\n3. Enter new password (minimum 6 characters)\n4. Confirm new password\n5. Click 'Update Password'\n\nYour password will be updated immediately.",
    
    "delete transaction": "To delete a transaction:\n1. Go to Transactions page\n2. Find the transaction in the list\n3. Click the trash icon (delete button) next to it\n4. Confirm deletion\n\nThe transaction will be permanently removed.",
    
    "dashboard overview": "The Dashboard shows:\n• KPI Cards: Income, Expenses, Remaining balance, Savings rate\n• Category Chart: Spending breakdown by category\n• Trend Chart: Monthly spending over time\n• Recent Transactions: Latest 5 expenses\n• Smart Alerts: Warnings about overspending\n\nUse this as your financial command center!",
    
    "analysis page": "The Analysis page provides deep insights:\n• Monthly spending trends with adjustable time periods (3/6/12 months)\n• Category breakdown chart\n• Top spending categories list\n• Spending insights with personalized recommendations\n\nGreat for understanding your spending patterns over time!",
    
    "smart advice": "The Smart Advice page uses AI to analyze your spending and provides:\n• Personalized money-saving tips\n• Budget recommendations based on your income\n• Goal tracking suggestions\n• Alerts for overspending categories\n\nCheck this page regularly for actionable insights!",
    
    "reports page": "The Reports page lets you:\n• Generate financial reports by date range\n• Filter by category\n• Choose report types (Summary, Detailed, Category)\n• Export to CSV for tax purposes or analysis\n• Print reports for record-keeping\n\nPerfect for tax preparation or financial reviews!",
    
    "profile settings": "In your Profile page you can:\n• Update your name and contact info\n• Set monthly salary (for accurate advice)\n• Add financial goals (e.g., 'Save $10k for house')\n• View account statistics and activity\n\nKeeping this updated improves AI recommendations!",
    
    "demo account": "Demo account credentials:\nEmail: demo@ifms.com\nPassword: demo123\n\nThis account comes with sample transactions and budgets so you can explore all features before creating your own account!",
    
    "data privacy": "IFMS takes privacy seriously:\n• All data stored ONLY in your browser's localStorage\n• No data ever sent to external servers\n• No tracking, no analytics, no cookies\n• You can export and delete your data anytime\n• Open source friendly - inspect the code yourself!",
    
    "forgot password": "Since IFMS runs locally in your browser, there's no password recovery system. If you forget your password:\n1. Create a new account with a different email\n2. Or clear browser data and start fresh\n3. Consider using a password manager\n\nTip: Use the demo account (demo@ifms.com / demo123) to explore features!",
    
    "mobile responsive": "Yes! IFMS is fully responsive and works on:\n• Desktop browsers\n• Tablets\n• Mobile phones\n\nThe sidebar collapses on mobile for better viewing. All charts and forms adjust to screen size automatically.",
    
    "free": "IFMS is completely FREE! No subscriptions, no hidden fees, no premium tiers. All features are available to everyone because everything runs locally in your browser.",
    
    "open source": "IFMS is designed to be transparent. You can:\n• View all source code in your browser's DevTools\n• Save and modify the HTML/CSS/JS files locally\n• Run it completely offline after downloading\n• No backend servers means full control of your data!",
    
    "categories": "Available transaction categories:\n• Food (groceries, restaurants, takeout)\n• Rent (rent, utilities, mortgage)\n• Transport (gas, Uber, public transit)\n• Shopping (clothes, electronics, home goods)\n• Entertainment (movies, concerts, subscriptions)\n• Healthcare (doctor visits, medicine, insurance)\n• Savings (transfers to savings accounts)\n• Other (everything else)",
    
    "default": "I'm here to help with IFMS and personal finance! You can ask me about:\n• Adding transactions and creating budgets\n• The Pay Day Tracker\n• Saving money and investing\n• Understanding financial concepts (50/30/20 rule, emergency funds)\n• Using specific features of IFMS\n\nWhat would you like to know?"
};

// AI Response Generator
function getAIResponse(question) {
    const lowerQuestion = question.toLowerCase().trim();
    
    // Check for exact matches or keywords
    for (const [key, response] of Object.entries(aiKnowledge)) {
        if (lowerQuestion.includes(key)) {
            return response;
        }
    }
    
    // Keyword-based responses
    if (lowerQuestion.includes("budget") || lowerQuestion.includes("budgeting")) {
        return aiKnowledge["how to create budget"];
    }
    if (lowerQuestion.includes("transaction") || lowerQuestion.includes("expense") || lowerQuestion.includes("spending")) {
        return aiKnowledge["how to add transaction"];
    }
    if (lowerQuestion.includes("pay day") || lowerQuestion.includes("paycheck") || lowerQuestion.includes("salary")) {
        return aiKnowledge["pay day tracker"];
    }
    if (lowerQuestion.includes("save") || lowerQuestion.includes("saving") || lowerQuestion.includes("tips")) {
        return aiKnowledge["save money"];
    }
    if (lowerQuestion.includes("invest")) {
        return aiKnowledge["investment"];
    }
    if (lowerQuestion.includes("debt") || lowerQuestion.includes("credit card")) {
        return aiKnowledge["credit card debt"];
    }
    if (lowerQuestion.includes("emergency") || lowerQuestion.includes("fund")) {
        return aiKnowledge["emergency fund"];
    }
    if (lowerQuestion.includes("export") || lowerQuestion.includes("backup")) {
        return aiKnowledge["export data"];
    }
    if (lowerQuestion.includes("password") || lowerQuestion.includes("security")) {
        return aiKnowledge["change password"];
    }
    if (lowerQuestion.includes("delete") || lowerQuestion.includes("remove")) {
        return aiKnowledge["delete transaction"];
    }
    if (lowerQuestion.includes("dashboard")) {
        return aiKnowledge["dashboard overview"];
    }
    if (lowerQuestion.includes("analysis")) {
        return aiKnowledge["analysis page"];
    }
    if (lowerQuestion.includes("advice") || lowerQuestion.includes("smart")) {
        return aiKnowledge["smart advice"];
    }
    if (lowerQuestion.includes("report")) {
        return aiKnowledge["reports page"];
    }
    if (lowerQuestion.includes("profile")) {
        return aiKnowledge["profile settings"];
    }
    if (lowerQuestion.includes("demo")) {
        return aiKnowledge["demo account"];
    }
    if (lowerQuestion.includes("privacy") || lowerQuestion.includes("secure") || lowerQuestion.includes("safe")) {
        return aiKnowledge["data privacy"];
    }
    if (lowerQuestion.includes("mobile") || lowerQuestion.includes("phone") || lowerQuestion.includes("responsive")) {
        return aiKnowledge["mobile responsive"];
    }
    if (lowerQuestion.includes("free") || lowerQuestion.includes("cost") || lowerQuestion.includes("price")) {
        return aiKnowledge["free"];
    }
    if (lowerQuestion.includes("open source") || lowerQuestion.includes("code")) {
        return aiKnowledge["open source"];
    }
    if (lowerQuestion.includes("category")) {
        return aiKnowledge["categories"];
    }
    
    return aiKnowledge["default"];
}

// Chat functionality
let isTyping = false;

function addMessage(role, content) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    if (role === 'ai') {
        messageDiv.innerHTML = `
            <div class="message-avatar"><i class="fas fa-robot"></i></div>
            <div class="message-content">${content}</div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-content">${content}</div>
            <div class="message-avatar"><i class="fas fa-user"></i></div>
        `;
    }
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar"><i class="fas fa-robot"></i></div>
        <div class="typing-indicator"><span></span><span></span><span></span></div>
    `;
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const question = input.value.trim();
    
    if (!question) return;
    
    // Add user message
    addMessage('user', question);
    input.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Simulate AI thinking (more realistic)
    setTimeout(() => {
        removeTypingIndicator();
        const response = getAIResponse(question);
        addMessage('ai', response);
        
        // Save conversation to localStorage for persistence
        saveConversation(question, response);
    }, 500 + Math.random() * 500);
}

function saveConversation(question, answer) {
    const user = getCurrentUser();
    if (!user) return;
    
    const conversations = JSON.parse(localStorage.getItem(`ifms_chat_${user.email}`) || '[]');
    conversations.unshift({
        question: question,
        answer: answer,
        timestamp: new Date().toISOString()
    });
    
    // Keep last 50 conversations
    if (conversations.length > 50) conversations.pop();
    localStorage.setItem(`ifms_chat_${user.email}`, JSON.stringify(conversations));
}

// Quick question buttons
document.querySelectorAll('.quick-question').forEach(btn => {
    btn.addEventListener('click', () => {
        const question = btn.dataset.question;
        document.getElementById('chatInput').value = question;
        sendMessage();
    });
});

// FAQ Accordion and Search functionality
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('open')) {
                    otherItem.classList.remove('open');
                }
            });
            item.classList.toggle('open');
        });
    });
    
    // Category filtering
    const categoryBtns = document.querySelectorAll('.category-btn');
    const categorySections = document.querySelectorAll('.faq-category-section');
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            if (category === 'all') {
                categorySections.forEach(section => section.style.display = 'block');
            } else {
                categorySections.forEach(section => {
                    section.style.display = section.dataset.category === category ? 'block' : 'none';
                });
            }
        });
    });
    
    // Search functionality
    const searchInput = document.getElementById('faqSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const allFaqItems = document.querySelectorAll('.faq-item');
            
            allFaqItems.forEach(item => {
                const question = item.querySelector('.faq-question span').textContent.toLowerCase();
                const answer = item.querySelector('.faq-answer').textContent.toLowerCase();
                
                if (question.includes(searchTerm) || answer.includes(searchTerm)) {
                    item.style.display = 'block';
                    const parentSection = item.closest('.faq-category-section');
                    if (parentSection) parentSection.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
            
            if (searchTerm) {
                document.querySelectorAll('.faq-category-section').forEach(section => {
                    const hasVisibleItems = Array.from(section.querySelectorAll('.faq-item')).some(
                        item => item.style.display !== 'none'
                    );
                    section.style.display = hasVisibleItems ? 'block' : 'none';
                });
            } else {
                const activeCategory = document.querySelector('.category-btn.active').dataset.category;
                if (activeCategory === 'all') {
                    document.querySelectorAll('.faq-category-section').forEach(s => s.style.display = 'block');
                } else {
                    document.querySelectorAll('.faq-category-section').forEach(s => {
                        s.style.display = s.dataset.category === activeCategory ? 'block' : 'none';
                    });
                }
            }
        });
    }
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
    if (!getCurrentUser()) {
        window.location.href = 'login.html';
        return;
    }
    
    initFAQ();
    
    // Enter key support for chat
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
});