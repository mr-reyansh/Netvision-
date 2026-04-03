/* ============================================================
   Utils.js — Shared Utilities
   ============================================================ */

// --- Toast Notification System ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> <span>${message}</span>`;

    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- IP Validation ---
function validateIP(ip) {
    if (!ip) return false;
    const parts = ip.split('.');
    if (parts.length !== 4) return false;
    for (const part of parts) {
        const num = parseInt(part);
        if (isNaN(num) || num < 0 || num > 255 || part !== String(num)) return false;
    }
    return true;
}

// --- Real-time IP validation on input ---
function setupIPValidation(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('input', function () {
        const val = this.value.trim();
        if (!val) {
            this.className = 'form-input';
        } else if (validateIP(val)) {
            this.className = 'form-input valid';
        } else {
            this.className = 'form-input invalid';
        }
    });
}

// --- Copy to Clipboard ---
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Copied to clipboard!', 'success');
    });
}

// --- Local Storage History ---
function getHistory() {
    try {
        return JSON.parse(localStorage.getItem('netvision_history') || '[]');
    } catch { return []; }
}

function addToHistory(entry) {
    const history = getHistory();
    entry.timestamp = new Date().toISOString();
    history.unshift(entry);
    if (history.length > 50) history.pop();
    localStorage.setItem('netvision_history', JSON.stringify(history));
    updateDashboardStats();
    updateDashboardHistory();
}

function clearHistory() {
    localStorage.removeItem('netvision_history');
    updateDashboardStats();
    updateDashboardHistory();
    showToast('History cleared', 'info');
}

// --- Stats Counter ---
function incrementStat(key) {
    const val = parseInt(localStorage.getItem(`netvision_${key}`) || '0');
    localStorage.setItem(`netvision_${key}`, val + 1);
    updateDashboardStats();
}

function getStat(key) {
    return parseInt(localStorage.getItem(`netvision_${key}`) || '0');
}

// --- Quiz Stats ---
function getQuizStats() {
    return {
        correct: parseInt(localStorage.getItem('netvision_quiz_correct') || '0'),
        total: parseInt(localStorage.getItem('netvision_quiz_total') || '0')
    };
}

function updateQuizStat(correct) {
    const stats = getQuizStats();
    stats.total++;
    if (correct) stats.correct++;
    localStorage.setItem('netvision_quiz_correct', stats.correct);
    localStorage.setItem('netvision_quiz_total', stats.total);
    updateDashboardStats();
}

// --- Export to PDF ---
function exportToPDF(elementId, filename = 'network-report') {
    const element = document.getElementById(elementId);
    if (!element) { showToast('Nothing to export', 'error'); return; }

    showToast('Generating PDF...', 'info');

    const opt = {
        margin: 10,
        filename: `${filename}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, backgroundColor: '#060b18' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        showToast('PDF exported successfully!', 'success');
    });
}

// --- Format Number ---
function formatNumber(n) {
    return new Intl.NumberFormat().format(n);
}

// --- API Fetch Helper ---
async function apiFetch(url, data = null) {
    try {
        const opts = {
            method: data ? 'POST' : 'GET',
            headers: { 'Content-Type': 'application/json' },
        };
        if (data) opts.body = JSON.stringify(data);

        const res = await fetch(url, opts);
        return await res.json();
    } catch (err) {
        console.error('API Error:', err);
        showToast('Server error. Is Flask running?', 'error');
        return { success: false, error: 'Connection failed' };
    }
}

// --- Loading State ---
function setLoading(elementId, loading = true) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (loading) {
        el.innerHTML = '<div class="loading-spinner"></div>';
    }
}

// --- Animate Number ---
function animateValue(element, start, end, duration = 1000) {
    const range = end - start;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + range * eased);
        element.textContent = formatNumber(current);
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

// --- Time ago ---
function timeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}
