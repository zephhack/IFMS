// Content Manager System
const CONTENT_KEY = 'ifms_content';

// Initialize content storage
function initContentStorage() {
    if (!localStorage.getItem(CONTENT_KEY)) {
        const defaultContent = {
            texts: {
                welcome_message: "Welcome to IFMS!",
                hero_title: "Take Control of Your Financial Future",
                hero_subtitle: "Intelligent Financial Management System",
                about_text: "IFMS helps you track expenses, manage budgets, and achieve financial goals.",
                footer_text: "© 2024 IFMS - Intelligent Financial Management System"
            },
            images: [],
            clients: [
                {
                    id: "client_1",
                    name: "John Doe",
                    company: "Tech Solutions Ltd",
                    testimonial: "IFMS transformed how I manage my finances!",
                    logo: "https://via.placeholder.com/60",
                    rating: 5,
                    date: new Date().toISOString()
                }
            ],
            pages: {
                index: "<h1>Welcome to IFMS</h1><p>Your intelligent financial management system.</p>",
                about: "<h1>About Us</h1><p>We help you achieve financial freedom.</p>",
                services: "<h1>Our Services</h1><p>Financial tracking, budgeting, and AI advice.</p>",
                contact: "<h1>Contact Us</h1><p>Get in touch with our support team.</p>"
            }
        };
        localStorage.setItem(CONTENT_KEY, JSON.stringify(defaultContent));
    }
}

function getContent() {
    return JSON.parse(localStorage.getItem(CONTENT_KEY));
}

function saveContent(content) {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
}

// Text Content Functions
function loadTextContent() {
    const content = getContent();
    const listContainer = document.getElementById('textContentList');
    
    listContainer.innerHTML = Object.entries(content.texts).map(([key, value]) => `
        <div class="client-item" style="flex-direction: column; align-items: stretch;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong>${key.replace(/_/g, ' ').toUpperCase()}</strong>
                <button class="btn-secondary" style="padding: 4px 12px;" onclick="editTextContent('${key}')">Edit</button>
            </div>
            <p style="margin-top: 8px; color: var(--gray-600);">${value.substring(0, 100)}${value.length > 100 ? '...' : ''}</p>
        </div>
    `).join('');
}

function editTextContent(key) {
    const content = getContent();
    document.getElementById('textKeySelect').value = key;
    document.getElementById('textContentValue').value = content.texts[key];
    document.getElementById('text-panel').scrollIntoView({ behavior: 'smooth' });
}

function saveTextContent() {
    const key = document.getElementById('textKeySelect').value;
    const value = document.getElementById('textContentValue').value;
    
    if (!value.trim()) {
        showNotification('Please enter content', 'error');
        return;
    }
    
    const content = getContent();
    content.texts[key] = value;
    saveContent(content);
    
    loadTextContent();
    showNotification('Text content saved!', 'success');
}

// Image Functions
function setupImageUpload() {
    const uploadArea = document.getElementById('imageUploadArea');
    const fileInput = document.getElementById('imageFileInput');
    
    uploadArea.onclick = () => fileInput.click();
    
    uploadArea.ondragover = (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    };
    
    uploadArea.ondragleave = () => {
        uploadArea.classList.remove('drag-over');
    };
    
    uploadArea.ondrop = (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleImageUpload(file);
        }
    };
    
    fileInput.onchange = (e) => {
        if (e.target.files[0]) {
            handleImageUpload(e.target.files[0]);
        }
    };
}

function handleImageUpload(file) {
    if (file.size > 5 * 1024 * 1024) {
        showNotification('Image must be less than 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const imageData = event.target.result;
        const title = document.getElementById('imageTitle').value.trim() || file.name;
        const category = document.getElementById('imageCategory').value;
        
        const content = getContent();
        const newImage = {
            id: 'img_' + Date.now(),
            title: title,
            category: category,
            url: imageData,
            filename: file.name,
            size: file.size,
            date: new Date().toISOString()
        };
        
        content.images.unshift(newImage);
        saveContent(content);
        
        document.getElementById('imageTitle').value = '';
        loadImageGallery();
        showNotification('Image uploaded!', 'success');
    };
    reader.readAsDataURL(file);
}

function loadImageGallery() {
    const content = getContent();
    const searchTerm = document.getElementById('imageSearch')?.value.toLowerCase() || '';
    
    let filteredImages = content.images;
    if (searchTerm) {
        filteredImages = content.images.filter(img => 
            img.title.toLowerCase().includes(searchTerm) || 
            img.category.toLowerCase().includes(searchTerm)
        );
    }
    
    const gallery = document.getElementById('imageGallery');
    
    if (filteredImages.length === 0) {
        gallery.innerHTML = '<div class="empty-state">No images found. Upload your first image!</div>';
        return;
    }
    
    gallery.innerHTML = filteredImages.map(img => `
        <div class="media-card">
            <img src="${img.url}" alt="${img.title}" class="media-preview">
            <div class="media-info">
                <div class="media-title">${escapeHtml(img.title)}</div>
                <div class="media-date">${new Date(img.date).toLocaleDateString()}</div>
                <div class="media-date">${img.category}</div>
            </div>
            <div class="media-actions">
                <button class="btn-secondary" onclick="copyImageUrl('${img.url}')">Copy URL</button>
                <button class="btn-danger" onclick="deleteImage('${img.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function copyImageUrl(url) {
    navigator.clipboard.writeText(url);
    showNotification('Image URL copied!', 'success');
}

function deleteImage(id) {
    if (confirm('Delete this image?')) {
        const content = getContent();
        content.images = content.images.filter(img => img.id !== id);
        saveContent(content);
        loadImageGallery();
        showNotification('Image deleted', 'success');
    }
}

// Client Functions
function addClient() {
    const name = document.getElementById('clientName').value.trim();
    const company = document.getElementById('clientCompany').value.trim();
    const testimonial = document.getElementById('clientTestimonial').value.trim();
    const logo = document.getElementById('clientLogo').value.trim();
    const rating = parseInt(document.getElementById('clientRating').value);
    
    if (!name || !company || !testimonial) {
        showNotification('Please fill all required fields', 'error');
        return;
    }
    
    const content = getContent();
    const newClient = {
        id: 'client_' + Date.now(),
        name: name,
        company: company,
        testimonial: testimonial,
        logo: logo || 'https://via.placeholder.com/60',
        rating: rating,
        date: new Date().toISOString()
    };
    
    content.clients.unshift(newClient);
    saveContent(content);
    
    document.getElementById('clientName').value = '';
    document.getElementById('clientCompany').value = '';
    document.getElementById('clientTestimonial').value = '';
    document.getElementById('clientLogo').value = '';
    
    loadClients();
    showNotification('Client added!', 'success');
}

function loadClients() {
    const content = getContent();
    const clientList = document.getElementById('clientList');
    
    if (content.clients.length === 0) {
        clientList.innerHTML = '<div class="empty-state">No clients added yet.</div>';
        return;
    }
    
    clientList.innerHTML = content.clients.map(client => `
        <div class="client-item">
            <img src="${client.logo}" alt="${client.name}" class="client-logo" onerror="this.src='https://via.placeholder.com/60'">
            <div class="client-info">
                <div class="client-name">${escapeHtml(client.name)} - ${escapeHtml(client.company)}</div>
                <div class="client-testimonial">"${escapeHtml(client.testimonial)}"</div>
                <div>${'⭐'.repeat(client.rating)}</div>
            </div>
            <button class="btn-danger" onclick="deleteClient('${client.id}')">Delete</button>
        </div>
    `).join('');
}

function deleteClient(id) {
    if (confirm('Delete this client?')) {
        const content = getContent();
        content.clients = content.clients.filter(c => c.id !== id);
        saveContent(content);
        loadClients();
        showNotification('Client deleted', 'success');
    }
}

// Page Editor Functions
function loadPageEditor() {
    const page = document.getElementById('pageSelect').value;
    const content = getContent();
    document.getElementById('pageEditor').innerHTML = content.pages[page] || '<p>Start editing your page content...</p>';
}

function savePageContent() {
    const page = document.getElementById('pageSelect').value;
    const html = document.getElementById('pageEditor').innerHTML;
    
    const content = getContent();
    content.pages[page] = html;
    saveContent(content);
    
    showNotification(`Page "${page}" saved!`, 'success');
}

function formatText(command, value = null) {
    document.execCommand(command, false, value);
    document.getElementById('pageEditor').focus();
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

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 40px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Tab Switching
function switchTab(tabId) {
    document.querySelectorAll('.content-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.getElementById(`${tabId}-panel`).classList.add('active');
    
    document.querySelectorAll('.content-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    if (tabId === 'images') {
        loadImageGallery();
    }
}

// Event Listeners
document.getElementById('saveTextBtn')?.addEventListener('click', saveTextContent);
document.getElementById('uploadImageBtn')?.addEventListener('click', () => {
    document.getElementById('imageFileInput').click();
});
document.getElementById('addClientBtn')?.addEventListener('click', addClient);
document.getElementById('savePageBtn')?.addEventListener('click', savePageContent);
document.getElementById('pageSelect')?.addEventListener('change', loadPageEditor);
document.getElementById('imageSearch')?.addEventListener('input', loadImageGallery);

document.querySelectorAll('.content-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        const tabId = this.dataset.tab;
        document.querySelectorAll('.content-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabId}-panel`).classList.add('active');
        
        document.querySelectorAll('.content-tab').forEach(t => {
            t.classList.remove('active');
        });
        this.classList.add('active');
        
        if (tabId === 'images') {
            loadImageGallery();
        }
    });
});

// Initialize
initContentStorage();
loadTextContent();
loadClients();
setupImageUpload();
loadPageEditor();

// Make functions global
window.editTextContent = editTextContent;
window.copyImageUrl = copyImageUrl;
window.deleteImage = deleteImage;
window.deleteClient = deleteClient;
window.formatText = formatText;