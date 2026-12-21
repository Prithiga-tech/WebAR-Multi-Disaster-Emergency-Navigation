import { NavigationGraph } from './navigation.js';
import { AREngine } from './ar-engine.js';
import { TacticalMap } from './tactical-map.js';
import { DisasterManager } from './disaster-management.js';

class AegisApp {
  constructor() {
    this.navGraph = new NavigationGraph();
    this.currentStart = 'lab120';
    this.currentDest = 'AUTO';
    this.currentEmergencyMode = 'Fire';
    this.html5QrScanner = null;

    this.initElements();
    this.initEngines();
    this.setupWorkflowNavigation();
    this.setupEmergencyModeSwitchers();
    this.setupEventListeners();
    this.recalculateRoute();

    setTimeout(() => {
      this.arEngine.onWindowResize();
      this.tacticalMap.onResize();
    }, 150);
  }

  initElements() {
    this.landingView = document.getElementById('home-landing-view');
    this.startNavBtn = document.getElementById('start-nav-btn');

    this.videoEl = document.getElementById('camera-video');
    this.arCanvasEl = document.getElementById('ar-canvas');
    this.tacticalCanvasEl = document.getElementById('tactical-canvas');

    this.navCardEl = document.getElementById('nav-card');
    this.navArrowSymbol = document.getElementById('nav-arrow-symbol');
    this.navDirectionTitle = document.getElementById('nav-direction-title');
    this.navTargetSub = document.getElementById('nav-target-sub');
    this.navDistanceVal = document.getElementById('nav-distance-val');

    this.compassDial = document.getElementById('compass-dial');
    this.compassBearingText = document.getElementById('compass-bearing-text');

    this.qrModal = document.getElementById('qr-modal');
    this.exitReachedModal = document.getElementById('exit-reached-modal');
    this.sosModal = document.getElementById('sos-modal');

    this.hazardAlertBanner = document.getElementById('hazard-alert-banner');
    this.hazardBannerText = document.getElementById('hazard-banner-text');

    this.activeModeSubtitle = document.getElementById('active-mode-subtitle');
  }

  initEngines() {
    this.arEngine = new AREngine(this.videoEl, this.arCanvasEl);
    
    this.tacticalMap = new TacticalMap(this.tacticalCanvasEl, this.navGraph, (clickedNodeId) => {
      const isHaz = this.navGraph.isHazardous(clickedNodeId);
      if (isHaz) {
        this.disasterManager.incidents = this.disasterManager.incidents.filter(i => i.locationNode !== clickedNodeId);
        this.navGraph.setHazard(clickedNodeId, false);
      } else {
        this.disasterManager.addIncident(this.currentEmergencyMode, clickedNodeId, '3D Map Blockage');
      }
      this.onHazardChanged(clickedNodeId, !isHaz);
    });

    this.disasterManager = new DisasterManager(this.navGraph, (nodeId, isHazard) => {
      this.onHazardChanged(nodeId, isHazard);
    });

    this.renderHazardToggleSidebar();
  }

  setupWorkflowNavigation() {
    this.startNavBtn.addEventListener('click', () => {
      this.landingView.classList.add('hidden');
      setTimeout(() => {
        this.arEngine.onWindowResize();
        this.tacticalMap.onResize();
      }, 100);
    });

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTabId = btn.getAttribute('data-tab');

        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetPane = document.getElementById(targetTabId);
        if (targetPane) targetPane.classList.add('active');

        setTimeout(() => {
          if (targetTabId === 'ar-view-pane') {
            this.arEngine.onWindowResize();
          } else if (targetTabId === 'tactical-map-pane') {
            this.tacticalMap.onResize();
          }
        }, 50);
      });
    });
  }

  setupEmergencyModeSwitchers() {
    document.querySelectorAll('.mode-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-select-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-mode');
        this.switchEmergencyMode(mode);
      });
    });

    const headerModeSelect = document.getElementById('header-emergency-mode-select');
    if (headerModeSelect) {
      headerModeSelect.addEventListener('change', (e) => {
        this.switchEmergencyMode(e.target.value);
      });
    }

    document.querySelectorAll('.sidebar-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sidebar-mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-mode');
        this.switchEmergencyMode(mode);
      });
    });
  }

  switchEmergencyMode(mode) {
    this.currentEmergencyMode = mode;
    this.navGraph.setEmergencyMode(mode);

    const headerSelect = document.getElementById('header-emergency-mode-select');
    if (headerSelect) headerSelect.value = mode;

    document.querySelectorAll('.mode-select-btn, .sidebar-mode-btn').forEach(btn => {
      if (btn.getAttribute('data-mode') === mode) btn.classList.add('active');
      else btn.classList.remove('active');
    });

    let icon = '🔥';
    if (mode === 'Flood') icon = '🌊';
    if (mode === 'Earthquake') icon = '🌎';

    if (this.activeModeSubtitle) {
      this.activeModeSubtitle.innerText = `${icon} ${mode.toUpperCase()} EMERGENCY`;
    }

    this.recalculateRoute();
  }

  setupEventListeners() {
    window.addEventListener('compass-update', (e) => {
      const heading = e.detail.heading || 0;
      if (this.compassDial) {
        this.compassDial.style.transform = `rotate(${-heading}deg)`;
      }
      if (this.compassBearingText) {
        this.compassBearingText.innerText = `${heading}° N`;
      }
    });

    const toggleCamBtn = document.getElementById('toggle-camera-btn');
    const camBtnText = document.getElementById('cam-btn-text');
    const arModeText = document.getElementById('ar-mode-text');

    toggleCamBtn.addEventListener('click', async () => {
      if (this.arEngine.isCameraActive) {
        this.arEngine.startSimulatedMode();
        camBtnText.innerText = 'Camera';
        arModeText.innerText = 'BLUE AR ARROW ACTIVE';
        toggleCamBtn.classList.remove('active');
      } else {
        const success = await this.arEngine.startCameraStream();
        if (success) {
          camBtnText.innerText = 'Stop Cam';
          arModeText.innerText = 'LIVE WEBCAM AR';
          toggleCamBtn.classList.add('active');
        } else {
          alert('Camera stream unavailable. Operating in 3D Simulated AR mode.');
        }
      }
    });

    document.getElementById('recenter-ar-btn').addEventListener('click', () => {
      this.arEngine.camera.rotation.set(0, 0, 0);
      window.dispatchEvent(new CustomEvent('compass-update', { detail: { heading: 0 } }));
    });

    document.getElementById('next-waypoint-btn').addEventListener('click', () => {
      if (!this.activeInstructions || this.activeInstructions.length === 0) return;
      this.arEngine.currentStepIndex = (this.arEngine.currentStepIndex + 1) % this.activeInstructions.length;
      
      const step = this.activeInstructions[this.arEngine.currentStepIndex];
      this.updateInstructionCard(step);

      if (step.action === 'ARRIVED' || step.isExit) {
        this.triggerExitReachedModal();
      }
    });

    document.getElementById('trigger-exit-reached-btn').addEventListener('click', () => {
      this.triggerExitReachedModal();
    });

    document.getElementById('restart-exit-modal-btn').addEventListener('click', () => {
      this.exitReachedModal.classList.remove('active');
    });

    const startSelect = document.getElementById('start-node-select');
    const destSelect = document.getElementById('dest-node-select');
    const calculateBtn = document.getElementById('calculate-path-btn');

    calculateBtn.addEventListener('click', () => {
      this.currentStart = startSelect.value;
      this.currentDest = destSelect.value;
      this.recalculateRoute();
    });

    document.getElementById('reset-view-btn').addEventListener('click', () => {
      this.tacticalMap.set3DPerspective();
    });

    document.getElementById('toggle-perspective-btn').addEventListener('click', () => {
      if (this.tacticalMap.is2DMode) {
        this.tacticalMap.set3DPerspective();
      } else {
        this.tacticalMap.set2DTopDown();
      }
    });

    const reportForm = document.getElementById('incident-report-form');
    reportForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.getElementById('report-type').value;
      const location = document.getElementById('report-location').value;
      const details = document.getElementById('report-details').value;

      this.disasterManager.addIncident(type, location, details);
      reportForm.reset();
      
      const nodeName = this.navGraph.nodes[location]?.name || location;
      alert(`⚠️ ${type} Hazard Blockage reported at ${nodeName}! Dijkstra algorithm recalculated safe route.`);
      
      this.currentStart = startSelect.value;
      this.recalculateRoute();
    });

    const sosBtn = document.getElementById('trigger-sos-btn');
    const deactivateSosBtn = document.getElementById('deactivate-sos-btn');

    sosBtn.addEventListener('click', () => {
      this.sosModal.classList.add('active');
      this.disasterManager.startSiren();
    });

    deactivateSosBtn.addEventListener('click', () => {
      this.sosModal.classList.remove('active');
      this.disasterManager.stopSiren();
    });

    document.getElementById('open-qr-modal-btn').addEventListener('click', () => {
      this.openQRModal();
    });

    document.getElementById('qr-scan-shortcut-btn').addEventListener('click', () => {
      this.openQRModal();
    });

    document.getElementById('close-qr-modal-btn').addEventListener('click', () => {
      this.closeQRModal();
    });

    document.querySelectorAll('.qr-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nodeId = btn.getAttribute('data-qr-node');
        this.onQRDetected(nodeId);
        this.closeQRModal();
      });
    });
  }

  openQRModal() {
    this.qrModal.classList.add('active');
    if (window.Html5Qrcode && !this.html5QrScanner) {
      try {
        this.html5QrScanner = new Html5Qrcode("qr-reader");
        this.html5QrScanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            const matchedNode = Object.keys(this.navGraph.nodes).find(id => 
              id.toLowerCase() === decodedText.toLowerCase() || 
              this.navGraph.nodes[id].name.toLowerCase().includes(decodedText.toLowerCase())
            );
            if (matchedNode) {
              this.onQRDetected(matchedNode);
              this.closeQRModal();
            }
          },
          () => {}
        ).catch(err => console.warn('QR Camera scanner error:', err));
      } catch (e) {}
    }
  }

  closeQRModal() {
    this.qrModal.classList.remove('active');
    if (this.html5QrScanner) {
      this.html5QrScanner.stop().catch(() => {}).finally(() => {
        this.html5QrScanner = null;
      });
    }
  }

  onQRDetected(nodeId) {
    if (!this.navGraph.nodes[nodeId]) return;
    this.currentStart = nodeId;
    document.getElementById('start-node-select').value = nodeId;

    alert(`📷 QR Checkpoint Scanned! Current Position set to: ${this.navGraph.nodes[nodeId].name}`);
    this.recalculateRoute();
  }

  recalculateRoute() {
    let path = [];

    if (this.currentDest === 'AUTO') {
      path = this.navGraph.findNearestSafeExit(this.currentStart);
    } else {
      path = this.navGraph.findSafePath(this.currentStart, this.currentDest);
    }

    if (path.length === 0) {
      alert('⚠️ ALL EXITS BLOCKED BY HAZARDS! Please clear a blockage on the 3D map.');
      return;
    }

    this.activeInstructions = this.navGraph.generateInstructions(path);
    this.arEngine.updateARWaypoints(this.activeInstructions);
    this.arEngine.currentStepIndex = 0;

    if (this.activeInstructions.length > 0) {
      this.updateInstructionCard(this.activeInstructions[0]);
    }

    this.tacticalMap.renderRoute(path);

    if (this.navGraph.activeHazards.size > 0 && this.hazardAlertBanner) {
      this.hazardAlertBanner.style.display = 'flex';
      this.hazardBannerText.innerText = `⚠️ ${this.currentEmergencyMode.toUpperCase()} HAZARD AVOIDED: Dijkstra recalculated safe route to Emergency Exit!`;
    } else if (this.hazardAlertBanner) {
      this.hazardAlertBanner.style.display = 'none';
    }
  }

  updateInstructionCard(step) {
    if (!step) return;

    this.navArrowSymbol.innerText = `🔵 ${step.arrowSymbol || '➤'}`;
    this.navDirectionTitle.innerText = step.directionTitle || 'GO STRAIGHT';
    this.navTargetSub.innerText = step.directionSub || 'Emergency Exit';
    this.navDistanceVal.innerText = step.dist || 0;
  }

  triggerExitReachedModal() {
    const totalDist = this.navGraph.calculatePathDistance(
      this.currentDest === 'AUTO' ? 
        this.navGraph.findNearestSafeExit(this.currentStart) : 
        this.navGraph.findSafePath(this.currentStart, this.currentDest)
    );

    document.getElementById('exit-dist-stat').innerText = `${totalDist} m`;
    document.getElementById('exit-hazards-stat').innerText = `${this.navGraph.activeHazards.size} AREA${this.navGraph.activeHazards.size === 1 ? '' : 'S'}`;

    this.exitReachedModal.classList.add('active');
  }

  onHazardChanged(nodeId, isHazard) {
    this.tacticalMap.updateHazardsUI();
    this.renderHazardToggleSidebar();
    this.recalculateRoute();
  }

  renderHazardToggleSidebar() {
    const listEl = document.getElementById('hazard-toggle-list');
    if (!listEl) return;

    listEl.innerHTML = Object.values(this.navGraph.nodes).map(node => {
      const isHaz = this.navGraph.isHazardous(node.id);
      return `
        <div class="hazard-item ${isHaz ? 'active' : ''}" data-node-id="${node.id}">
          <span style="font-size:0.85rem; font-weight:600;">${node.name}</span>
          <span style="font-size:0.75rem; font-family:var(--font-mono); color:${isHaz ? 'var(--danger-red)' : 'var(--safe-green)'};">
            ${isHaz ? '⚠️ BLOCKED' : 'CLEAR'}
          </span>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.hazard-item').forEach(item => {
      item.addEventListener('click', () => {
        const nodeId = item.getAttribute('data-node-id');
        const currentlyHaz = this.navGraph.isHazardous(nodeId);
        if (currentlyHaz) {
          this.disasterManager.incidents = this.disasterManager.incidents.filter(i => i.locationNode !== nodeId);
          this.navGraph.setHazard(nodeId, false);
        } else {
          this.disasterManager.addIncident(this.currentEmergencyMode, nodeId, 'Manual Toggle');
        }
        this.onHazardChanged(nodeId, !currentlyHaz);
      });
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new AegisApp();
});
