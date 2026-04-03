/* ============================================================
   VLSM.js — Variable Length Subnet Masking Calculator
   ============================================================ */

let vlsmRowCount = 0;

function addVLSMHostRow() {
    vlsmRowCount++;
    const container = document.getElementById('vlsmHostRows');
    const row = document.createElement('div');
    row.className = 'host-row';
    row.id = `vlsm-row-${vlsmRowCount}`;
    row.innerHTML = `
        <span class="text-muted text-sm" style="width:80px">Subnet ${vlsmRowCount}</span>
        <input type="number" class="form-input" placeholder="Number of hosts needed" min="1" data-vlsm-host>
        <button class="remove-host-btn" onclick="removeVLSMHostRow('vlsm-row-${vlsmRowCount}')">×</button>
    `;
    container.appendChild(row);
}

function removeVLSMHostRow(id) {
    const rows = document.querySelectorAll('.host-row');
    if (rows.length <= 1) {
        showToast('Need at least one subnet', 'error');
        return;
    }
    document.getElementById(id).remove();
}

async function runVLSM() {
    const ip = document.getElementById('vlsmIP').value.trim();
    const cidr = document.getElementById('vlsmCIDR').value.trim().replace('/', '');

    if (!ip || !cidr) {
        showToast('Please enter base IP and CIDR', 'error');
        return;
    }

    const hostInputs = document.querySelectorAll('[data-vlsm-host]');
    const hosts = [];
    hostInputs.forEach(input => {
        const val = parseInt(input.value);
        if (!isNaN(val) && val > 0) hosts.push(val);
    });

    if (hosts.length === 0) {
        showToast('Please enter at least one host requirement', 'error');
        return;
    }

    setLoading('vlsmResult');

    const data = await apiFetch('/api/vlsm', { ip, subnet: cidr, hosts });

    if (!data.success) {
        document.getElementById('vlsmResult').innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon">❌</span>
                <div class="alert-content">
                    <div class="alert-title">VLSM Error</div>
                    <div class="alert-text">${data.error}</div>
                </div>
            </div>`;
        return;
    }

    const d = data.data;

    let html = `
        <div class="card">
            <div class="card-title flex justify-between">
                <span><span class="icon">🔀</span> VLSM Allocation Results</span>
                <button class="btn btn-ghost btn-sm" onclick="exportToPDF('vlsmResult', 'vlsm-report')">📄 Export</button>
            </div>

            <!-- Summary -->
            <div class="grid-3 mb-2">
                <div class="result-item">
                    <div class="label">Base Network</div>
                    <div class="value">${d.base_network}</div>
                </div>
                <div class="result-item">
                    <div class="label">Total Available</div>
                    <div class="value">${formatNumber(d.total_available)}</div>
                </div>
                <div class="result-item">
                    <div class="label">Overall Efficiency</div>
                    <div class="value">${d.overall_efficiency}%</div>
                </div>
            </div>

            <!-- Utilization Bar -->
            <div style="margin-bottom:16px">
                <div class="flex justify-between text-xs text-muted mb-1">
                    <span>Address Space Utilization</span>
                    <span>${formatNumber(d.total_allocated)} / ${formatNumber(d.total_available)} (${formatNumber(d.remaining)} remaining)</span>
                </div>
                <div class="progress-bar" style="height:12px">
                    <div class="progress-fill ${d.overall_efficiency > 80 ? 'green' : (d.overall_efficiency > 50 ? 'blue' : 'cyan')}" style="width:${d.overall_efficiency}%"></div>
                </div>
            </div>

            <!-- Allocation Table -->
            <table class="data-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Network</th>
                        <th>CIDR</th>
                        <th>Mask</th>
                        <th>Hosts Needed</th>
                        <th>Available</th>
                        <th>Wasted</th>
                        <th>Efficiency</th>
                        <th>Range</th>
                    </tr>
                </thead>
                <tbody>`;

    d.subnets.forEach((sub, i) => {
        const effClass = sub.efficiency > 80 ? 'accent-green' : (sub.efficiency > 50 ? 'accent-amber' : 'accent-red');
        html += `
            <tr class="vlsm-table-row">
                <td>${i + 1}</td>
                <td>${sub.network}</td>
                <td>${sub.cidr}</td>
                <td>${sub.subnet_mask}</td>
                <td>${sub.hosts_needed}</td>
                <td>${sub.hosts_available}</td>
                <td>${sub.wasted}</td>
                <td>
                    <div style="display:flex;align-items:center;gap:8px">
                        <div class="progress-bar" style="width:60px;height:6px">
                            <div class="progress-fill ${sub.efficiency > 80 ? 'green' : (sub.efficiency > 50 ? 'blue' : 'red')}" style="width:${sub.efficiency}%"></div>
                        </div>
                        <span style="color:var(--${effClass})">${sub.efficiency}%</span>
                    </div>
                </td>
                <td style="font-size:11px">${sub.first_host} — ${sub.last_host}</td>
            </tr>`;
    });

    html += '</tbody></table></div>';
    document.getElementById('vlsmResult').innerHTML = html;

    incrementStat('calc_count');
    addToHistory({
        type: 'VLSM',
        input: `${ip}/${cidr} (${hosts.length} subnets)`,
        result: `${d.subnets.length} allocations`
    });
}
