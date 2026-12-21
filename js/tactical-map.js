export class TacticalMap {
  constructor(canvasEl, navGraph, onNodeClickCallback) {
    this.canvasEl = canvasEl;
    this.navGraph = navGraph;
    this.onNodeClick = onNodeClickCallback;
    this.is2DMode = false;
    this.pathLineMesh = null;
    this.nodeMeshes = {};

    this.initScene();
    this.buildFloorplan3D();
    this.setupOrbitControls();
    this.setupRaycaster();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060810);
    this.scene.fog = new THREE.FogExp2(0x060810, 0.012);

    const rect = this.canvasEl.getBoundingClientRect();
    const aspect = (rect.width || window.innerWidth) / (rect.height || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.set3DPerspective();

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvasEl,
      antialias: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(rect.width || window.innerWidth, rect.height || window.innerHeight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xff9500, 1.2);
    dirLight.position.set(20, 50, 20);
    this.scene.add(dirLight);

    this.structureGroup = new THREE.Group();
    this.scene.add(this.structureGroup);

    this.hazardGroup = new THREE.Group();
    this.scene.add(this.hazardGroup);

    window.addEventListener('resize', () => this.onResize());
  }

  set3DPerspective() {
    this.camera.position.set(0, 65, 75);
    this.camera.lookAt(0, 0, 0);
    this.is2DMode = false;
  }

  set2DTopDown() {
    this.camera.position.set(0, 95, 0.1);
    this.camera.lookAt(0, 0, 0);
    this.is2DMode = true;
  }

  buildFloorplan3D() {
    const grid = new THREE.GridHelper(140, 70, 0xff3b30, 0x1e293b);
    grid.position.y = -0.1;
    this.structureGroup.add(grid);

    Object.values(this.navGraph.nodes).forEach(node => {
      const pos = node.pos;

      let color = 0x1e293b;
      let opacity = 0.75;
      let height = 1.8;
      let width = 7;
      let depth = 7;

      if (node.type === 'room') {
        color = 0x0284c7;
        width = 8.5;
        depth = 8.5;
      } else if (node.type === 'exit') {
        color = 0x34c759;
        opacity = 0.9;
        width = 9;
        depth = 9;
        height = 2.5;
      } else if (node.type === 'junction') {
        color = 0x475569;
        width = 5;
        depth = 5;
      }

      const boxGeo = new THREE.BoxGeometry(width, height, depth);
      const boxMat = new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity,
        roughness: 0.3,
        metalness: 0.4
      });
      const boxMesh = new THREE.Mesh(boxGeo, boxMat);
      boxMesh.position.set(pos.x, height / 2, pos.z);
      boxMesh.userData = { nodeId: node.id, name: node.name };
      this.structureGroup.add(boxMesh);
      this.nodeMeshes[node.id] = boxMesh;

      const edges = new THREE.EdgesGeometry(boxGeo);
      const lineMat = new THREE.LineBasicMaterial({
        color: node.type === 'exit' ? 0x34c759 : 0x00f3ff
      });
      const wireframe = new THREE.LineSegments(edges, lineMat);
      wireframe.position.set(pos.x, height / 2, pos.z);
      this.structureGroup.add(wireframe);
    });

    this.navGraph.edges.forEach(edge => {
      const nodeA = this.navGraph.nodes[edge.from];
      const nodeB = this.navGraph.nodes[edge.to];
      if (!nodeA || !nodeB) return;

      const points = [
        new THREE.Vector3(nodeA.pos.x, 0.1, nodeA.pos.z),
        new THREE.Vector3(nodeB.pos.x, 0.1, nodeB.pos.z)
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineDashedMaterial({
        color: 0x475569,
        dashSize: 1,
        gapSize: 0.5
      });
      const line = new THREE.Line(lineGeo, lineMat);
      line.computeLineDistances();
      this.structureGroup.add(line);
    });
  }

  renderRoute(pathNodeIds) {
    if (this.pathLineMesh) {
      this.scene.remove(this.pathLineMesh);
      this.pathLineMesh = null;
    }

    if (!pathNodeIds || pathNodeIds.length < 2) return;

    const points = pathNodeIds.map(nodeId => {
      const node = this.navGraph.nodes[nodeId];
      return new THREE.Vector3(node.pos.x, 0.5, node.pos.z);
    });

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.6, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x34c759,
      emissive: 0x34c759,
      emissiveIntensity: 0.9,
      roughness: 0.1
    });

    this.pathLineMesh = new THREE.Mesh(tubeGeo, tubeMat);
    this.scene.add(this.pathLineMesh);
  }

  updateHazardsUI() {
    while (this.hazardGroup.children.length > 0) {
      this.hazardGroup.remove(this.hazardGroup.children[0]);
    }

    this.navGraph.activeHazards.forEach(nodeId => {
      const node = this.navGraph.nodes[nodeId];
      if (!node) return;

      const coneGeo = new THREE.ConeGeometry(2.5, 5, 16);
      const coneMat = new THREE.MeshStandardMaterial({
        color: 0xff3b30,
        emissive: 0xff3b30,
        emissiveIntensity: 0.9,
        wireframe: true
      });
      const coneMesh = new THREE.Mesh(coneGeo, coneMat);
      coneMesh.position.set(node.pos.x, 2.5, node.pos.z);
      this.hazardGroup.add(coneMesh);

      const ringGeo = new THREE.RingGeometry(3.5, 4.8, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff3b30,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.set(node.pos.x, 0.2, node.pos.z);
      this.hazardGroup.add(ringMesh);

      if (this.nodeMeshes[nodeId]) {
        this.nodeMeshes[nodeId].material.color.setHex(0xff3b30);
      }
    });

    Object.keys(this.nodeMeshes).forEach(nodeId => {
      if (!this.navGraph.isHazardous(nodeId)) {
        const node = this.navGraph.nodes[nodeId];
        let color = 0x1e293b;
        if (node.type === 'room') color = 0x0284c7;
        else if (node.type === 'exit') color = 0x34c759;
        else if (node.type === 'junction') color = 0x475569;

        this.nodeMeshes[nodeId].material.color.setHex(color);
      }
    });
  }

  setupRaycaster() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.canvasEl.addEventListener('click', (e) => {
      const rect = this.canvasEl.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(Object.values(this.nodeMeshes));

      if (intersects.length > 0) {
        const hitObject = intersects[0].object;
        const nodeId = hitObject.userData.nodeId;
        if (nodeId && this.onNodeClick) {
          this.onNodeClick(nodeId);
        }
      }
    });
  }

  setupOrbitControls() {
    let isDragging = false;
    let prevPos = { x: 0, y: 0 };

    this.canvasEl.addEventListener('mousedown', (e) => {
      isDragging = true;
      prevPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging || this.is2DMode) return;
      const dx = e.clientX - prevPos.x;
      const dy = e.clientY - prevPos.y;

      const radius = Math.hypot(this.camera.position.x, this.camera.position.z);
      let theta = Math.atan2(this.camera.position.z, this.camera.position.x);
      theta -= dx * 0.005;

      this.camera.position.x = radius * Math.cos(theta);
      this.camera.position.z = radius * Math.sin(theta);
      this.camera.position.y = Math.max(15, Math.min(120, this.camera.position.y + dy * 0.15));
      this.camera.lookAt(0, 0, 0);

      prevPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => { isDragging = false; });
  }

  onResize() {
    const rect = this.canvasEl.getBoundingClientRect();
    this.camera.aspect = (rect.width || window.innerWidth) / (rect.height || window.innerHeight);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(rect.width || window.innerWidth, rect.height || window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = Date.now() * 0.004;
    this.hazardGroup.children.forEach((child, i) => {
      if (child.geometry instanceof THREE.ConeGeometry) {
        child.rotation.y = time;
        child.scale.setScalar(1 + Math.sin(time * 3 + i) * 0.12);
      }
    });

    if (this.pathLineMesh) {
      this.pathLineMesh.material.emissiveIntensity = 0.6 + Math.sin(time * 4) * 0.4;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
