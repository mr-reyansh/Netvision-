"""
Intelligent IPv4 Network Planning, Visualization & Simulation System
Flask Backend - All API Endpoints
"""

import random
import math
import json
from flask import Flask, render_template, request, jsonify
import ipaddress

app = Flask(__name__)

# ============================================================
# UTILITY FUNCTIONS
# ============================================================

def ip_to_binary(ip):
    """Convert IP address to binary string with dots."""
    return '.'.join([bin(int(x))[2:].zfill(8) for x in ip.split('.')])


def get_network_bits(binary_ip, subnet):
    """Split binary IP into network and host portions."""
    subnet = int(subnet)
    bits = binary_ip.replace('.', '')
    return bits[:subnet], bits[subnet:]


def validate_ip_detailed(ip):
    """Validate IP and return detailed error info."""
    errors = []
    parts = ip.split('.')

    if len(parts) != 4:
        errors.append({
            "type": "format",
            "message": f"IP address must have exactly 4 octets, but you entered {len(parts)}.",
            "suggestion": "An IP address looks like: 192.168.1.10"
        })
        return errors

    for i, part in enumerate(parts):
        if part == '':
            errors.append({
                "type": "empty_octet",
                "message": f"Octet {i+1} is empty.",
                "suggestion": "Each octet must be a number between 0 and 255."
            })
            continue
        try:
            num = int(part)
            if num < 0 or num > 255:
                errors.append({
                    "type": "range",
                    "message": f"Octet {i+1} value '{num}' is out of range.",
                    "suggestion": "Each octet must be between 0 and 255."
                })
        except ValueError:
            errors.append({
                "type": "non_numeric",
                "message": f"Octet {i+1} '{part}' is not a valid number.",
                "suggestion": "Each octet must be a whole number (0-255)."
            })

    return errors


def get_ip_class(ip):
    """Determine the class of an IP address."""
    first_octet = int(ip.split('.')[0])
    if first_octet < 128:
        return 'A', '255.0.0.0', '/8'
    elif first_octet < 192:
        return 'B', '255.255.0.0', '/16'
    elif first_octet < 224:
        return 'C', '255.255.255.0', '/24'
    elif first_octet < 240:
        return 'D', 'N/A (Multicast)', 'N/A'
    else:
        return 'E', 'N/A (Reserved)', 'N/A'


def is_private_ip(ip):
    """Check if IP is in a private range."""
    try:
        return ipaddress.IPv4Address(ip).is_private
    except Exception:
        return False


def get_subnet_mask(cidr):
    """Convert CIDR to subnet mask."""
    mask = (0xffffffff >> (32 - cidr)) << (32 - cidr)
    return f"{(mask >> 24) & 0xff}.{(mask >> 16) & 0xff}.{(mask >> 8) & 0xff}.{mask & 0xff}"


def calculate_efficiency(needed, total):
    """Calculate IP allocation efficiency percentage."""
    if total == 0:
        return 0
    return round((needed / total) * 100, 1)


# ============================================================
# SUBNET CALCULATION ENGINE
# ============================================================

def calculate_subnet(ip, subnet):
    """Full subnet calculation with all details."""
    network = ipaddress.IPv4Network(f"{ip}/{subnet}", strict=False)
    binary_ip = ip_to_binary(ip)
    net_bits, host_bits = get_network_bits(binary_ip, subnet)
    ip_class, default_mask, default_cidr = get_ip_class(ip)

    hosts_list = list(network.hosts())
    total_addresses = network.num_addresses
    usable_hosts = max(total_addresses - 2, 0)

    return {
        "network": str(network.network_address),
        "broadcast": str(network.broadcast_address),
        "subnet_mask": get_subnet_mask(subnet),
        "wildcard_mask": str(network.hostmask),
        "num_addresses": total_addresses,
        "usable_hosts": usable_hosts,
        "first_host": str(hosts_list[0]) if hosts_list else "N/A",
        "last_host": str(hosts_list[-1]) if hosts_list else "N/A",
        "binary_ip": binary_ip,
        "binary_network": ip_to_binary(str(network.network_address)),
        "binary_broadcast": ip_to_binary(str(network.broadcast_address)),
        "binary_mask": ip_to_binary(get_subnet_mask(subnet)),
        "network_bits": net_bits,
        "host_bits": host_bits,
        "cidr": f"/{subnet}",
        "ip_class": ip_class,
        "default_mask": default_mask,
        "default_cidr": default_cidr,
        "is_private": is_private_ip(ip),
        "network_prefix": str(network),
    }


# ============================================================
# NETWORK SIMULATION ENGINE
# ============================================================

def simulate_network(ip, subnet):
    """Simulate network conditions based on IP and subnet."""
    network = ipaddress.IPv4Network(f"{ip}/{subnet}", strict=False)
    ip_obj = ipaddress.IPv4Address(ip)
    total_hosts = network.num_addresses

    # Simulate metrics based on network size
    if subnet >= 28:
        base_latency = random.randint(1, 10)
        base_loss = round(random.uniform(0, 1), 1)
        congestion = "Very Low"
        congestion_level = 1
    elif subnet >= 24:
        base_latency = random.randint(5, 25)
        base_loss = round(random.uniform(0, 3), 1)
        congestion = "Low"
        congestion_level = 2
    elif subnet >= 20:
        base_latency = random.randint(15, 40)
        base_loss = round(random.uniform(1, 5), 1)
        congestion = "Moderate"
        congestion_level = 3
    elif subnet >= 16:
        base_latency = random.randint(25, 60)
        base_loss = round(random.uniform(2, 8), 1)
        congestion = "High"
        congestion_level = 4
    else:
        base_latency = random.randint(40, 100)
        base_loss = round(random.uniform(5, 15), 1)
        congestion = "Very High"
        congestion_level = 5

    # Risk detection
    if ip_obj == network.broadcast_address:
        risk = "Critical"
        risk_level = 5
        message = "Broadcast address detected — broadcast storms can flood the network with traffic, causing severe packet loss and latency spikes."
        impact = "All devices on this subnet will process broadcast frames, consuming CPU and bandwidth."
    elif ip_obj == network.network_address:
        risk = "High"
        risk_level = 4
        message = "Network address detected — this address identifies the network itself and cannot be assigned to any host."
        impact = "Routers use this address for routing table entries. Assigning it to a host will cause routing failures."
    elif total_hosts > 65534:
        risk = "Elevated"
        risk_level = 3
        message = "Very large subnet detected — network may experience broadcast domain issues."
        impact = "Large broadcast domains increase collision probability and ARP table sizes on all devices."
    elif total_hosts > 1022:
        risk = "Moderate"
        risk_level = 2
        message = "Medium-large subnet — consider segmenting into VLANs for better performance."
        impact = "Network segmentation can reduce broadcast traffic by up to 80%."
    else:
        risk = "Low"
        risk_level = 1
        message = "Network size is well within optimal parameters for reliable communication."
        impact = "Minimal broadcast overhead. Network should perform well under normal conditions."

    # Throughput estimation
    throughputs = {1: "950 Mbps", 2: "800 Mbps", 3: "600 Mbps", 4: "400 Mbps", 5: "200 Mbps"}
    jitters = {1: "< 1ms", 2: "1-3ms", 3: "3-8ms", 4: "8-15ms", 5: "15-30ms"}

    return {
        "latency": base_latency,
        "latency_unit": "ms",
        "packet_loss": base_loss,
        "packet_loss_unit": "%",
        "congestion": congestion,
        "congestion_level": congestion_level,
        "risk": risk,
        "risk_level": risk_level,
        "message": message,
        "impact": impact,
        "throughput": throughputs.get(congestion_level, "Unknown"),
        "jitter": jitters.get(congestion_level, "Unknown"),
        "total_hosts": total_hosts,
        "recommendation": get_simulation_recommendation(congestion_level, risk_level)
    }


def get_simulation_recommendation(congestion_level, risk_level):
    """Generate recommendations based on simulation results."""
    recs = []
    if congestion_level >= 4:
        recs.append("Consider splitting this network into smaller subnets (VLANs).")
    if congestion_level >= 3:
        recs.append("Implement QoS policies to prioritize critical traffic.")
    if risk_level >= 4:
        recs.append("This IP address should not be assigned to a host device.")
    if risk_level >= 3:
        recs.append("Enable broadcast storm control on switches.")
    if congestion_level <= 2 and risk_level <= 2:
        recs.append("Network configuration looks optimal. No immediate action needed.")
    return recs


# ============================================================
# VLSM ENGINE
# ============================================================

def vlsm_calculation(base_ip, base_subnet, host_requirements):
    """Variable Length Subnet Masking calculation."""
    network = ipaddress.IPv4Network(f"{base_ip}/{base_subnet}", strict=False)
    subnets = []
    current_network = network.network_address
    total_available = network.num_addresses
    total_allocated = 0

    sorted_hosts = sorted(enumerate(host_requirements), key=lambda x: x[1], reverse=True)

    for original_index, hosts in sorted_hosts:
        needed = hosts + 2
        bits = max(1, math.ceil(math.log2(needed))) if needed > 1 else 1
        subnet_size = 32 - bits
        actual_size = 2 ** bits

        try:
            subnet = ipaddress.IPv4Network(f"{current_network}/{subnet_size}", strict=False)
        except Exception:
            raise ValueError(f"Not enough address space for {hosts} hosts from {current_network}/{subnet_size}")

        hosts_list = list(subnet.hosts())
        efficiency = calculate_efficiency(hosts, actual_size - 2) if actual_size > 2 else 0
        total_allocated += actual_size

        subnets.append({
            "index": original_index,
            "network": str(subnet.network_address),
            "broadcast": str(subnet.broadcast_address),
            "subnet_mask": get_subnet_mask(subnet_size),
            "cidr": f"/{subnet_size}",
            "hosts_needed": hosts,
            "hosts_available": max(actual_size - 2, 0),
            "wasted": max(actual_size - 2 - hosts, 0),
            "first_host": str(hosts_list[0]) if hosts_list else "N/A",
            "last_host": str(hosts_list[-1]) if hosts_list else "N/A",
            "efficiency": efficiency,
            "total_addresses": actual_size
        })

        current_network = subnet.broadcast_address + 1

    remaining = total_available - total_allocated
    overall_efficiency = calculate_efficiency(total_allocated, total_available)

    return {
        "subnets": subnets,
        "total_available": total_available,
        "total_allocated": total_allocated,
        "remaining": remaining,
        "overall_efficiency": overall_efficiency,
        "base_network": str(network)
    }


# ============================================================
# SUBNET TREE GENERATOR
# ============================================================

def generate_subnet_tree(ip, subnet, depth=3):
    """Generate hierarchical subnet tree for D3.js visualization."""
    network = ipaddress.IPv4Network(f"{ip}/{subnet}", strict=False)

    def build_tree(net, current_depth):
        node = {
            "name": str(net),
            "network": str(net.network_address),
            "broadcast": str(net.broadcast_address),
            "hosts": max(net.num_addresses - 2, 0),
            "cidr": f"/{net.prefixlen}"
        }

        if current_depth > 0 and net.prefixlen < 30:
            try:
                children = list(net.subnets(prefixlen_diff=1))
                node["children"] = [build_tree(c, current_depth - 1) for c in children]
            except Exception:
                pass

        return node

    return build_tree(network, depth)


# ============================================================
# NETWORK INTELLIGENCE / PLANNER
# ============================================================

def network_intelligence(hosts_required, network_type=None, growth=None, security=None):
    """Intelligent network planning with recommendations."""
    hosts_required = int(hosts_required)

    if hosts_required < 1:
        raise ValueError("At least 1 host is required")

    # Apply growth factor
    growth_factor = 1.0
    if growth == "moderate":
        growth_factor = 1.5
    elif growth == "high":
        growth_factor = 2.0
    elif growth == "aggressive":
        growth_factor = 3.0

    adjusted_hosts = math.ceil(hosts_required * growth_factor)

    # Security overhead (management IPs, monitoring, etc.)
    security_overhead = 0
    if security == "medium":
        security_overhead = 5
    elif security == "high":
        security_overhead = 15
    elif security == "maximum":
        security_overhead = 30

    total_needed = adjusted_hosts + security_overhead

    # Calculate optimal subnet
    needed = total_needed + 2
    bits = max(1, math.ceil(math.log2(needed))) if needed > 1 else 1
    subnet = 32 - bits
    usable_hosts = (2 ** bits) - 2
    wasted = usable_hosts - total_needed
    efficiency = calculate_efficiency(total_needed, usable_hosts)

    # Generate options
    options = []

    # Compact option (tightest fit)
    compact_bits = bits
    compact_hosts = (2 ** compact_bits) - 2
    options.append({
        "type": "Compact",
        "subnet": f"/{32 - compact_bits}",
        "mask": get_subnet_mask(32 - compact_bits),
        "hosts": compact_hosts,
        "wasted": max(compact_hosts - hosts_required, 0),
        "efficiency": calculate_efficiency(hosts_required, compact_hosts),
        "description": "Tightest fit. Minimal waste but no room for growth.",
        "recommended": growth is None or growth == "none"
    })

    # Balanced option (some room)
    balanced_bits = bits + 1 if bits < 31 else bits
    balanced_hosts = (2 ** balanced_bits) - 2
    options.append({
        "type": "Balanced",
        "subnet": f"/{32 - balanced_bits}",
        "mask": get_subnet_mask(32 - balanced_bits),
        "hosts": balanced_hosts,
        "wasted": max(balanced_hosts - hosts_required, 0),
        "efficiency": calculate_efficiency(hosts_required, balanced_hosts),
        "description": "Good balance of space and efficiency. Room for moderate growth.",
        "recommended": growth == "moderate"
    })

    # Scalable option (maximum room)
    scalable_bits = min(bits + 2, 24) if bits < 23 else min(bits + 1, 24)
    scalable_hosts = (2 ** scalable_bits) - 2
    options.append({
        "type": "Scalable",
        "subnet": f"/{32 - scalable_bits}",
        "mask": get_subnet_mask(32 - scalable_bits),
        "hosts": scalable_hosts,
        "wasted": max(scalable_hosts - hosts_required, 0),
        "efficiency": calculate_efficiency(hosts_required, scalable_hosts),
        "description": "Maximum headroom for future expansion.",
        "recommended": growth in ("high", "aggressive")
    })

    # Determine scenario
    if hosts_required <= 10:
        scenario = {"type": "Home Network", "icon": "home", "description": "Small home or SOHO network"}
    elif hosts_required <= 50:
        scenario = {"type": "Small Office", "icon": "building", "description": "Small office with departmental separation"}
    elif hosts_required <= 200:
        scenario = {"type": "Medium Enterprise", "icon": "city", "description": "Medium enterprise with multiple departments"}
    elif hosts_required <= 1000:
        scenario = {"type": "Large Enterprise", "icon": "globe", "description": "Large enterprise requiring VLAN segmentation"}
    else:
        scenario = {"type": "Data Center / ISP", "icon": "server", "description": "Data center or ISP-scale infrastructure"}

    # Risk analysis
    risks = []
    if wasted > hosts_required:
        risks.append({"level": "warning", "message": f"Over {wasted} IPs will be wasted — consider a tighter subnet."})
    if subnet < 16:
        risks.append({"level": "danger", "message": "Very large subnet — broadcast storms are a serious risk."})
    if security in ("high", "maximum") and subnet > 28:
        risks.append({"level": "warning", "message": "Small subnet may not support all security infrastructure IPs."})
    if not risks:
        risks.append({"level": "success", "message": "Network design looks optimal with no significant risks."})

    # Reasoning
    reasoning = []
    reasoning.append(f"You need {hosts_required} hosts.")
    if growth and growth != "none":
        reasoning.append(f"With {growth} growth factor, adjusted to {adjusted_hosts} hosts.")
    if security_overhead > 0:
        reasoning.append(f"Security level '{security}' adds {security_overhead} management IPs.")
    reasoning.append(f"Total requirement: {total_needed} usable IPs.")
    reasoning.append(f"A /{subnet} subnet provides {usable_hosts} usable hosts ({efficiency}% efficiency).")

    return {
        "recommended_subnet": f"/{subnet}",
        "recommended_mask": get_subnet_mask(subnet),
        "usable_hosts": usable_hosts,
        "hosts_requested": hosts_required,
        "adjusted_hosts": adjusted_hosts,
        "total_needed": total_needed,
        "wasted_ips": wasted,
        "efficiency": efficiency,
        "scenario": scenario,
        "options": options,
        "risks": risks,
        "reasoning": reasoning,
        "network_type": network_type,
        "growth_factor": growth_factor,
        "security_level": security
    }


# ============================================================
# SCENARIO GENERATOR
# ============================================================

SCENARIOS = [
    {
        "id": "home",
        "title": "Home Network Setup",
        "description": "A family home with smartphones, laptops, smart TV, and IoT devices.",
        "devices": 15,
        "network_type": "Home",
        "requirements": [
            "Main network for daily use",
            "IoT devices on separate subnet",
            "Guest WiFi network"
        ],
        "host_groups": [8, 4, 3],
        "recommendations": [
            "Use 192.168.1.0/24 for the main network",
            "Isolate IoT devices on 192.168.2.0/28",
            "Set up guest VLAN with limited access"
        ]
    },
    {
        "id": "small_office",
        "title": "Small Office (25 employees)",
        "description": "A startup office with workstations, printers, servers, and a WiFi network.",
        "devices": 40,
        "network_type": "Office",
        "requirements": [
            "Employee workstations",
            "Server room (3 servers)",
            "Printers and shared resources",
            "Guest WiFi"
        ],
        "host_groups": [25, 5, 5, 10],
        "recommendations": [
            "Use 10.0.1.0/26 for workstations (62 usable hosts)",
            "Dedicate 10.0.2.0/29 for servers",
            "Set up 10.0.3.0/29 for printers",
            "Implement firewall between guest and internal networks"
        ]
    },
    {
        "id": "enterprise",
        "title": "Enterprise Campus (500 employees)",
        "description": "Multi-floor office building with departments, data center, and VoIP.",
        "devices": 800,
        "network_type": "Enterprise",
        "requirements": [
            "Engineering department",
            "Marketing department",
            "HR & Admin",
            "Data center",
            "VoIP phones",
            "Guest network",
            "Security cameras"
        ],
        "host_groups": [200, 100, 50, 30, 150, 50, 20],
        "recommendations": [
            "Use 10.0.0.0/16 as the supernet",
            "Segment each department into its own VLAN",
            "Implement inter-VLAN routing on Layer 3 switches",
            "Deploy redundant DHCP servers",
            "Use QoS for VoIP traffic prioritization"
        ]
    },
    {
        "id": "datacenter",
        "title": "Cloud Data Center",
        "description": "Hosting provider with multiple server racks, storage, and management networks.",
        "devices": 2000,
        "network_type": "Data Center",
        "requirements": [
            "Web server farm",
            "Database cluster",
            "Storage area network",
            "Management network",
            "DMZ",
            "Backup network"
        ],
        "host_groups": [500, 100, 200, 50, 100, 50],
        "recommendations": [
            "Implement spine-leaf topology",
            "Use /20 subnets for server farms",
            "Dedicated /24 for management",
            "Out-of-band management network",
            "Redundant uplinks with LACP"
        ]
    },
    {
        "id": "campus",
        "title": "University Campus Network",
        "description": "Large campus with dormitories, labs, library, and administrative buildings.",
        "devices": 5000,
        "network_type": "Campus",
        "requirements": [
            "Student WiFi",
            "Computer labs",
            "Staff network",
            "Server infrastructure",
            "Library systems",
            "Research network (isolated)"
        ],
        "host_groups": [2000, 500, 300, 50, 200, 100],
        "recommendations": [
            "Use 10.0.0.0/8 address space",
            "Per-building VLAN assignment",
            "802.1X authentication for staff",
            "Captive portal for student WiFi",
            "Dedicated /22 for each dormitory"
        ]
    }
]


# ============================================================
# QUIZ ENGINE
# ============================================================

def generate_quiz_question():
    """Generate a random networking quiz question."""
    question_types = [
        "network_address", "broadcast_address", "host_count",
        "subnet_mask", "cidr_hosts", "ip_class",
        "first_host", "last_host"
    ]

    qtype = random.choice(question_types)

    # Generate random IP and subnet
    octets = [random.randint(1, 223), random.randint(0, 255),
              random.randint(0, 255), random.randint(1, 254)]
    ip = f"{octets[0]}.{octets[1]}.{octets[2]}.{octets[3]}"
    cidr = random.choice([8, 16, 20, 24, 25, 26, 27, 28])

    network = ipaddress.IPv4Network(f"{ip}/{cidr}", strict=False)
    hosts_list = list(network.hosts())

    if qtype == "network_address":
        return {
            "question": f"What is the network address of {ip}/{cidr}?",
            "answer": str(network.network_address),
            "hint": f"Apply the /{cidr} mask to the IP address.",
            "type": qtype,
            "difficulty": "Easy"
        }
    elif qtype == "broadcast_address":
        return {
            "question": f"What is the broadcast address of {ip}/{cidr}?",
            "answer": str(network.broadcast_address),
            "hint": "Set all host bits to 1.",
            "type": qtype,
            "difficulty": "Easy"
        }
    elif qtype == "host_count":
        return {
            "question": f"How many usable hosts are in a /{cidr} network?",
            "answer": str(max(network.num_addresses - 2, 0)),
            "hint": "Formula: 2^(32-CIDR) - 2",
            "type": qtype,
            "difficulty": "Medium"
        }
    elif qtype == "subnet_mask":
        return {
            "question": f"What is the subnet mask for a /{cidr} network?",
            "answer": get_subnet_mask(cidr),
            "hint": f"Convert {cidr} network bits to dotted decimal.",
            "type": qtype,
            "difficulty": "Medium"
        }
    elif qtype == "cidr_hosts":
        hosts = 2 ** (32 - cidr) - 2
        return {
            "question": f"What CIDR notation supports exactly {hosts} usable hosts?",
            "answer": f"/{cidr}",
            "hint": "Find n where 2^n - 2 = hosts, then CIDR = 32 - n.",
            "type": qtype,
            "difficulty": "Hard"
        }
    elif qtype == "ip_class":
        ip_class, _, _ = get_ip_class(ip)
        return {
            "question": f"What class does the IP address {ip} belong to?",
            "answer": ip_class,
            "hint": "Check the first octet range.",
            "type": qtype,
            "difficulty": "Easy"
        }
    elif qtype == "first_host":
        return {
            "question": f"What is the first usable host in {network}?",
            "answer": str(hosts_list[0]) if hosts_list else "N/A",
            "hint": "Network address + 1",
            "type": qtype,
            "difficulty": "Medium"
        }
    else:  # last_host
        return {
            "question": f"What is the last usable host in {network}?",
            "answer": str(hosts_list[-1]) if hosts_list else "N/A",
            "hint": "Broadcast address - 1",
            "type": qtype,
            "difficulty": "Medium"
        }


# ============================================================
# ROUTES
# ============================================================

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/calculate", methods=["POST"])
def api_calculate():
    """Subnet calculator endpoint."""
    data = request.json
    ip = data.get("ip", "").strip()
    subnet = data.get("subnet", "")

    # Validate IP
    ip_errors = validate_ip_detailed(ip)
    if ip_errors:
        return jsonify({
            "success": False,
            "errors": ip_errors,
            "explanation": "The IP address you entered has issues. Please check the details above."
        })

    try:
        subnet = int(str(subnet).replace("/", ""))
        if subnet < 0 or subnet > 32:
            raise ValueError("Subnet must be between 0 and 32")

        result = calculate_subnet(ip, subnet)
        simulation = simulate_network(ip, subnet)

        # Determine IP status
        network = ipaddress.IPv4Network(f"{ip}/{subnet}", strict=False)
        ip_obj = ipaddress.IPv4Address(ip)

        if ip_obj == network.network_address:
            ip_status = {
                "type": "warning",
                "title": "Network Address",
                "message": "This is the Network Address — it identifies the subnet itself and cannot be assigned to a host.",
                "detail": "The network address has all host bits set to 0."
            }
        elif ip_obj == network.broadcast_address:
            ip_status = {
                "type": "danger",
                "title": "Broadcast Address",
                "message": "This is the Broadcast Address — sending to this IP reaches all hosts on the subnet.",
                "detail": "The broadcast address has all host bits set to 1."
            }
        else:
            ip_status = {
                "type": "success",
                "title": "Valid Host",
                "message": "This IP can be assigned to a device on this subnet.",
                "detail": f"It is host #{int(ip_obj) - int(network.network_address)} in the subnet."
            }

        # Build step-by-step explanation
        explanation_steps = [
            f"Start with IP address: {ip}",
            f"Convert to binary: {result['binary_ip']}",
            f"Apply /{subnet} mask — first {subnet} bits are the network portion",
            f"Network bits (green): {result['network_bits']}",
            f"Host bits (red): {result['host_bits']}",
            f"Setting all host bits to 0 gives the Network Address: {result['network']}",
            f"Setting all host bits to 1 gives the Broadcast Address: {result['broadcast']}",
            f"Usable host range: {result['first_host']} to {result['last_host']}",
            f"Total usable hosts: {result['usable_hosts']} (2^{32-subnet} - 2)"
        ]

        return jsonify({
            "success": True,
            "data": result,
            "ip_status": ip_status,
            "simulation": simulation,
            "explanation_steps": explanation_steps
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "errors": [{"type": "calculation", "message": str(e), "suggestion": "Example: 192.168.1.10/24"}],
            "explanation": "Please check your input and try again."
        })


@app.route("/api/vlsm", methods=["POST"])
def api_vlsm():
    """VLSM calculation endpoint."""
    data = request.json
    ip = data.get("ip", "").strip()
    subnet = data.get("subnet", "")
    hosts = data.get("hosts", [])

    try:
        subnet = int(str(subnet).replace("/", ""))
        hosts = [int(h) for h in hosts if h]

        if not hosts:
            raise ValueError("Please provide at least one host requirement.")

        result = vlsm_calculation(ip, subnet, hosts)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})


@app.route("/api/subnet-tree", methods=["POST"])
def api_subnet_tree():
    """Subnet tree for D3.js visualization."""
    data = request.json
    ip = data.get("ip", "").strip()
    subnet = data.get("subnet", "")
    depth = data.get("depth", 3)

    try:
        subnet = int(str(subnet).replace("/", ""))
        result = generate_subnet_tree(ip, subnet, min(int(depth), 5))
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})


@app.route("/api/network-plan", methods=["POST"])
def api_network_plan():
    """Network planning and optimization endpoint."""
    data = request.json
    hosts = data.get("hosts", 0)
    network_type = data.get("network_type")
    growth = data.get("growth")
    security = data.get("security")

    try:
        result = network_intelligence(hosts, network_type, growth, security)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})


@app.route("/api/guided-design", methods=["POST"])
def api_guided_design():
    """Step-by-step guided network designer."""
    data = request.json
    network_type = data.get("network_type", "Office")
    devices = int(data.get("devices", 10))
    growth = data.get("growth", "none")
    security = data.get("security", "medium")

    try:
        plan = network_intelligence(devices, network_type, growth, security)

        # Add guided-specific recommendations
        design = {
            "plan": plan,
            "topology": {
                "routers": 1 if devices <= 100 else (2 if devices <= 500 else 3),
                "switches": max(1, math.ceil(devices / 48)),
                "access_points": max(1, math.ceil(devices * 0.3 / 30)) if network_type != "Data Center" else 0,
                "firewalls": 1 if security in ("high", "maximum") else 0,
                "total_devices": devices
            },
            "addressing": {
                "suggested_base": "192.168.1.0" if devices <= 254 else ("10.0.0.0" if devices <= 65534 else "10.0.0.0"),
                "gateway": "192.168.1.1" if devices <= 254 else "10.0.0.1",
                "dns_primary": "8.8.8.8",
                "dns_secondary": "8.8.4.4",
                "dhcp_range_start": "192.168.1.100" if devices <= 254 else "10.0.1.0",
                "dhcp_range_end": "192.168.1.250" if devices <= 254 else "10.0.254.254"
            },
            "security_recommendations": get_security_recommendations(security, network_type)
        }

        return jsonify({"success": True, "data": design})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})


def get_security_recommendations(security, network_type):
    """Generate security recommendations."""
    recs = []
    recs.append("Enable WPA3 on all wireless access points.")

    if security in ("medium", "high", "maximum"):
        recs.append("Implement 802.1X port-based authentication.")
        recs.append("Enable DHCP snooping to prevent rogue DHCP servers.")

    if security in ("high", "maximum"):
        recs.append("Deploy a next-generation firewall with IDS/IPS.")
        recs.append("Implement network segmentation with VLANs.")
        recs.append("Enable port security on all switch ports.")

    if security == "maximum":
        recs.append("Deploy a SIEM system for centralized log monitoring.")
        recs.append("Implement zero-trust network architecture.")
        recs.append("Enable MAC address filtering on all ports.")
        recs.append("Set up honeypots for intrusion detection.")

    if network_type == "Data Center":
        recs.append("Implement micro-segmentation for east-west traffic.")

    return recs


@app.route("/api/scenario", methods=["POST"])
def api_scenario():
    """Get or generate a real-world scenario."""
    data = request.json
    scenario_id = data.get("id")

    if scenario_id:
        scenario = next((s for s in SCENARIOS if s["id"] == scenario_id), None)
        if scenario:
            # Auto-calculate VLSM for the scenario
            try:
                vlsm_result = vlsm_calculation("10.0.0.0", 16, scenario["host_groups"])
                scenario_with_vlsm = {**scenario, "vlsm": vlsm_result}
                return jsonify({"success": True, "data": scenario_with_vlsm})
            except Exception:
                return jsonify({"success": True, "data": scenario})
        return jsonify({"success": False, "error": "Scenario not found"})

    return jsonify({"success": True, "data": SCENARIOS})


@app.route("/api/quiz", methods=["GET"])
def api_quiz():
    """Generate quiz questions."""
    count = request.args.get("count", 1, type=int)
    count = min(count, 10)

    questions = []
    for _ in range(count):
        q = generate_quiz_question()
        questions.append({
            "question": q["question"],
            "hint": q["hint"],
            "type": q["type"],
            "difficulty": q["difficulty"],
            "id": random.randint(10000, 99999)
        })
        # Store answer server-side temporarily
        if not hasattr(app, '_quiz_answers'):
            app._quiz_answers = {}
        app._quiz_answers[questions[-1]["id"]] = q["answer"]

    return jsonify({"success": True, "data": questions})


@app.route("/api/quiz/check", methods=["POST"])
def api_quiz_check():
    """Check a quiz answer."""
    data = request.json
    question_id = data.get("id")
    user_answer = str(data.get("answer", "")).strip()

    if not hasattr(app, '_quiz_answers'):
        app._quiz_answers = {}

    correct_answer = app._quiz_answers.get(question_id)

    if correct_answer is None:
        return jsonify({"success": False, "error": "Question not found. Generate a new question."})

    is_correct = user_answer.lower().replace("/", "") == correct_answer.lower().replace("/", "")

    return jsonify({
        "success": True,
        "correct": is_correct,
        "user_answer": user_answer,
        "correct_answer": correct_answer,
        "explanation": f"The correct answer is {correct_answer}." if not is_correct else "Great job!"
    })


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":
    app.run(debug=True, port=5000)