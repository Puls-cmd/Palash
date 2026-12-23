/**
 * FLORA.AI 3D — High-Temperature Solar-Botanical 3D Sanctuary
 * Warm amber/terracotta lighting, volcanic obsidian pedestal, golden pollen embers,
 * and 5 procedural plant archetypes reacting to health, sunlight, hydration, and humidity.
 */
(function () {
  const canvas = document.getElementById('three-canvas');
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x100907, 0.045);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 3.0, 6.9);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 1.35, 0);
  controls.minDistance = 3.2;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.7;

  // High-Temperature Warm Lighting
  const ambientLight = new THREE.AmbientLight(0xffcfa0, 0.48);
  scene.add(ambientLight);

  const sunLight = new THREE.SpotLight(0xffd28a, 2.5, 24, Math.PI / 4, 0.52, 1);
  sunLight.position.set(4.6, 8.8, 4.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  scene.add(sunLight);

  const rimLight = new THREE.PointLight(0xff5e3a, 1.7, 15);
  rimLight.position.set(-4.2, 3.4, -3.5);
  scene.add(rimLight);

  const underGlow = new THREE.PointLight(0xff9f2e, 1.25, 9);
  underGlow.position.set(0, 0.45, 0);
  scene.add(underGlow);

  // Pedestal & Floor Grid
  const pedestalGroup = new THREE.Group();
  scene.add(pedestalGroup);

  const gridHelper = new THREE.GridHelper(24, 36, 0xff9f2e, 0x2c1710);
  gridHelper.position.y = -0.02;
  gridHelper.material.opacity = 0.36;
  gridHelper.material.transparent = true;
  pedestalGroup.add(gridHelper);

  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.98, 0.14, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e110c, metalness: 0.55, roughness: 0.35 })
  );
  baseDisc.position.y = 0.05;
  baseDisc.receiveShadow = true;
  pedestalGroup.add(baseDisc);

  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xff9f2e, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  const holoRing1 = new THREE.Mesh(new THREE.RingGeometry(1.78, 1.85, 64), ringMat1);
  holoRing1.rotation.x = -Math.PI / 2;
  holoRing1.position.y = 0.13;
  pedestalGroup.add(holoRing1);

  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xff5e3a, transparent: true, opacity: 0.38, side: THREE.DoubleSide });
  const holoRing2 = new THREE.Mesh(new THREE.RingGeometry(2.15, 2.2, 64), ringMat2);
  holoRing2.rotation.x = -Math.PI / 2;
  holoRing2.position.y = 0.08;
  pedestalGroup.add(holoRing2);

  // Scanner Ring (Warm Solar Gold)
  const scanRingMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const scanRing = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.4, 64), scanRingMat);
  scanRing.rotation.x = -Math.PI / 2;
  scanRing.position.y = 0.3;
  scene.add(scanRing);

  // Terracotta-Accented Ceramic Planter Pot
  const potGroup = new THREE.Group();
  const potMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.74, 0.52, 0.85, 36),
    new THREE.MeshStandardMaterial({ color: 0x3b2016, roughness: 0.52, metalness: 0.15 })
  );
  potMesh.position.y = 0.52;
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;
  potGroup.add(potMesh);

  const rimMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.046, 16, 48),
    new THREE.MeshStandardMaterial({ color: 0xff9f2e, emissive: 0x6b2f0b, roughness: 0.3 })
  );
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.94;
  potGroup.add(rimMesh);

  const soilMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 0.06, 32),
    new THREE.MeshStandardMaterial({ color: 0x26150e, roughness: 0.95 })
  );
  soilMesh.position.y = 0.9;
  potGroup.add(soilMesh);
  scene.add(potGroup);

  // Plant Container
  const plantGroup = new THREE.Group();
  plantGroup.position.y = 0.92;
  scene.add(plantGroup);

  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x76cf45,
    roughness: 0.38,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  const stemMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d722b,
    roughness: 0.58,
  });

  const flowerMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb38a,
    emissive: 0x6e240e,
    emissiveIntensity: 0.35,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });

  let leafPivotRefs = [];
  let currentArchetype = 'tropical';
  let currentState = { health: 94, sun: 78, water: 65, humidity: 58 };
  let scanActiveUntil = 0;

  function clearPlant() {
    while (plantGroup.children.length > 0) plantGroup.remove(plantGroup.children[0]);
    leafPivotRefs = [];
  }

  function createLeafShape() {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.32, 0.18, 0.44, 0.75, 0, 1.15);
    shape.bezierCurveTo(-0.44, 0.75, -0.32, 0.18, 0, 0);
    return new THREE.ShapeGeometry(shape, 12);
  }

  function buildStem(points, radius = 0.035) {
    const curve = new THREE.CatmullRomCurve3(points);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, radius, 8, false), stemMaterial);
    mesh.castShadow = true;
    return mesh;
  }

  function buildPlant(archetype) {
    clearPlant();
    currentArchetype = archetype;
    const leafGeo = createLeafShape();

    if (archetype === 'tropical') {
      const angles = [0, 1.1, 2.2, 3.3, 4.4, 5.4, 0.55, 2.75];
      angles.forEach((ang, idx) => {
        const height = 1.0 + (idx % 3) * 0.42;
        const spread = 0.65 + (idx % 2) * 0.35;
        const endPt = new THREE.Vector3(Math.cos(ang) * spread, height, Math.sin(ang) * spread);
        const midPt = new THREE.Vector3(Math.cos(ang) * spread * 0.45, height * 0.68, Math.sin(ang) * spread * 0.45);
        plantGroup.add(buildStem([new THREE.Vector3(0, 0, 0), midPt, endPt], 0.03));

        const pivot = new THREE.Group();
        pivot.position.copy(endPt);
        pivot.rotation.y = -ang + Math.PI / 2;

        const leaf = new THREE.Mesh(leafGeo, leafMaterial);
        leaf.scale.setScalar(0.76 + (idx % 3) * 0.18);
        leaf.rotation.x = Math.PI * 0.34;
        leaf.castShadow = true;
        pivot.add(leaf);
        plantGroup.add(pivot);
        leafPivotRefs.push({ pivot, baseRotX: Math.PI * 0.34, leafMesh: leaf });
      });
    } else if (archetype === 'succulent') {
      const bladeGeo = new THREE.ConeGeometry(0.16, 1.25, 6);
      bladeGeo.translate(0, 0.62, 0);
      for (let ring = 0; ring < 2; ring++) {
        const count = ring === 0 ? 7 : 10;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + ring * 0.3;
          const pivot = new THREE.Group();
          pivot.rotation.y = ang;
          const tilt = ring === 0 ? 0.35 : 0.72;
          const blade = new THREE.Mesh(bladeGeo, leafMaterial);
          blade.scale.set(1, ring === 0 ? 1.05 : 0.85, 0.55);
          blade.rotation.z = tilt;
          blade.castShadow = true;
          pivot.add(blade);
          plantGroup.add(pivot);
          leafPivotRefs.push({ pivot, baseRotX: 0, leafMesh: blade });
        }
      }
    } else if (archetype === 'fern') {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const frondGroup = new THREE.Group();
        frondGroup.rotation.y = ang;
        const len = 1.25 + (i % 3) * 0.25;
        frondGroup.add(buildStem([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.45, len * 0.65, 0),
          new THREE.Vector3(0.95, len * 0.5, 0),
        ], 0.018));

        for (let s = 1; s <= 5; s++) {
          const t = s / 6;
          const leaflet = new THREE.Mesh(leafGeo, leafMaterial);
          leaflet.scale.setScalar(0.28 * (1.2 - t * 0.5));
          leaflet.position.set(t * 0.9, len * (0.65 - t * 0.15), 0);
          leaflet.rotation.z = -0.8;
          leaflet.rotation.x = (s % 2 === 0 ? 1 : -1) * 0.45;
          frondGroup.add(leaflet);
        }
        plantGroup.add(frondGroup);
        leafPivotRefs.push({ pivot: frondGroup, baseRotX: 0 });
      }
    } else if (archetype === 'orchid') {
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.4;
        const pivot = new THREE.Group();
        pivot.rotation.y = ang;
        const leaf = new THREE.Mesh(leafGeo, leafMaterial);
        leaf.scale.set(0.65, 0.85, 0.65);
        leaf.rotation.x = 1.05;
        pivot.add(leaf);
        plantGroup.add(pivot);
        leafPivotRefs.push({ pivot, baseRotX: 1.05 });
      }
      const spikePts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.15, 0.95, 0.1),
        new THREE.Vector3(0.35, 1.85, 0.15),
        new THREE.Vector3(0.65, 2.25, 0.05),
      ];
      plantGroup.add(buildStem(spikePts, 0.024));
      for (let b = 1; b <= 3; b++) {
        const blossom = new THREE.Group();
        blossom.position.copy(spikePts[b]);
        for (let p = 0; p < 5; p++) {
          const petal = new THREE.Mesh(leafGeo, flowerMaterial);
          petal.scale.setScalar(0.26);
          petal.rotation.z = (p / 5) * Math.PI * 2;
          blossom.add(petal);
        }
        plantGroup.add(blossom);
      }
    } else if (archetype === 'bonsai') {
      const trunkPts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.22, 0.55, 0.12),
        new THREE.Vector3(0.24, 1.15, -0.08),
        new THREE.Vector3(0.05, 1.65, 0.05),
      ];
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b3f2b, roughness: 0.85 });
      const trunkMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trunkPts), 20, 0.095, 10, false), trunkMat);
      trunkMesh.castShadow = true;
      plantGroup.add(trunkMesh);

      [
        new THREE.Vector3(0.05, 1.75, 0.05),
        new THREE.Vector3(-0.45, 1.35, 0.2),
        new THREE.Vector3(0.48, 1.45, -0.15),
      ].forEach((pos, i) => {
        const pad = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 - i * 0.05, 1), leafMaterial);
        pad.scale.set(1.25, 0.55, 1.25);
        pad.position.copy(pos);
        pad.castShadow = true;
        plantGroup.add(pad);
        leafPivotRefs.push({ pivot: pad, baseRotX: 0 });
      });
    }
  }

  // Smooth Circular Radial Glow Texture (replaces harsh square particle dots)
  function createGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 240, 200, 1)');
    grad.addColorStop(0.35, 'rgba(255, 175, 70, 0.75)');
    grad.addColorStop(1, 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  // Warm Thermal Pollen Embers (Soft glowing orbs)
  const particleCount = 150;
  const pGeo = new THREE.BufferGeometry();
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 7.2;
    pPositions[i * 3 + 1] = Math.random() * 4.5;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 7.2;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xffb85c,
    map: createGlowTexture(),
    size: 0.16,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(pGeo, pMat));

  // Default to Real Photo Mode on the pedestal (hide geometric cone meshes)
  let displayMode = 'photo';
  function applyDisplayMode() {
    const showModel = displayMode === 'model';
    potGroup.visible = showModel;
    plantGroup.visible = showModel;
    pedestalGroup.position.y = showModel ? 0 : -0.65;
  }
  applyDisplayMode();

  function applyStateVisuals() {
    const { health, sun, water, humidity } = currentState;

    const healthyCol = new THREE.Color(0x76cf45);
    const warnCol = new THREE.Color(0xffaa2b);
    const critCol = new THREE.Color(0xd14338);

    const targetColor = healthyCol.clone();
    if (health < 55) targetColor.lerpColors(critCol, warnCol, Math.max(0, health / 55));
    else targetColor.lerpColors(warnCol, healthyCol, (health - 55) / 45);
    leafMaterial.color.copy(targetColor);

    const droop = Math.max(0, (65 - Math.min(health, water + 20)) / 120);
    leafPivotRefs.forEach((ref) => {
      if (ref.leafMesh && ref.baseRotX !== undefined) {
        ref.leafMesh.rotation.x = ref.baseRotX + droop * 0.55;
      }
    });

    sunLight.intensity = 0.8 + (sun / 100) * 2.6;
    pMat.opacity = 0.28 + (humidity / 100) * 0.58;
    pMat.color.copy(health >= 70 ? new THREE.Color(0xffc966) : new THREE.Color(0xff5e3a));
    ringMat1.color.copy(health >= 70 ? new THREE.Color(0xff9f2e) : health >= 45 ? new THREE.Color(0xffaa2b) : new THREE.Color(0xff4757));
  }

  buildPlant('tropical');
  applyStateVisuals();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    plantGroup.rotation.y = Math.sin(t * 0.42) * 0.04;
    plantGroup.position.y = 0.92 + Math.sin(t * 1.1) * 0.015;

    holoRing1.rotation.z = t * 0.2;
    holoRing2.rotation.z = -t * 0.14;

    const pos = pGeo.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3 + 1] += 0.003 + (currentState.humidity / 100) * 0.004;
      if (pos[i * 3 + 1] > 4.4) pos[i * 3 + 1] = 0.15;
    }
    pGeo.attributes.position.needsUpdate = true;

    if (performance.now() < scanActiveUntil) {
      scanRingMat.opacity = 0.88;
      scanRing.position.y = 1.45 + Math.sin(t * 6.5) * 1.15;
    } else {
      scanRingMat.opacity = Math.max(0, scanRingMat.opacity - 0.04);
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.Flora3D = {
    setPlantState(partial) {
      currentState = { ...currentState, ...partial };
      if (partial.archetype && partial.archetype !== currentArchetype) {
        buildPlant(partial.archetype);
      }
      applyStateVisuals();
    },
    setDisplayMode(mode) {
      displayMode = mode === 'model' ? 'model' : 'photo';
      applyDisplayMode();
    },
    triggerScanSweep(durationMs = 2400) {
      scanActiveUntil = performance.now() + durationMs;
    },
    setAutoRotate(enabled) {
      controls.autoRotate = enabled;
    },
  };
})();
