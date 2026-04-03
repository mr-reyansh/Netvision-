/* ============================================================
   Subnet.js — Subnet Calculator Engine
   ============================================================ */

async function runSubnetCalc() {
    const ip = document.getElementById('subnetIP').value.trim();
    const cidr = document.getElementById('subnetCIDR').value.trim().replace('/', '');

    if (!ip || !cidr) {
        showToast('Please enter both IP and CIDR', 'error');
        return;
    }

    setLoading('subnetResult');

    const data = await apiFetch('/api/calculate', { ip, subnet: cidr });

    if (!data.success) {
        let errorHtml = '<div class="card">';
        if (data.errors) {
            data.errors.forEach(err => {
                errorHtml += `
                    <div class="alert alert-danger">
                        <span class="alert-icon">❌</span>
                        <div class="alert-content">
                            <div class="alert-title">${err.type}</div>
                            <div class="alert-text">${err.message}</div>
                            ${err.suggestion ? `<div class="alert-text mt-1" style="opacity:0.7">💡 ${err.suggestion}</div>` : ''}
                        </div>
                    </div>`;
            });
        }
        errorHtml += '</div>';
        document.getElementById('subnetResult').innerHTML = errorHtml;
        document.getElementById('subnetBinarySection').classList.add('hidden');
        return;
    }

    const d = data.data;
    const status = data.ip_status;

    // Status badge
    const statusClass = status.type === 'success' ? 'badge-success' : (status.type === 'warning' ? 'badge-warning' : 'badge-danger');
    const alertClass = `alert-${status.type === 'danger' ? 'danger' : status.type}`;

    document.getElementById('subnetResult').innerHTML = `
        <div class="card">
            <div class="card-title flex justify-between">
                <span><span class="icon">📊</span> Subnet Details</span>
                <span class="badge ${statusClass}">${status.title}</span>
            </div>

            <div class="alert ${alertClass}">
                <span class="alert-icon">${status.type === 'success' ? '✅' : (status.type === 'warning' ? '⚠️' : '🚨')}</span>
                <div class="alert-content">
                    <div class="alert-title">${status.title}</div>
                    <div class="alert-text">${status.message}</div>
                    <div class="alert-text text-xs mt-1" style="opacity:0.7">${status.detail}</div>
                </div>
            </div>

            <div class="result-grid mt-2">
                <div class="result-item">
                    <div class="label">Network Address</div>
                    <div class="value">${d.network} <button class="copy-btn" onclick="copyToClipboard('${d.network}')">📋</button></div>
                </div>
                <div class="result-item">
                    <div class="label">Broadcast Address</div>
                    <div class="value">${d.broadcast} <button class="copy-btn" onclick="copyToClipboard('${d.broadcast}')">📋</button></div>
                </div>
                <div class="result-item">
                    <div class="label">Subnet Mask</div>
                    <div class="value">${d.subnet_mask}</div>
                </div>
                <div class="result-item">
                    <div class="label">Wildcard Mask</div>
                    <div class="value">${d.wildcard_mask}</div>
                </div>
                <div class="result-item">
                    <div class="label">First Usable Host</div>
                    <div class="value">${d.first_host}</div>
                </div>
                <div class="result-item">
                    <div class="label">Last Usable Host</div>
                    <div class="value">${d.last_host}</div>
                </div>
                <div class="result-item">
                    <div class="label">Total Addresses</div>
                    <div class="value">${formatNumber(d.num_addresses)}</div>
                </div>
                <div class="result-item">
                    <div class="label">Usable Hosts</div>
                    <div class="value">${formatNumber(d.usable_hosts)}</div>
                </div>
                <div class="result-item">
                    <div class="label">IP Class</div>
                    <div class="value">Class ${d.ip_class}</div>
                </div>
                <div class="result-item">
                    <div class="label">CIDR Notation</div>
                    <div class="value">${d.cidr}</div>
                </div>
                <div class="result-item">
                    <div class="label">Network Type</div>
                    <div class="value">${d.is_private ? '🔒 Private' : '🌐 Public'}</div>
                </div>
                <div class="result-item">
                    <div class="label">Network Prefix</div>
                    <div class="value">${d.network_prefix}</div>
                </div>
            </div>

            <div class="mt-2" style="text-align:right">
                <button class="btn btn-ghost btn-sm" onclick="exportToPDF('subnetResult', 'subnet-report')">📄 Export PDF</button>
                <button class="btn btn-ghost btn-sm" onclick="copyToClipboard('Network: ${d.network}\\nBroadcast: ${d.broadcast}\\nMask: ${d.subnet_mask}\\nHosts: ${d.usable_hosts}\\nRange: ${d.first_host} - ${d.last_host}')">📋 Copy All</button>
            </div>
        </div>
    `;

    // Binary visualization
    const binarySection = document.getElementById('subnetBinarySection');
    binarySection.classList.remove('hidden');

    animateBinaryDisplay(d.binary_ip, parseInt(cidr));

    // Explanation steps
    if (data.explanation_steps) {
        const stepsContainer = document.getElementById('explanationSteps');
        stepsContainer.innerHTML = data.explanation_steps.map(step =>
            `<div class="explanation-step">${step}</div>`
        ).join('');
    }

    // Save to history
    incrementStat('calc_count');
    addToHistory({
        type: 'Subnet',
        input: `${ip}/${cidr}`,
        result: `Network: ${d.network}`
    });
}

// --- Binary Animation ---
function animateBinaryDisplay(binaryIp, cidr) {
    const container = document.getElementById('binaryDisplay');
    container.innerHTML = '';

    const bits = binaryIp.replace(/\./g, '');
    let index = 0;

    const interval = setInterval(() => {
        if (index >= bits.length) {
            clearInterval(interval);
            return;
        }

        const span = document.createElement('span');
        span.className = `bit ${index < cidr ? 'bit-network' : 'bit-host'}`;
        span.textContent = bits[index];
        span.style.opacity = '0';
        span.style.transform = 'translateY(-10px)';
        container.appendChild(span);

        // Add separator after every 8 bits
        if ((index + 1) % 8 === 0 && index < bits.length - 1) {
            const sep = document.createElement('span');
            sep.className = 'bit-separator';
            sep.textContent = ' . ';
            container.appendChild(sep);
        }

        // Animate in
        requestAnimationFrame(() => {
            span.style.transition = 'all 0.2s ease';
            span.style.opacity = '1';
            span.style.transform = 'translateY(0)';
        });

        index++;
    }, 30);
}

// --- CIDR Slider sync ---
document.addEventListener('DOMContentLoaded', () => {
    const cidrInput = document.getElementById('subnetCIDR');
    if (cidrInput) {
        cidrInput.addEventListener('input', function () {
            const val = parseInt(this.value);
            if (!isNaN(val) && val >= 0 && val <= 32) {
                document.getElementById('cidrSlider').value = val;
                document.getElementById('cidrSliderValue').textContent = '/' + val;
            }
        });
    }
});
