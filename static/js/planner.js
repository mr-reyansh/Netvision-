/* ============================================================
   Planner.js — Network Planner & Guided Designer
   ============================================================ */

// ======================== NETWORK PLANNER ========================

async function runPlanner() {
    const hosts = document.getElementById('plannerHosts').value;
    const growth = document.getElementById('plannerGrowth').value;
    const security = document.getElementById('plannerSecurity').value;

    if (!hosts || parseInt(hosts) < 1) {
        showToast('Please enter number of hosts', 'error');
        return;
    }

    setLoading('plannerResult');

    const data = await apiFetch('/api/network-plan', { hosts, growth, security });

    if (!data.success) {
        document.getElementById('plannerResult').innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon">❌</span>
                <div class="alert-content"><div class="alert-text">${data.error}</div></div>
            </div>`;
        return;
    }

    const d = data.data;
    const scenarioIcons = { 'Home Network': '🏠', 'Small Office': '🏢', 'Medium Enterprise': '🏛️', 'Large Enterprise': '🌆', 'Data Center / ISP': '🖥️' };

    document.getElementById('plannerResult').innerHTML = `
        <!-- Scenario -->
        <div class="card">
            <div class="card-title"><span class="icon">${scenarioIcons[d.scenario.type] || '🌐'}</span> ${d.scenario.type}</div>
            <p class="text-sm text-muted mb-2">${d.scenario.description}</p>

            <div class="result-grid">
                <div class="result-item">
                    <div class="label">Recommended Subnet</div>
                    <div class="value" style="color:var(--accent-cyan);font-size:22px">${d.recommended_subnet}</div>
                </div>
                <div class="result-item">
                    <div class="label">Subnet Mask</div>
                    <div class="value">${d.recommended_mask}</div>
                </div>
                <div class="result-item">
                    <div class="label">Usable Hosts</div>
                    <div class="value">${formatNumber(d.usable_hosts)}</div>
                </div>
                <div class="result-item">
                    <div class="label">Wasted IPs</div>
                    <div class="value" style="color:${d.wasted_ips > d.hosts_requested ? 'var(--accent-amber)' : 'var(--accent-green)'}">${formatNumber(d.wasted_ips)}</div>
                </div>
                <div class="result-item">
                    <div class="label">Efficiency</div>
                    <div class="value">${d.efficiency}%</div>
                </div>
                <div class="result-item">
                    <div class="label">Growth Factor</div>
                    <div class="value">${d.growth_factor}x</div>
                </div>
            </div>

            <!-- Efficiency bar -->
            <div class="mt-2">
                <div class="flex justify-between text-xs text-muted mb-1">
                    <span>IP Utilization Efficiency</span>
                    <span>${d.efficiency}%</span>
                </div>
                <div class="progress-bar" style="height:10px">
                    <div class="progress-fill ${d.efficiency > 70 ? 'green' : (d.efficiency > 40 ? 'blue' : 'red')}" style="width:${d.efficiency}%"></div>
                </div>
            </div>
        </div>

        <!-- Reasoning -->
        <div class="card mt-2">
            <div class="card-title"><span class="icon">🧠</span> Reasoning</div>
            <div class="explanation-steps">
                ${d.reasoning.map(r => `<div class="explanation-step">${r}</div>`).join('')}
            </div>
        </div>

        <!-- Options -->
        <div class="grid-3 mt-2">
            ${d.options.map(opt => `
                <div class="option-card ${opt.recommended ? 'recommended' : ''}">
                    <div class="option-card-type">${opt.type}</div>
                    <div class="result-item mt-1" style="border:none;padding:8px 0">
                        <div class="label">Subnet</div>
                        <div class="value" style="font-size:20px;color:var(--accent-cyan)">${opt.subnet}</div>
                    </div>
                    <div class="option-card-detail">Mask: ${opt.mask}</div>
                    <div class="option-card-detail">Hosts: ${formatNumber(opt.hosts)}</div>
                    <div class="option-card-detail">Wasted: ${formatNumber(opt.wasted)}</div>
                    <div class="option-card-detail">Efficiency: ${opt.efficiency}%</div>
                    <div class="progress-bar mt-1"><div class="progress-fill ${opt.efficiency > 70 ? 'green' : 'blue'}" style="width:${opt.efficiency}%"></div></div>
                    <p class="text-xs text-muted mt-1">${opt.description}</p>
                </div>
            `).join('')}
        </div>

        <!-- Risks -->
        <div class="card mt-2">
            <div class="card-title"><span class="icon">⚠️</span> Risk Analysis</div>
            ${d.risks.map(risk => `
                <div class="alert alert-${risk.level === 'danger' ? 'danger' : (risk.level === 'warning' ? 'warning' : 'success')}">
                    <span class="alert-icon">${risk.level === 'danger' ? '🚨' : (risk.level === 'warning' ? '⚠️' : '✅')}</span>
                    <div class="alert-content"><div class="alert-text">${risk.message}</div></div>
                </div>
            `).join('')}
        </div>

        <div class="mt-2" style="text-align:right">
            <button class="btn btn-ghost btn-sm" onclick="exportToPDF('plannerResult', 'network-plan')">📄 Export Plan</button>
        </div>
    `;

    incrementStat('plans_count');
    addToHistory({
        type: 'Plan',
        input: `${hosts} hosts`,
        result: `${d.recommended_subnet} (${d.scenario.type})`
    });
}


// ======================== GUIDED DESIGNER ========================

let wizardState = {
    step: 1,
    network_type: null,
    devices: null,
    growth: null,
    security: null
};

function selectNetType(type) {
    wizardState.network_type = type;
    document.querySelectorAll('#wizardContent .wizard-panel[data-panel="1"] .scenario-card').forEach(c => c.classList.remove('selected'));
    document.getElementById(`nettype-${type}`).classList.add('selected');
    document.getElementById('wizardNextBtn1').disabled = false;
}

function selectGrowth(growth) {
    wizardState.growth = growth;
    document.querySelectorAll('#wizardContent .wizard-panel[data-panel="3"] .scenario-card').forEach(c => c.classList.remove('selected'));
    document.getElementById(`growth-${growth}`).classList.add('selected');
    document.getElementById('wizardNextBtn3').disabled = false;
}

function selectSecurity(sec) {
    wizardState.security = sec;
    document.querySelectorAll('#wizardContent .wizard-panel[data-panel="4"] .scenario-card').forEach(c => c.classList.remove('selected'));
    document.getElementById(`sec-${sec}`).classList.add('selected');
    document.getElementById('wizardNextBtn4').disabled = false;
}

function wizardNext() {
    if (wizardState.step === 2) {
        const devices = document.getElementById('wizardDevices').value;
        if (!devices || parseInt(devices) < 1) {
            showToast('Please enter number of devices', 'error');
            return;
        }
        wizardState.devices = parseInt(devices);
    }

    wizardState.step++;
    updateWizardUI();
}

function wizardPrev() {
    if (wizardState.step > 1) {
        wizardState.step--;
        updateWizardUI();
    }
}

function updateWizardUI() {
    // Hide all panels
    document.querySelectorAll('.wizard-panel').forEach(p => p.classList.add('hidden'));

    // Show current panel
    const currentPanel = document.querySelector(`.wizard-panel[data-panel="${wizardState.step}"]`);
    if (currentPanel) currentPanel.classList.remove('hidden');

    // Update step indicators
    document.querySelectorAll('.wizard-step').forEach(s => {
        const stepNum = parseInt(s.dataset.step);
        s.classList.remove('active', 'completed');
        if (stepNum === wizardState.step) s.classList.add('active');
        else if (stepNum < wizardState.step) s.classList.add('completed');
    });

    // Update connectors
    document.querySelectorAll('.wizard-connector').forEach((c, i) => {
        c.classList.toggle('active', i + 1 < wizardState.step);
    });
}

function resetWizard() {
    wizardState = { step: 1, network_type: null, devices: null, growth: null, security: null };
    updateWizardUI();

    // Reset selections
    document.querySelectorAll('.scenario-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('wizardNextBtn1').disabled = true;
    document.getElementById('wizardNextBtn3').disabled = true;
    document.getElementById('wizardNextBtn4').disabled = true;
    document.getElementById('wizardDevices').value = '';
    document.getElementById('designerResult').innerHTML = '';
}

async function runGuidedDesign() {
    if (!wizardState.devices) {
        showToast('Please complete all steps', 'error');
        return;
    }

    wizardState.step = 5;
    updateWizardUI();
    setLoading('designerResult');

    const data = await apiFetch('/api/guided-design', {
        network_type: wizardState.network_type,
        devices: wizardState.devices,
        growth: wizardState.growth,
        security: wizardState.security
    });

    if (!data.success) {
        document.getElementById('designerResult').innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon">❌</span>
                <div class="alert-content"><div class="alert-text">${data.error}</div></div>
            </div>`;
        return;
    }

    const d = data.data;
    const plan = d.plan;
    const topo = d.topology;
    const addr = d.addressing;

    document.getElementById('designerResult').innerHTML = `
        <div class="card">
            <div class="card-title"><span class="icon">🏗️</span> Network Design — ${wizardState.network_type}</div>

            <div class="alert alert-success">
                <span class="alert-icon">✅</span>
                <div class="alert-content">
                    <div class="alert-title">Design Generated</div>
                    <div class="alert-text">Recommended subnet: <strong>${plan.recommended_subnet}</strong> (${plan.recommended_mask}) for ${plan.hosts_requested} devices with ${wizardState.growth} growth.</div>
                </div>
            </div>

            <!-- TOPOLOGY SUMMARY -->
            <div class="grid-4 mt-2">
                <div class="stat-card">
                    <div class="stat-icon">🔀</div>
                    <div class="stat-value">${topo.routers}</div>
                    <div class="stat-label">Routers</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🔌</div>
                    <div class="stat-value">${topo.switches}</div>
                    <div class="stat-label">Switches</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">📡</div>
                    <div class="stat-value">${topo.access_points}</div>
                    <div class="stat-label">Access Points</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🛡️</div>
                    <div class="stat-value">${topo.firewalls}</div>
                    <div class="stat-label">Firewalls</div>
                </div>
            </div>

            <!-- ADDRESSING -->
            <div class="card mt-2" style="background:rgba(0,0,0,0.2)">
                <div class="card-title"><span class="icon">🏷️</span> IP Addressing Plan</div>
                <div class="result-grid">
                    <div class="result-item"><div class="label">Gateway</div><div class="value">${addr.gateway}</div></div>
                    <div class="result-item"><div class="label">DNS Primary</div><div class="value">${addr.dns_primary}</div></div>
                    <div class="result-item"><div class="label">DNS Secondary</div><div class="value">${addr.dns_secondary}</div></div>
                    <div class="result-item"><div class="label">DHCP Start</div><div class="value">${addr.dhcp_range_start}</div></div>
                    <div class="result-item"><div class="label">DHCP End</div><div class="value">${addr.dhcp_range_end}</div></div>
                    <div class="result-item"><div class="label">Usable Hosts</div><div class="value">${formatNumber(plan.usable_hosts)}</div></div>
                </div>
            </div>

            <!-- EFFICIENCY -->
            <div class="card mt-2" style="background:rgba(0,0,0,0.2)">
                <div class="card-title"><span class="icon">📊</span> Efficiency Analysis</div>
                <div class="grid-3">
                    <div class="result-item"><div class="label">Hosts Requested</div><div class="value">${plan.hosts_requested}</div></div>
                    <div class="result-item"><div class="label">Adjusted (Growth)</div><div class="value">${plan.adjusted_hosts}</div></div>
                    <div class="result-item"><div class="label">Total Needed</div><div class="value">${plan.total_needed}</div></div>
                </div>
                <div class="mt-2">
                    <div class="flex justify-between text-xs text-muted mb-1">
                        <span>Efficiency</span><span>${plan.efficiency}%</span>
                    </div>
                    <div class="progress-bar" style="height:10px">
                        <div class="progress-fill ${plan.efficiency > 70 ? 'green' : 'blue'}" style="width:${plan.efficiency}%"></div>
                    </div>
                </div>
            </div>

            <!-- SECURITY -->
            <div class="card mt-2" style="background:rgba(0,0,0,0.2)">
                <div class="card-title"><span class="icon">🔒</span> Security Recommendations</div>
                ${d.security_recommendations.map(rec => `
                    <div style="padding:8px 0;border-bottom:1px solid var(--border-subtle);font-size:13px;color:var(--text-secondary)">
                        → ${rec}
                    </div>
                `).join('')}
            </div>

            <!-- RISKS -->
            <div class="card mt-2" style="background:rgba(0,0,0,0.2)">
                <div class="card-title"><span class="icon">⚠️</span> Risk Analysis</div>
                ${plan.risks.map(risk => `
                    <div class="alert alert-${risk.level === 'danger' ? 'danger' : (risk.level === 'warning' ? 'warning' : 'success')}" style="margin:8px 0">
                        <span class="alert-icon">${risk.level === 'danger' ? '🚨' : (risk.level === 'warning' ? '⚠️' : '✅')}</span>
                        <div class="alert-content"><div class="alert-text">${risk.message}</div></div>
                    </div>
                `).join('')}
            </div>

            <div class="mt-2" style="text-align:right">
                <button class="btn btn-ghost btn-sm" onclick="exportToPDF('designerResult', 'network-design')">📄 Export Design</button>
            </div>
        </div>
    `;

    incrementStat('plans_count');
    addToHistory({
        type: 'Design',
        input: `${wizardState.network_type}, ${wizardState.devices} devices`,
        result: `${plan.recommended_subnet}`
    });
}


// ======================== SCENARIOS ========================

async function loadScenarios() {
    const container = document.getElementById('scenariosList');
    if (container.children.length > 0) return; // already loaded

    const data = await apiFetch('/api/scenario', { });

    if (!data.success) return;

    const icons = { home: '🏠', small_office: '🏢', enterprise: '🏛️', datacenter: '🖥️', campus: '🎓' };

    container.innerHTML = data.data.map(s => `
        <div class="scenario-card" onclick="loadScenarioDetail('${s.id}')">
            <div class="scenario-card-header">
                <div class="scenario-icon">${icons[s.id] || '🌐'}</div>
                <div>
                    <div class="scenario-card-title">${s.title}</div>
                    <span class="badge badge-info">${s.devices} devices</span>
                </div>
            </div>
            <div class="scenario-card-desc">${s.description}</div>
        </div>
    `).join('');
}

async function loadScenarioDetail(id) {
    setLoading('scenarioDetail');

    const data = await apiFetch('/api/scenario', { id });

    if (!data.success) {
        document.getElementById('scenarioDetail').innerHTML = `
            <div class="alert alert-danger"><span class="alert-icon">❌</span>
            <div class="alert-content"><div class="alert-text">${data.error}</div></div></div>`;
        return;
    }

    const s = data.data;
    const vlsm = s.vlsm;

    let html = `
        <div class="card">
            <div class="card-title"><span class="icon">🌍</span> ${s.title}</div>
            <p class="text-sm text-muted mb-2">${s.description}</p>

            <div class="grid-2 mt-2">
                <div>
                    <h4 style="font-size:14px;font-weight:600;margin-bottom:8px;color:var(--text-heading)">Requirements</h4>
                    ${s.requirements.map(r => `<div style="padding:6px 0;font-size:13px;color:var(--text-secondary)">• ${r}</div>`).join('')}
                </div>
                <div>
                    <h4 style="font-size:14px;font-weight:600;margin-bottom:8px;color:var(--text-heading)">Recommendations</h4>
                    ${s.recommendations.map(r => `<div style="padding:6px 0;font-size:13px;color:var(--text-secondary)">→ ${r}</div>`).join('')}
                </div>
            </div>
    `;

    if (vlsm && vlsm.subnets) {
        html += `
            <div class="mt-3">
                <h4 style="font-size:14px;font-weight:600;margin-bottom:12px;color:var(--text-heading)">VLSM Allocation (10.0.0.0/16)</h4>
                <table class="data-table">
                    <thead><tr><th>#</th><th>Network</th><th>CIDR</th><th>Hosts Needed</th><th>Available</th><th>Efficiency</th></tr></thead>
                    <tbody>
                    ${vlsm.subnets.map((sub, i) => `
                        <tr class="vlsm-table-row">
                            <td>${i + 1}</td>
                            <td>${sub.network}</td>
                            <td>${sub.cidr}</td>
                            <td>${sub.hosts_needed}</td>
                            <td>${sub.hosts_available}</td>
                            <td>
                                <div style="display:flex;align-items:center;gap:6px">
                                    <div class="progress-bar" style="width:50px;height:5px">
                                        <div class="progress-fill ${sub.efficiency > 70 ? 'green' : 'blue'}" style="width:${sub.efficiency}%"></div>
                                    </div>
                                    ${sub.efficiency}%
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    html += '</div>';
    document.getElementById('scenarioDetail').innerHTML = html;
}
