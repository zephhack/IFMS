// Forgot Password Functionality
const USERS_KEY = 'ifms_users';

let currentResetEmail = null;

function findUser() {
    const email = document.getElementById('resetEmail').value.trim();
    const errorDiv = document.getElementById('step1Message');
    
    if (!email) {
        errorDiv.innerHTML = '<div class="error-message">Please enter your email address.</div>';
        return;
    }
    
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find(u => u.email === email);
    
    if (!user) {
        errorDiv.innerHTML = '<div class="error-message">No account found with this email address.</div>';
        return;
    }
    
    // Store email for later
    currentResetEmail = email;
    
    // Display security question
    document.getElementById('securityQuestionDisplay').value = user.securityQuestion || 'What is your favorite color?';
    
    // Show step 2, hide step 1
    document.getElementById('step1').style.display = 'none';
    document.getElementById('step2').style.display = 'block';
    
    errorDiv.innerHTML = '';
}

function goBackToStep1() {
    document.getElementById('step2').style.display = 'none';
    document.getElementById('step1').style.display = 'block';
    document.getElementById('step2Message').innerHTML = '';
}

function verifySecurityAnswer() {
    const answer = document.getElementById('securityAnswer').value.trim().toLowerCase();
    const errorDiv = document.getElementById('step2Message');
    
    if (!answer) {
        errorDiv.innerHTML = '<div class="error-message">Please enter your security answer.</div>';
        return;
    }
    
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find(u => u.email === currentResetEmail);
    
    if (!user) {
        errorDiv.innerHTML = '<div class="error-message">User not found. Please restart the process.</div>';
        return;
    }
    
    // Verify answer (case insensitive)
    const storedAnswer = (user.securityAnswer || '').toLowerCase();
    if (storedAnswer !== answer && storedAnswer !== answer) {
        errorDiv.innerHTML = '<div class="error-message">Incorrect answer. Please try again.</div>';
        return;
    }
    
    // Show step 3
    document.getElementById('step2').style.display = 'none';
    document.getElementById('step3').style.display = 'block';
    errorDiv.innerHTML = '';
}

function resetPassword() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorDiv = document.getElementById('step3Message');
    
    if (!newPassword) {
        errorDiv.innerHTML = '<div class="error-message">Please enter a new password.</div>';
        return;
    }
    
    if (newPassword.length < 6) {
        errorDiv.innerHTML = '<div class="error-message">Password must be at least 6 characters.</div>';
        return;
    }
    
    if (newPassword !== confirmPassword) {
        errorDiv.innerHTML = '<div class="error-message">Passwords do not match.</div>';
        return;
    }
    
    // Simple hash function for password
    function hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return btoa(hash + "IFMS_SALT_2024" + password.length);
    }
    
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const userIndex = users.findIndex(u => u.email === currentResetEmail);
    
    if (userIndex === -1) {
        errorDiv.innerHTML = '<div class="error-message">User not found. Please restart the process.</div>';
        return;
    }
    
    // Update password
    users[userIndex].password = hashPassword(newPassword);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    errorDiv.innerHTML = '<div class="success-message">Password reset successful! Redirecting to login...</div>';
    
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 2000);
}

// Also make sure the forgot-password.html has the correct script reference
// The script tag should be: <script src="forgot-password.js"></script>
// NOT: <script src="forgot-password.js"></script> with any folder path