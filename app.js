/**
 * Your Planty — Main Application Controller
 * Real plant photography, xAI Grok Vision API, MobileNetV2 (~1.97M params) camera,
 * High-Temperature Solar UI, and 40+ language Talking AI.
 */
(function () {
  let currentPlant = window.FloraEngine.SPECIMENS[0];
  let uploadedImageDataUrl = null;
  let uploadedFileName = '';
  let cameraStream = null;
  let cameraFacing = 'environment';
  let liveDetectTimer = null;

  // DOM References
  const langSelect = document.getElementById('language-select');
  const voiceToggle = document.getElementById('voice-global-toggle');
  const voiceIconOn = document.getElementById('voice-icon-on');
  const voiceIconOff = document.getElementById('voice-icon-off');

  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const uploadPrompt = document.getElementById('upload-prompt');
  const previewWrap = document.getElementById('preview-wrap');
  const previewImg = document.getElementById('preview-img');
  const scanLaser = document.getElementById('scan-laser');
  const analyzeBtn = document.getElementById('analyze-btn');
  const clearImgBtn = document.getElementById('clear-img-btn');
  const rescanBtn = document.getElementById('rescan-btn');
  const demoGrid = document.getElementById('demo-chips');

  const simSun = document.getElementById('sim-sun');
  const simWater = document.getElementById('sim-water');
  const simHumidity = document.getElementById('sim-humidity');
  const autoRotateBtn = document.getElementById('auto-rotate-btn');

  const globalSearchInput = document.getElementById('global-plant-search');
  const globalSearchBtn = document.getElementById('global-search-btn');

  const leftSidebar = document.getElementById('left-sidebar');
  const rightSidebar = document.getElementById('detail-drawer');
  const toggleLeftBtn = document.getElementById('toggle-left-btn');
  const toggleRightBtn = document.getElementById('toggle-right-btn');

  const plantRealPhoto = document.getElementById('plant-real-photo');
  const photoLoading = document.getElementById('photo-loading');
  const photoSourceTag = document.getElementById('photo-source-tag');
  const centerStage = document.getElementById('center-plant-stage');
  const stageFrame = document.getElementById('stage-frame');
  const stageRealPhoto = document.getElementById('stage-real-photo');
  const stagePhotoLoading = document.getElementById('stage-photo-loading');
  const stageScanLaser = document.getElementById('stage-scan-laser');
  const stageSourceBadge = document.getElementById('stage-source-badge');
  const stageHealthBadge = document.getElementById('stage-health-badge');
  const stageCommonName = document.getElementById('stage-common-name');
  const stageSciName = document.getElementById('stage-sci-name');
  const stageModeSwitch = document.getElementById('stage-mode-switch');
  const returnPhotoBtn = document.getElementById('return-photo-btn');
  const installModal = document.getElementById('install-modal');
  let activeDisplayMode = 'photo';
  const neuralMatchCard = document.getElementById('neural-match-card');
  const neuralPredContainer = document.getElementById('neural-predictions');

  const cameraModal = document.getElementById('camera-modal');
  const cameraVideo = document.getElementById('camera-video');
  const cameraModelStatus = document.getElementById('camera-model-status');
  const cameraLiveReadout = document.getElementById('camera-live-readout');

  const settingsModal = document.getElementById('settings-modal');
  const grokKeyInput = document.getElementById('grok-key-input');
  const grokModelInput = document.getElementById('grok-model-input');
  const grokProxyInput = document.getElementById('grok-proxy-input');
  const engineModePill = document.getElementById('engine-mode-pill');

  // 1. Language Selector (40+ Languages)
  window.FloraI18n.populateLanguageSelector(langSelect);
  langSelect.addEventListener('change', async () => {
    const lang = window.FloraI18n.setLanguage(langSelect.value);
    if (lang.short !== 'en') {
      await translateDisplayedPlant(lang.short);
    } else {
      renderPlantReport(currentPlant, false);
    }
  });

  // 2. Tabs Navigation
  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.toggle('active', c.id === `tab-${tabName}`));
  }
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  let activePhotoToken = 0;

  function applyStagePhoto(url, sourceLabel, fallbackUrl = null, candidates = null) {
    const queue = [];
    const seen = new Set();
    const push = (u, src) => {
      if (!u || seen.has(u)) return;
      seen.add(u);
      queue.push({ url: u, source: src || sourceLabel || 'Real Photo' });
    };
    if (Array.isArray(candidates) && candidates.length) {
      candidates.forEach((c) => push(c.url, c.source));
    }
    push(url, sourceLabel);
    push(fallbackUrl, sourceLabel);

    if (!queue.length) {
      plantRealPhoto.removeAttribute('src');
      stageRealPhoto.removeAttribute('src');
      photoSourceTag.textContent = 'No Photo Found';
      stageSourceBadge.textContent = 'No Photo Found';
      photoLoading.classList.add('hidden');
      stagePhotoLoading.classList.add('hidden');
      return;
    }

    const token = ++activePhotoToken;
    let idx = 0;

    function tryIndex() {
      if (token !== activePhotoToken) return;
      if (idx >= queue.length) {
        plantRealPhoto.removeAttribute('src');
        stageRealPhoto.removeAttribute('src');
        photoSourceTag.textContent = 'Photo Unavailable';
        stageSourceBadge.textContent = 'Photo Unavailable';
        photoLoading.classList.add('hidden');
        stagePhotoLoading.classList.add('hidden');
        return;
      }
      const item = queue[idx];
      photoSourceTag.textContent = item.source;
      stageSourceBadge.textContent = item.source;

      const handleError = () => {
        if (token !== activePhotoToken) return;
        idx++;
        tryIndex();
      };
      const handleLoad = () => {
        if (token !== activePhotoToken) return;
        photoLoading.classList.add('hidden');
        stagePhotoLoading.classList.add('hidden');
      };

      stageRealPhoto.onerror = handleError;
      stageRealPhoto.onload = handleLoad;
      plantRealPhoto.onerror = null;
      plantRealPhoto.onload = null;

      stageRealPhoto.src = item.url;
      plantRealPhoto.src = item.url;
    }

    tryIndex();
  }

  // 3. Real Plant Photo Loader (updates both right card AND center pedestal stage)
  async function loadRealPhotoForPlant(plant) {
    if (plant.uploadedPhoto) {
      applyStagePhoto(plant.uploadedPhoto, plant.photoSource || 'Captured Specimen');
      return;
    }

    if (plant.photoCandidates && plant.photoCandidates.length) {
      applyStagePhoto(plant.thumbnailUrl, plant.photoSource || 'Real Photo', plant.fallbackThumbnailUrl, plant.photoCandidates);
      return;
    }

    if (plant.thumbnailUrl) {
      applyStagePhoto(plant.thumbnailUrl, plant.photoSource || 'Real Photo', plant.fallbackThumbnailUrl);
      return;
    }

    // Clear previous plant's image immediately so stale photos never linger!
    const requestToken = ++activePhotoToken;
    plantRealPhoto.removeAttribute('src');
    stageRealPhoto.removeAttribute('src');
    photoSourceTag.textContent = 'Searching photos...';
    stageSourceBadge.textContent = 'Searching photos...';
    photoLoading.classList.remove('hidden');
    stagePhotoLoading.classList.remove('hidden');

    const fetched = await window.FloraEngine.fetchRealPlantImage(
      plant.scientificName,
      plant.commonName,
      plant.rawQuery || ''
    );
    if (requestToken !== activePhotoToken) return;

    if (currentPlant.commonName === plant.commonName && fetched?.url) {
      plant.thumbnailUrl = fetched.url;
      plant.fallbackThumbnailUrl = fetched.fallbackUrl || null;
      plant.photoCandidates = fetched.candidates || null;
      plant.photoSource = fetched.source;
      applyStagePhoto(fetched.url, fetched.source, fetched.fallbackUrl, fetched.candidates);
    } else if (currentPlant.commonName === plant.commonName) {
      photoLoading.classList.add('hidden');
      stagePhotoLoading.classList.add('hidden');
      photoSourceTag.textContent = 'No Photo Found';
      stageSourceBadge.textContent = 'No Photo Found';
    }
  }

  // 4. Render Full Plant Report
  function renderPlantReport(plant, speakNow = false) {
    currentPlant = plant;

    document.getElementById('plant-common-name').textContent = plant.commonName;
    document.getElementById('plant-sci-name').textContent = `${plant.scientificName} • ${plant.family}`;
    document.getElementById('plant-origin').textContent = plant.origin;
    document.getElementById('plant-condition-detail').textContent = plant.conditionDetail;
    document.getElementById('plant-description').textContent = plant.description;

    const score = Math.max(0, Math.min(100, plant.healthScore ?? 88));
    document.getElementById('health-score').textContent = score;
    const ring = document.getElementById('health-ring-progress');
    ring.style.strokeDashoffset = 264 - (score / 100) * 264;
    ring.style.stroke = score >= 75 ? '#8be04e' : score >= 50 ? '#ff9f2e' : '#ff4757';

    const badge = document.getElementById('condition-badge');
    badge.textContent = plant.conditionTitle;
    badge.className = `health-pill-overlay ${plant.conditionStatus || 'healthy'}`;

    // Sync center pedestal stage caption & health badge
    stageCommonName.textContent = plant.commonName;
    stageSciName.textContent = plant.scientificName;
    stageHealthBadge.textContent = `${score}% Health`;
    stageHealthBadge.className = `stage-health-badge ${plant.conditionStatus || 'healthy'}`;

    document.getElementById('telemetry-text').textContent =
      `Health ${score}% • ${plant.family || 'Plantae'}`;

    // Safety & Care
    const safetyBanner = document.getElementById('safety-banner');
    const isSafe = Boolean(plant.safety?.safe);
    safetyBanner.className = `card max-card safety-banner ${isSafe ? 'safe' : ''}`;
    document.getElementById('safety-badge').textContent = isSafe ? 'SAFE' : 'CAUTION';
    document.getElementById('safety-title').textContent = plant.safety?.title || 'Verify Safety';
    document.getElementById('safety-detail').textContent = plant.safety?.detail || '';

    document.getElementById('care-water').textContent = plant.water;
    document.getElementById('care-light').textContent = plant.light;
    document.getElementById('care-soil').textContent = plant.soil;
    document.getElementById('care-temp').textContent = plant.temp;

    const list = document.getElementById('nurture-steps');
    list.innerHTML = '';
    (plant.nurtureSteps || []).forEach((step) => {
      const li = document.createElement('li');
      li.textContent = step;
      list.appendChild(li);
    });

    // Neural Match Chips (when local MobileNetV2 ran)
    if (plant.neuralPreds && plant.neuralPreds.length) {
      neuralMatchCard.style.display = 'block';
      neuralPredContainer.innerHTML = '';
      plant.neuralPreds.forEach((pred) => {
        const btn = document.createElement('button');
        btn.className = 'neural-chip';
        btn.innerHTML = `<span>${pred.label}</span><strong>${pred.confidence}%</strong>`;
        btn.addEventListener('click', () => lookupAndDisplay(pred.label));
        neuralPredContainer.appendChild(btn);
      });
    } else {
      neuralMatchCard.style.display = 'none';
    }

    // Load real photo for this plant
    loadRealPhotoForPlant(plant);

    // Keep real photo visible on the pedestal when loading any plant
    if (plant.uploadedPhoto || plant.thumbnailUrl) {
      setCenterDisplayMode('photo');
    }
    const rawArch = plant.archetype || 'flower';
    const arch = rawArch === 'orchid' ? 'flower' : rawArch;
    document.querySelectorAll('.arch-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.arch === arch);
    });
    window.Flora3D.setPlantState({ archetype: arch, health: score });

    if (speakNow) speakCurrentReport();
  }

  async function translateDisplayedPlant(targetShort) {
    if (targetShort === 'en') return;
    const t = window.FloraI18n.translateText;
    const [condTitle, condDetail, origin, desc, safetyTitle, safetyDetail, water, light, soil, temp] = await Promise.all([
      t(currentPlant.conditionTitle, targetShort),
      t(currentPlant.conditionDetail, targetShort),
      t(currentPlant.origin, targetShort),
      t(currentPlant.description, targetShort),
      t(currentPlant.safety?.title || '', targetShort),
      t(currentPlant.safety?.detail || '', targetShort),
      t(currentPlant.water, targetShort),
      t(currentPlant.light, targetShort),
      t(currentPlant.soil, targetShort),
      t(currentPlant.temp, targetShort),
    ]);
    document.getElementById('condition-badge').textContent = condTitle;
    document.getElementById('plant-condition-detail').textContent = condDetail;
    document.getElementById('plant-origin').textContent = origin;
    document.getElementById('plant-description').textContent = desc;
    document.getElementById('safety-title').textContent = safetyTitle;
    document.getElementById('safety-detail').textContent = safetyDetail;
    document.getElementById('care-water').textContent = water;
    document.getElementById('care-light').textContent = light;
    document.getElementById('care-soil').textContent = soil;
    document.getElementById('care-temp').textContent = temp;
  }

  async function speakCurrentReport() {
    const lang = window.FloraI18n.getLanguage();
    const cond = document.getElementById('condition-badge').textContent;
    const origin = document.getElementById('plant-origin').textContent;
    const detail = document.getElementById('plant-condition-detail').textContent;
    const water = document.getElementById('care-water').textContent;
    const safety = document.getElementById('safety-title').textContent;

    let speech = `${currentPlant.commonName}. Status: ${cond}. Origin: ${origin}. ${detail} Safety: ${safety}. Watering: ${water}`;
    if (lang.short !== 'en') {
      speech = await window.FloraI18n.translateText(speech, lang.short);
    }
    window.FloraVoice.speak(speech, lang.code);
  }

  document.getElementById('speak-report-btn').addEventListener('click', speakCurrentReport);
  document.getElementById('stop-voice-btn')?.addEventListener('click', () => window.FloraVoice.stopSpeaking());

  // 5. Demo Specimen Tiles with Real Photographs
  window.FloraEngine.SPECIMENS.forEach(async (spec) => {
    const tile = document.createElement('button');
    tile.className = 'demo-tile';
    const img = document.createElement('img');
    img.alt = spec.commonName;
    const label = document.createElement('span');
    label.textContent = spec.commonName;
    tile.appendChild(img);
    tile.appendChild(label);
    tile.addEventListener('click', async () => {
      window.Flora3D.triggerScanSweep(1400);
      rightSidebar.classList.remove('collapsed');
      toggleRightBtn.classList.add('active');
      switchTab('diagnosis');
      renderPlantReport(spec, false);
      const lang = window.FloraI18n.getLanguage();
      if (lang.short !== 'en') await translateDisplayedPlant(lang.short);
      speakCurrentReport();
    });
    demoGrid.appendChild(tile);

    // Fetch real photo asynchronously for every demo tile
    const fetched = await window.FloraEngine.fetchRealPlantImage(spec.scientificName, spec.commonName);
    if (fetched?.url) {
      spec.thumbnailUrl = fetched.url;
      spec.fallbackThumbnailUrl = fetched.fallbackUrl || null;
      spec.photoCandidates = fetched.candidates || null;
      spec.photoSource = fetched.source;
      const tileQueue = fetched.candidates?.length ? fetched.candidates.map((c) => c.url) : [fetched.url, fetched.fallbackUrl].filter(Boolean);
      let tileIdx = 0;
      img.onerror = () => {
        tileIdx++;
        if (tileIdx < tileQueue.length) img.src = tileQueue[tileIdx];
      };
      img.src = tileQueue[0];
      if (currentPlant.id === spec.id && !currentPlant.uploadedPhoto) {
        applyStagePhoto(fetched.url, fetched.source, fetched.fallbackUrl, fetched.candidates);
      }
    }
  });

  // 6. Photo Upload & Drag-Drop
  function loadPreviewFile(file) {
    if (!file) return;
    uploadedFileName = file.name || '';
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedImageDataUrl = e.target.result;
      previewImg.src = uploadedImageDataUrl;
      uploadPrompt.classList.add('hidden');
      previewWrap.classList.remove('hidden');
      analyzeBtn.disabled = false;
    };
    reader.readAsDataURL(file);
  }

  dropzone.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    fileInput.click();
  });
  fileInput.addEventListener('change', () => loadPreviewFile(fileInput.files[0]));
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    loadPreviewFile(e.dataTransfer.files[0]);
  });

  clearImgBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    uploadedImageDataUrl = null;
    previewImg.src = '';
    previewWrap.classList.add('hidden');
    uploadPrompt.classList.remove('hidden');
    analyzeBtn.disabled = true;
  });

  async function runPhotoDiagnosis() {
    if (!uploadedImageDataUrl) return;
    scanLaser.classList.remove('hidden');
    stageScanLaser.classList.remove('hidden');
    window.Flora3D.triggerScanSweep(2400);
    analyzeBtn.disabled = true;
    const origText = analyzeBtn.textContent;
    analyzeBtn.textContent = 'Analyzing...';

    try {
      const lang = window.FloraI18n.getLanguage();
      const result = await window.FloraEngine.diagnosePhoto(uploadedImageDataUrl, lang.name, uploadedFileName);
      rightSidebar.classList.remove('collapsed');
      toggleRightBtn.classList.add('active');
      switchTab('diagnosis');
      renderPlantReport(result, false);
      if (lang.short !== 'en' && !window.FloraEngine.getGrokKey()) {
        await translateDisplayedPlant(lang.short);
      }
      speakCurrentReport();
    } finally {
      scanLaser.classList.add('hidden');
      stageScanLaser.classList.add('hidden');
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = origText;
    }
  }

  analyzeBtn.addEventListener('click', runPhotoDiagnosis);
  rescanBtn.addEventListener('click', (e) => { e.stopPropagation(); runPhotoDiagnosis(); });

  // 7. Live Neural Camera (MobileNetV2 ~1.97M params + Flip + High-Res Capture)
  async function startCameraStream() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
    } catch {
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch {
        cameraLiveReadout.textContent = 'Camera permission denied or unavailable. Use Photo Upload instead.';
        return;
      }
    }
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play().catch(() => {});
    startLiveNeuralLoop();
  }

  async function startLiveNeuralLoop() {
    clearInterval(liveDetectTimer);
    cameraModelStatus.textContent = window.FloraEngine.getGrokKey()
      ? `${engineModePill.textContent} + MobileNetV2 (~1.97M params)`
      : 'Loading MobileNetV2 (~1.97M params)...';

    const model = await window.FloraEngine.loadNeuralModel((msg) => {
      cameraModelStatus.textContent = msg;
    });
    if (!model) return;

    liveDetectTimer = setInterval(async () => {
      if (cameraModal.classList.contains('hidden') || !cameraVideo.videoWidth) return;
      const preds = await window.FloraEngine.classifyWithNeuralNet(cameraVideo, 2);
      if (preds.length) {
        cameraLiveReadout.textContent = preds.map((p) => `${p.label} (${p.confidence}%)`).join('  |  ');
      }
    }, 1200);
  }

  function openCamera() {
    cameraModal.classList.remove('hidden');
    startCameraStream();
  }

  function stopCamera() {
    clearInterval(liveDetectTimer);
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    cameraModal.classList.add('hidden');
  }

  document.getElementById('camera-btn').addEventListener('click', openCamera);
  document.getElementById('dock-camera-btn').addEventListener('click', openCamera);
  document.getElementById('close-camera-btn').addEventListener('click', stopCamera);
  document.getElementById('flip-camera-btn').addEventListener('click', () => {
    cameraFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    startCameraStream();
  });

  document.getElementById('capture-photo-btn').addEventListener('click', () => {
    const srcW = cameraVideo.videoWidth || 640;
    const srcH = cameraVideo.videoHeight || 480;
    const scale = Math.min(1, 1280 / Math.max(srcW, srcH));
    const c = document.createElement('canvas');
    c.width = Math.round(srcW * scale);
    c.height = Math.round(srcH * scale);
    c.getContext('2d').drawImage(cameraVideo, 0, 0, c.width, c.height);

    uploadedImageDataUrl = c.toDataURL('image/jpeg', 0.92);
    uploadedFileName = 'camera-capture.jpg';
    previewImg.src = uploadedImageDataUrl;
    uploadPrompt.classList.add('hidden');
    previewWrap.classList.remove('hidden');
    analyzeBtn.disabled = false;
    stopCamera();
    runPhotoDiagnosis();
  });

  // 8. Global Plant Search
  async function lookupAndDisplay(query) {
    const q = (query || '').trim();
    if (!q) return;
    globalSearchBtn.textContent = '...';
    window.Flora3D.triggerScanSweep(1600);
    try {
      const lang = window.FloraI18n.getLanguage();
      const result = await window.FloraEngine.lookupAnyPlant(q, lang.name);
      if (result) {
        rightSidebar.classList.remove('collapsed');
        toggleRightBtn.classList.add('active');
        switchTab('diagnosis');
        renderPlantReport(result, false);
        if (window.innerWidth <= 1080) {
          centerStage.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (lang.short !== 'en' && !window.FloraEngine.getGrokKey()) {
          await translateDisplayedPlant(lang.short);
        }
        speakCurrentReport();
      }
    } finally {
      globalSearchBtn.textContent = 'Search';
    }
  }

  globalSearchBtn.addEventListener('click', () => lookupAndDisplay(globalSearchInput.value));
  globalSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') lookupAndDisplay(globalSearchInput.value);
  });

  // 9. 3D Lab Controls & Sidebar Toggles
  function syncEnvSliders() {
    document.getElementById('val-sun').textContent = `${simSun.value}%`;
    document.getElementById('val-water').textContent = `${simWater.value}%`;
    document.getElementById('val-humidity').textContent = `${simHumidity.value}%`;
    window.Flora3D.setPlantState({
      sun: Number(simSun.value),
      water: Number(simWater.value),
      humidity: Number(simHumidity.value),
    });
    // Live lighting/moisture filter on the real plant photo on the pedestal
    const brightness = (0.72 + (Number(simSun.value) / 100) * 0.42).toFixed(2);
    const saturate = (0.65 + (Number(simWater.value) / 100) * 0.55).toFixed(2);
    stageRealPhoto.style.filter = `brightness(${brightness}) saturate(${saturate})`;
  }
  [simSun, simWater, simHumidity].forEach((s) => s.addEventListener('input', syncEnvSliders));

  // Real Photo vs 3D Flower Model Toggle
  function setCenterDisplayMode(mode) {
    activeDisplayMode = mode === 'model' ? 'model' : 'photo';
    window.Flora3D.setDisplayMode(activeDisplayMode);
    centerStage.classList.toggle('model-only', activeDisplayMode === 'model');
    stageModeSwitch.textContent = activeDisplayMode === 'photo' ? '3D Flower' : 'Real Photo';
    returnPhotoBtn?.classList.toggle('hidden', activeDisplayMode !== 'model');
    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === activeDisplayMode);
    });
  }
  document.querySelectorAll('.mode-btn').forEach((b) => {
    b.addEventListener('click', () => setCenterDisplayMode(b.dataset.mode));
  });
  stageModeSwitch.addEventListener('click', () => {
    setCenterDisplayMode(activeDisplayMode === 'photo' ? 'model' : 'photo');
  });
  returnPhotoBtn?.addEventListener('click', () => setCenterDisplayMode('photo'));

  // Subtle Interactive 3D Parallax Tilt on Center Real Plant Photo
  centerStage.addEventListener('mousemove', (e) => {
    if (activeDisplayMode !== 'photo') return;
    const rect = stageFrame.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.8);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.8);
    const rx = Math.max(-8, Math.min(8, -dy * 9));
    const ry = Math.max(-10, Math.min(10, dx * 11));
    stageFrame.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  centerStage.addEventListener('mouseleave', () => {
    stageFrame.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  autoRotateBtn.addEventListener('click', () => {
    autoRotateBtn.classList.toggle('active');
    window.Flora3D.setAutoRotate(autoRotateBtn.classList.contains('active'));
  });

  document.querySelectorAll('.arch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.arch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      window.Flora3D.setPlantState({ archetype: btn.dataset.arch });
      setCenterDisplayMode('model');
    });
  });

  toggleLeftBtn.addEventListener('click', () => {
    const isCollapsed = leftSidebar.classList.toggle('collapsed');
    toggleLeftBtn.classList.toggle('active', !isCollapsed);
    centerStage.classList.toggle('left-collapsed', isCollapsed);
  });
  toggleRightBtn.addEventListener('click', () => {
    const isCollapsed = rightSidebar.classList.toggle('collapsed');
    toggleRightBtn.classList.toggle('active', !isCollapsed);
    centerStage.classList.toggle('right-collapsed', isCollapsed);
  });
  document.getElementById('dock-talk-btn').addEventListener('click', () => {
    rightSidebar.classList.remove('collapsed');
    toggleRightBtn.classList.add('active');
    switchTab('talk');
  });

  // 10. Talking AI Chat & Voice Controls
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');

  function appendChatMsg(text, sender) {
    const row = document.createElement('div');
    row.className = `chat-msg ${sender}`;
    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;
    row.appendChild(bubble);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  async function sendChatQuery(textOverride = null) {
    const text = (textOverride ?? chatInput.value).trim();
    if (!text) return;
    chatInput.value = '';
    appendChatMsg(text, 'user');

    const lang = window.FloraI18n.getLanguage();
    let reply = await window.FloraEngine.askBotanist(text, currentPlant, lang.name);
    if (lang.short !== 'en' && !window.FloraEngine.getGrokKey()) {
      reply = await window.FloraI18n.translateText(reply, lang.short);
    }
    appendChatMsg(reply, 'ai');
    window.FloraVoice.speak(reply, lang.code);
  }

  document.getElementById('send-chat-btn').addEventListener('click', () => sendChatQuery());
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatQuery();
  });

  document.getElementById('mic-btn').addEventListener('click', () => {
    const lang = window.FloraI18n.getLanguage();
    window.FloraVoice.startListening(
      lang.code,
      (transcript) => sendChatQuery(transcript),
      (err) => appendChatMsg(err, 'ai')
    );
  });

  voiceToggle.addEventListener('click', () => {
    const next = !window.FloraVoice.isEnabled();
    window.FloraVoice.setEnabled(next);
    voiceToggle.classList.toggle('active', next);
    voiceIconOn.classList.toggle('hidden', !next);
    voiceIconOff.classList.toggle('hidden', next);
  });

  // 11. Multi-Provider AI Settings Modal (Gemini Free / OpenRouter Free / Grok)
  function updateEnginePill() {
    const prov = window.FloraEngine.detectProvider();
    if (prov === 'gemini') engineModePill.textContent = 'Gemini Free Active';
    else if (prov === 'openrouter') engineModePill.textContent = 'OpenRouter Free Active';
    else if (prov === 'grok') engineModePill.textContent = 'Grok Vision Active';
    else engineModePill.textContent = 'MobileNetV2 ~1.97M';
  }

  document.getElementById('open-settings-btn').addEventListener('click', () => {
    grokKeyInput.value = window.FloraEngine.getGrokKey();
    grokModelInput.value = window.FloraEngine.getGrokModel();
    if (grokProxyInput) grokProxyInput.value = window.FloraEngine.getApiProxyUrl();
    document.getElementById('settings-status').textContent = '';
    settingsModal.classList.remove('hidden');
  });
  document.getElementById('close-settings-btn').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });
  document.getElementById('save-settings-btn').addEventListener('click', () => {
    window.FloraEngine.setGrokKey(grokKeyInput.value);
    window.FloraEngine.setGrokModel(grokModelInput.value);
    if (grokProxyInput) window.FloraEngine.setApiProxyUrl(grokProxyInput.value);
    updateEnginePill();
    document.getElementById('settings-status').textContent = 'Saved. Tap "Test Key" to verify connectivity.';
  });
  document.getElementById('test-grok-btn')?.addEventListener('click', async () => {
    window.FloraEngine.setGrokKey(grokKeyInput.value);
    window.FloraEngine.setGrokModel(grokModelInput.value);
    if (grokProxyInput) window.FloraEngine.setApiProxyUrl(grokProxyInput.value);
    updateEnginePill();
    const status = document.getElementById('settings-status');
    status.textContent = 'Testing AI API connection...';
    const res = await window.FloraEngine.testGrokConnection();
    status.style.color = res.ok ? '#8be04e' : '#ff5e3a';
    status.textContent = res.message;
  });
  document.getElementById('clear-settings-btn').addEventListener('click', () => {
    grokKeyInput.value = '';
    if (grokProxyInput) grokProxyInput.value = '';
    window.FloraEngine.setGrokKey('');
    window.FloraEngine.setApiProxyUrl('');
    updateEnginePill();
    const status = document.getElementById('settings-status');
    status.style.color = '#8be04e';
    status.textContent = 'Cleared. Using local MobileNetV2 (~1.97M params) + 7-tier plant photo lookup.';
  });

  // 12. PWA Registration & Install App Button (Hide inside native Android APK)
  const isNativeApp = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  const installBtn = document.getElementById('install-app-btn');
  if (isNativeApp && installBtn) {
    installBtn.classList.add('hidden');
  }
  if (!isNativeApp && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.textContent = 'Install App';
  });
  installBtn?.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    } else {
      installModal.classList.remove('hidden');
    }
  });
  document.getElementById('close-install-btn')?.addEventListener('click', () => {
    installModal.classList.add('hidden');
  });

  // Boot
  updateEnginePill();
  renderPlantReport(currentPlant, false);
})();
