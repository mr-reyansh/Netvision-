/* ============================================================
   App.js — Main Application Controller
   ============================================================ */

// --- Global State ---
let currentSection = 'dashboard';

// --- Navigation ---
function navigateTo(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(s => {
        s.classList.remove('active');
    });

    // Show target section
    const target = document.getElementById(`section-${section}`);
    if (target) {
        target.classList.add('active');
    }

    // Update nav
    document.querySelectorAll('[data-section]').forEach(n => {
        n.classList.remove('active');
    });
    document.querySelectorAll(`[data-section="${section}"]`).forEach(n => n.classList.add('active'));

    currentSection = section;

    // Close mobile sidebar
    document.getElementById('sidebar').classList.remove('open');

    // Section-specific init
    if (section === 'topology') drawTopology();
    if (section === 'packet-anim') resetPacketAnimation();
    if (section === 'scenarios') loadScenarios();
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// --- Dashboard ---
function updateDashboardStats() {
    const calcCount = getStat('calc_count');
    const simCount = getStat('sim_count');
    const plansCount = getStat('plans_count');
    const quiz = getQuizStats();

    document.getElementById('statCalcCount').textContent = calcCount;
    document.getElementById('statSimCount').textContent = simCount;
    document.getElementById('statPlansCount').textContent = plansCount;

    const pct = quiz.total > 0 ? Math.round((quiz.correct / quiz.total) * 100) : 0;
    document.getElementById('statQuizScore').textContent = `${pct}%`;
}

function updateDashboardHistory() {
    const history = getHistory();
    const container = document.getElementById('dashboardHistory');

    if (history.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <p>No activity yet. Start by calculating a subnet!</p>
            </div>`;
        return;
    }

    let html = '<table class="data-table"><thead><tr><th>Type</th><th>Input</th><th>Result</th><th>Time</th></tr></thead><tbody>';
    history.slice(0, 10).forEach(h => {
        html += `<tr>
            <td><span class="badge badge-info">${h.type || 'Calc'}</span></td>
            <td>${h.input || ''}</td>
            <td>${h.result || ''}</td>
            <td>${timeAgo(h.timestamp)}</td>
        </tr>`;
    });
    html += '</tbody></table>';

    if (history.length > 0) {
        html += `<div class="mt-1" style="text-align:right">
            <button class="btn btn-ghost btn-sm" onclick="clearHistory()">Clear History</button>
        </div>`;
    }

    container.innerHTML = html;
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
    // Setup IP validations
    setupIPValidation('subnetIP');
    setupIPValidation('vlsmIP');
    setupIPValidation('simIP');
    setupIPValidation('graphIP');

    // CIDR slider
    const slider = document.getElementById('cidrSlider');
    if (slider) {
        slider.addEventListener('input', function () {
            document.getElementById('cidrSliderValue').textContent = '/' + this.value;
            document.getElementById('subnetCIDR').value = this.value;
        });
    }

    // Init VLSM with 2 rows
    addVLSMHostRow();
    addVLSMHostRow();

    // Init learning cards
    initLearningCards();

    // Init topology
    drawTopology();

    // Init packet animation
    resetPacketAnimation();

    // Load dashboard
    updateDashboardStats();
    updateDashboardHistory();
});

// --- Dynamic Content Download ---
function handleDynamicDownload() {
    if (currentSection === 'dashboard') {
        showToast('Please go to other pages to download the content.', 'warning');
        return;
    }

    const activeSection = document.getElementById('section-' + currentSection);
    if (!activeSection) return;

    // Create a temporary wrapper
    const wrapper = document.createElement('div');
    wrapper.style.position = 'absolute';
    wrapper.style.top = '-9999px';
    wrapper.style.width = '800px';
    wrapper.style.padding = '20px';
    wrapper.style.background = '#fff';
    wrapper.style.color = '#333';

    // 1. Add title identifying the tool
    const header = document.createElement('h1');
    header.textContent = 'NetVision Tool Export: ' + currentSection.replace('-', ' ').toUpperCase();
    header.style.textAlign = 'center';
    header.style.borderBottom = '1px solid #ccc';
    wrapper.appendChild(header);

    // 2. Clone current section
    const currentClone = activeSection.cloneNode(true);
    // Remove unwanted interactive elements from PDF
    currentClone.querySelectorAll('button').forEach(btn => btn.remove());
    wrapper.appendChild(currentClone);

    // 3. Clone theory content and add page break
    const theoryContent = document.getElementById('theory-pdf-content');
    if (theoryContent) {
        const theoryClone = theoryContent.cloneNode(true);
        theoryClone.style.pageBreakBefore = 'always';
        wrapper.appendChild(theoryClone);
    }

    document.body.appendChild(wrapper);

    showToast('Preparing PDF download for ' + currentSection + '...', 'info');

    const opt = {
        margin:       [10, 10, 10, 10],
        filename:     'NetVision_' + currentSection + '_Export.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, windowWidth: 800 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(wrapper).save().then(() => {
        document.body.removeChild(wrapper);
        showToast('PDF Downloaded successfully!', 'success');
    });
}

function downloadTheoryPDF() {
    const container = document.getElementById('theory-pdf-container');
    if (!container) return;
    
    // Create a deep copy of the content to render without messing up layout
    const content = document.getElementById('theory-pdf-content').cloneNode(true);
    const wrapper = document.createElement('div');
    wrapper.appendChild(content);
    wrapper.style.position = 'absolute';
    wrapper.style.top = '-9999px';
    document.body.appendChild(wrapper);
    
    showToast('Generating Guide PDF... This may take a moment.', 'info');

    const opt = {
        margin:       [10, 10, 10, 10],
        filename:     'NetVision_Networking_Theory_Guide.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, windowWidth: 800 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(wrapper).save().then(() => {
        document.body.removeChild(wrapper);
        showToast('PDF Downloaded successfully!', 'success');
    });
}
