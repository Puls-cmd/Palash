/**
 * Your Planty — Ultra-Light 2D Main Controller
 * Built for instant launch and silky-smooth performance on low-budget phones.
 * Zero 3D/WebGL overhead · Auto-compressed photo AI · 7-tier real plant photos · 42-language voice.
 */
(function () {
  let currentPlant = window.FloraEngine.SPECIMENS[0];
  let uploadedImageDataUrl = null;
  let uploadedFileName = '';
  let cameraStream = null;
  let cameraFacing = 'environment';
  let activePhotoToken = 0;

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
  const scanBar = document.getElementById('scan-bar');
  const stageScanBar = document.getElementById('stage-scan-bar');
  const analyzeBtn = document.getElementById('analyze-btn');
  const clearImgBtn = document.getElementById('clear-img-btn');
  const rescanBtn = document.getElementById('rescan-btn');
  const scanStatusNote = document.getElementById('scan-status-note');
  const demoGrid = document.getElementById('demo-chips');

  const simSun = document.getElementById('sim-sun');
  const simWater = document.getElementById('sim-water');
  const globalSearchInput = document.getElementById('global-plant-search');
  const globalSearchBtn = document.getElementById('global-search-btn');
  const googleWebSearchBtn = document.getElementById('google-web-search-btn');

  const stageRealPhoto = document.getElementById('stage-real-photo');
  const stagePhotoLoading = document.getElementById('stage-photo-loading');
  const stageSourceBadge = document.getElementById('stage-source-badge');

  const apiAlertCard = document.getElementById('api-alert-card');
  const apiAlertTitle = document.getElementById('api-alert-title');
  const apiAlertDetail = document.getElementById('api-alert-detail');

  const cameraModal = document.getElementById('camera-modal');
  const cameraVideo = document.getElementById('camera-video');
  const cameraLiveReadout = document.getElementById('camera-live-readout');

  const onlineStatusPill = document.getElementById('online-status-pill');
  const onlineStatusText = document.getElementById('online-status-text');
  const researchStatusMeta = document.getElementById('research-status-meta');
  const googleModeBadge = document.getElementById('google-mode-badge');
  const resGoogleQueries = document.getElementById('res-google-queries');
  const resGoogleSummary = document.getElementById('res-google-summary');
  const resGoogleImagesStrip = document.getElementById('res-google-images-strip');
  const resGoogleList = document.getElementById('res-google-list');
  const resGoogleWebBtn = document.getElementById('res-google-web-btn');
  const resGoogleImgBtn = document.getElementById('res-google-img-btn');
  const resGoogleLensBtn = document.getElementById('res-google-lens-btn');

  const overviewGoogleMode = document.getElementById('overview-google-mode');
  const overviewGoogleQueries = document.getElementById('overview-google-queries');
  const overviewGoogleSummary = document.getElementById('overview-google-summary');
  const overviewGoogleImagesStrip = document.getElementById('overview-google-images-strip');
  const overviewGoogleList = document.getElementById('overview-google-list');
  const overviewGoogleExternal = document.getElementById('overview-google-external');
  const seeAllGoogleBtn = document.getElementById('see-all-google-btn');

  const photoLightboxModal = document.getElementById('photo-lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxUseBtn = document.getElementById('lightbox-use-btn');
  let activeLightboxPhoto = null;

  const lensModal = document.getElementById('lens-modal');
  const lensPreviewBox = document.getElementById('lens-preview-box');
  const lensPreviewImg = document.getElementById('lens-preview-img');
  const lensStatusText = document.getElementById('lens-status-text');
  const lensShareBtn = document.getElementById('lens-share-btn');
  const lensDownloadLink = document.getElementById('lens-download-link');
  const lensResultInput = document.getElementById('lens-result-input');
  let pendingLensAfterUpload = false;
  const resGbifCount = document.getElementById('res-gbif-count');
  const resInatCount = document.getElementById('res-inat-count');
  const resConservation = document.getElementById('res-conservation');
  const resRank = document.getElementById('res-rank');
  const resTaxonomy = document.getElementById('res-taxonomy');
  const resCountries = document.getElementById('res-countries');
  const resSightingsList = document.getElementById('res-sightings-list');
  const resPapersList = document.getElementById('res-papers-list');
  const resSourcesLinks = document.getElementById('res-sources-links');

  function updateOnlineBadge() {
    const online = navigator.onLine;
    if (onlineStatusPill) onlineStatusPill.classList.toggle('offline', !online);
    if (onlineStatusText) onlineStatusText.textContent = online ? 'Live Net' : 'Offline';
  }
  window.addEventListener('online', updateOnlineBadge);
  window.addEventListener('offline', updateOnlineBadge);
  updateOnlineBadge();

  function syncGoogleQuickLinks(query) {
    const urls = window.FloraEngine.buildGoogleUrls(query);
    if (overviewGoogleExternal) overviewGoogleExternal.href = urls.web;
    if (resGoogleWebBtn) resGoogleWebBtn.href = urls.web;
    if (resGoogleImgBtn) resGoogleImgBtn.href = urls.images;
    if (resGoogleLensBtn) resGoogleLensBtn.href = urls.lens;
  }

  function openPhotoLightbox(photo) {
    if (!photoLightboxModal || !lightboxImg || !photo?.url) return;
    activeLightboxPhoto = photo;
    lightboxImg.src = photo.fullUrl || photo.url;
    if (lightboxCaption) lightboxCaption.textContent = `${photo.title || 'Plant Photo'} — ${photo.source || 'Photo'}`;
    photoLightboxModal.classList.remove('hidden');
  }

  document.getElementById('close-lightbox-btn')?.addEventListener('click', () => {
    photoLightboxModal?.classList.add('hidden');
  });
  photoLightboxModal?.addEventListener('click', (e) => {
    if (e.target === photoLightboxModal) photoLightboxModal.classList.add('hidden');
  });
  lightboxUseBtn?.addEventListener('click', () => {
    if (activeLightboxPhoto) {
      const targetUrl = activeLightboxPhoto.fullUrl || activeLightboxPhoto.url;
      currentPlant.thumbnailUrl = targetUrl;
      currentPlant.photoSource = activeLightboxPhoto.source || 'Google Images';
      applyStagePhoto(targetUrl, activeLightboxPhoto.source || 'Google Images', activeLightboxPhoto.url);
    }
    photoLightboxModal?.classList.add('hidden');
  });
  seeAllGoogleBtn?.addEventListener('click', () => {
    switchTab('research');
    document.getElementById('google-results-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function renderGoogleCardSection(els, data, maxResults = 8) {
    if (!els.list) return;
    const modeLabel = data?.searchEngineMode || 'Google';
    if (els.badge) els.badge.textContent = modeLabel;

    if (els.queries) {
      els.queries.innerHTML = '';
      const qList = Array.isArray(data?.googleQueries) ? data.googleQueries : [];
      if (qList.length) {
        qList.slice(0, 4).forEach((qt) => {
          const span = document.createElement('span');
          span.className = 'google-query-chip';
          span.textContent = `Searched: ${qt}`;
          els.queries.appendChild(span);
        });
        els.queries.classList.remove('hidden');
      } else {
        els.queries.classList.add('hidden');
      }
    }

    if (els.summary) {
      const sumText = (data?.googleSummary || '').trim();
      if (sumText) {
        els.summary.textContent = sumText;
        els.summary.classList.remove('hidden');
      } else {
        els.summary.classList.add('hidden');
      }
    }

    if (els.images) {
      els.images.innerHTML = '';
      const imgs = Array.isArray(data?.googleImages) ? data.googleImages.slice(0, 6) : [];
      if (imgs.length) {
        imgs.forEach((im) => {
          if (!im?.url) return;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'google-img-tile';
          btn.title = `${im.title || 'Plant photo'} (${im.source || 'Photo'}) — Tap to view in-app`;
          const img = document.createElement('img');
          img.loading = 'lazy';
          img.alt = im.title || 'Plant photo';
          img.src = im.url;
          img.onerror = () => { btn.remove(); };
          btn.appendChild(img);
          btn.addEventListener('click', () => openPhotoLightbox(im));
          els.images.appendChild(btn);
        });
        els.images.classList.remove('hidden');
      } else {
        els.images.classList.add('hidden');
      }
    }

    els.list.innerHTML = '';
    const gList = Array.isArray(data?.googleResults) ? data.googleResults.slice(0, maxResults) : [];
    if (gList.length) {
      gList.forEach((g) => {
        const li = document.createElement('li');
        li.className = 'google-result-item';
        const meta = document.createElement('div');
        meta.className = 'google-result-meta';
        const dom = document.createElement('span');
        dom.className = 'google-result-domain';
        dom.textContent = g.displayLink || 'google.com';
        const src = document.createElement('span');
        src.className = 'google-result-src';
        src.textContent = g.source || 'Google Search';
        meta.appendChild(dom);
        meta.appendChild(src);
        li.appendChild(meta);

        const a = document.createElement('a');
        a.className = 'google-result-title';
        a.href = g.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = g.label || 'Google Search Result';
        li.appendChild(a);

        if (g.snippet) {
          const snip = document.createElement('p');
          snip.className = 'google-result-snippet';
          snip.textContent = g.snippet;
          li.appendChild(snip);
        }
        els.list.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.className = 'google-result-item';
      li.textContent = navigator.onLine
        ? 'No web hits returned yet. Add your free Gemini (AQ./AIza) key in Settings for live Google Search Grounding.'
        : 'Offline — connect to the internet to see live Google results inside the app.';
      els.list.appendChild(li);
    }
  }

  let activeResearchToken = 0;
  function renderLiveResearch(data) {
    const fallbackQuery = currentPlant?.rawQuery || currentPlant?.commonName || 'plant';
    syncGoogleQuickLinks(data?.query || fallbackQuery);

    if (!data) {
      researchStatusMeta.textContent = navigator.onLine
        ? 'Live Google & botanical research unavailable for this specimen.'
        : 'Offline — connect to the internet for real-time Google research.';
      return;
    }
    const modeLabel = data.searchEngineMode || 'Google';
    researchStatusMeta.textContent = `Showing in-app results via ${modeLabel} • ${data.onlineSources || data.googleResults?.length || 0} live sources • ${data.updatedAt}`;

    renderGoogleCardSection(
      { badge: googleModeBadge, queries: resGoogleQueries, summary: resGoogleSummary, images: resGoogleImagesStrip, list: resGoogleList },
      data,
      8
    );
    renderGoogleCardSection(
      { badge: overviewGoogleMode, queries: overviewGoogleQueries, summary: overviewGoogleSummary, images: overviewGoogleImagesStrip, list: overviewGoogleList },
      data,
      4
    );

    resGbifCount.textContent = typeof data.gbifCount === 'number' ? data.gbifCount.toLocaleString() : 'N/A';
    resInatCount.textContent = typeof data.inatCount === 'number' ? data.inatCount.toLocaleString() : 'N/A';
    resConservation.textContent = data.conservation || '—';
    resRank.textContent = String(data.rank || 'SPECIES').toUpperCase();
    resTaxonomy.textContent = data.taxonomy || 'Plantae';
    resCountries.textContent = data.topCountries?.length
      ? `Observed in: ${data.topCountries.join(', ')}`
      : 'Country occurrence data unavailable for this query.';

    resSightingsList.innerHTML = '';
    if (data.sightings?.length) {
      data.sightings.forEach((s) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = s.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = s.place;
        const small = document.createElement('small');
        small.textContent = `Spotted ${s.date} • Observer: ${s.observer}`;
        li.appendChild(a);
        li.appendChild(small);
        resSightingsList.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = 'No recent public sightings returned.';
      resSightingsList.appendChild(li);
    }

    resPapersList.innerHTML = '';
    if (data.papers?.length) {
      data.papers.forEach((p) => {
        const li = document.createElement('li');
        if (p.url) {
          const a = document.createElement('a');
          a.href = p.url;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = p.title;
          li.appendChild(a);
        } else {
          li.textContent = p.title;
        }
        const small = document.createElement('small');
        small.textContent = `${p.journal}${p.year ? ' • ' + p.year : ''} • ${p.citations} citations`;
        li.appendChild(small);
        resPapersList.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = 'No peer-reviewed papers matched this query.';
      resPapersList.appendChild(li);
    }

    resSourcesLinks.innerHTML = '';
    (data.sources || []).forEach((src) => {
      const a = document.createElement('a');
      a.className = 'source-link-chip';
      a.href = src.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = src.label;
      resSourcesLinks.appendChild(a);
    });
  }

  async function runLiveResearchForPlant(plant, forceRefresh = false) {
    const token = ++activeResearchToken;
    syncGoogleQuickLinks(plant.rawQuery || plant.commonName || plant.scientificName);
    researchStatusMeta.textContent = `Fetching live Google results for ${plant.commonName}...`;
    if (resGoogleList) resGoogleList.innerHTML = '<li class="google-result-item">Searching Google &amp; botanical web inside app...</li>';
    if (overviewGoogleList) overviewGoogleList.innerHTML = '<li class="google-result-item">Fetching live Google results...</li>';
    resSightingsList.innerHTML = '<li>Fetching live wild sightings...</li>';
    resPapersList.innerHTML = '<li>Fetching peer-reviewed papers...</li>';
    const data = await window.FloraEngine.researchPlantLive(plant, forceRefresh);
    if (token !== activeResearchToken) return;
    plant.liveResearch = data;
    renderLiveResearch(data);
  }

  document.getElementById('refresh-research-btn')?.addEventListener('click', () => {
    runLiveResearchForPlant(currentPlant, true);
  });

  const settingsModal = document.getElementById('settings-modal');
  const apiKeyInput = document.getElementById('api-key-input');
  const geminiModelInput = document.getElementById('gemini-model-input');
  const apiProxyInput = document.getElementById('api-proxy-input');
  const googleCseKeyInput = document.getElementById('google-cse-key-input');
  const googleCseCxInput = document.getElementById('google-cse-cx-input');
  const engineModePill = document.getElementById('engine-mode-pill');
  const installModal = document.getElementById('install-modal');

  // 1. Language Selector (42 World Languages)
  window.FloraI18n.populateLanguageSelector(langSelect);
  langSelect.addEventListener('change', async () => {
    const lang = window.FloraI18n.setLanguage(langSelect.value);
    if (lang.short !== 'en') {
      await translateDisplayedPlant(lang.short);
    } else {
      renderPlantReport(currentPlant, false);
    }
  });

  // 2. Tabs
  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.toggle('active', c.id === `tab-${tabName}`));
  }
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // 3. Cascading Real Plant Photo Loader (Instant clear + multi-source fallback)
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
      stageRealPhoto.removeAttribute('src');
      stageSourceBadge.textContent = 'No Photo Found';
      stagePhotoLoading.classList.add('hidden');
      return;
    }

    const token = ++activePhotoToken;
    let idx = 0;
    function tryNext() {
      if (token !== activePhotoToken) return;
      if (idx >= queue.length) {
        stageRealPhoto.removeAttribute('src');
        stageSourceBadge.textContent = 'Photo Unavailable';
        stagePhotoLoading.classList.add('hidden');
        return;
      }
      const item = queue[idx];
      stageSourceBadge.textContent = item.source;
      stageRealPhoto.onerror = () => {
        if (token !== activePhotoToken) return;
        idx++;
        tryNext();
      };
      stageRealPhoto.onload = () => {
        if (token !== activePhotoToken) return;
        stagePhotoLoading.classList.add('hidden');
      };
      stageRealPhoto.src = item.url;
    }
    tryNext();
  }

  async function loadRealPhotoForPlant(plant) {
    if (plant.uploadedPhoto) {
      applyStagePhoto(plant.uploadedPhoto, plant.photoSource || 'Captured Photo');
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

    const requestToken = ++activePhotoToken;
    stageRealPhoto.removeAttribute('src');
    stageSourceBadge.textContent = 'Finding photo...';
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
      stagePhotoLoading.classList.add('hidden');
      stageSourceBadge.textContent = 'No Photo Found';
    }
  }

  // 4. Render Full Plant Report
  function renderPlantReport(plant, speakNow = false) {
    currentPlant = plant;

    document.getElementById('plant-common-name').textContent = plant.commonName;
    document.getElementById('plant-sci-name').textContent = `${plant.scientificName} • ${plant.family || 'Plantae'}`;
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

    document.getElementById('telemetry-text').textContent = `Health ${score}% • ${plant.family || 'Plantae'}`;

    // Show clear, actionable alert if photo ID lacked an API key or encountered an error
    if (plant.needsKeyHint) {
      apiAlertCard.classList.remove('hidden');
      if (plant.apiErrorMessage) {
        apiAlertTitle.textContent = 'Gemini Vision Error — Check Your API Key';
        apiAlertDetail.textContent = plant.apiErrorMessage;
      } else {
        apiAlertTitle.textContent = 'Add a Free Gemini Key for Exact Photo Naming';
        apiAlertDetail.textContent = 'Open Settings and paste your free Google Gemini (AQ... or AIza...) key from aistudio.google.com/api-keys, then tap Re-scan.';
      }
    } else {
      apiAlertCard.classList.add('hidden');
    }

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

    loadRealPhotoForPlant(plant);
    syncGoogleQuickLinks(plant.rawQuery || plant.commonName || plant.scientificName);
    runLiveResearchForPlant(plant, false);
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

  function scrollToHero() {
    document.getElementById('hero-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // 5. Demo Specimen Tiles with Real Photographs (staggered 2 at a time to avoid Wikipedia HTTP 429!)
  const demoTileImgs = [];
  window.FloraEngine.SPECIMENS.forEach((spec) => {
    const tile = document.createElement('button');
    tile.className = 'demo-tile';
    const img = document.createElement('img');
    img.alt = spec.commonName;
    img.loading = 'lazy';
    const label = document.createElement('span');
    label.textContent = spec.commonName;
    tile.appendChild(img);
    tile.appendChild(label);
    tile.addEventListener('click', async () => {
      switchTab('diagnosis');
      renderPlantReport(spec, false);
      scrollToHero();
      const lang = window.FloraI18n.getLanguage();
      if (lang.short !== 'en') await translateDisplayedPlant(lang.short);
      speakCurrentReport();
    });
    demoGrid.appendChild(tile);
    demoTileImgs.push({ spec, img });
  });

  (async () => {
    for (let i = 0; i < demoTileImgs.length; i += 2) {
      const batch = demoTileImgs.slice(i, i + 2);
      await Promise.all(batch.map(async ({ spec, img }) => {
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
      }));
      if (i + 2 < demoTileImgs.length) await new Promise((r) => setTimeout(r, 320));
    }
  })();

  // 6. Photo Upload & Drag-Drop (Auto-compressed immediately for low-RAM phones!)
  function loadPreviewFile(file) {
    if (!file) return;
    uploadedFileName = file.name || '';
    scanStatusNote.classList.remove('hidden');
    scanStatusNote.textContent = 'Preparing image...';
    const reader = new FileReader();
    reader.onload = async (e) => {
      const compressed = await window.FloraEngine.compressImageForAI(e.target.result, 800, 0.78);
      uploadedImageDataUrl = compressed;
      previewImg.src = compressed;
      uploadPrompt.classList.add('hidden');
      previewWrap.classList.remove('hidden');
      analyzeBtn.disabled = false;
      scanStatusNote.textContent = 'Ready — tap Identify Plant or Google Lens (No Key).';
      if (pendingLensAfterUpload) {
        pendingLensAfterUpload = false;
        launchGoogleLens(compressed);
      }
    };
    reader.readAsDataURL(file);
  }

  // Zero-API-Key Google Lens Handoff (Native Android Share Sheet in APK -> Web Share -> Clipboard/Web)
  function dataUrlToBlob(dataUrl) {
    const [meta, b64] = dataUrl.split(',');
    const mime = meta?.match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bin = atob(b64 || '');
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  function refreshLensModalPreview(dataUrl) {
    if (dataUrl) {
      lensPreviewImg.src = dataUrl;
      lensPreviewBox.classList.remove('hidden');
      lensDownloadLink.href = dataUrl;
      lensDownloadLink.classList.remove('hidden');
      lensShareBtn.disabled = false;
    } else {
      lensPreviewImg.removeAttribute('src');
      lensPreviewBox.classList.add('hidden');
      lensDownloadLink.classList.add('hidden');
    }
  }

  async function tryCopyImageToClipboard(dataUrl) {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return false;
    try {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = dataUrl;
      });
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || img.width || 640;
      c.height = img.naturalHeight || img.height || 480;
      c.getContext('2d').drawImage(img, 0, 0);
      const pngBlob = await new Promise((resolve) => c.toBlob(resolve, 'image/png'));
      if (!pngBlob) return false;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      return true;
    } catch {
      return false;
    }
  }

  async function launchGoogleLens(photoDataUrl = null) {
    const activePhoto = photoDataUrl || uploadedImageDataUrl || (currentPlant?.uploadedPhoto || null);
    refreshLensModalPreview(activePhoto);
    lensModal.classList.remove('hidden');

    if (!activePhoto) {
      lensStatusText.textContent = 'Take or upload a plant photo below — then Your Planty will send it straight to Google Lens (zero API key needed).';
      return;
    }

    // 1. Inside Your-Planty.apk: save JPEG to cache and launch native Android Share Sheet (includes Google Lens!)
    const cap = window.Capacitor;
    const fsPlugin = cap?.isNativePlatform?.() ? cap.Plugins?.Filesystem : null;
    const sharePlugin = cap?.isNativePlatform?.() ? cap.Plugins?.Share : null;
    if (fsPlugin && sharePlugin) {
      try {
        lensStatusText.textContent = 'Opening Android Share Sheet — tap "Google Lens" or "Search image with Lens".';
        const base64Only = activePhoto.includes(',') ? activePhoto.split(',')[1] : activePhoto;
        const fileName = `planty-lens-${Date.now()}.jpg`;
        const writeRes = await fsPlugin.writeFile({
          path: fileName,
          data: base64Only,
          directory: 'CACHE',
        });
        await sharePlugin.share({
          title: 'Scan plant with Google Lens',
          text: 'Select Google Lens to identify this plant (no API key needed).',
          files: [writeRes.uri],
          dialogTitle: 'Open photo in Google Lens',
        });
        lensStatusText.textContent = 'Back from Google Lens? Paste the plant name below to load the full care report & Talking AI.';
        return;
      } catch (err) {
        if (String(err?.message || '').toLowerCase().includes('cancel')) {
          lensStatusText.textContent = 'Share canceled. Tap "Send Photo to Google Lens" to try again.';
          return;
        }
      }
    }

    // 2. Mobile browsers supporting Web Share API with files
    if (navigator.share && navigator.canShare) {
      try {
        const blob = dataUrlToBlob(activePhoto);
        const file = new File([blob], 'planty-lens-scan.jpg', { type: blob.type || 'image/jpeg' });
        if (navigator.canShare({ files: [file] })) {
          lensStatusText.textContent = 'Opening Share Sheet — pick "Google Lens" or "Search image with Lens".';
          await navigator.share({
            files: [file],
            title: 'Scan plant with Google Lens',
            text: 'Identify this plant with Google Lens.',
          });
          lensStatusText.textContent = 'Back from Google Lens? Paste the plant name below to load full plant details & care.';
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') {
          lensStatusText.textContent = 'Share canceled. Tap "Send Photo to Google Lens" anytime or open lens.google.com.';
          return;
        }
      }
    }

    // 3. Desktop / fallback browsers: copy image to clipboard for instant Ctrl+V inside Google Lens
    const copied = await tryCopyImageToClipboard(activePhoto);
    lensStatusText.textContent = copied
      ? 'Photo copied to clipboard. Tap "Open lens.google.com", press Ctrl+V (paste), then paste the plant name below.'
      : 'Tap "Save Photo", open lens.google.com and upload it — then paste the plant name below for the full report.';
  }

  document.getElementById('scanner-lens-btn')?.addEventListener('click', () => launchGoogleLens());
  document.getElementById('alert-lens-btn')?.addEventListener('click', () => launchGoogleLens());
  document.getElementById('res-lens-trigger-btn')?.addEventListener('click', () => launchGoogleLens());
  document.getElementById('lens-share-btn')?.addEventListener('click', () => launchGoogleLens());
  document.getElementById('close-lens-btn')?.addEventListener('click', () => lensModal.classList.add('hidden'));
  lensModal?.addEventListener('click', (e) => {
    if (e.target === lensModal) lensModal.classList.add('hidden');
  });
  document.getElementById('lens-take-photo-btn')?.addEventListener('click', () => {
    lensModal.classList.add('hidden');
    openCamera();
  });
  document.getElementById('lens-upload-photo-btn')?.addEventListener('click', () => {
    pendingLensAfterUpload = true;
    fileInput.click();
  });
  async function loadLensNamedPlant() {
    const q = (lensResultInput?.value || '').trim();
    if (!q) return;
    lensModal.classList.add('hidden');
    globalSearchInput.value = q;
    await lookupAndDisplay(q);
  }
  document.getElementById('lens-lookup-btn')?.addEventListener('click', loadLensNamedPlant);
  lensResultInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadLensNamedPlant();
  });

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
    previewImg.removeAttribute('src');
    previewWrap.classList.add('hidden');
    uploadPrompt.classList.remove('hidden');
    analyzeBtn.disabled = true;
    scanStatusNote.classList.add('hidden');
  });

  async function runPhotoDiagnosis() {
    if (!uploadedImageDataUrl) return;
    scanBar.classList.remove('hidden');
    stageScanBar.classList.remove('hidden');
    analyzeBtn.disabled = true;
    const origText = analyzeBtn.textContent;
    analyzeBtn.textContent = 'Identifying...';
    scanStatusNote.classList.remove('hidden');
    scanStatusNote.textContent = window.FloraEngine.getGrokKey()
      ? `Sending compressed photo to ${window.FloraEngine.detectProvider()} AI...`
      : 'Running fast local chlorophyll health scan...';

    try {
      const lang = window.FloraI18n.getLanguage();
      const result = await window.FloraEngine.diagnosePhoto(uploadedImageDataUrl, lang.name, uploadedFileName);
      switchTab('diagnosis');
      renderPlantReport(result, false);
      scrollToHero();
      scanStatusNote.textContent = result.needsKeyHint
        ? (result.apiErrorMessage ? `API Error: ${result.apiErrorMessage}` : 'Add a free key in Settings for exact naming.')
        : `Identified: ${result.commonName}`;
      if (lang.short !== 'en' && !window.FloraEngine.getGrokKey()) {
        await translateDisplayedPlant(lang.short);
      }
      speakCurrentReport();
    } finally {
      scanBar.classList.add('hidden');
      stageScanBar.classList.add('hidden');
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = origText;
    }
  }

  analyzeBtn.addEventListener('click', runPhotoDiagnosis);
  rescanBtn.addEventListener('click', (e) => { e.stopPropagation(); runPhotoDiagnosis(); });

  // 7. Lightweight 2D Camera Modal (Zero live ML overhead on low-end phones)
  async function startCameraStream() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing, width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
    } catch {
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch {
        cameraLiveReadout.textContent = 'Camera unavailable or permission denied. Use Upload instead.';
        return;
      }
    }
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play().catch(() => {});
    cameraLiveReadout.textContent = window.FloraEngine.getGrokKey()
      ? 'Ready — tap Capture & Identify Plant'
      : 'Tip: Add a free key in Settings for exact species ID';
  }

  function openCamera() {
    cameraModal.classList.remove('hidden');
    startCameraStream();
  }

  function stopCamera() {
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

  function captureCurrentCameraFrame() {
    const srcW = cameraVideo.videoWidth || 640;
    const srcH = cameraVideo.videoHeight || 480;
    const scale = Math.min(1, 800 / Math.max(srcW, srcH));
    const c = document.createElement('canvas');
    c.width = Math.round(srcW * scale);
    c.height = Math.round(srcH * scale);
    c.getContext('2d').drawImage(cameraVideo, 0, 0, c.width, c.height);

    uploadedImageDataUrl = c.toDataURL('image/jpeg', 0.8);
    uploadedFileName = 'camera-capture.jpg';
    previewImg.src = uploadedImageDataUrl;
    uploadPrompt.classList.add('hidden');
    previewWrap.classList.remove('hidden');
    analyzeBtn.disabled = false;
    stopCamera();
    return uploadedImageDataUrl;
  }

  document.getElementById('capture-photo-btn').addEventListener('click', () => {
    captureCurrentCameraFrame();
    runPhotoDiagnosis();
  });

  document.getElementById('capture-lens-btn')?.addEventListener('click', () => {
    const snap = captureCurrentCameraFrame();
    launchGoogleLens(snap);
  });

  // 8. Global Plant Search
  async function lookupAndDisplay(query) {
    const q = (query || '').trim();
    if (!q) return;
    globalSearchBtn.textContent = '...';
    try {
      const lang = window.FloraI18n.getLanguage();
      const result = await window.FloraEngine.lookupAnyPlant(q, lang.name);
      if (result) {
        switchTab('diagnosis');
        renderPlantReport(result, false);
        scrollToHero();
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
  googleWebSearchBtn?.addEventListener('click', async () => {
    const q = (globalSearchInput.value || currentPlant?.commonName || 'plant').trim();
    if (!q) return;
    switchTab('research');
    syncGoogleQuickLinks(q);
    googleWebSearchBtn.textContent = '...';
    researchStatusMeta.textContent = `Searching Google in-app for "${q}"...`;
    if (resGoogleList) resGoogleList.innerHTML = '<li class="google-result-item">Loading live Google results inside the app...</li>';
    document.getElementById('google-results-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const lang = window.FloraI18n.getLanguage();
      const data = await window.FloraEngine.runGoogleSearchInApp(q, lang.name);
      if (data) {
        renderGoogleCardSection(
          { badge: googleModeBadge, queries: resGoogleQueries, summary: resGoogleSummary, images: resGoogleImagesStrip, list: resGoogleList },
          data,
          8
        );
        renderGoogleCardSection(
          { badge: overviewGoogleMode, queries: overviewGoogleQueries, summary: overviewGoogleSummary, images: overviewGoogleImagesStrip, list: overviewGoogleList },
          data,
          4
        );
        researchStatusMeta.textContent = `In-app Google results via ${data.searchEngineMode} • ${data.googleResults?.length || 0} results • ${data.updatedAt}`;
      }
    } finally {
      googleWebSearchBtn.textContent = 'Google';
    }
  });

  // 9. Lightweight 2D Photo View Tuning Sliders
  function applyPhotoFilters() {
    document.getElementById('val-sun').textContent = `${simSun.value}%`;
    document.getElementById('val-water').textContent = `${simWater.value}%`;
    const b = (Number(simSun.value) / 100).toFixed(2);
    const c = (Number(simWater.value) / 100).toFixed(2);
    stageRealPhoto.style.filter = `brightness(${b}) contrast(${c})`;
  }
  simSun.addEventListener('input', applyPhotoFilters);
  simWater.addEventListener('input', applyPhotoFilters);
  document.getElementById('reset-sliders-btn')?.addEventListener('click', () => {
    simSun.value = 100;
    simWater.value = 100;
    applyPhotoFilters();
  });

  // Bottom Dock Navigation
  document.getElementById('dock-scan-btn')?.addEventListener('click', () => {
    document.getElementById('left-sidebar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('dock-talk-btn')?.addEventListener('click', () => {
    switchTab('talk');
    document.getElementById('tab-talk')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.getElementById('dock-details-btn')?.addEventListener('click', () => {
    switchTab('nurture');
    scrollToHero();
  });

  // 10. Talking AI Chat & Voice Controls
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');

  function appendChatMsg(text, sender, sources = null) {
    const row = document.createElement('div');
    row.className = `chat-msg ${sender}`;
    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;
    if (Array.isArray(sources) && sources.length) {
      const srcWrap = document.createElement('div');
      srcWrap.className = 'msg-sources';
      sources.forEach((s) => {
        if (!s?.url) return;
        const a = document.createElement('a');
        a.href = s.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = s.label || 'Source';
        srcWrap.appendChild(a);
      });
      bubble.appendChild(srcWrap);
    }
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
    const res = await window.FloraEngine.askBotanist(text, currentPlant, lang.name);
    let reply = typeof res === 'string' ? res : res.text;
    const sources = typeof res === 'object' ? (res.sources || []) : [];
    if (lang.short !== 'en' && !window.FloraEngine.getGrokKey()) {
      reply = await window.FloraI18n.translateText(reply, lang.short);
    }
    appendChatMsg(reply, 'ai', sources);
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

  // 11. Settings Modal (Google Gemini Primary Vision + Google Search Engine)
  function updateEnginePill() {
    const prov = window.FloraEngine.detectProvider();
    const cse = window.FloraEngine.hasGoogleCse();
    if (prov === 'gemini') engineModePill.textContent = cse ? 'Gemini + Google CSE' : 'Gemini + Google';
    else if (prov === 'openrouter') engineModePill.textContent = cse ? 'OpenRouter + Google' : 'OpenRouter Active';
    else if (prov === 'grok') engineModePill.textContent = cse ? 'Grok + Google' : 'Grok Active';
    else if (cse) engineModePill.textContent = 'Google CSE Active';
    else engineModePill.textContent = 'Add Gemini Key';
  }

  function openSettings() {
    apiKeyInput.value = window.FloraEngine.getGrokKey();
    geminiModelInput.value = window.FloraEngine.getGeminiModel();
    apiProxyInput.value = window.FloraEngine.getApiProxyUrl();
    if (googleCseKeyInput) googleCseKeyInput.value = window.FloraEngine.getGoogleCseKey();
    if (googleCseCxInput) googleCseCxInput.value = window.FloraEngine.getGoogleCseCx();
    document.getElementById('settings-status').textContent = '';
    settingsModal.classList.remove('hidden');
  }

  document.getElementById('open-settings-btn').addEventListener('click', openSettings);
  document.getElementById('alert-open-settings-btn')?.addEventListener('click', openSettings);
  document.getElementById('close-settings-btn').addEventListener('click', () => settingsModal.classList.add('hidden'));

  document.getElementById('save-settings-btn').addEventListener('click', () => {
    window.FloraEngine.setGrokKey(apiKeyInput.value);
    window.FloraEngine.setGeminiModel(geminiModelInput.value);
    window.FloraEngine.setApiProxyUrl(apiProxyInput.value);
    window.FloraEngine.setGoogleCseKey(googleCseKeyInput?.value || '');
    window.FloraEngine.setGoogleCseCx(googleCseCxInput?.value || '');
    updateEnginePill();
    const status = document.getElementById('settings-status');
    status.style.color = '#8be04e';
    status.textContent = 'Saved. Tap "Test Gemini Key" or "Test Google Search" to verify.';
  });

  document.getElementById('test-api-btn')?.addEventListener('click', async () => {
    window.FloraEngine.setGrokKey(apiKeyInput.value);
    window.FloraEngine.setGeminiModel(geminiModelInput.value);
    window.FloraEngine.setApiProxyUrl(apiProxyInput.value);
    window.FloraEngine.setGoogleCseKey(googleCseKeyInput?.value || '');
    window.FloraEngine.setGoogleCseCx(googleCseCxInput?.value || '');
    updateEnginePill();
    const status = document.getElementById('settings-status');
    status.style.color = '#ffd166';
    status.textContent = 'Testing Google Gemini API connection...';
    const res = await window.FloraEngine.testGrokConnection();
    status.style.color = res.ok ? '#8be04e' : '#ff5e3a';
    status.textContent = res.message;
  });

  document.getElementById('test-google-cse-btn')?.addEventListener('click', async () => {
    window.FloraEngine.setGoogleCseKey(googleCseKeyInput?.value || '');
    window.FloraEngine.setGoogleCseCx(googleCseCxInput?.value || '');
    updateEnginePill();
    const status = document.getElementById('settings-status');
    status.style.color = '#ffd166';
    status.textContent = 'Testing Google Custom Search Engine...';
    const res = await window.FloraEngine.testGoogleCseConnection();
    status.style.color = res.ok ? '#8be04e' : '#ff5e3a';
    status.textContent = res.message;
  });

  document.getElementById('clear-settings-btn').addEventListener('click', () => {
    apiKeyInput.value = '';
    apiProxyInput.value = '';
    if (googleCseKeyInput) googleCseKeyInput.value = '';
    if (googleCseCxInput) googleCseCxInput.value = '';
    window.FloraEngine.setGrokKey('');
    window.FloraEngine.setApiProxyUrl('');
    window.FloraEngine.setGoogleCseKey('');
    window.FloraEngine.setGoogleCseCx('');
    updateEnginePill();
    const status = document.getElementById('settings-status');
    status.style.color = '#ffd166';
    status.textContent = 'All keys cleared.';
  });

  // 12. PWA Support (Hidden inside native Android APK)
  const isNativeApp = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  const installBtn = document.getElementById('install-app-btn');
  if (isNativeApp && installBtn) installBtn.classList.add('hidden');
  if (!isNativeApp && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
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
  document.getElementById('close-install-btn')?.addEventListener('click', () => installModal.classList.add('hidden'));

  // Boot
  updateEnginePill();
  renderPlantReport(currentPlant, false);
})();
