const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

document.getElementById('registerForm').onsubmit = function(e) {
    e.preventDefault();
    const fullName = document.getElementById('fullName')?.value.trim() || '';
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirm = document.getElementById('registerConfirm').value;
    const errorDiv = document.getElementById('registerError');
    errorDiv.textContent = '';

    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        errorDiv.textContent = 'Please enter a valid email address.';
        return;
    }
    if (password.length < 6) {
        errorDiv.textContent = 'Password must be at least 6 characters.';
        return;
    }
    if (password !== confirm) {
        errorDiv.textContent = 'Passwords do not match.';
        return;
    }

    // Send registration data to PHP backend
    const formData = new FormData();
    formData.append('name', fullName || email.split('@')[0]);
    formData.append('email', email);
    formData.append('password', password);

    fetch('register.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Optionally auto-login
            localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email, name: fullName || email.split('@')[0] }));
            window.location.href = 'dashboard.html';
        } else {
            errorDiv.textContent = data.error || 'Registration failed.';
        }
    })
    .catch(err => {
        errorDiv.textContent = 'Error connecting to server.';
    });
};