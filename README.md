<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7F0000,50:E53935,100:FF9800&height=200&section=header&text=WebAR%20Fire%20Navigation&fontSize=42&fontColor=ffffff&fontAlignY=36&desc=Find%20the%20way%20out%20when%20the%20usual%20route%20is%20blocked&descAlignY=58&descSize=16" alt="WebAR Fire Navigation banner" width="100%">

![Platform](https://img.shields.io/badge/Platform-WebAR-1E88E5?style=for-the-badge)
![Three.js](https://img.shields.io/badge/Three.js-3D-000000?style=for-the-badge&logo=threedotjs)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-Prototype-success?style=for-the-badge)

### [🚀 Live Demo](https://prithiga-tech.github.io/WebAR-Emergency-Navigation/) &nbsp;•&nbsp; [💻 Source](https://github.com/Prithiga-tech/WebAR-Emergency-Navigation) &nbsp;•&nbsp; [⚙️ Run Locally](#-run-locally) &nbsp;•&nbsp; [🗺️ Roadmap](#️-roadmap)

</div>

---

## 📌 Overview

A mobile-first web prototype for **indoor evacuation guidance** during simulated fire emergencies. Scan a QR checkpoint, mark the blocked areas, and follow a recalculated route to an exit, all in the browser with no app install.

<div align="center">
<table>
<tr>
<td align="center" width="25%">📷<br><b>Locate</b><br><sub>QR checkpoint or manual pick</sub></td>
<td align="center" width="25%">🧠<br><b>Route</b><br><sub>Dijkstra avoids fire blocks</sub></td>
<td align="center" width="25%">🏢<br><b>Visualize</b><br><sub>Interactive 3D floor plan</sub></td>
<td align="center" width="25%">🧭<br><b>Guide</b><br><sub>Camera view with arrows</sub></td>
</tr>
</table>
</div>

## 📱 Try It on Your Phone

<div align="center">
<img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://prithiga-tech.github.io/WebAR-Emergency-Navigation/" alt="QR code linking to the live demo" width="180">
<br><sub>Scan to open the live demo, then allow camera access.</sub>
</div>

**60-second demo path**

1. Tap **Start Emergency Navigation**.
2. Scan a checkpoint QR, or select one manually.
3. Choose an emergency exit.
4. Mark a room or corridor as fire-blocked and watch the route change.
5. Open camera navigation and follow the arrows to the exit screen.

<!--
## 📸 Screenshots
Add images to docs/screenshots/, then remove these comment markers.

| Home | 3D Floor Plan | AR Navigation |
|:---:|:---:|:---:|
| <img src="docs/screenshots/home.png" width="220"> | <img src="docs/screenshots/floor.png" width="220"> | <img src="docs/screenshots/ar.png" width="220"> |
-->

## ✨ Features

| Feature | What it does |
|---|---|
| 🚨 **Fire Emergency Mode** | Dedicated evacuation workflow with simulated hazards |
| 🔳 **QR Checkpoints** | Identifies your indoor position, with manual fallback |
| 🔀 **Dynamic Routing** | Recalculates when hazards change and shows distance |
| 🏗️ **3D Floor Plan** | Displays blocked areas and the evacuation route |
| ⬆️ **Directional Guidance** | Straight, left and right indicators over the camera view |
| ✅ **Arrival Screen** | Confirms that the exit has been reached |

## 🔄 How It Works

```mermaid
flowchart TD
    A([🏠 Landing Page]) --> B[🚨 Fire Emergency Mode]
    B --> C[📷 Scan QR / Select Checkpoint]
    C --> D[🚪 Select Exit]
    D --> E[🔥 Mark Blocked Areas]
    E --> F[🧠 Dijkstra Route]
    F --> G[🏢 3D Floor Plan]
    G --> H[🧭 Camera Navigation]
    H --> I([✅ Exit Reached])
    E -. hazards change .-> F
```

<details>
<summary><b>🧠 Routing idea, illustrated</b></summary>
<br>

The building is treated as a graph: locations are nodes, walkable paths are weighted edges. Blocked areas are left out before the shortest path is found.

```mermaid
flowchart LR
    S((You)) ---|4 m| A((Corridor A))
    S ---|6 m| B((Corridor B 🔥))
    A ---|8 m| E((Exit))
    B ---|3 m| E
    style B fill:#E53935,color:#fff
    style E fill:#43A047,color:#fff
```

Through B is shorter (9 m), but it is on fire, so the route goes through A (12 m).

</details>

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5, CSS3 | Structure and styling |
| JavaScript | Application logic |
| Three.js | 3D floor visualization |
| html5-qrcode | QR code scanning |
| Camera APIs | WebAR-style navigation view |
| Dijkstra's Algorithm | Shortest-path calculation |

## 📁 Project Structure

```text
Ar Project/
├── index.html                 # Entry point
├── css/
│   └── styles.css             # UI styling
└── js/
    ├── app.js                 # App flow
    ├── ar-engine.js           # Camera navigation
    ├── navigation.js          # Route calculation
    ├── tactical-map.js        # Floor map view
    └── disaster-management.js # Emergency scenarios
```

## ⚙️ Run Locally

**Requirements:** Node.js, a modern browser and camera permission.

```bash
git clone https://github.com/Prithiga-tech/WebAR-Emergency-Navigation.git
cd WebAR-Emergency-Navigation
npx serve -l 8080
```

Open `http://localhost:8080`.

> [!TIP]
> Camera access works on `localhost` or HTTPS. Opening your computer's IP address over plain HTTP on a phone will block the camera, so use the live demo there.

## 🗺️ Roadmap

- [ ] 🔊 Voice-guided directions
- [ ] 📳 Vibration alerts at turns and hazards
- [ ] 📴 Offline mode (PWA)
- [ ] ♿ Step-free routes and a high-contrast theme
- [ ] 🏬 Multi-floor evacuation
- [ ] 📡 Real-time indoor positioning
- [ ] 🚒 Building emergency system integration

## 🤝 Contributing

Ideas and fixes are welcome. Fork the repository, create a branch and open a pull request.

> [!WARNING]
> This is an academic prototype with simulated hazards and positioning. It is **not** a certified life-safety system. Always follow official evacuation instructions.

<div align="center">

**⭐ If you find this project useful, consider starring the repository.**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7F0000,50:E53935,100:FF9800&height=100&section=footer" alt="" width="100%">

</div>


## 👨‍💻 Project Information

**Project Title:** WebAR-Based Fire Emergency Navigation System

**Category:** Web Development | Augmented Reality | Emergency Navigation

**Repository:** [GitHub](https://github.com/Prithiga-tech/WebAR-Emergency-Navigation)

**Live Application:** [View Project](https://prithiga-tech.github.io/WebAR-Emergency-Navigation/)
