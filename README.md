# 🏢 Multi-Disaster WebAR Indoor Emergency Navigation System

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0D47A1,50:1565C0,100:00BCD4&height=200&section=header&text=Smart%20Disaster%20Navigation&fontSize=38&fontColor=ffffff&fontAlignY=36&desc=Flexible%20Indoor%20Emergency%20Evacuation%20System&descAlignY=58&descSize=16" alt="Smart Disaster Navigation Banner" width="100%">

![Platform](https://img.shields.io/badge/Platform-WebAR-1E88E5?style=for-the-badge)
![Technology](https://img.shields.io/badge/Technology-Three.js-black?style=for-the-badge&logo=threedotjs)
![Navigation](https://img.shields.io/badge/Navigation-Options%20%26%20QR-success?style=for-the-badge)
![Project](https://img.shields.io/badge/Project-Academic%20Prototype-orange?style=for-the-badge)

### 🚀 [Live Demo](https://prithiga-tech.github.io/WebAR-Multi-Disaster-Emergency-Navigation/) | 💻 [GitHub Repository](https://github.com/Prithiga-tech/WebAR-Emergency-Navigation)

</div>

---

## 📌 Project Overview

The **Multi-Disaster WebAR Indoor Emergency Navigation System** is a mobile-first web application concept designed to guide people toward safer evacuation routes during indoor emergencies.

The system is designed for buildings where multiple floors share the same or similar floor layouts.

By default, users can identify their floor and indoor location by selecting from the application's location options. They can also scan a QR checkpoint as an alternative method. Based on the selected disaster scenario and simulated blocked areas, the navigation system calculates a route toward an available emergency exit.

The project aims to support three major disaster scenarios:

- 🔥 Fire emergencies
- 🌊 Flood emergencies
- 🌍 Earthquake emergencies

It combines default location selection, optional QR checkpoint positioning, shortest-path algorithms, interactive 3D floor visualization, and camera-based directional guidance.

## 🎯 Project Objectives

- Identify the user's indoor location through location options or optional QR checkpoints.
- Support navigation across buildings with repeated floor layouts.
- Provide disaster-specific evacuation route planning.
- Avoid simulated hazardous or blocked areas.
- Calculate alternative routes using pathfinding algorithms.
- Visualize indoor routes using an interactive 3D floor plan.
- Provide camera-based directional guidance through a mobile browser.

## 🌪️ Supported Disaster Scenarios

### 🔥 1. Fire Emergency

<details>
<summary><b>Fire evacuation navigation</b></summary>

- Identify fire-blocked rooms and corridors.
- Avoid simulated fire-affected areas.
- Recalculate alternative evacuation routes.
- Guide users toward an available emergency exit.

</details>

### 🌊 2. Flood Emergency

<details>
<summary><b>Flood evacuation navigation</b></summary>

- Represent water-affected areas as blocked locations.
- Avoid simulated flooded rooms and corridors.
- Identify alternative routes toward designated safe locations or exits.
- Support evacuation planning based on the building layout.

</details>

### 🌍 3. Earthquake Emergency

<details>
<summary><b>Earthquake evacuation navigation</b></summary>

- Represent damaged or unsafe areas as blocked locations.
- Avoid simulated damaged corridors and rooms.
- Recalculate routes around affected areas.
- Guide users toward designated safe evacuation points.

</details>

## 🏢 Building Structure and Repeated Floor Concept

The system is designed around a building where multiple floors have the same or similar layout.

For example:

- Ground Floor
- First Floor
- Second Floor
- Third Floor

Each floor may share the same room arrangement, corridors, staircases, and common areas.

### How the system identifies a location

The application offers two supported positioning methods:

1. **Location selection (default):** The user chooses the building, floor and indoor location from the available options.
2. **QR checkpoint scanning (optional):** The user scans a QR code placed at a designated indoor location.

Both methods identify the user's floor and indoor location, after which the system loads the associated floor layout and calculates the route to the designated exit or safe location.

**Important:** Even when floors share the same layout, each floor needs a distinct floor identifier.

## 📱 Indoor Positioning

### Location Selection

Location selection is the default positioning method. The application presents available buildings, floors and locations as selectable options, allowing users to choose their current position without a camera or QR code.

### Optional QR Checkpoints

QR codes can also act as indoor location checkpoints.

Each QR code can contain information such as:

```json
{
  "building": "Building A",
  "floor": "Floor 2",
  "checkpoint": "Corridor A",
  "location_id": "F2_CP01"
}
```

The application can use this information to identify the user's current floor and checkpoint.

### Indoor Positioning Workflow

```mermaid
flowchart TD
    A([Open Application]) --> B{Choose Positioning Method}
    B -->|Default| C[Select Building, Floor and Location]
    B -->|Optional| D[Scan QR Checkpoint]
    D --> E[Read Checkpoint Information]
    C --> F[Identify Indoor Location]
    E --> F
    F --> G[Load Corresponding Floor Layout]
    G --> H[Start Navigation]
```

## 🔄 Complete System Workflow

```mermaid
flowchart TD
    A([🏠 Landing Page]) --> B{Choose Indoor Location}
    B -->|Default| C[📍 Select Building, Floor and Location]
    B -->|Optional| M[📷 Scan QR Checkpoint]
    M --> N[🏢 Read Building, Floor and Location]
    C --> D[🌪️ Select Disaster Scenario]
    N --> D
    D --> E{Disaster Type}
    E -->|🔥 Fire| F[Mark Fire-Affected Areas]
    E -->|🌊 Flood| G[Mark Flood-Affected Areas]
    E -->|🌍 Earthquake| H[Mark Damaged Areas]
    F --> I[🧠 Calculate Safe Route]
    G --> I
    H --> I
    I --> J[🏢 Display 3D Floor Plan]
    J --> K[🧭 Camera-Based Navigation]
    K --> L([🚪 Safe Destination Reached])
```

## ✨ Key Features

| Feature | Description |
|---|---|
| 📍 Location Selection | Uses selectable building, floor and location options as the default method. |
| 📷 Optional QR Scanning | Identifies a checkpoint when QR scanning is preferred or available. |
| 🏢 Repeated Floor Layout | Supports a building model with identical or similar floor plans. |
| 🌪️ Multi-Disaster Concept | Designed for fire, flood and earthquake scenarios. |
| 🧠 Dynamic Route Calculation | Uses Dijkstra's algorithm to calculate routes around blocked areas. |
| 🏗️ 3D Floor Visualization | Displays the indoor floor layout and navigation path. |
| 🧭 Camera-Based Guidance | Displays directional arrows over the camera interface. |
| 🚪 Destination Guidance | Guides users toward a designated exit or safe location. |

## 🧠 Pathfinding Algorithm

The system uses **Dijkstra's Shortest Path Algorithm** for route calculation.

The indoor building layout is represented as a graph:

- **Nodes:** Rooms, corridors, checkpoints and exits.
- **Edges:** Walkable connections between locations.
- **Weights:** Distance between connected locations.
- **Blocked nodes or edges:** Areas that should be excluded from route calculation.

When a disaster-affected area is marked as blocked, the route calculation excludes that area and searches for an available alternative path.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Responsive interface and styling |
| JavaScript | Application functionality |
| Three.js | Interactive 3D floor visualization |
| html5-qrcode | QR checkpoint scanning |
| Browser Camera APIs | Camera-based navigation interface |
| Dijkstra's Algorithm | Shortest-path calculation |
| GitHub Pages | Website deployment |

## 📁 Project Structure

```text
Ar Project/
│
├── index.html
│
├── css/
│   └── styles.css
│
└── js/
    ├── app.js
    ├── ar-engine.js
    ├── navigation.js
    ├── tactical-map.js
    └── disaster-management.js
```

## ⚙️ Run Locally

### Prerequisites

- Node.js
- Modern web browser
- Camera permission for optional QR scanning and camera navigation

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Prithiga-tech/WebAR-Emergency-Navigation.git
```

**2. Open the project directory**

```bash
cd WebAR-Emergency-Navigation
```

**3. Start the local server**

```bash
npx serve -l 8080
```

**4. Open the application**

```text
http://localhost:8080
```

> Camera access generally requires HTTPS or localhost. For mobile testing, use the deployed HTTPS website and grant camera permission.
>
> 
## 📸 Project Screenshots

### 1. Home Screen
![Home Screen](screenshots/home.png)

### 2. Location Selection / QR Scanner
![Location Selection / QR Scanner](screenshots/qr-scanner.png)

### 3. Disaster Selection
![Disaster Selection](screenshots/disaster-selection.png)

### 4. 3D Building Map
![3D Building Map](screenshots/building-map.png)

### 5. Emergency Navigation
![Emergency Navigation](screenshots/navigation.png)

### 6. Emergency Exit
![Emergency Exit](screenshots/exit-screen.png)


## 🌐 Live Demo

**Website:**  
https://prithiga-tech.github.io/WebAR-Multi-Disaster-Emergency-Navigation/

**GitHub Repository:**  
https://github.com/Prithiga-tech/WebAR-Emergency-Navigation

## 🗺️ Future Enhancements

- [ ] Complete dedicated fire, flood and earthquake navigation modes.
- [ ] QR-assisted and manual multi-floor identification improvements.
- [ ] Building-wide floor management.
- [ ] Multi-floor evacuation route calculation.
- [ ] Voice-guided evacuation instructions.
- [ ] Vibration alerts for hazards and turns.
- [ ] Improved indoor positioning.
- [ ] Offline support using Progressive Web App technology.
- [ ] Accessibility-focused navigation.
- [ ] Integration with building emergency management systems.

## ⚠️ Safety Disclaimer

This is an academic prototype intended for educational and demonstration purposes.

Hazard information, indoor positioning, floor layouts and route calculations may be simulated or limited by the implemented functionality.

The system is not a certified life-safety or emergency response solution. It must not replace official evacuation procedures, building emergency plans, or instructions from emergency personnel.

## 👨‍💻 Project Information

**Project Title:** Multi-Disaster WebAR Indoor Emergency Navigation System

**Category:** Web Development | WebAR | 3D Visualization | Disaster Management

**Application Type:** Mobile-First Web Application

**Development Status:** Academic Prototype

**Source Code:** [GitHub Repository](https://github.com/Prithiga-tech/WebAR-Emergency-Navigation)

**Live Application:** [Open Live Demo](https://prithiga-tech.github.io/WebAR-Multi-Disaster-Emergency-Navigation/)

---

## 👩‍💻 Developed By

**Prithiga-Tech**  
[GitHub Profile](https://github.com/Prithiga-tech)

<div align="center">

**⭐ If you find this project interesting, consider starring the repository!**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0D47A1,50:1565C0,100:00BCD4&height=100&section=footer" alt="Footer Banner" width="100%">

</div>
