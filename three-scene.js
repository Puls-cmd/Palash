/**
 * Your Planty — High-Temperature Solar-Botanical 3D Sanctuary
 * Features a photorealistic-style layered blooming 3D Flower (rose/blossom with
 * custom curved cupped petal geometry, procedural Canvas PBR vein textures,
 * spiral petal whorls, golden stamens & pollen anthers, green calyx sepals,
 * side flower buds, curved thorny/woody stem, and veined serrated compound leaves).
 * Also includes upgraded Monstera, Aloe Succulent, Fern, and Bonsai archetypes.
 */
(function () {
  const canvas = document.getElementById('three-canvas');
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x100907, 0.042);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0.35, 3.05, 5.95);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 1.85, 0);
  controls.minDistance = 2.6;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI * 0.56;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.65;

  // High-Temperature Warm Studio Lighting
  const ambientLight = new THREE.AmbientLight(0xffe0bd, 0.58);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xffe9c6, 0x2c140c, 0.65);
  scene.add(hemiLight);

  const sunLight = new THREE.SpotLight(0xfff0d4, 2.75, 28, Math.PI / 3.8, 0.58, 1);
  sunLight.position.set(4.5, 8.8, 4.8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const rimLight = new THREE.PointLight(0xff7742, 1.65, 16);
  rimLight.position.set(-4.0, 3.6, -3.5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xffd28a, 0.95, 12);
  fillLight.position.set(3.2, 2.4, 3.4);
  scene.add(fillLight);

  const underGlow = new THREE.PointLight(0xff9f2e, 1.15, 9);
  underGlow.position.set(0, 0.55, 0);
  scene.add(underGlow);

  // ===================================================================
  // Procedural PBR Canvas Textures (Real Botanical Veins & Velvet)
  // ===================================================================
  function createPetalTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Deep velvet crimson throat -> rich rose-coral body -> blush warm sunlit rim
    const grad = ctx.createLinearGradient(0, 512, 0, 0);
    grad.addColorStop(0.0, '#4f0c1d');
    grad.addColorStop(0.18, '#8a142d');
    grad.addColorStop(0.55, '#d62d4f');
    grad.addColorStop(0.84, '#f05a6d');
    grad.addColorStop(1.0, '#ffb4a2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Warm golden sheen at very base of petal
    const baseGlow = ctx.createRadialGradient(256, 512, 8, 256, 512, 150);
    baseGlow.addColorStop(0, 'rgba(255, 200, 120, 0.55)');
    baseGlow.addColorStop(1, 'rgba(255, 120, 80, 0)');
    ctx.fillStyle = baseGlow;
    ctx.fillRect(0, 0, 512, 512);

    // Fine organic radiating petal veins
    ctx.save();
    for (let i = -28; i <= 28; i++) {
      ctx.beginPath();
      const startX = 256 + i * 2.2;
      const ctrlX = 256 + i * 8.5;
      const endX = 256 + i * 11.2;
      ctx.moveTo(startX, 512);
      ctx.quadraticCurveTo(ctrlX, 250, endX, 0);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(95, 8, 26, 0.14)' : 'rgba(255, 215, 200, 0.11)';
      ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.1;
      ctx.stroke();
    }
    ctx.restore();

    // Subtle velvet micro-grain
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const a = Math.random() * 0.05;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,220,210,${a})` : `rgba(60,5,18,${a})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createPetalBumpTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = -22; i <= 22; i++) {
      ctx.beginPath();
      ctx.moveTo(128 + i * 1.1, 256);
      ctx.quadraticCurveTo(128 + i * 4.2, 128, 128 + i * 5.6, 0);
      ctx.strokeStyle = i % 2 === 0 ? '#a8a8a8' : '#666666';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  function createLeafTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 512, 0, 0);
    grad.addColorStop(0.0, '#193d18');
    grad.addColorStop(0.45, '#2b6b23');
    grad.addColorStop(0.85, '#468f2c');
    grad.addColorStop(1.0, '#6aa93d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Central midrib
    ctx.beginPath();
    ctx.moveTo(256, 512);
    ctx.lineTo(256, 12);
    ctx.strokeStyle = 'rgba(170, 220, 120, 0.45)';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Pinnate side veins
    for (let y = 460; y > 40; y -= 34) {
      const span = 210 * Math.sin(((512 - y) / 512) * Math.PI * 0.92);
      ctx.beginPath();
      ctx.moveTo(256, y);
      ctx.quadraticCurveTo(256 - span * 0.5, y - 16, 256 - span, y - 42);
      ctx.strokeStyle = 'rgba(165, 215, 115, 0.30)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(256, y);
      ctx.quadraticCurveTo(256 + span * 0.5, y - 16, 256 + span, y - 42);
      ctx.stroke();
    }

    return new THREE.CanvasTexture(c);
  }

  function createSoilTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#24140d';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3600; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const s = 1 + Math.random() * 2.8;
      const r = Math.random();
      ctx.fillStyle = r > 0.85 ? '#5c3c28' : r > 0.4 ? '#382014' : '#180c07';
      ctx.fillRect(x, y, s, s);
    }
    return new THREE.CanvasTexture(c);
  }

  function createGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 244, 210, 1)');
    grad.addColorStop(0.35, 'rgba(255, 180, 76, 0.78)');
    grad.addColorStop(1, 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const petalTex = createPetalTexture();
  const petalBump = createPetalBumpTexture();
  const leafTex = createLeafTexture();
  const soilTex = createSoilTexture();

  // ===================================================================
  // Custom Curved 3D Botanical Geometries
  // ===================================================================
  /**
   * Generates a realistic cupped, heart-rounded, gently reflexed flower petal
   * with natural edge ruffle (no flat polygons or geometric cones!).
   */
  function createCurvedPetalGeometry(width = 0.56, length = 0.84, cupDepth = 0.2, curlBack = 0.26, ruffleAmp = 0.03) {
    const segU = 18;
    const segV = 22;
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0 = base, 1 = tip
      // Organic rose-petal width profile (narrow base, lush broad upper curve, slight rounded notch)
      const widthEnv = Math.sin(Math.pow(v, 0.62) * Math.PI * 0.94);
      const heartFlare = v > 0.78 ? 1 - Math.pow((v - 0.78) / 0.22, 1.8) * 0.35 : 1;
      const halfW = width * 0.5 * widthEnv * heartFlare;

      for (let iu = 0; iu <= segU; iu++) {
        const u = (iu / segU) * 2 - 1; // -1..1 across petal width
        const x = u * halfW;

        // Vertical spine curve: rises upward and softly arches outward near tip
        const y = v * length - Math.pow(v, 2.8) * curlBack * 0.42;

        // Crosswise cupping + delicate upper edge curl-back + slight organic ruffle wave
        const cup = (1 - u * u) * cupDepth * Math.sin(v * Math.PI * 0.85);
        const reflex = Math.pow(v, 2.35) * curlBack;
        const rimLip = Math.pow(Math.max(0, v - 0.65) / 0.35, 1.8) * (u * u) * curlBack * 0.48;
        const ruffle = Math.sin(u * Math.PI * 2.5 + v * 2.0) * ruffleAmp * Math.pow(v, 1.5);

        const z = -cup + reflex + rimLip + ruffle;

        positions.push(x, y, z);
        uvs.push(iu / segU, v);
      }
    }

    const row = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * row + iu;
        const b = a + 1;
        const c = (iv + 1) * row + iu;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Generates a realistic arched botanical leaf with V-fold midrib and tapered tip.
   */
  function createCurvedLeafGeometry(width = 0.5, length = 0.92, arch = 0.32, fold = 0.1) {
    const segU = 12;
    const segV = 16;
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      // Subtle serrated contour on broad leaves
      const baseEnv = Math.sin(Math.pow(v, 0.72) * Math.PI);
      const serration = 1 + Math.sin(v * Math.PI * 10) * 0.045 * (v > 0.12 && v < 0.92 ? 1 : 0);
      const halfW = width * 0.5 * baseEnv * serration;

      for (let iu = 0; iu <= segU; iu++) {
        const u = (iu / segU) * 2 - 1;
        const x = u * halfW;
        const y = v * length;
        const z = -Math.pow(v, 1.8) * arch + Math.abs(u) * fold * Math.sin(v * Math.PI);
        positions.push(x, y, z);
        uvs.push(iu / segU, v);
      }
    }

    const row = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * row + iu;
        const b = a + 1;
        const c = (iv + 1) * row + iu;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Generates a curved tapered fleshy succulent blade (much more realistic than cones!).
   */
  function createSucculentBladeGeo(width = 0.28, length = 1.25, thickness = 0.1) {
    const geo = new THREE.BoxGeometry(width, length, thickness, 4, 14, 2);
    geo.translate(0, length * 0.5, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = Math.max(0, Math.min(1, y / length));
      const taper = Math.max(0.06, 1 - Math.pow(t, 1.25));
      const x = pos.getX(i) * taper;
      const zCurve = Math.pow(t, 2.0) * 0.22;
      const z = pos.getZ(i) * taper + zCurve;
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // ===================================================================
  // Pedestal & Floor Grid
  // ===================================================================
  const pedestalGroup = new THREE.Group();
  scene.add(pedestalGroup);

  const gridHelper = new THREE.GridHelper(24, 36, 0xff9f2e, 0x2c1710);
  gridHelper.position.y = -0.02;
  gridHelper.material.opacity = 0.34;
  gridHelper.material.transparent = true;
  pedestalGroup.add(gridHelper);

  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 2.02, 0.16, 64),
    new THREE.MeshStandardMaterial({ color: 0x1d110c, metalness: 0.62, roughness: 0.32 })
  );
  baseDisc.position.y = 0.06;
  baseDisc.receiveShadow = true;
  pedestalGroup.add(baseDisc);

  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xff9f2e, transparent: true, opacity: 0.62, side: THREE.DoubleSide });
  const holoRing1 = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.86, 64), ringMat1);
  holoRing1.rotation.x = -Math.PI / 2;
  holoRing1.position.y = 0.15;
  pedestalGroup.add(holoRing1);

  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xff5e3a, transparent: true, opacity: 0.36, side: THREE.DoubleSide });
  const holoRing2 = new THREE.Mesh(new THREE.RingGeometry(2.16, 2.21, 64), ringMat2);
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
    new THREE.CylinderGeometry(0.76, 0.54, 0.88, 48),
    new THREE.MeshStandardMaterial({ color: 0x3f2217, roughness: 0.48, metalness: 0.14 })
  );
  potMesh.position.y = 0.54;
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;
  potGroup.add(potMesh);

  const rimMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.05, 20, 64),
    new THREE.MeshStandardMaterial({ color: 0xc97b42, metalness: 0.38, roughness: 0.34 })
  );
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.97;
  potGroup.add(rimMesh);

  const soilMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.07, 40),
    new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.98 })
  );
  soilMesh.position.y = 0.92;
  soilMesh.receiveShadow = true;
  potGroup.add(soilMesh);
  scene.add(potGroup);

  // Plant Container
  const plantGroup = new THREE.Group();
  plantGroup.position.y = 0.94;
  scene.add(plantGroup);

  // Shared Botanical Materials
  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: leafTex,
    roughness: 0.42,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const stemMaterial = new THREE.MeshStandardMaterial({
    color: 0x2f5e24,
    roughness: 0.62,
    metalness: 0.03,
  });

  const sepalMaterial = new THREE.MeshStandardMaterial({
    color: 0x376d28,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });

  const flowerMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: petalTex,
    bumpMap: petalBump,
    bumpScale: 0.025,
    roughness: 0.55,
    metalness: 0.02,
    clearcoat: 0.14,
    clearcoatRoughness: 0.65,
    emissive: 0x3a0714,
    emissiveIntensity: 0.18,
    side: THREE.DoubleSide,
  });

  const antherMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0x995800,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });

  const filamentMaterial = new THREE.MeshStandardMaterial({
    color: 0xffe4b5,
    roughness: 0.5,
  });

  let leafPivotRefs = [];
  let petalBreathRefs = [];
  let currentArchetype = 'flower';
  let currentState = { health: 95, sun: 78, water: 65, humidity: 58 };
  let scanActiveUntil = 0;

  function clearPlant() {
    while (plantGroup.children.length > 0) plantGroup.remove(plantGroup.children[0]);
    leafPivotRefs = [];
    petalBreathRefs = [];
  }

  function buildStem(points, radius = 0.035) {
    const curve = new THREE.CatmullRomCurve3(points);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 12, false), stemMaterial);
    mesh.castShadow = true;
    return mesh;
  }

  /**
   * Builds a multi-whorl realistic blooming rose/blossom head at a given position & scale
   */
  function createRealisticFlowerHead(scale = 1.0, isBud = false) {
    const head = new THREE.Group();
    head.scale.setScalar(scale);

    // Receptacle (green swollen base holding flower)
    const receptacle = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 18, 14),
      sepalMaterial
    );
    receptacle.scale.set(1.0, 1.35, 1.0);
    receptacle.position.y = -0.1;
    head.add(receptacle);

    // Pointed calyx sepals cupping underneath
    const sepalGeo = createCurvedLeafGeometry(0.16, 0.48, -0.05, 0.04);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.2;
      const sepalPivot = new THREE.Group();
      sepalPivot.rotation.y = ang;
      sepalPivot.position.y = -0.02;
      const sepal = new THREE.Mesh(sepalGeo, sepalMaterial);
      sepal.rotation.x = isBud ? 0.35 : 1.78;
      sepal.castShadow = true;
      sepalPivot.add(sepal);
      head.add(sepalPivot);
    }

    if (isBud) {
      // Tight overlapping bud petals
      const budGeo = createCurvedPetalGeometry(0.32, 0.5, 0.16, 0.04, 0.015);
      for (let i = 0; i < 6; i++) {
        const pPivot = new THREE.Group();
        pPivot.rotation.y = (i / 6) * Math.PI * 2 + i * 0.25;
        const p = new THREE.Mesh(budGeo, flowerMaterial);
        p.rotation.x = 0.22 + (i > 2 ? 0.14 : 0);
        p.position.z = -0.05;
        pPivot.add(p);
        head.add(pPivot);
        petalBreathRefs.push({ mesh: p, baseRotX: p.rotation.x, phase: i });
      }
      return head;
    }

    // Golden Stigma / Center Dome
    const centerDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6a117, roughness: 0.55 })
    );
    centerDome.position.y = 0.07;
    head.add(centerDome);

    // 28 Curved Golden Stamens with Glowing Pollen Anthers
    for (let s = 0; s < 28; s++) {
      const ang = s * 2.39996; // golden angle phyllotaxis
      const rad = 0.08 + (s % 3) * 0.045;
      const h = 0.24 + (s % 4) * 0.032;
      const pivot = new THREE.Group();
      pivot.rotation.y = ang;
      const filament = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, h, 6), filamentMaterial);
      filament.position.set(0, 0.07 + h * 0.45, rad);
      filament.rotation.x = 0.25 + (s % 3) * 0.09;
      pivot.add(filament);

      const anther = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), antherMaterial);
      anther.scale.set(1.3, 0.85, 0.9);
      anther.position.set(0, 0.07 + h * 0.9, rad + h * 0.24);
      pivot.add(anther);
      head.add(pivot);
    }

    // Layered Spiral Petal Whorls (Inner cup -> Mid unfold -> Outer lush reflexed petals)
    const layers = [
      { count: 6, radius: 0.11, y: 0.03, rotX: 0.34, w: 0.38, l: 0.58, cup: 0.22, curl: 0.11, ruffle: 0.02, offset: 0.0 },
      { count: 8, radius: 0.15, y: 0.01, rotX: 0.68, w: 0.52, l: 0.78, cup: 0.21, curl: 0.22, ruffle: 0.03, offset: 0.4 },
      { count: 10, radius: 0.18, y: -0.02, rotX: 1.02, w: 0.64, l: 0.92, cup: 0.17, curl: 0.32, ruffle: 0.038, offset: 0.85 },
      { count: 8, radius: 0.20, y: -0.04, rotX: 1.28, w: 0.70, l: 0.98, cup: 0.13, curl: 0.36, ruffle: 0.042, offset: 1.25 },
    ];

    layers.forEach((L, layerIdx) => {
      const pGeo = createCurvedPetalGeometry(L.w, L.l, L.cup, L.curl, L.ruffle);
      for (let i = 0; i < L.count; i++) {
        const ang = (i / L.count) * Math.PI * 2 + L.offset + (Math.random() - 0.5) * 0.08;
        const pPivot = new THREE.Group();
        pPivot.rotation.y = ang;
        pPivot.position.set(0, L.y, 0);

        const petal = new THREE.Mesh(pGeo, flowerMaterial);
        petal.position.set(0, 0, L.radius);
        petal.rotation.x = L.rotX + (i % 2 === 0 ? 0.04 : -0.04);
        petal.castShadow = true;
        petal.receiveShadow = true;
        pPivot.add(petal);
        head.add(pPivot);

        petalBreathRefs.push({
          mesh: petal,
          baseRotX: petal.rotation.x,
          phase: layerIdx * 1.1 + i * 0.4,
        });
      }
    });

    return head;
  }

  /**
   * Adds a compound rose leaf branch (1 terminal leaflet + 2 side leaflets)
   */
  function addCompoundLeafBranch(origin, angleY, tiltDown, scale = 1.0) {
    const branch = new THREE.Group();
    branch.position.copy(origin);
    branch.rotation.y = angleY;

    const petiolePts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.18 * scale, 0.32 * scale),
      new THREE.Vector3(0, 0.12 * scale, 0.62 * scale),
    ];
    branch.add(buildStem(petiolePts, 0.014 * scale));

    const leafGeo = createCurvedLeafGeometry(0.42 * scale, 0.68 * scale, 0.22 * scale, 0.07 * scale);

    // Terminal leaflet
    const term = new THREE.Mesh(leafGeo, leafMaterial);
    term.position.copy(petiolePts[2]);
    term.rotation.x = 1.1 + tiltDown;
    term.castShadow = true;
    branch.add(term);
    leafPivotRefs.push({ pivot: term, baseRotX: term.rotation.x, leafMesh: term });

    // Side leaflet pair
    const sideGeo = createCurvedLeafGeometry(0.32 * scale, 0.52 * scale, 0.16 * scale, 0.05 * scale);
    [-1, 1].forEach((side) => {
      const sl = new THREE.Mesh(sideGeo, leafMaterial);
      sl.position.set(side * 0.05 * scale, 0.16 * scale, 0.34 * scale);
      sl.rotation.order = 'YXZ';
      sl.rotation.y = side * 1.15;
      sl.rotation.x = 1.05 + tiltDown * 0.8;
      sl.castShadow = true;
      branch.add(sl);
      leafPivotRefs.push({ pivot: sl, baseRotX: sl.rotation.x, leafMesh: sl });
    });

    plantGroup.add(branch);
  }

  function buildPlant(archetype) {
    clearPlant();
    currentArchetype = archetype === 'orchid' ? 'flower' : archetype;

    if (currentArchetype === 'flower') {
      // Main gracefully arched stem
      const mainStemPts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.08, 0.65, 0.04),
        new THREE.Vector3(0.06, 1.38, -0.02),
        new THREE.Vector3(0.0, 2.02, 0.08),
      ];
      plantGroup.add(buildStem(mainStemPts, 0.042));

      // Main Hero Blooming Flower Head tilted gently toward viewer
      const heroBloom = createRealisticFlowerHead(1.12, false);
      heroBloom.position.copy(mainStemPts[3]);
      heroBloom.rotation.x = 0.24;
      heroBloom.rotation.z = -0.08;
      plantGroup.add(heroBloom);

      // Left Secondary Side Stem + Half-Opening Coral Bud
      const budStem1 = [
        new THREE.Vector3(-0.02, 0.95, 0.02),
        new THREE.Vector3(-0.42, 1.38, 0.18),
        new THREE.Vector3(-0.62, 1.78, 0.28),
      ];
      plantGroup.add(buildStem(budStem1, 0.026));
      const sideBloom = createRealisticFlowerHead(0.56, false);
      sideBloom.position.copy(budStem1[2]);
      sideBloom.rotation.set(0.32, 0.4, 0.36);
      plantGroup.add(sideBloom);

      // Right Secondary Stem + Tight Rose Bud
      const budStem2 = [
        new THREE.Vector3(0.03, 1.12, 0.0),
        new THREE.Vector3(0.42, 1.48, -0.14),
        new THREE.Vector3(0.58, 1.82, -0.12),
      ];
      plantGroup.add(buildStem(budStem2, 0.024));
      const bud = createRealisticFlowerHead(0.55, true);
      bud.position.copy(budStem2[2]);
      bud.rotation.set(-0.18, -0.5, -0.34);
      plantGroup.add(bud);

      // Compound Serrated Foliage Branches arranged around the cane
      addCompoundLeafBranch(new THREE.Vector3(-0.04, 0.48, 0.03), 0.3, 0.14, 0.95);
      addCompoundLeafBranch(new THREE.Vector3(0.02, 0.72, 0.0), 2.35, 0.18, 0.92);
      addCompoundLeafBranch(new THREE.Vector3(-0.01, 0.98, 0.02), 4.25, 0.12, 0.88);
      addCompoundLeafBranch(new THREE.Vector3(0.03, 1.28, 0.0), 1.25, 0.16, 0.78);
      addCompoundLeafBranch(new THREE.Vector3(0.01, 1.46, 0.04), 5.3, 0.15, 0.74);

    } else if (currentArchetype === 'tropical') {
      const leafGeo = createCurvedLeafGeometry(0.95, 1.38, 0.46, 0.12);
      const angles = [0, 1.05, 2.15, 3.25, 4.35, 5.38, 0.55, 2.75];
      angles.forEach((ang, idx) => {
        const height = 0.95 + (idx % 3) * 0.42;
        const spread = 0.58 + (idx % 2) * 0.38;
        const endPt = new THREE.Vector3(Math.cos(ang) * spread, height, Math.sin(ang) * spread);
        const midPt = new THREE.Vector3(Math.cos(ang) * spread * 0.45, height * 0.68, Math.sin(ang) * spread * 0.45);
        plantGroup.add(buildStem([new THREE.Vector3(0, 0, 0), midPt, endPt], 0.032));

        const pivot = new THREE.Group();
        pivot.position.copy(endPt);
        pivot.rotation.y = -ang + Math.PI / 2;

        const leaf = new THREE.Mesh(leafGeo, leafMaterial);
        leaf.scale.setScalar(0.68 + (idx % 3) * 0.16);
        leaf.rotation.x = Math.PI * 0.34;
        leaf.castShadow = true;
        pivot.add(leaf);
        plantGroup.add(pivot);
        leafPivotRefs.push({ pivot, baseRotX: Math.PI * 0.34, leafMesh: leaf });
      });

    } else if (currentArchetype === 'succulent') {
      const innerBlade = createSucculentBladeGeo(0.24, 1.05, 0.09);
      const outerBlade = createSucculentBladeGeo(0.30, 1.32, 0.11);
      for (let ring = 0; ring < 3; ring++) {
        const count = ring === 0 ? 5 : ring === 1 ? 8 : 11;
        const geo = ring === 0 ? innerBlade : outerBlade;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + ring * 0.45;
          const pivot = new THREE.Group();
          pivot.rotation.y = ang;
          const tilt = ring === 0 ? 0.28 : ring === 1 ? 0.62 : 0.94;
          const blade = new THREE.Mesh(geo, leafMaterial);
          blade.scale.setScalar(ring === 0 ? 0.95 : ring === 1 ? 1.0 : 0.88);
          blade.rotation.x = tilt;
          blade.castShadow = true;
          pivot.add(blade);
          plantGroup.add(pivot);
          leafPivotRefs.push({ pivot, baseRotX: tilt, leafMesh: blade });
        }
      }

    } else if (currentArchetype === 'fern') {
      const leafletGeo = createCurvedLeafGeometry(0.18, 0.38, 0.12, 0.04);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const frondGroup = new THREE.Group();
        frondGroup.rotation.y = ang;
        const len = 1.35 + (i % 3) * 0.28;
        frondGroup.add(buildStem([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.45, len * 0.72, 0),
          new THREE.Vector3(1.08, len * 0.46, 0),
        ], 0.018));

        for (let s = 1; s <= 7; s++) {
          const t = s / 8;
          const leaflet = new THREE.Mesh(leafletGeo, leafMaterial);
          leaflet.scale.setScalar(1.05 - t * 0.42);
          leaflet.position.set(t * 1.02, len * (0.72 - t * 0.28), 0);
          leaflet.rotation.z = -0.75;
          leaflet.rotation.x = (s % 2 === 0 ? 1 : -1) * 0.62;
          frondGroup.add(leaflet);
        }
        plantGroup.add(frondGroup);
        leafPivotRefs.push({ pivot: frondGroup, baseRotX: 0 });
      }

    } else if (currentArchetype === 'bonsai') {
      const trunkPts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.24, 0.58, 0.12),
        new THREE.Vector3(0.26, 1.18, -0.08),
        new THREE.Vector3(0.05, 1.68, 0.05),
      ];
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3827, roughness: 0.9 });
      const trunkMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trunkPts), 24, 0.1, 12, false), trunkMat);
      trunkMesh.castShadow = true;
      plantGroup.add(trunkMesh);

      const canopyLeafGeo = createCurvedLeafGeometry(0.26, 0.34, 0.1, 0.03);
      [
        { pos: new THREE.Vector3(0.05, 1.78, 0.05), rad: 0.55 },
        { pos: new THREE.Vector3(-0.5, 1.38, 0.22), rad: 0.45 },
        { pos: new THREE.Vector3(0.52, 1.48, -0.14), rad: 0.48 },
      ].forEach((cluster) => {
        for (let k = 0; k < 22; k++) {
          const ang = Math.random() * Math.PI * 2;
          const r = Math.random() * cluster.rad;
          const lf = new THREE.Mesh(canopyLeafGeo, leafMaterial);
          lf.position.set(
            cluster.pos.x + Math.cos(ang) * r,
            cluster.pos.y + (Math.random() - 0.5) * 0.26,
            cluster.pos.z + Math.sin(ang) * r
          );
          lf.rotation.set(0.6 + Math.random() * 1.1, ang, (Math.random() - 0.5) * 0.4);
          lf.castShadow = true;
          plantGroup.add(lf);
        }
      });
    }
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

  // Default to Real Photo Mode on the pedestal; switching shows the layered 3D Flower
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

    const healthyCol = new THREE.Color(0xffffff);
    const warnCol = new THREE.Color(0xf2c86b);
    const critCol = new THREE.Color(0xc96a48);

    const targetTint = healthyCol.clone();
    if (health < 55) targetTint.lerpColors(critCol, warnCol, Math.max(0, health / 55));
    else targetTint.lerpColors(warnCol, healthyCol, (health - 55) / 45);
    leafMaterial.color.copy(targetTint);

    // Droop factor for leaves & petals when dehydrated
    const droop = Math.max(0, (65 - Math.min(health, water + 20)) / 130);
    leafPivotRefs.forEach((ref) => {
      if (ref.leafMesh && ref.baseRotX !== undefined) {
        ref.leafMesh.rotation.x = ref.baseRotX + droop * 0.42;
      }
    });

    sunLight.intensity = 0.85 + (sun / 100) * 2.55;
    pMat.opacity = 0.28 + (humidity / 100) * 0.56;
    pMat.color.copy(health >= 70 ? new THREE.Color(0xffcf70) : new THREE.Color(0xff5e3a));
    ringMat1.color.copy(health >= 70 ? new THREE.Color(0xff9f2e) : health >= 45 ? new THREE.Color(0xffaa2b) : new THREE.Color(0xff4757));
  }

  buildPlant('flower');
  applyStateVisuals();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Gentle organic breeze sway
    plantGroup.rotation.y = Math.sin(t * 0.42) * 0.045;
    plantGroup.rotation.z = Math.sin(t * 0.72) * 0.016;
    plantGroup.position.y = 0.94 + Math.sin(t * 1.1) * 0.012;

    // Subtle flower petal breathing
    for (let i = 0; i < petalBreathRefs.length; i++) {
      const ref = petalBreathRefs[i];
      ref.mesh.rotation.x = ref.baseRotX + Math.sin(t * 0.95 + ref.phase) * 0.018;
    }

    holoRing1.rotation.z = t * 0.18;
    holoRing2.rotation.z = -t * 0.12;

    const pos = pGeo.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3 + 1] += 0.0028 + (currentState.humidity / 100) * 0.0038;
      if (pos[i * 3 + 1] > 4.6) pos[i * 3 + 1] = 0.15;
    }
    pGeo.attributes.position.needsUpdate = true;

    if (performance.now() < scanActiveUntil) {
      scanRingMat.opacity = 0.88;
      scanRing.position.y = 1.6 + Math.sin(t * 6.5) * 1.25;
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
