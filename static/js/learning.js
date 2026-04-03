/* ============================================================
   Learning.js — Learning Center & Practice Quiz
   ============================================================ */

// ======================== LEARNING CENTER ========================

const LEARNING_TOPICS = [
    {
        id: 'what-is-ip',
        icon: '🌐',
        title: 'What is an IP Address?',
        content: `
            <p>An <strong>IP (Internet Protocol) address</strong> is a unique numerical label assigned to every device on a computer network. Think of it as a postal address for your device.</p>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">IPv4 Format</h4>
            <p>IPv4 addresses are written as four numbers separated by dots:</p>
            <div class="result-item mt-1" style="text-align:center">
                <div class="value" style="font-size:22px;color:var(--accent-cyan)">192.168.1.10</div>
                <div class="label">Each number (octet) ranges from 0 to 255</div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">In Binary</h4>
            <p>Each octet is 8 bits, so an IPv4 address is 32 bits total:</p>
            <div class="result-item mt-1" style="text-align:center">
                <div class="value" style="font-size:14px"><span style="color:var(--accent-green)">11000000</span>.<span style="color:var(--accent-green)">10101000</span>.<span style="color:var(--accent-green)">00000001</span>.<span style="color:var(--accent-pink)">00001010</span></div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Types of IP Addresses</h4>
            <div class="grid-2 mt-1">
                <div class="result-item"><div class="label">Private IP</div><div class="value text-sm">Used inside your network (192.168.x.x, 10.x.x.x, 172.16-31.x.x)</div></div>
                <div class="result-item"><div class="label">Public IP</div><div class="value text-sm">Used on the internet, globally unique</div></div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">IP Address Classes</h4>
            <table class="data-table mt-1">
                <thead><tr><th>Class</th><th>Range</th><th>Default Mask</th><th>Use</th></tr></thead>
                <tbody>
                    <tr><td>A</td><td>1.0.0.0 — 126.255.255.255</td><td>/8</td><td>Large networks</td></tr>
                    <tr><td>B</td><td>128.0.0.0 — 191.255.255.255</td><td>/16</td><td>Medium networks</td></tr>
                    <tr><td>C</td><td>192.0.0.0 — 223.255.255.255</td><td>/24</td><td>Small networks</td></tr>
                    <tr><td>D</td><td>224.0.0.0 — 239.255.255.255</td><td>N/A</td><td>Multicast</td></tr>
                    <tr><td>E</td><td>240.0.0.0 — 255.255.255.255</td><td>N/A</td><td>Reserved</td></tr>
                </tbody>
            </table>
        `
    },
    {
        id: 'what-is-subnet',
        icon: '🔀',
        title: 'What is Subnetting?',
        content: `
            <p><strong>Subnetting</strong> is dividing a large network into smaller, more manageable sub-networks (subnets). It's like dividing a large building into floors and rooms.</p>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Why Subnet?</h4>
            <div class="grid-2 mt-1">
                <div class="result-item"><div class="label">🔒 Security</div><div class="value text-sm">Isolate sensitive systems</div></div>
                <div class="result-item"><div class="label">⚡ Performance</div><div class="value text-sm">Reduce broadcast traffic</div></div>
                <div class="result-item"><div class="label">📊 Organization</div><div class="value text-sm">Group devices logically</div></div>
                <div class="result-item"><div class="label">💰 Efficiency</div><div class="value text-sm">Minimize wasted IP addresses</div></div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Key Concepts</h4>
            <p><strong>Network Address</strong> — Identifies the subnet (host bits all 0s). Example: 192.168.1.0</p>
            <p><strong>Broadcast Address</strong> — Reaches all hosts on the subnet (host bits all 1s). Example: 192.168.1.255</p>
            <p><strong>Subnet Mask</strong> — Defines the boundary between network and host bits. Example: 255.255.255.0</p>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Example</h4>
            <p>Network 192.168.1.0/24 gives:</p>
            <div class="result-grid mt-1">
                <div class="result-item"><div class="label">Network</div><div class="value">192.168.1.0</div></div>
                <div class="result-item"><div class="label">First Host</div><div class="value">192.168.1.1</div></div>
                <div class="result-item"><div class="label">Last Host</div><div class="value">192.168.1.254</div></div>
                <div class="result-item"><div class="label">Broadcast</div><div class="value">192.168.1.255</div></div>
            </div>
        `
    },
    {
        id: 'what-is-cidr',
        icon: '📏',
        title: 'What is CIDR Notation?',
        content: `
            <p><strong>CIDR (Classless Inter-Domain Routing)</strong> is a compact way to specify both an IP address and its subnet mask using a slash followed by a number.</p>
            
            <div class="result-item mt-2" style="text-align:center">
                <div class="value" style="font-size:24px;color:var(--accent-cyan)">192.168.1.0<span style="color:var(--accent-pink)">/24</span></div>
                <div class="label">The /24 means 24 bits for the network, 8 bits for hosts</div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Common CIDR Notations</h4>
            <table class="data-table mt-1">
                <thead><tr><th>CIDR</th><th>Subnet Mask</th><th>Usable Hosts</th><th>Use Case</th></tr></thead>
                <tbody>
                    <tr><td>/30</td><td>255.255.255.252</td><td>2</td><td>Point-to-point link</td></tr>
                    <tr><td>/28</td><td>255.255.255.240</td><td>14</td><td>Small department</td></tr>
                    <tr><td>/24</td><td>255.255.255.0</td><td>254</td><td>Standard LAN</td></tr>
                    <tr><td>/20</td><td>255.255.240.0</td><td>4,094</td><td>Large department</td></tr>
                    <tr><td>/16</td><td>255.255.0.0</td><td>65,534</td><td>Campus network</td></tr>
                    <tr><td>/8</td><td>255.0.0.0</td><td>16,777,214</td><td>Enterprise</td></tr>
                </tbody>
            </table>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Quick Formula</h4>
            <div class="alert alert-info mt-1">
                <span class="alert-icon">💡</span>
                <div class="alert-content">
                    <div class="alert-text">Usable Hosts = 2^(32 - CIDR) - 2</div>
                    <div class="alert-text">Example: /24 → 2^(32-24) - 2 = 2^8 - 2 = 254 hosts</div>
                </div>
            </div>
        `
    },
    {
        id: 'network-vs-host',
        icon: '🎭',
        title: 'Network Bits vs Host Bits',
        content: `
            <p>Every IP address is divided into two parts by the subnet mask:</p>
            
            <div class="binary-display mt-2" style="text-align:center;font-size:16px">
                <span style="color:var(--accent-green)">11000000.10101000.00000001</span><span style="color:var(--accent-pink)">.00001010</span>
            </div>
            <div class="binary-legend justify-between mt-1" style="justify-content:center">
                <span><span class="legend-dot" style="background:var(--accent-green)"></span> Network Bits (24)</span>
                <span><span class="legend-dot" style="background:var(--accent-pink)"></span> Host Bits (8)</span>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Network Portion</h4>
            <p>Identifies <em>which network</em> a device belongs to. All devices on the same network share the same network bits. Determined by the subnet mask.</p>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Host Portion</h4>
            <p>Identifies <em>which specific device</em> within that network. Each device must have a unique host portion.</p>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Special Addresses</h4>
            <div class="grid-2 mt-1">
                <div class="alert alert-warning" style="margin:0">
                    <span class="alert-icon">⚠️</span>
                    <div class="alert-content">
                        <div class="alert-title">All host bits = 0</div>
                        <div class="alert-text">Network Address (not usable for devices)</div>
                    </div>
                </div>
                <div class="alert alert-danger" style="margin:0">
                    <span class="alert-icon">📡</span>
                    <div class="alert-content">
                        <div class="alert-title">All host bits = 1</div>
                        <div class="alert-text">Broadcast Address (reaches all devices)</div>
                    </div>
                </div>
            </div>
        `
    },
    {
        id: 'what-is-vlsm',
        icon: '🔀',
        title: 'What is VLSM?',
        content: `
            <p><strong>VLSM (Variable Length Subnet Masking)</strong> allows you to use different subnet sizes within the same network. This maximizes IP address efficiency.</p>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">Without VLSM (Wasteful)</h4>
            <p>Every subnet gets the same size, even if some need fewer hosts:</p>
            <div class="result-grid mt-1">
                <div class="result-item"><div class="label">Dept A (100 hosts)</div><div class="value">/24 → 254 hosts <span class="badge badge-warning">154 wasted</span></div></div>
                <div class="result-item"><div class="label">Dept B (10 hosts)</div><div class="value">/24 → 254 hosts <span class="badge badge-danger">244 wasted</span></div></div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">With VLSM (Efficient)</h4>
            <p>Each subnet gets exactly the size it needs:</p>
            <div class="result-grid mt-1">
                <div class="result-item"><div class="label">Dept A (100 hosts)</div><div class="value">/25 → 126 hosts <span class="badge badge-success">26 wasted</span></div></div>
                <div class="result-item"><div class="label">Dept B (10 hosts)</div><div class="value">/28 → 14 hosts <span class="badge badge-success">4 wasted</span></div></div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">VLSM Steps</h4>
            <ol style="padding-left:20px;color:var(--text-secondary);font-size:13px">
                <li>List all subnets by host requirement (largest first)</li>
                <li>Calculate the smallest subnet that fits each requirement</li>
                <li>Assign addresses sequentially from the base network</li>
                <li>Verify no subnets overlap</li>
            </ol>
        `
    },
    {
        id: 'binary-conversion',
        icon: '🔢',
        title: 'Binary to Decimal Conversion',
        content: `
            <p>Understanding binary is essential for subnetting. Each octet is 8 bits with place values:</p>
            
            <table class="data-table mt-2">
                <thead><tr><th>Bit Position</th><th>7</th><th>6</th><th>5</th><th>4</th><th>3</th><th>2</th><th>1</th><th>0</th></tr></thead>
                <tbody>
                    <tr><td><strong>Value</strong></td><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr>
                    <tr><td><strong>Example</strong></td><td style="color:var(--accent-green)">1</td><td style="color:var(--accent-green)">1</td><td style="color:var(--accent-pink)">0</td><td style="color:var(--accent-pink)">0</td><td style="color:var(--accent-green)">1</td><td style="color:var(--accent-green)">1</td><td style="color:var(--accent-green)">1</td><td style="color:var(--accent-green)">1</td></tr>
                </tbody>
            </table>
            <div class="alert alert-info mt-1">
                <span class="alert-icon">💡</span>
                <div class="alert-content">
                    <div class="alert-text">11001111 = 128 + 64 + 8 + 4 + 2 + 1 = <strong>207</strong></div>
                </div>
            </div>
            
            <h4 style="margin-top:16px;color:var(--accent-cyan)">🔧 Try It Yourself</h4>
            <div class="form-input-group mt-1">
                <input type="text" class="form-input" id="binaryInput" placeholder="Enter decimal (e.g. 192)" style="max-width:200px">
                <button class="btn btn-primary btn-sm" onclick="convertBinary()">Convert</button>
            </div>
            <div id="binaryConvertResult" class="mt-1"></div>
        `
    }
];

function initLearningCards() {
    const container = document.getElementById('learningCards');
    if (!container) return;

    container.innerHTML = LEARNING_TOPICS.map(topic => `
        <div class="learn-card mb-2" id="learn-${topic.id}">
            <div class="learn-card-header" onclick="toggleLearnCard('${topic.id}')">
                <h3><span>${topic.icon}</span> ${topic.title}</h3>
                <span class="learn-card-toggle">▼</span>
            </div>
            <div class="learn-card-body">
                ${topic.content}
            </div>
        </div>
    `).join('');
}

function toggleLearnCard(id) {
    const card = document.getElementById(`learn-${id}`);
    card.classList.toggle('open');
}

// Binary converter (interactive)
function convertBinary() {
    const input = document.getElementById('binaryInput').value.trim();
    const result = document.getElementById('binaryConvertResult');

    const num = parseInt(input);
    if (isNaN(num) || num < 0 || num > 255) {
        result.innerHTML = '<span style="color:var(--accent-red)">Please enter a number between 0 and 255</span>';
        return;
    }

    const binary = num.toString(2).padStart(8, '0');
    const bits = binary.split('');
    const values = [128, 64, 32, 16, 8, 4, 2, 1];

    result.innerHTML = `
        <div class="result-item" style="text-align:center">
            <div class="label">${num} in binary</div>
            <div class="value" style="font-size:24px;letter-spacing:4px">
                ${bits.map((b, i) => `<span style="color:${b === '1' ? 'var(--accent-green)' : 'var(--accent-pink)'}">${b}</span>`).join('')}
            </div>
            <div class="text-xs text-muted mt-1">
                ${bits.map((b, i) => b === '1' ? values[i] : '').filter(Boolean).join(' + ')} = ${num}
            </div>
        </div>
    `;
}


// ======================== PRACTICE QUIZ ========================

let quizState = {
    currentQuestion: null,
    correct: 0,
    total: 0,
    answered: false
};

async function loadQuizQuestion() {
    quizState.answered = false;

    const data = await apiFetch('/api/quiz');

    if (!data.success || !data.data.length) {
        showToast('Failed to load question', 'error');
        return;
    }

    const q = data.data[0];
    quizState.currentQuestion = q;

    document.getElementById('quizArea').innerHTML = `
        <div class="card">
            <div class="flex justify-between items-center mb-2">
                <span class="badge badge-${q.difficulty === 'Easy' ? 'success' : (q.difficulty === 'Medium' ? 'warning' : 'danger')}">${q.difficulty}</span>
                <span class="text-xs text-muted">${q.type.replace('_', ' ')}</span>
            </div>
            
            <h3 style="font-size:18px;font-weight:600;color:var(--text-heading);margin-bottom:20px">
                ${q.question}
            </h3>
            
            <div class="form-input-group">
                <input type="text" class="form-input" id="quizAnswer" placeholder="Type your answer..." 
                    onkeypress="if(event.key==='Enter')submitQuizAnswer()" autocomplete="off">
                <button class="btn btn-primary" onclick="submitQuizAnswer()">Submit</button>
            </div>
            
            <div class="mt-1">
                <button class="btn btn-ghost btn-sm" onclick="showQuizHint()">💡 Show Hint</button>
            </div>
            
            <div id="quizHint" class="hidden mt-1">
                <div class="alert alert-info">
                    <span class="alert-icon">💡</span>
                    <div class="alert-content"><div class="alert-text">${q.hint}</div></div>
                </div>
            </div>
            
            <div id="quizFeedback" class="mt-2"></div>
        </div>
    `;

    // Focus the input
    setTimeout(() => document.getElementById('quizAnswer')?.focus(), 100);
}

function showQuizHint() {
    document.getElementById('quizHint').classList.remove('hidden');
}

async function submitQuizAnswer() {
    if (quizState.answered || !quizState.currentQuestion) return;

    const answer = document.getElementById('quizAnswer').value.trim();
    if (!answer) {
        showToast('Please enter an answer', 'error');
        return;
    }

    quizState.answered = true;

    const data = await apiFetch('/api/quiz/check', {
        id: quizState.currentQuestion.id,
        answer: answer
    });

    if (!data.success) {
        showToast(data.error || 'Error checking answer', 'error');
        quizState.answered = false;
        return;
    }

    quizState.total++;
    if (data.correct) quizState.correct++;

    updateQuizStat(data.correct);

    const feedbackDiv = document.getElementById('quizFeedback');
    if (data.correct) {
        feedbackDiv.innerHTML = `
            <div class="alert alert-success">
                <span class="alert-icon">🎉</span>
                <div class="alert-content">
                    <div class="alert-title">Correct!</div>
                    <div class="alert-text">${data.explanation}</div>
                </div>
            </div>
        `;
    } else {
        feedbackDiv.innerHTML = `
            <div class="alert alert-danger">
                <span class="alert-icon">❌</span>
                <div class="alert-content">
                    <div class="alert-title">Incorrect</div>
                    <div class="alert-text">Your answer: <strong>${data.user_answer}</strong></div>
                    <div class="alert-text">Correct answer: <strong>${data.correct_answer}</strong></div>
                </div>
            </div>
        `;
    }

    updateQuizDisplay();
}

function updateQuizDisplay() {
    const stats = getQuizStats();
    document.getElementById('quizScoreDisplay').textContent = `${stats.correct}/${stats.total}`;

    const pct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    document.getElementById('quizProgressBar').style.width = `${pct}%`;
}

function resetQuiz() {
    localStorage.setItem('netvision_quiz_correct', '0');
    localStorage.setItem('netvision_quiz_total', '0');
    quizState = { currentQuestion: null, correct: 0, total: 0, answered: false };
    updateQuizDisplay();
    updateDashboardStats();

    document.getElementById('quizArea').innerHTML = `
        <div class="card">
            <div class="empty-state">
                <div class="empty-icon">🎯</div>
                <p>Click "New Question" to start practicing!</p>
            </div>
        </div>
    `;

    showToast('Quiz reset!', 'info');
}

// Init quiz display on load
document.addEventListener('DOMContentLoaded', () => {
    updateQuizDisplay();
});
