# 🔥 WebAR-Based Fire Emergency Navigation System

[![Platform: WebAR](https://img.shields.io/badge/Platform-WebAR%20%7C%20Three.js-ff3b30.svg)](https://threejs.org/)
[![Emergency: Fire](https://img.shields.io/badge/Emergency-Fire%20Evacuation-34c759.svg)]()

# 🔥 WebAR-Based Fire Emergency Navigation System

![Platform](https://img.shields.io/badge/Platform-WebAR%20%7C%20Three.js-blue)
![Project](https://img.shields.io/badge/Project-Academic-orange)
![Status](https://img.shields.io/badge/Status-Prototype-success)

## 📌 Project Overview

The **WebAR-Based Fire Emergency Navigation System** is a mobile-first web application prototype designed to demonstrate indoor evacuation guidance during simulated fire emergencies.

The system combines QR-based checkpoint identification, dynamic route calculation using Dijkstra's algorithm, interactive 3D floor visualization, and WebAR-based directional guidance to help users navigate toward an available emergency exit.

## 🎯 Objectives

- Demonstrate indoor location identification using QR checkpoints.
- Calculate alternative evacuation routes dynamically.
- Avoid fire-blocked rooms and corridors.
- Visualize indoor environments using interactive 3D models.
- Provide directional navigation guidance through a mobile camera interface.

## ✨ Key Features

### 1. Home Landing Page
- Emergency-themed user interface.
- Start Emergency Navigation option.

### 2. Fire Emergency Mode
- Dedicated fire evacuation workflow.
- Simulated emergency navigation environment.

### 3. QR-Based Checkpoint Identification
- Scan QR codes using the device camera.
- Select a checkpoint manually when needed.
- Identify the user's current indoor checkpoint.

### 4. Dynamic Dijkstra Route Calculation
- Calculates a route toward an emergency exit.
- Avoids rooms and corridors marked as fire-blocked.
- Recalculates the route when simulated hazards change.
- Displays route distance.

### 5. Interactive 3D Floor Plan
- Three-dimensional indoor floor visualization.
- Interactive building navigation view.
- Visual representation of blocked areas and evacuation routes.

### 6. WebAR Directional Navigation
- Camera-based navigation interface.
- Direction indicators:
  - ⬆️ Go Straight
  - ⬅️ Turn Left
  - ➡️ Turn Right
- Displays distance to the selected exit.

### 7. Emergency Exit Arrival Screen
- Displays an emergency exit reached confirmation when the destination is reached in the prototype.

## 🔄 System Workflow

```text
Website Landing Page
        ↓
Start Emergency Navigation
        ↓
Fire Emergency Mode
        ↓
Scan QR / Select Checkpoint
        ↓
Identify Current Location
        ↓
Select Emergency Exit
        ↓
Mark Fire-Blocked Areas
        ↓
Calculate Safe Route Using Dijkstra
        ↓
Display Interactive 3D Floor Plan
        ↓
Open Camera / WebAR Navigation
        ↓
Follow Directional Guidance
        ↓
Emergency Exit Reached
```

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | User interface and styling |
| JavaScript | Application functionality |
| Three.js | 3D floor visualization |
| html5-qrcode | QR code scanning |
| WebAR / Camera APIs | Camera-based navigation interface |
| Dijkstra's Algorithm | Shortest-path calculation |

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

## 🚀 How to Run Locally

### Prerequisites
- Node.js installed.
- A modern web browser.
- Camera permission for camera-based features.

### Steps

**1. Clone the repository**

```bash
git clone https://github.com/Prithiga-tech/WebAR-Emergency-Navigation.git
```

**2. Open the project folder**

```bash
cd WebAR-Emergency-Navigation
```

**3. Start the local development server**

```bash
npx serve -l 8080
```

**4. Open the application**

```text
http://localhost:8080
```

For camera-based features, use HTTPS or localhost and grant the browser camera permission.

## 🌐 Live Demo

[Open WebAR-Based Fire Emergency Navigation System](https://prithiga-tech.github.io/WebAR-Emergency-Navigation/)

## 💻 Source Code

[View Project on GitHub](https://github.com/Prithiga-tech/WebAR-Emergency-Navigation)

## 🔮 Future Enhancements

- Real-time indoor positioning integration.
- Improved floor-level navigation.
- More realistic 3D building environments.
- Multi-floor evacuation support.
- Integration with building emergency management systems.
- Enhanced accessibility and voice guidance.

## ⚠️ Disclaimer

This project is an academic prototype developed for educational and demonstration purposes. Fire hazards, indoor positioning, route calculations, and navigation guidance are simulated or dependent on the implemented prototype functionality.

It is not a certified emergency response or life-safety system and must not be used as a substitute for official evacuation instructions.

## 👨‍💻 Project Information

**Project Title:** WebAR-Based Fire Emergency Navigation System

**Category:** Web Development | Augmented Reality | Emergency Navigation

**Repository:** [GitHub](https://github.com/Prithiga-tech/WebAR-Emergency-Navigation)

**Live Application:** [View Project](https://prithiga-tech.github.io/WebAR-Emergency-Navigation/)
