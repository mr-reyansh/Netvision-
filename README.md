# NetVision - IPv4 Network Planning & Simulation System

An intelligent, interactive web-based system for IPv4 network planning, visualization, and simulation. Perfect for network engineers, students, and anyone learning about subnetting and CIDR notation.

## Features

### 🔢 **Subnet Calculator**
- Calculate detailed subnet information from IP address and CIDR notation
- Binary representation with color-coded network and host bits
- Real-time subnet mask calculation
- Display first/last usable host, broadcast address, and total addresses
- Step-by-step explanation of how subnetting works

### 🔀 **VLSM Calculator**
- Variable Length Subnet Masking with optimal allocation
- Allocate multiple subnets based on host requirements
- Automatic efficiency calculation
- Address space utilization visualization
- Detailed allocation table with IP ranges

### 📡 **Network Simulator**
- Simulate real-world network conditions
- Latency, packet loss, and congestion metrics
- Risk detection and recommendations
- Network performance analysis

### 🧠 **Network Planner**
- Intelligent subnet recommendations
- Growth factor analysis (none, moderate, high, aggressive)
- Security level consideration
- Multiple sizing options (Compact, Balanced, Scalable)
- Risk analysis and efficiency metrics

### 🏗️ **Guided Designer**
- Step-by-step network design wizard
- Topology recommendations based on device count
- DHCP and DNS configuration suggestions
- Security recommendations

### 🌳 **Subnet Tree Visualization**
- Hierarchical subnet breakdown
- D3.js-based interactive visualization
- Visual representation of subnet relationships

### 🎯 **Practice Quiz**
- Randomized networking questions
- Multiple difficulty levels (Easy, Medium, Hard)
- Real-time answer validation
- Score tracking

### 🌍 **Real-World Scenarios**
- Pre-built network scenarios (Home, Office, Enterprise, Data Center, Campus)
- VLSM solutions for each scenario
- Best practices and recommendations

## Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Visualization**: D3.js, Chart.js
- **Deploy Ready**: Gunicorn compatible

## Installation

### Local Development

```bash
# Clone the repository
git clone https://github.com/mr-reyansh/Netvision-.git
cd Netvision-

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the application
python app.py
```

The application will be available at `http://127.0.0.1:5000`

## Deployment

### Deploy on Heroku

```bash
# Install Heroku CLI
# heroku login

# Create Heroku app
heroku create your-app-name

# Deploy
git push heroku main
```

### Deploy on Railway.app

1. Go to [railway.app](https://railway.app/)
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Connect your GitHub repo
5. Railway will auto-detect and deploy!

### Deploy on Render.com

1. Go to [render.com](https://render.com/)
2. Create new Web Service
3. Connect your GitHub repo
4. Set build command: `pip install -r requirements.txt`
5. Set start command: `gunicorn app:app`
6. Deploy!

### Deploy on PythonAnywhere

1. Go to [pythonanywhere.com](https://www.pythonanywhere.com/)
2. Upload files via web interface or git
3. Create new web app with Flask
4. Update WSGI file to point to your app
5. Reload and access your app

## API Endpoints

- `POST /api/calculate` - Subnet calculation
- `POST /api/vlsm` - VLSM allocation
- `POST /api/subnet-tree` - Generate subnet tree
- `POST /api/network-plan` - Network planning recommendations
- `POST /api/guided-design` - Guided network design
- `GET /api/quiz` - Generate quiz questions
- `POST /api/quiz/check` - Check quiz answers
- `POST /api/scenario` - Get real-world scenarios

## Usage Examples

### Calculate a Subnet
```
Input: IP = 192.168.1.10, CIDR = 24
Output: Network = 192.168.1.0, Broadcast = 192.168.1.255, Usable Hosts = 254
```

### Plan a Network
```
Input: Hosts = 100, Growth = Moderate, Security = Medium
Output: Recommended = /24, Mask = 255.255.255.0, Efficiency = 99.2%
```

### VLSM Allocation
```
Input: Base = 10.0.0.0/16, Hosts = [50, 30, 15]
Output: 3 optimally-sized subnets with minimal wasted IP addresses
```

## Project Structure

```
Netvision/
├── app.py                 # Flask application & all API endpoints
├── templates/
│   └── index.html         # Main UI
├── static/
│   ├── css/
│   │   └── style.css      # Styling
│   ├── js/
│   │   ├── app.js         # Main application logic
│   │   ├── subnet.js      # Subnet calculator
│   │   ├── vlsm.js        # VLSM calculator
│   │   ├── planner.js     # Network planner
│   │   ├── simulator.js   # Network simulator
│   │   ├── visualizer.js  # D3.js visualizations
│   │   └── utils.js       # Utility functions
│   └── images/            # Image assets
├── requirements.txt       # Python dependencies
├── Procfile              # Deployment configuration
└── README.md             # This file
```

## Features in Detail

### Binary Visualization
See IP addresses and subnet masks in binary form with color-coded network/host bits for better understanding.

### Risk Detection
Automatic detection of:
- Network/Broadcast addresses being assigned to hosts
- Oversized subnets with broadcast domain issues
- Security concerns based on configuration

### Efficiency Metrics
- Shows how efficiently IP space is being used
- Highlights wasted addresses
- Calculates actual vs. theoretical utilization

### Multi-Scenario Support
Test different growth factors and security levels to see how they affect subnet recommendations.

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Responsive design

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

## Authors

- Reyansh (Development & Deployment)
- Original team: Ankit, Arpit, Swaminath

---

**Made with ❤️ for network engineers and students**

Visit: [https://github.com/mr-reyansh/Netvision-](https://github.com/mr-reyansh/Netvision-)
