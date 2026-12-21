# 🔥 WebAR-Based Fire Emergency Navigation System

[![Platform: WebAR](https://img.shields.io/badge/Platform-WebAR%20%7C%20Three.js-ff3b30.svg)](https://threejs.org/)
[![Emergency: Fire](https://img.shields.io/badge/Emergency-Fire%20Evacuation-34c759.svg)]()

**WebAR-Based Fire Emergency Navigation System** is a mobile-first college project designed for indoor emergency evacuation. It integrates **QR Checkpoint positioning**, **dynamic Dijkstra fire hazard avoidance**, an **interactive 3D floor plan**, and real-time **WebAR camera directional arrows**.

---

## 📸 Core Workflow

```text
Website Landing Page
   ↓
Start Emergency Navigation
   ↓
🔥 Fire Emergency Mode
   ↓
Scan QR / Select Location Checkpoint
   ↓
Current Location Identified
   ↓
Select Emergency Exit (or Auto-Select Safe Exit) + Mark Fire Blocked Area
   ↓
Dijkstra Safe Route (Avoiding Fire Blocked Area)
   ↓
Phone Camera / WebAR Mode
   ↓
AR Direction Arrow (⬆️ Straight, ⬅️ Left, ➡️ Right)
   ↓
🚪 Emergency Exit Target
   ↓
✅ Emergency Exit Reached
```

---

## 🔥 Key Features

1. **Home Landing View**:
   - Clean emergency-themed UI with project title and primary **Start Emergency Navigation** button.

2. **Fire Emergency Mode Only**:
   - Purpose-built for fire emergency evacuations.

3. **QR Checkpoint Location Positioning**:
   - Camera QR scanner (via `html5-qrcode`) and quick QR checkpoint selector modal for instant location identification.

4. **Dynamic Dijkstra Hazard Avoidance**:
   - When a room or corridor is marked as **Fire Blocked**, Dijkstra algorithm strictly avoids the blocked area and recalculates the safest available path to an emergency exit with live route distance.

5. **WebAR Camera & Directional HUD**:
   - Displays prominent AR direction indicators (➡️ Go Right, ⬅️ Go Left, ⬆️ Go Straight) along with exit distance in meters over live camera feed.

6. **Exit Arrival Screen**:
   - Displays **✅ Emergency Exit Reached** modal upon reaching the target exit.

---

## 📁 Project Structure

```text
d:/antigravity/
├── index.html                 # Main WebAR HUD & tab layout
├── css/
│   └── styles.css             # Emergency glassmorphism styling
└── js/
    ├── app.js                 # App workflow coordinator
    ├── ar-engine.js           # Three.js 3D WebAR spatial renderer
    ├── navigation.js          # Indoor floor graph & Dijkstra fire avoidance
    ├── tactical-map.js        # Interactive 3D floor plan
    └── disaster-management.js # Fire hazard manager & audio siren
```

---

## 🚀 How to Run

1. Serve the project directory locally:
   ```bash
   npx serve -l 8080
   ```
2. Open `http://localhost:8080` in your web browser.
