/* ============================================================
   Simulator.js — Network Simulation Engine
   ============================================================ */

async function runSimulation() {
    const ip = document.getElementById('simIP').value.trim();
    const cidr = document.getElementById('simCIDR').value.trim().replace('/', '');

    if (!ip || !cidr) {
        showToast('Please enter IP and CIDR', 'error');
        return;
    }

    setLoading('simResult');

    const data = await apiFetch('/api/calculate', { ip, subnet: cidr });

    if (!data.success) {
        document.getElementById('simResult').innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon">❌</span>
                <div class="alert-content">
                    <div class="alert-title">Simulation Error</div>
                    <div class="alert-text">${data.errors ? data.errors[0].message : 'Invalid input'}</div>
                </div>
            </div>`;
        return;
    }

    const sim = data.simulation;
    const riskColors = { 1: 'var(--accent-green)', 2: 'var(--accent-amber)', 3: 'var(--accent-orange)', 4: 'var(--accent-red)', 5: '#ff3333' };
    const riskColor = riskColors[sim.risk_level] || 'var(--accent-green)';
    const congColors = { 1: 'var(--accent-green)', 2: 'var(--accent-cyan)', 3: 'var(--accent-amber)', 4: 'var(--accent-orange)', 5: 'var(--accent-red)' };
    const congColor = congColors[sim.congestion_level] || 'var(--accent-green)';

    document.getElementById('simResult').innerHTML = `
        <!-- Gauges -->
        <div class="grid-4">
            <div class="stat-card">
                <div class="stat-icon">⏱️</div>
                <div class="stat-value" style="color:${sim.latency > 30 ? 'var(--accent-red)' : 'var(--accent-green)'}">${sim.latency} ms</div>
                <div class="stat-label">Latency</div>
                <div class="progress-bar mt-1"><div class="progress-fill ${sim.latency > 30 ? 'red' : 'green'}" style="width:${Math.min(sim.latency, 100)}%"></div></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📉</div>
                <div class="stat-value" style="color:${sim.packet_loss > 5 ? 'var(--accent-red)' : 'var(--accent-green)'}">${sim.packet_loss}%</div>
                <div class="stat-label">Packet Loss</div>
                <div class="progress-bar mt-1"><div class="progress-fill ${sim.packet_loss > 5 ? 'red' : 'green'}" style="width:${sim.packet_loss * 6.67}%"></div></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📊</div>
                <div class="stat-value" style="color:${congColor}">${sim.congestion}</div>
                <div class="stat-label">Congestion</div>
                <div class="progress-bar mt-1"><div class="progress-fill ${sim.congestion_level > 3 ? 'red' : (sim.congestion_level > 2 ? 'blue' : 'green')}" style="width:${sim.congestion_level * 20}%"></div></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">${sim.risk_level >= 4 ? '🚨' : (sim.risk_level >= 3 ? '⚠️' : '✅')}</div>
                <div class="stat-value" style="color:${riskColor}">${sim.risk}</div>
                <div class="stat-label">Risk Level</div>
                <div class="progress-bar mt-1"><div class="progress-fill ${sim.risk_level >= 4 ? 'red' : (sim.risk_level >= 2 ? 'blue' : 'green')}" style="width:${sim.risk_level * 20}%"></div></div>
            </div>
        </div>

        <!-- Details -->
        <div class="grid-2 mt-2">
            <div class="card">
                <div class="card-title"><span class="icon">📋</span> Simulation Analysis</div>
                <div class="alert alert-${sim.risk_level >= 4 ? 'danger' : (sim.risk_level >= 2 ? 'warning' : 'success')}">
                    <span class="alert-icon">${sim.risk_level >= 4 ? '🚨' : (sim.risk_level >= 2 ? '⚠️' : '✅')}</span>
                    <div class="alert-content">
                        <div class="alert-title">${sim.risk} Risk</div>
                        <div class="alert-text">${sim.message}</div>
                    </div>
                </div>
                <div class="mt-2">
                    <p class="text-sm text-muted"><strong>Impact:</strong> ${sim.impact}</p>
                </div>

                <div class="result-grid mt-2">
                    <div class="result-item">
                        <div class="label">Est. Throughput</div>
                        <div class="value">${sim.throughput}</div>
                    </div>
                    <div class="result-item">
                        <div class="label">Jitter</div>
                        <div class="value">${sim.jitter}</div>
                    </div>
                    <div class="result-item">
                        <div class="label">Total Addresses</div>
                        <div class="value">${formatNumber(sim.total_hosts)}</div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-title"><span class="icon">💡</span> Recommendations</div>
                ${sim.recommendation.map(rec => `
                    <div class="alert alert-info" style="margin:8px 0">
                        <span class="alert-icon">→</span>
                        <div class="alert-content">
                            <div class="alert-text">${rec}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    incrementStat('sim_count');
    addToHistory({
        type: 'Simulation',
        input: `${ip}/${cidr}`,
        result: `${sim.risk} risk, ${sim.latency}ms latency`
    });
}
