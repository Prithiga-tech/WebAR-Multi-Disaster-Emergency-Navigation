export class DisasterManager {
  constructor(navGraph, onHazardUpdateCallback) {
    this.navGraph = navGraph;
    this.onHazardUpdate = onHazardUpdateCallback;
    this.audioCtx = null;
    this.sirenOscillator = null;
    this.isSOSActive = false;

    this.incidents = [
      {
        id: 'inc_1',
        disasterType: 'Fire',
        locationNode: 'lab119',
        severity: 'HIGH',
        details: '🔥 Active Fire & Smoke reported in Software Dev Lab (119)',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];

    this.incidents.forEach(inc => {
      this.navGraph.setHazard(inc.locationNode, true);
    });

    this.renderIncidentFeed();
  }

  addIncident(disasterType, locationNode, details = 'Manually reported hazard zone') {
    if (this.incidents.some(i => i.locationNode === locationNode)) return;

    let iconSymbol = '🔥';
    if (disasterType === 'Flood') iconSymbol = '🌊';
    if (disasterType === 'Earthquake') iconSymbol = '🌎';

    const newInc = {
      id: `inc_${Date.now()}`,
      disasterType,
      locationNode,
      severity: 'HIGH',
      details: `${iconSymbol} ${disasterType} Emergency: ${details}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    this.incidents.unshift(newInc);
    this.navGraph.setHazard(locationNode, true);

    if (this.onHazardUpdate) {
      this.onHazardUpdate(locationNode, true);
    }

    this.renderIncidentFeed();
    return newInc;
  }

  removeIncident(id) {
    const inc = this.incidents.find(i => i.id === id);
    if (inc) {
      this.incidents = this.incidents.filter(i => i.id !== id);
      const remainingForNode = this.incidents.some(i => i.locationNode === inc.locationNode);
      if (!remainingForNode) {
        this.navGraph.setHazard(inc.locationNode, false);
      }
      if (this.onHazardUpdate) {
        this.onHazardUpdate(inc.locationNode, false);
      }
      this.renderIncidentFeed();
    }
  }

  clearAllIncidents() {
    this.incidents = [];
    this.navGraph.clearAllHazards();
    if (this.onHazardUpdate) {
      this.onHazardUpdate(null, false);
    }
    this.renderIncidentFeed();
  }

  renderIncidentFeed() {
    const feedEl = document.getElementById('incident-feed-list');
    const countEl = document.getElementById('active-incidents-count');
    if (!feedEl) return;

    if (countEl) {
      countEl.innerText = `${this.incidents.length} Hazard Area${this.incidents.length === 1 ? '' : 's'} Blocked`;
    }

    if (this.incidents.length === 0) {
      feedEl.innerHTML = `
        <div style="text-align: center; color: var(--safe-green); padding: 1.5rem; font-family: var(--font-mono);">
          <i class="fa-solid fa-shield-halved fa-2x" style="margin-bottom:0.5rem; display:block;"></i>
          ALL CORRIDORS CLEAR • NO HAZARDS MARKED
        </div>
      `;
      return;
    }

    feedEl.innerHTML = this.incidents.map(inc => {
      const nodeName = this.navGraph.nodes[inc.locationNode]?.name || inc.locationNode;
      let badgeClass = 'critical-fire';
      let icon = 'fa-fire-flame-curved';
      let color = 'var(--danger-red)';

      if (inc.disasterType === 'Flood') {
        badgeClass = 'critical-flood';
        icon = 'fa-water';
        color = 'var(--flood-blue)';
      } else if (inc.disasterType === 'Earthquake') {
        badgeClass = 'critical-earthquake';
        icon = 'fa-house-crack';
        color = 'var(--earthquake-amber)';
      }

      return `
        <div class="incident-card-item ${badgeClass}">
          <div class="incident-meta">
            <div class="incident-type" style="color: ${color};">
              <i class="fa-solid ${icon}"></i> ${inc.disasterType.toUpperCase()} BLOCKAGE - <span style="font-size:0.8rem; color:var(--text-muted);">${inc.timestamp}</span>
            </div>
            <div class="incident-loc">LOCATION: ${nodeName}</div>
            <div style="font-size: 0.8rem; color: var(--text-main); margin-top: 0.2rem;">${inc.details}</div>
          </div>
          <button class="icon-btn resolve-btn" data-id="${inc.id}" style="width:34px; height:34px; font-size:0.85rem;" title="Clear Blockage">
            <i class="fa-solid fa-check" style="color: var(--safe-green);"></i>
          </button>
        </div>
      `;
    }).join('');

    feedEl.querySelectorAll('.resolve-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.removeIncident(id);
      });
    });
  }

  startSiren() {
    if (this.isSOSActive) return;
    this.isSOSActive = true;

    try {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, this.audioCtx.currentTime);

      let high = false;
      this.sirenInterval = setInterval(() => {
        if (!this.audioCtx) return;
        osc.frequency.exponentialRampToValueAtTime(high ? 520 : 980, this.audioCtx.currentTime + 0.35);
        high = !high;
      }, 450);

      gain.gain.setValueAtTime(0.35, this.audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      this.sirenOscillator = osc;
    } catch (err) {
      console.warn('AudioContext siren error:', err);
    }
  }

  stopSiren() {
    this.isSOSActive = false;
    if (this.sirenInterval) clearInterval(this.sirenInterval);
    if (this.sirenOscillator) {
      try {
        this.sirenOscillator.stop();
        this.sirenOscillator.disconnect();
      } catch (e) {}
      this.sirenOscillator = null;
    }
    if (this.audioCtx) {
      try { this.audioCtx.close(); } catch (e) {}
      this.audioCtx = null;
    }
  }
}
