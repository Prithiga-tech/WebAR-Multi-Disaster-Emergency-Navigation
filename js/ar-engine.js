export class AREngine {
  constructor(videoEl, canvasEl) {
    this.videoEl = videoEl;
    this.canvasEl = canvasEl;
    this.isCameraActive = false;
    this.isSimulatedMode = true;

    this.deviceHeading = 0;
    this.currentInstructions = [];
    this.currentStepIndex = 0;

    this.initThreeJS();
    this.setupListeners();
    this.startSimulatedMode();
  }

  initThreeJS() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060a14);

    const parent = this.canvasEl.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : (window.innerHeight - 64);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    this.camera.position.set(0, 2, 8);
    this.camera.lookAt(0, 1, -10);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvasEl,
      alpha: true,
      antialias: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    this.scene.add(ambientLight);

    const blueArrowLight = new THREE.PointLight(0x00f3ff, 4.0, 50);
    blueArrowLight.position.set(0, 4, 0);
    this.scene.add(blueArrowLight);

    const dirLight = new THREE.DirectionalLight(0x3b82f6, 1.5);
    dirLight.position.set(10, 20, 10);
    this.scene.add(dirLight);

    this.waypointGroup = new THREE.Group();
    this.scene.add(this.waypointGroup);

    window.addEventListener('resize', () => this.onWindowResize());
    this.animate();
  }

  async startCameraStream() {
    try {
      const constraints = {
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.videoEl.srcObject = stream;
      this.videoEl.style.display = 'block';
      this.isCameraActive = true;
      this.isSimulatedMode = false;
      this.scene.background = null;
      return true;
    } catch (err) {
      console.warn('Camera stream unavailable, defaulting to 3D Simulated AR view:', err);
      this.startSimulatedMode();
      return false;
    }
  }

  stopCameraStream() {
    if (this.videoEl.srcObject) {
      const tracks = this.videoEl.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      this.videoEl.srcObject = null;
    }
    this.videoEl.style.display = 'none';
    this.isCameraActive = false;
    this.scene.background = new THREE.Color(0x060a14);
  }

  startSimulatedMode() {
    this.stopCameraStream();
    this.isSimulatedMode = true;
    this.scene.background = new THREE.Color(0x060a14);

    if (!this.simulatedGrid) {
      const gridHelper = new THREE.GridHelper(100, 50, 0x00f3ff, 0x111d33);
      gridHelper.position.y = 0;
      this.scene.add(gridHelper);
      this.simulatedGrid = gridHelper;
    }
  }

  setupListeners() {
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        let heading = e.alpha;
        if (e.webkitCompassHeading) {
          heading = e.webkitCompassHeading;
        }
        if (heading !== null) {
          this.deviceHeading = Math.round(heading);
          window.dispatchEvent(new CustomEvent('compass-update', { detail: { heading: this.deviceHeading } }));
        }
      });
    }

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    this.canvasEl.addEventListener('mousedown', (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      this.camera.rotation.y -= deltaX * 0.004;
      this.camera.rotation.x -= deltaY * 0.004;
      this.camera.rotation.x = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.camera.rotation.x));

      previousMousePosition = { x: e.clientX, y: e.clientY };

      const degrees = Math.round(((-this.camera.rotation.y * 180 / Math.PI) + 360) % 360);
      window.dispatchEvent(new CustomEvent('compass-update', { detail: { heading: degrees } }));
    });

    window.addEventListener('mouseup', () => { isDragging = false; });
  }

  
  updateARWaypoints(instructions) {
    this.currentInstructions = instructions;

    while (this.waypointGroup.children.length > 0) {
      const obj = this.waypointGroup.children[0];
      this.waypointGroup.remove(obj);
    }

    if (!instructions || instructions.length === 0) return;

    instructions.forEach((step, idx) => {
      const arrowGroup = new THREE.Group();

      const arrowGeo = new THREE.ConeGeometry(1.2, 2.6, 8);
      const arrowMat = new THREE.MeshStandardMaterial({
        color: 0x00f3ff,
        emissive: 0x00f3ff,
        emissiveIntensity: 1.6,
        roughness: 0.05,
        metalness: 0.95
      });

      const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);

      if (step.directionType === 'RIGHT' || step.directionType === 'SLIGHT_RIGHT' || step.directionType === 'SHARP_RIGHT') {
        arrowMesh.rotation.z = -Math.PI / 2;
      } else if (step.directionType === 'LEFT' || step.directionType === 'SLIGHT_LEFT' || step.directionType === 'SHARP_LEFT') {
        arrowMesh.rotation.z = Math.PI / 2;
      } else {
        arrowMesh.rotation.x = Math.PI / 2;
      }

      arrowGroup.add(arrowMesh);

      const coreGeo = new THREE.SphereGeometry(0.5, 16, 16);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      arrowGroup.add(coreMesh);

      const ringGeo = new THREE.RingGeometry(1.4, 1.8, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x00f3ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      arrowGroup.add(ringMesh);

      const distanceOffset = (idx + 1) * 8;
      arrowGroup.position.set(0, 0.5, -distanceOffset);
      arrowGroup.name = `waypoint_${idx}`;

      this.waypointGroup.add(arrowGroup);
    });

    const exitBeacon = new THREE.Group();
    const beaconGeo = new THREE.CylinderGeometry(2.5, 2.5, 16, 32, 1, true);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0x34c759,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
    beaconMesh.position.y = 8;
    exitBeacon.add(beaconMesh);
    exitBeacon.position.set(0, 0, -(instructions.length * 8 + 6));
    this.waypointGroup.add(exitBeacon);
  }

  onWindowResize() {
    const parent = this.canvasEl.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : (window.innerHeight - 64);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = Date.now() * 0.003;
    this.waypointGroup.children.forEach((child, i) => {
      child.position.y = 0.5 + Math.sin(time * 2.8 + i) * 0.15;
    });

    this.renderer.render(this.scene, this.camera);
  }
}
