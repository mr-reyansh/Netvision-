/* ============================================================
   Visualizer.js — D3 Subnet Tree, Network Topology, Packet Animation
   ============================================================ */

// ======================== D3 SUBNET TREE ========================

async function generateSubnetGraph() {
    const ip = document.getElementById('graphIP').value.trim();
    const cidr = document.getElementById('graphCIDR').value.trim().replace('/', '');
    const depth = document.getElementById('graphDepth').value;

    if (!ip || !cidr) {
        showToast('Please enter IP and CIDR', 'error');
        return;
    }

    const container = document.getElementById('subnetGraphContainer');
    container.innerHTML = '<div class="loading-spinner"></div>';

    const data = await apiFetch('/api/subnet-tree', { ip, subnet: cidr, depth });

    if (!data.success) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">❌</div>
                <p>${data.error}</p>
            </div>`;
        return;
    }

    drawD3Tree(data.data, container);
}

function drawD3Tree(treeData, container) {
    container.innerHTML = '';

    const width = container.clientWidth || 900;
    const height = 500;
    const margin = { top: 40, right: 40, bottom: 40, left: 40 };

    const svg = d3.select(container)
        .append('svg')
        .attr('width', width)
        .attr('height', height);

    // Background gradient
    const defs = svg.append('defs');
    const bgGrad = defs.append('linearGradient')
        .attr('id', 'bg-grad')
        .attr('x1', '0%').attr('y1', '0%').attr('x2', '0%').attr('y2', '100%');
    bgGrad.append('stop').attr('offset', '0%').attr('stop-color', 'rgba(6,11,24,0.5)');
    bgGrad.append('stop').attr('offset', '100%').attr('stop-color', 'rgba(13,20,37,0.8)');

    svg.append('rect').attr('width', width).attr('height', height).attr('fill', 'url(#bg-grad)');

    // Glow filter
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Zoom
    const zoom = d3.zoom()
        .scaleExtent([0.3, 3])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });
    svg.call(zoom);

    // Create hierarchy
    const root = d3.hierarchy(treeData);
    const treeLayout = d3.tree().size([width - margin.left - margin.right - 60, height - margin.top - margin.bottom - 60]);
    treeLayout(root);

    // Links
    g.selectAll('.link')
        .data(root.links())
        .enter()
        .append('path')
        .attr('class', 'link')
        .attr('d', d3.linkVertical()
            .x(d => d.x + 30)
            .y(d => d.y + 10)
        )
        .attr('fill', 'none')
        .attr('stroke', 'rgba(99,102,241,0.4)')
        .attr('stroke-width', 2)
        .style('opacity', 0)
        .transition()
        .duration(800)
        .delay((d, i) => i * 100)
        .style('opacity', 1);

    // Nodes
    const nodeEnter = g.selectAll('.node')
        .data(root.descendants())
        .enter()
        .append('g')
        .attr('class', 'd3-node')
        .attr('transform', d => `translate(${d.x + 30},${d.y + 10})`)
        .style('opacity', 0);

    // Animate nodes in
    nodeEnter.transition()
        .duration(600)
        .delay((d, i) => i * 80)
        .style('opacity', 1);

    // Node circles
    const colors = ['#6366f1', '#22d3ee', '#10b981', '#f472b6', '#fbbf24'];
    nodeEnter.append('circle')
        .attr('r', 0)
        .attr('fill', (d) => colors[d.depth % colors.length])
        .attr('stroke', 'rgba(255,255,255,0.2)')
        .attr('stroke-width', 2)
        .style('filter', 'url(#glow)')
        .style('cursor', 'pointer')
        .transition()
        .duration(400)
        .delay((d, i) => i * 80)
        .attr('r', d => d.children ? 18 : 14);

    // Node labels
    nodeEnter.append('text')
        .attr('dy', d => d.children ? -26 : 28)
        .attr('text-anchor', 'middle')
        .attr('fill', '#e2e8f0')
        .attr('font-size', d => d.depth === 0 ? '12px' : '10px')
        .attr('font-family', "'JetBrains Mono', monospace")
        .text(d => d.data.name);

    // Host count inside circles
    nodeEnter.append('text')
        .attr('dy', 4)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-size', '8px')
        .attr('font-weight', '700')
        .text(d => d.data.hosts !== undefined ? d.data.hosts : '');

    // Tooltip
    const tooltip = d3.select(container)
        .append('div')
        .attr('class', 'd3-tooltip')
        .style('opacity', 0);

    nodeEnter.on('mouseover', function (event, d) {
        d3.select(this).select('circle')
            .transition().duration(200)
            .attr('r', d.children ? 22 : 18);

        tooltip.transition().duration(200).style('opacity', 1);
        tooltip.html(`
            <strong>${d.data.name}</strong><br>
            Network: ${d.data.network || ''}<br>
            Broadcast: ${d.data.broadcast || ''}<br>
            Hosts: ${d.data.hosts || 0}
        `)
            .style('left', (event.offsetX + 20) + 'px')
            .style('top', (event.offsetY - 20) + 'px');
    })
        .on('mouseout', function (event, d) {
            d3.select(this).select('circle')
                .transition().duration(200)
                .attr('r', d.children ? 18 : 14);
            tooltip.transition().duration(200).style('opacity', 0);
        })
        .on('click', function (event, d) {
            showToast(`Subnet: ${d.data.name} — ${d.data.hosts || 0} usable hosts`, 'info');
        });
}


// ======================== NETWORK TOPOLOGY ========================

function drawTopology() {
    const canvas = document.getElementById('topologyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const numHosts = parseInt(document.getElementById('topoHosts')?.value || 6);
    const numSwitches = parseInt(document.getElementById('topoSwitches')?.value || 1);
    const numRouters = parseInt(document.getElementById('topoRouters')?.value || 1);

    ctx.clearRect(0, 0, W, H);

    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#060b18');
    bgGrad.addColorStop(1, '#0d1425');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(99,102,241,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Internet cloud
    drawCloud(ctx, W / 2, 50, 60, 30);

    // Routers
    const routerY = 150;
    const routerSpacing = W / (numRouters + 1);
    const routers = [];
    for (let i = 0; i < numRouters; i++) {
        const x = routerSpacing * (i + 1);
        routers.push({ x, y: routerY });

        // Connect to cloud
        drawAnimatedLine(ctx, W / 2, 75, x, routerY - 20, '#6366f1');
        drawRouter(ctx, x, routerY);
    }

    // Switches
    const switchY = 280;
    const switchSpacing = W / (numSwitches + 1);
    const switches = [];
    for (let i = 0; i < numSwitches; i++) {
        const x = switchSpacing * (i + 1);
        switches.push({ x, y: switchY });

        // Connect to nearest router
        const nearestRouter = routers.reduce((a, b) =>
            Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b
        );
        drawAnimatedLine(ctx, nearestRouter.x, nearestRouter.y + 25, x, switchY - 20, '#22d3ee');
        drawSwitch(ctx, x, switchY);
    }

    // Hosts
    const hostY = 410;
    const maxHosts = Math.min(numHosts, 12);
    const hostSpacing = W / (maxHosts + 1);

    for (let i = 0; i < maxHosts; i++) {
        const x = hostSpacing * (i + 1);

        // Connect to nearest switch
        const nearestSwitch = switches.reduce((a, b) =>
            Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b
        );
        drawAnimatedLine(ctx, nearestSwitch.x, nearestSwitch.y + 20, x, hostY - 20, 'rgba(16,185,129,0.5)');
        drawHost(ctx, x, hostY, `PC${i + 1}`);
    }

    if (numHosts > 12) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '13px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(`+ ${numHosts - 12} more devices...`, W / 2, H - 20);
    }

    // Legend
    ctx.font = '11px Inter';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText('🔵 Router  🟢 Switch  🟣 Host', 20, H - 15);
}

function drawRouter(ctx, x, y) {
    const w = 50, h = 35;
    const grad = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
    grad.addColorStop(0, '#6366f1');
    grad.addColorStop(1, '#8b5cf6');

    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Shadow
    ctx.shadowColor = 'rgba(99,102,241,0.4)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'white';
    ctx.font = 'bold 10px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Router', x, y + 4);
}

function drawSwitch(ctx, x, y) {
    const w = 55, h = 30;
    const grad = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
    grad.addColorStop(0, '#059669');
    grad.addColorStop(1, '#10b981');

    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 6);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowColor = 'rgba(16,185,129,0.4)';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'white';
    ctx.font = 'bold 10px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Switch', x, y + 4);
}

function drawHost(ctx, x, y, label) {
    const w = 40, h = 48;

    // Monitor body
    const grad = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#334155');

    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h * 0.7, 4);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(99,102,241,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Screen
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h * 0.7 - 8);

    // Stand
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 3, y + h * 0.2, 6, 8);
    ctx.fillRect(x - 10, y + h * 0.2 + 8, 20, 3);

    // Label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + h / 2 + 2);
}

function drawCloud(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(99,102,241,0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(99,102,241,0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#a78bfa';
    ctx.font = 'bold 12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('☁ Internet', x, y + 5);
}

function drawAnimatedLine(ctx, x1, y1, x2, y2, color) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
}


// ======================== PACKET FLOW ANIMATION ========================

let packetAnimationId = null;
let packetState = {
    running: false,
    packets: [],
    time: 0
};

function resetPacketAnimation() {
    stopPacketAnimation();
    const canvas = document.getElementById('packetCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    packetState = { running: false, packets: [], time: 0 };
    drawPacketScene(ctx, W, H);
}

function startPacketAnimation() {
    if (packetState.running) return;
    packetState.running = true;

    const canvas = document.getElementById('packetCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const speed = parseInt(document.getElementById('packetSpeed').value);

    // Define network path
    const nodes = [
        { x: 100, y: 200, label: 'Host A', type: 'host', ip: '192.168.1.10' },
        { x: 300, y: 200, label: 'Switch', type: 'switch', ip: '' },
        { x: 500, y: 120, label: 'Router', type: 'router', ip: '192.168.1.1' },
        { x: 700, y: 200, label: 'Switch', type: 'switch', ip: '' },
        { x: 850, y: 200, label: 'Host B', type: 'host', ip: '10.0.0.5' }
    ];

    // Create packets
    packetState.packets = [
        { pathIndex: 0, progress: 0, color: '#22d3ee', label: 'SYN', id: 1 },
    ];

    let lastPacketTime = 0;

    function animate(timestamp) {
        if (!packetState.running) return;

        ctx.clearRect(0, 0, W, H);
        drawPacketScene(ctx, W, H, nodes);

        // Spawn new packets periodically
        packetState.time++;
        if (packetState.time - lastPacketTime > (120 / speed)) {
            const labels = ['SYN', 'ACK', 'DATA', 'FIN', 'HTTP', 'DNS'];
            const colors = ['#22d3ee', '#10b981', '#6366f1', '#f472b6', '#fbbf24', '#a78bfa'];
            const idx = Math.floor(Math.random() * labels.length);
            packetState.packets.push({
                pathIndex: 0,
                progress: 0,
                color: colors[idx],
                label: labels[idx],
                id: Math.random()
            });
            lastPacketTime = packetState.time;
        }

        // Update and draw packets
        packetState.packets.forEach(pkt => {
            if (pkt.pathIndex >= nodes.length - 1) {
                pkt.pathIndex = 0;
                pkt.progress = 0;
            }

            const from = nodes[pkt.pathIndex];
            const to = nodes[pkt.pathIndex + 1];
            const x = from.x + (to.x - from.x) * pkt.progress;
            const y = from.y + (to.y - from.y) * pkt.progress;

            // Draw packet
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fillStyle = pkt.color;
            ctx.fill();

            // Glow
            ctx.beginPath();
            ctx.arc(x, y, 14, 0, Math.PI * 2);
            ctx.fillStyle = pkt.color.replace(')', ',0.2)').replace('rgb', 'rgba');
            ctx.globalAlpha = 0.5;
            ctx.fill();
            ctx.globalAlpha = 1;

            // Label
            ctx.fillStyle = 'white';
            ctx.font = 'bold 8px JetBrains Mono';
            ctx.textAlign = 'center';
            ctx.fillText(pkt.label, x, y - 16);

            // Update position
            pkt.progress += 0.008 * speed;
            if (pkt.progress >= 1) {
                pkt.pathIndex++;
                pkt.progress = 0;
            }
        });

        // Remove completed packets
        packetState.packets = packetState.packets.filter(p => p.pathIndex < nodes.length - 1);

        packetAnimationId = requestAnimationFrame(animate);
    }

    packetAnimationId = requestAnimationFrame(animate);
}

function stopPacketAnimation() {
    packetState.running = false;
    if (packetAnimationId) {
        cancelAnimationFrame(packetAnimationId);
        packetAnimationId = null;
    }
}

function drawPacketScene(ctx, W, H, nodes) {
    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#060b18');
    bgGrad.addColorStop(1, '#0d1425');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(99,102,241,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    if (!nodes) {
        nodes = [
            { x: 100, y: 200, label: 'Host A', type: 'host', ip: '192.168.1.10' },
            { x: 300, y: 200, label: 'Switch', type: 'switch', ip: '' },
            { x: 500, y: 120, label: 'Router', type: 'router', ip: '192.168.1.1' },
            { x: 700, y: 200, label: 'Switch', type: 'switch', ip: '' },
            { x: 850, y: 200, label: 'Host B', type: 'host', ip: '10.0.0.5' }
        ];
    }

    // Draw connections
    for (let i = 0; i < nodes.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[i + 1].x, nodes[i + 1].y);
        ctx.strokeStyle = 'rgba(99,102,241,0.3)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // Draw nodes
    nodes.forEach(node => {
        if (node.type === 'router') drawRouter(ctx, node.x, node.y);
        else if (node.type === 'switch') drawSwitch(ctx, node.x, node.y);
        else drawHost(ctx, node.x, node.y, node.label);

        // IP address
        if (node.ip) {
            ctx.fillStyle = '#64748b';
            ctx.font = '10px JetBrains Mono';
            ctx.textAlign = 'center';
            ctx.fillText(node.ip, node.x, node.y + 45);
        }
    });

    // Title
    ctx.fillStyle = '#64748b';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Packet Flow: Host A → Switch → Router → Switch → Host B', W / 2, H - 20);
}
