// security.js - Data Backup & Restore
const USERS_KEY = 'ifms_users';

function backupData() {
    const data = localStorage.getItem(USERS_KEY);
    const blob = new Blob([data], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ifms-backup-${new Date().toISOString()}.json`;
    a.click();
}

function restoreData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        localStorage.setItem(USERS_KEY, e.target.result);
        alert('Data restored successfully!');
        location.reload();
    };
    reader.readAsText(file);
}

document.addEventListener('DOMContentLoaded', function() {
    const backupBtn = document.getElementById('backupBtn');
    const restoreInput = document.getElementById('restoreInput');
    if (backupBtn) backupBtn.addEventListener('click', backupData);
    if (restoreInput) restoreInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) restoreData(e.target.files[0]);
    });
});
