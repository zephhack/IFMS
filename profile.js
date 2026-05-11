const USERS_KEY = 'ifms_users';
const SESSION_KEY = 'ifms_session';

let currentGoalId = null;
let currentPhotoData = null;
let cameraStream = null;
let videoElement = null;
let canvasElement = null;

function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find(u => u.email === session.email) || null;
}

function saveUser(user) {
    let users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    users = users.map(u => u.email === user.email ? user : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function showNotification(message, type = 'success') {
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

function getCurrencySymbol() {
    const user = getCurrentUser();
    return user?.selectedCurrency?.symbol || '$';
}

// ============================================================
// PROFILE PICTURE FUNCTIONS
// ============================================================

function loadProfilePicture() {
    const user = getCurrentUser();
    if (!user) return;
    
    const avatarImg = document.getElementById('profileAvatar');
    const avatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
    const removeBtn = document.getElementById('removePhotoBtn');
    
    if (user.profilePicture) {
        avatarImg.src = user.profilePicture;
        avatarImg.style.display = 'block';
        avatarPlaceholder.style.display = 'none';
        if (removeBtn) removeBtn.style.display = 'inline-block';
    } else {
        avatarImg.style.display = 'none';
        avatarPlaceholder.style.display = 'flex';
        if (removeBtn) removeBtn.style.display = 'none';
    }
}

function uploadProfilePicture(file) {
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please select an image file (JPEG, PNG, etc.)', 'error');
        return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showNotification('Image must be less than 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const imageData = event.target.result;
        
        // Optional: Compress image if too large
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            let width = img.width;
            let height = img.height;
            const maxSize = 400;
            
            if (width > height && width > maxSize) {
                height = (height * maxSize) / width;
                width = maxSize;
            } else if (height > maxSize) {
                width = (width * maxSize) / height;
                height = maxSize;
            }
            
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);
            
            const compressedData = canvas.toDataURL('image/jpeg', 0.8);
            saveProfilePicture(compressedData);
        };
        img.src = imageData;
    };
    reader.readAsDataURL(file);
}

function saveProfilePicture(imageData) {
    const user = getCurrentUser();
    if (!user) return;
    
    user.profilePicture = imageData;
    saveUser(user);
    
    // Update display
    const avatarImg = document.getElementById('profileAvatar');
    const avatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
    const removeBtn = document.getElementById('removePhotoBtn');
    
    if (avatarImg) {
        avatarImg.src = imageData;
        avatarImg.style.display = 'block';
    }
    if (avatarPlaceholder) avatarPlaceholder.style.display = 'none';
    if (removeBtn) removeBtn.style.display = 'inline-block';
    
    showNotification('Profile picture updated!', 'success');
}

function removeProfilePicture() {
    if (confirm('Remove your profile picture?')) {
        const user = getCurrentUser();
        if (user) {
            delete user.profilePicture;
            saveUser(user);
            
            const avatarImg = document.getElementById('profileAvatar');
            const avatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
            const removeBtn = document.getElementById('removePhotoBtn');
            
            if (avatarImg) avatarImg.style.display = 'none';
            if (avatarPlaceholder) avatarPlaceholder.style.display = 'flex';
            if (removeBtn) removeBtn.style.display = 'none';
            
            showNotification('Profile picture removed', 'success');
        }
    }
}

// ============================================================
// CAMERA FUNCTIONS
// ============================================================

async function openCamera() {
    const modal = document.getElementById('cameraModal');
    videoElement = document.getElementById('cameraVideo');
    canvasElement = document.getElementById('cameraCanvas');
    
    try {
        // Request camera access
        cameraStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: { exact: "user" }  // Front camera first
            } 
        });
        
        // If front camera fails, try any camera
        if (!cameraStream) {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
        }
        
        if (videoElement) {
            videoElement.srcObject = cameraStream;
            modal.style.display = 'flex';
        }
    } catch (err) {
        console.error('Camera error:', err);
        
        // Try again with default camera
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoElement) {
                videoElement.srcObject = cameraStream;
                modal.style.display = 'flex';
            }
        } catch (fallbackErr) {
            showNotification('Unable to access camera. Please check permissions.', 'error');
        }
    }
}

function capturePhoto() {
    if (!videoElement || !canvasElement) return;
    
    const video = videoElement;
    const canvas = canvasElement;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to data URL
    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    
    // Close camera
    closeCamera();
    
    // Save the captured photo
    saveProfilePicture(imageData);
}

function closeCamera() {
    const modal = document.getElementById('cameraModal');
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    if (videoElement) {
        videoElement.srcObject = null;
    }
    modal.style.display = 'none';
}

// ============================================================
// FINANCIAL GOAL TRACKER WITH PROGRESS PHOTOS
// ============================================================

function renderGoals() {
    const user = getCurrentUser();
    const container = document.getElementById('goalsList');
    if (!container) return;
    
    const goals = user.financialGoals || [];
    const symbol = getCurrencySymbol();
    
    if (goals.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--gray-500);"><i class="fas fa-bullseye" style="font-size: 48px;"></i><p>No goals yet. Add your first financial goal above!</p></div>';
        return;
    }
    
    container.innerHTML = goals.map(goal => {
        const percentage = (goal.currentAmount / goal.targetAmount) * 100;
        const daysLeft = goal.targetDate ? Math.ceil((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
        
        return `
            <div class="goal-card">
                <div class="goal-header">
                    <div class="goal-title">${escapeHtml(goal.name)}</div>
                    <div class="goal-amount">${symbol}${goal.currentAmount.toFixed(2)} / ${symbol}${goal.targetAmount.toFixed(2)}</div>
                </div>
                <div class="goal-progress">
                    <div class="progress-stats">
                        <span>Progress</span>
                        <span>${percentage.toFixed(1)}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                </div>
                ${goal.targetDate ? `<div style="font-size: 12px; color: var(--gray-500); margin-bottom: 10px;">
                    <i class="fas fa-calendar"></i> Target: ${new Date(goal.targetDate).toLocaleDateString()}
                    ${daysLeft > 0 ? ` (${daysLeft} days left)` : daysLeft === 0 ? ' (Due today!)' : ' (Past due)'}
                </div>` : ''}
                <div class="goal-achievements">
                    ${(goal.progressPhotos || []).map(photo => `
                        <img src="${photo.image}" class="achievement-photo" onclick="viewPhoto('${photo.image}')" title="${photo.caption || 'Progress photo'}">
                    `).join('')}
                    <div class="add-photo-btn" onclick="openAddPhotoModal('${goal.id}')">
                        <i class="fas fa-plus" style="font-size: 24px; color: var(--gray-500);"></i>
                    </div>
                </div>
                <div style="display: flex; gap: 10px; margin-top: 15px;">
                    <button class="btn-secondary" style="flex: 1;" onclick="addProgressToGoal('${goal.id}')">
                        <i class="fas fa-plus-circle"></i> Add Progress
                    </button>
                    <button class="btn-danger" style="flex: 0;" onclick="deleteGoal('${goal.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function addGoal() {
    const name = document.getElementById('newGoalName').value.trim();
    const targetAmount = parseFloat(document.getElementById('newGoalTarget').value);
    const targetDate = document.getElementById('newGoalDate').value;
    
    if (!name) {
        showNotification('Please enter a goal name', 'error');
        return;
    }
    if (isNaN(targetAmount) || targetAmount <= 0) {
        showNotification('Please enter a valid target amount', 'error');
        return;
    }
    
    const user = getCurrentUser();
    if (!user.financialGoals) user.financialGoals = [];
    
    const newGoal = {
        id: 'goal_' + Date.now(),
        name: name,
        targetAmount: targetAmount,
        currentAmount: 0,
        targetDate: targetDate || null,
        progressPhotos: [],
        createdAt: new Date().toISOString()
    };
    
    user.financialGoals.push(newGoal);
    saveUser(user);
    
    document.getElementById('newGoalName').value = '';
    document.getElementById('newGoalTarget').value = '';
    document.getElementById('newGoalDate').value = '';
    
    renderGoals();
    showNotification(`Goal "${name}" created successfully!`, 'success');
}

function addProgressToGoal(goalId) {
    const amount = parseFloat(prompt('Enter amount to add toward this goal:', '0'));
    if (isNaN(amount) || amount <= 0) return;
    
    const user = getCurrentUser();
    const goal = user.financialGoals.find(g => g.id === goalId);
    if (goal) {
        goal.currentAmount += amount;
        saveUser(user);
        renderGoals();
        
        if (goal.currentAmount >= goal.targetAmount) {
            showNotification(`🎉 Congratulations! You've achieved your goal "${goal.name}"!`, 'success');
        } else {
            showNotification(`Added ${getCurrencySymbol()}${amount.toFixed(2)} to "${goal.name}"`, 'success');
        }
    }
}

function deleteGoal(goalId) {
    if (confirm('Are you sure you want to delete this goal?')) {
        const user = getCurrentUser();
        user.financialGoals = user.financialGoals.filter(g => g.id !== goalId);
        saveUser(user);
        renderGoals();
        showNotification('Goal deleted', 'success');
    }
}

function openAddPhotoModal(goalId) {
    currentGoalId = goalId;
    document.getElementById('addPhotoModal').style.display = 'flex';
    document.getElementById('progressPhotoInput').value = '';
    document.getElementById('photoCaption').value = '';
}

function closeAddPhotoModal() {
    document.getElementById('addPhotoModal').style.display = 'none';
    currentGoalId = null;
}

function saveProgressPhoto() {
    const fileInput = document.getElementById('progressPhotoInput');
    const caption = document.getElementById('photoCaption').value;
    
    if (!fileInput.files || !fileInput.files[0]) {
        showNotification('Please select a photo', 'error');
        return;
    }
    
    const file = fileInput.files[0];
    if (!file.type.startsWith('image/')) {
        showNotification('Please select an image file', 'error');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        showNotification('Image must be less than 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const user = getCurrentUser();
        const goal = user.financialGoals.find(g => g.id === currentGoalId);
        if (goal) {
            if (!goal.progressPhotos) goal.progressPhotos = [];
            goal.progressPhotos.push({
                id: 'photo_' + Date.now(),
                image: event.target.result,
                caption: caption,
                date: new Date().toISOString()
            });
            saveUser(user);
            renderGoals();
            closeAddPhotoModal();
            showNotification('Progress photo added!', 'success');
        }
    };
    reader.readAsDataURL(file);
}

function viewPhoto(imageUrl) {
    const modal = document.getElementById('photoModal');
    const img = document.getElementById('modalPhotoImage');
    if (modal && img) {
        img.src = imageUrl;
        modal.style.display = 'flex';
    }
}

function closePhotoModal() {
    const modal = document.getElementById('photoModal');
    if (modal) modal.style.display = 'none';
}

function downloadPhoto() {
    const img = document.getElementById('modalPhotoImage');
    if (img && img.src) {
        const link = document.createElement('a');
        link.href = img.src;
        link.download = 'goal_progress.jpg';
        link.click();
    }
}

// ============================================================
// PROFILE FUNCTIONS
// ============================================================

function loadProfile() {
    const user = getCurrentUser();
    if (!user) { 
        window.location.href = 'login.html'; 
        return; 
    }
    
    document.getElementById('fullName').value = user.fullName || '';
    document.getElementById('profileEmail').value = user.email;
    document.getElementById('phoneNumber').value = user.phoneNumber || '';
    document.getElementById('salary').value = user.salary || '';
    document.getElementById('dob').value = user.dob || '';
    document.getElementById('occupation').value = user.occupation || '';
    
    loadProfilePicture();
    loadUserStats(user);
    loadAccountActivity(user);
    renderGoals();
}

function loadUserStats(user) {
    const transactions = user.transactions || [];
    const totalExpenses = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const avgExpense = transactions.length > 0 ? (totalExpenses / transactions.length).toFixed(2) : 0;
    const topCategory = getTopCategory(transactions);
    const goalsTotal = (user.financialGoals || []).reduce((sum, g) => sum + g.currentAmount, 0);
    const goalsTarget = (user.financialGoals || []).reduce((sum, g) => sum + g.targetAmount, 0);
    const symbol = getCurrencySymbol();
    
    document.getElementById('userStats').innerHTML = `
        <div class="stat-item"><span class="stat-label">Total Transactions:</span><span class="stat-value">${transactions.length}</span></div>
        <div class="stat-item"><span class="stat-label">Total Spent:</span><span class="stat-value">${symbol}${totalExpenses.toFixed(2)}</span></div>
        <div class="stat-item"><span class="stat-label">Average Expense:</span><span class="stat-value">${symbol}${avgExpense}</span></div>
        <div class="stat-item"><span class="stat-label">Top Category:</span><span class="stat-value">${topCategory || 'None'}</span></div>
        <div class="stat-item"><span class="stat-label">Goals Progress:</span><span class="stat-value">${symbol}${goalsTotal} / ${symbol}${goalsTarget}</span></div>
        <div class="stat-item"><span class="stat-label">Member Since:</span><span class="stat-value">${formatDate(user.createdAt) || 'N/A'}</span></div>
    `;
}

function getTopCategory(transactions) {
    const categoryMap = {};
    transactions.forEach(t => { categoryMap[t.category] = (categoryMap[t.category] || 0) + Number(t.amount); });
    let topCategory = null, maxAmount = 0;
    for (const [category, amount] of Object.entries(categoryMap)) {
        if (amount > maxAmount) { maxAmount = amount; topCategory = category; }
    }
    return topCategory;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function loadAccountActivity(user) {
    const lastLogin = user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'First login today';
    const lastTransaction = getLastTransactionDate(user.transactions);
    
    document.getElementById('accountActivity').innerHTML = `
        <div class="activity-item"><i class="fas fa-sign-in-alt"></i><div><strong>Last Login:</strong><br><small>${lastLogin}</small></div></div>
        <div class="activity-item"><i class="fas fa-receipt"></i><div><strong>Last Transaction:</strong><br><small>${lastTransaction || 'No transactions yet'}</small></div></div>
        <div class="activity-item"><i class="fas fa-calendar"></i><div><strong>Account Created:</strong><br><small>${formatDate(user.createdAt)}</small></div></div>
    `;
}

function getLastTransactionDate(transactions) {
    if (!transactions || transactions.length === 0) return null;
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    return formatDate(sorted[0].date);
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ============================================================
// EVENT LISTENERS
// ============================================================

document.getElementById('profileForm').onsubmit = function(e) {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;
    
    user.fullName = document.getElementById('fullName').value;
    user.phoneNumber = document.getElementById('phoneNumber').value;
    user.salary = parseFloat(document.getElementById('salary').value) || 0;
    user.dob = document.getElementById('dob').value;
    user.occupation = document.getElementById('occupation').value;
    user.lastUpdated = new Date().toISOString();
    
    saveUser(user);
    showNotification('Profile updated successfully!', 'success');
};

document.getElementById('uploadPhotoBtn')?.addEventListener('click', () => {
    document.getElementById('profilePhotoInput').click();
});

document.getElementById('takePhotoBtn')?.addEventListener('click', openCamera);

document.getElementById('removePhotoBtn')?.addEventListener('click', removeProfilePicture);

document.getElementById('profilePhotoInput')?.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        uploadProfilePicture(e.target.files[0]);
    }
});

document.getElementById('capturePhotoBtn')?.addEventListener('click', capturePhoto);

document.getElementById('closeCameraBtn')?.addEventListener('click', closeCamera);

document.getElementById('addGoalBtn')?.addEventListener('click', addGoal);

document.getElementById('savePhotoBtn')?.addEventListener('click', saveProgressPhoto);

document.getElementById('logoutBtn').onclick = function() {
    const user = getCurrentUser();
    if (user) { user.lastLogin = new Date().toISOString(); saveUser(user); }
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
};

// Make functions global for onclick handlers
window.openAddPhotoModal = openAddPhotoModal;
window.closeAddPhotoModal = closeAddPhotoModal;
window.addProgressToGoal = addProgressToGoal;
window.deleteGoal = deleteGoal;
window.viewPhoto = viewPhoto;
window.closePhotoModal = closePhotoModal;
window.downloadPhoto = downloadPhoto;

// Close modals on outside click
window.addEventListener('click', (e) => {
    const addModal = document.getElementById('addPhotoModal');
    const photoModal = document.getElementById('photoModal');
    const cameraModal = document.getElementById('cameraModal');
    if (e.target === addModal) closeAddPhotoModal();
    if (e.target === photoModal) closePhotoModal();
    if (e.target === cameraModal) closeCamera();
});

// Initialize
window.onload = function() {
    // Example: fetch user profile from PHP backend
    // Replace 1 with the actual user_id (e.g., from session or login)
    const userId = 1;
    fetch('profile_data.php?user_id=' + userId)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.profile) {
                document.getElementById('fullName').value = data.profile.name || '';
                document.getElementById('profileEmail').value = data.profile.email || '';
                // Add more fields as needed
            } else {
                alert('Failed to load profile: ' + (data.error || 'Unknown error'));
            }
        })
        .catch(err => {
            alert('Error connecting to backend: ' + err);
        });
};