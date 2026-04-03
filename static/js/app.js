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
    document.querySelectorAll('.nav-item').forEach(n => {
        n.classList.remove('active');
    });
    const navBtn = document.querySelector(`.nav-item[data-section="${section}"]`);
    if (navBtn) navBtn.classList.add('active');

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
