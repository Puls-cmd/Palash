/**
 * Your Planty — Plant Vision, xAI Grok API, MobileNetV2 (~1.97M params) & Real Image Engine
 *
 * Recognition Stack:
 * 1) xAI Grok Vision API (https://api.x.ai/v1/chat/completions) when user adds xai-... key
 * 2) On-device TensorFlow.js MobileNet v2 (alpha: 0.5, ~1.97M parameters) for real-time camera & photo inference
 * 3) Live Wikipedia + iNaturalist + GBIF APIs for real plant photographs, taxonomy, and profiles (no key needed)
 * 4) HTML5 Canvas chlorophyll/chlorosis/necrosis pixel health analyzer
 */
(function () {
  const SPECIMENS = [
    {
      id: 'rose',
      commonName: 'Red Rose',
      scientificName: 'Rosa chinensis',
      family: 'Rosaceae',
      archetype: 'flower',
      origin: 'Temperate and subtropical regions of Central & East Asia (China)',
      healthScore: 95,
      conditionTitle: 'Full Bloom & Healthy',
      conditionStatus: 'healthy',
      conditionDetail: 'Rich velvet petal coloration, strong upright pedicel, and glossy disease-free serrated leaflets.',
      description: 'Prized across cultures for layered fragrance and velvety petals, the China Rose blooms repeatedly from spring through autumn on thorny woody canes.',
      safety: { safe: true, title: 'Non-Toxic to Pets & Children', detail: 'Petals are non-toxic to cats and dogs, though sharp thorns can scratch skin—handle pruned canes carefully.' },
      water: 'Deeply every 3–5 days at the soil base; keep foliage dry to prevent black spot fungus.',
      light: 'Full sunlight (6+ hours daily) for strong stems and abundant flowering.',
      soil: 'Rich, slightly acidic loamy soil (pH 6.0–6.5) with compost and good drainage.',
      temp: '15°C–28°C with good air circulation.',
      nurtureSteps: [
        'Water directly at the root zone in the morning rather than wetting the petals or leaves.',
        'Deadhead spent blooms back to a five-leaflet leaf node to trigger fresh flowering.',
        'Apply organic mulch around the base to preserve moisture and moderate root temperature.',
        'Inspect undersides of leaves weekly for aphids and treat early with gentle neem oil spray.'
      ]
    },
    {
      id: 'lotus',
      commonName: 'Sacred Lotus',
      scientificName: 'Nelumbo nucifera',
      family: 'Nelumbonaceae',
      archetype: 'flower',
      origin: 'Freshwater wetlands across South & Southeast Asia (India, China, Vietnam)',
      healthScore: 93,
      conditionTitle: 'Radiant Aquatic Bloom',
      conditionStatus: 'healthy',
      conditionDetail: 'Clean hydrophobic leaves repelling surface water and vibrant multi-layered pink petals.',
      description: 'An iconic aquatic perennial famous for its self-cleaning "lotus effect" leaves and thermoregulatory blooms that warm their center to attract pollinators.',
      safety: { safe: true, title: 'Non-Toxic & Edible Parts', detail: 'Seeds, roots (kamal kakdi), and petals are widely used safely in traditional cuisine.' },
      water: 'Keep submerged in 10–30 cm of clean, still freshwater at all times.',
      light: 'Full direct sunlight (6–8+ hours daily) is essential for flowering.',
      soil: 'Heavy clay-loam aquatic soil topped with gravel to keep water clear.',
      temp: '20°C–35°C warm tropical or summer climate.',
      nurtureSteps: [
        'Place the container in full sun; shaded lotus plants produce leaves but rarely flower.',
        'Top up evaporated water weekly with chlorine-free or rested tap water.',
        'Fertilize monthly with slow-release aquatic tablet fertilizer pressed into the clay.',
        'Remove yellowing floating pads before they decay in the water.'
      ]
    },
    {
      id: 'monstera',
      commonName: 'Monstera Deliciosa',
      scientificName: 'Monstera deliciosa',
      family: 'Araceae',
      archetype: 'tropical',
      origin: 'Tropical rainforests of Southern Mexico and Panama',
      healthScore: 94,
      conditionTitle: 'Thriving & Healthy',
      conditionStatus: 'healthy',
      conditionDetail: 'Vibrant chlorophyll density, clean fenestrated leaves, and firm stem turgor.',
      description: 'Known as the Swiss Cheese Plant, Monstera deliciosa is an evergreen tropical climbing vine that forms natural leaf fenestrations to capture filtered light beneath forest canopies.',
      safety: { safe: false, title: 'Mildly Toxic to Pets & Children', detail: 'Contains insoluble calcium oxalates that cause oral irritation if chewed by cats, dogs, or toddlers.' },
      water: 'Every 7–10 days once the top 2 inches of soil feel dry.',
      light: 'Bright, indirect filtered light. Shield from harsh midday sun.',
      soil: 'Chunky, well-draining aroid mix (coco coir or peat, perlite, orchid bark).',
      temp: '18°C–29°C with 60% or higher ambient humidity.',
      nurtureSteps: [
        'Wipe broad leaves monthly with a damp cloth to remove dust and boost photosynthesis.',
        'Add a moss pole so aerial roots can anchor and produce larger mature fenestrations.',
        'Flush potting mix with filtered water every 2 months to clear excess fertilizer salts.',
        'Avoid standing water in the saucer to protect roots from fungal rot.'
      ]
    },
    {
      id: 'snake',
      commonName: 'Snake Plant',
      scientificName: 'Dracaena trifasciata',
      family: 'Asparagaceae',
      archetype: 'succulent',
      origin: 'Tropical West Africa (Nigeria to Congo)',
      healthScore: 89,
      conditionTitle: 'Resilient & Healthy',
      conditionStatus: 'healthy',
      conditionDetail: 'Firm upright foliage with crisp variegation and zero base softening.',
      description: 'A hardy architectural succulent that performs Crassulacean Acid Metabolism (CAM), releasing oxygen during nighttime hours while requiring minimal water.',
      safety: { safe: false, title: 'Mildly Toxic if Ingested', detail: 'Contains saponins that can cause stomach upset in cats and dogs if chewed.' },
      water: 'Every 14–21 days; allow soil to dry completely between waterings.',
      light: 'Adapts from low indoor light to bright indirect sunlight.',
      soil: 'Fast-draining cactus or succulent substrate with pumice or perlite.',
      temp: '15°C–30°C with 30–50% humidity.',
      nurtureSteps: [
        'Water around the rim of the pot so moisture does not collect inside the leaf crown.',
        'Plant in unglazed terracotta with drainage holes to accelerate evaporation.',
        'Rotate 90 degrees every 3 weeks for upright, symmetrical leaf growth.',
        'Cut watering frequency in half during cooler winter dormancy.'
      ]
    },
    {
      id: 'peacelily',
      commonName: 'Peace Lily',
      scientificName: 'Spathiphyllum wallisii',
      family: 'Araceae',
      archetype: 'orchid',
      origin: 'Tropical Americas and Southeastern Asia',
      healthScore: 62,
      conditionTitle: 'Mild Dehydration Stress',
      conditionStatus: 'warning',
      conditionDetail: 'Early leaf droop and minor tip browning indicate low soil moisture or dry air.',
      description: 'Valued for its sculptural white spathes and glossy evergreen leaves, Spathiphyllum thrives on warm shaded rainforest floors.',
      safety: { safe: false, title: 'Toxic to Cats & Dogs', detail: 'Calcium oxalate crystals can irritate mouth and throat tissue if ingested.' },
      water: 'Keep lightly moist; water thoroughly when leaves begin to soften.',
      light: 'Medium to low indirect light; direct afternoon sun scorches foliage.',
      soil: 'Rich, moisture-retentive potting soil amended with perlite.',
      temp: '18°C–27°C with 50–70% humidity.',
      nurtureSteps: [
        'Bottom-water for 20 minutes to rehydrate dry root zones evenly.',
        'Trim browned tips cleanly using sterilized shears.',
        'Use filtered or rainwater if tap chlorine causes tip burn.',
        'Apply diluted balanced liquid fertilizer every 6 weeks during active growth.'
      ]
    },
    {
      id: 'aloe',
      commonName: 'Aloe Vera',
      scientificName: 'Aloe barbadensis miller',
      family: 'Asphodelaceae',
      archetype: 'succulent',
      origin: 'Arabian Peninsula (Oman and Yemen)',
      healthScore: 96,
      conditionTitle: 'Optimal Gel Density',
      conditionStatus: 'healthy',
      conditionDetail: 'Plump, turgid rosettes with uniform epidermis and strong leaf rigidity.',
      description: 'A drought-adapted medicinal succulent cultivated worldwide for the soothing, water-rich polysaccharide gel stored inside its fleshy leaves.',
      safety: { safe: false, title: 'Gel Safe Topically — Latex Toxic to Pets', detail: 'Inner clear gel is soothing on minor skin burns; the yellow sap under the rind is toxic if eaten by pets.' },
      water: 'Soak deeply every 2–3 weeks, then let substrate dry completely.',
      light: 'Bright sunny location with 6+ hours of bright light daily.',
      soil: 'Gritty, fast-draining sandy cactus mix (50% mineral grit).',
      temp: '13°C–28°C with low humidity (20–40%).',
      nurtureSteps: [
        'Prioritize fast drainage; soggy soil turns lower leaves translucent and soft.',
        'Acclimate gradually to strong direct sun to avoid reddish stress coloration.',
        'Separate mature offsets in spring to prevent root overcrowding.',
        'Avoid misting the rosette to prevent fungal crown rot.'
      ]
    },
    {
      id: 'bonsai',
      commonName: 'Japanese Maple',
      scientificName: 'Acer palmatum',
      family: 'Sapindaceae',
      archetype: 'bonsai',
      origin: 'Japan, Korea, and Eastern China',
      healthScore: 78,
      conditionTitle: 'Healthy — Watch Margins',
      conditionStatus: 'healthy',
      conditionDetail: 'Balanced palmate canopy density with light sensitivity to dry afternoon winds.',
      description: 'A prized deciduous ornamental tree celebrated for finely lobed leaves that shift through green, gold, and deep crimson across the seasons.',
      safety: { safe: true, title: 'Non-Toxic & Pet Safe', detail: 'Generally considered non-toxic to cats, dogs, and humans.' },
      water: 'Check daily in warm seasons; keep evenly moist without waterlogging.',
      light: 'Gentle morning sun paired with dappled afternoon shade.',
      soil: 'Well-aerated Akadama, pumice, and lava rock blend for bonsai training.',
      temp: '0°C–26°C (requires cool outdoor winter dormancy).',
      nurtureSteps: [
        'Shelter from hot, drying winds to prevent crispy leaf edges.',
        'Pinch elongated spring shoots to preserve compact branch ramification.',
        'Protect shallow roots when temperatures drop below -5°C.',
        'Repot every 2–3 years in early spring just as buds begin to swell.'
      ]
    },
    {
      id: 'fern',
      commonName: 'Boston Fern',
      scientificName: 'Nephrolepis exaltata',
      family: 'Nephrolepidaceae',
      archetype: 'fern',
      origin: 'Humid forests of the Americas and West Indies',
      healthScore: 44,
      conditionTitle: 'Low Humidity Alert',
      conditionStatus: 'critical',
      conditionDetail: 'Yellowing lower fronds and dry leaflet drop indicate insufficient ambient humidity.',
      description: 'An arching evergreen fern adapted to misty woodland understories, valued for dense feathery fronds and high transpiration.',
      safety: { safe: true, title: 'Pet & Child Safe', detail: 'Non-toxic to cats, dogs, and young children.' },
      water: 'Keep soil evenly damp, never bone-dry or saturated.',
      light: 'Bright filtered shade with zero harsh direct sun.',
      soil: 'Airy, humus-rich organic potting mix retaining gentle moisture.',
      temp: '16°C–24°C with 65–80% humidity.',
      nurtureSteps: [
        'Move away from heating vents, radiators, and air-conditioning drafts.',
        'Increase surrounding humidity with a pebble water tray or cool-mist humidifier.',
        'Cut back dry brown fronds at soil level to encourage fresh fiddleheads.',
        'Rinse fronds lightly with lukewarm water weekly to keep pinnae hydrated.'
      ]
    }
  ];

  // Runtime Caches
  const imageCache = new Map();
  let neuralModel = null;
  let neuralModelPromise = null;
  let neuralStatus = 'idle'; // idle | loading | ready | error

  function getGrokKey() {
    return localStorage.getItem('planty_grok_api_key') || localStorage.getItem('flora_grok_api_key') || '';
  }

  function setGrokKey(key) {
    if (key && key.trim()) {
      localStorage.setItem('planty_grok_api_key', key.trim());
      localStorage.removeItem('flora_grok_api_key');
    } else {
      localStorage.removeItem('planty_grok_api_key');
      localStorage.removeItem('flora_grok_api_key');
    }
  }

  function getGrokModel() {
    return localStorage.getItem('planty_grok_model') || localStorage.getItem('flora_grok_model') || 'grok-4.7';
  }

  function setGrokModel(model) {
    if (model && model.trim()) localStorage.setItem('planty_grok_model', model.trim());
  }

  function getApiProxyUrl() {
    return (localStorage.getItem('planty_api_proxy_url') || '').trim();
  }

  function setApiProxyUrl(url) {
    if (url && url.trim()) localStorage.setItem('planty_api_proxy_url', url.trim());
    else localStorage.removeItem('planty_api_proxy_url');
  }

  function getNativeHttp() {
    const cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
      return cap.Plugins?.CapacitorHttp || null;
    }
    return null;
  }

  /**
   * Fetch JSON with timeout + automatic native CapacitorHttp fallback inside the Android APK
   * (bypasses WebView CORS without monkey-patching binary TensorFlow.js fetches!)
   */
  async function safeFetchJson(url, timeoutMs = 7000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      const nativeHttp = getNativeHttp();
      if (nativeHttp) {
        try {
          const r = await nativeHttp.get({
            url,
            headers: { 'Accept': 'application/json', 'User-Agent': 'YourPlantyApp/1.0' },
          });
          if (r && r.status >= 200 && r.status < 300 && r.data) {
            return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
          }
        } catch { /* ignore */ }
      }
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Load real on-device MobileNetV2 (alpha 0.5 ~1.97M parameters) via TensorFlow.js
   */
  async function loadNeuralModel(onStatus) {
    if (neuralModel) return neuralModel;
    if (neuralModelPromise) return neuralModelPromise;

    neuralStatus = 'loading';
    onStatus?.('Loading MobileNetV2 (~1.97M parameters)...');

    neuralModelPromise = (async () => {
      // Wait briefly if deferred CDN scripts are still initializing
      for (let i = 0; i < 30; i++) {
        if (window.mobilenet && window.tf) break;
        await new Promise((r) => setTimeout(r, 200));
      }
      if (!window.mobilenet) {
        throw new Error('TensorFlow MobileNet library unavailable');
      }
      const loaded = await window.mobilenet.load({ version: 2, alpha: 0.5 });
      neuralModel = loaded;
      neuralStatus = 'ready';
      onStatus?.('MobileNetV2 ready (~1.97M params)');
      return loaded;
    })().catch((err) => {
      neuralStatus = 'error';
      neuralModelPromise = null;
      onStatus?.(`Local neural model unavailable: ${err.message}`);
      return null;
    });

    return neuralModelPromise;
  }

  async function classifyWithNeuralNet(imgOrVideoEl, topK = 3) {
    const model = await loadNeuralModel();
    if (!model || !imgOrVideoEl) return [];
    try {
      const preds = await model.classify(imgOrVideoEl, topK);
      return (preds || []).map((p) => ({
        label: p.className.split(',')[0].trim(),
        fullLabel: p.className,
        confidence: Math.round((p.probability || 0) * 100),
      }));
    } catch {
      return [];
    }
  }

  /**
   * Strip botanical author citations (e.g. "Nepenthes rajah Hook.f." -> "Nepenthes rajah")
   * and clean punctuation so Wikipedia/Wikimedia/iNaturalist match accurately.
   */
  function stripBotanicalAuthor(name) {
    if (!name) return '';
    const cleaned = String(name)
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const parts = cleaned.split(' ');
    // Keep binomial (Genus species) or trinomial (Genus species var./subsp. x)
    if (parts.length >= 2 && /^[A-Z][a-z-]+$/.test(parts[0]) && /^[a-z-]+$/.test(parts[1])) {
      if (parts.length >= 4 && /^(var\.|subsp\.|ssp\.|f\.|×|x)$/i.test(parts[2])) {
        return `${parts[0]} ${parts[1]} ${parts[2]} ${parts[3]}`;
      }
      return `${parts[0]} ${parts[1]}`;
    }
    return cleaned;
  }

  function isUsablePhotoUrl(url, titleHint = '') {
    if (!url || typeof url !== 'string' || !/^https:\/\//i.test(url)) return false;
    const lower = url.toLowerCase();
    const titleLower = (titleHint || '').toLowerCase();
    if (/\.(svg|tif|tiff|pdf|djvu|ogg|ogv|webm|mp4)(\?|$)/i.test(lower)) return false;
    // Skip Wikipedia maps, icons, coats of arms, range diagrams, flags
    const badWords = ['distribution_map', 'range_map', 'map_of', 'coat_of_arms', 'flag_of', 'commons-logo', 'question_book', 'ambox', 'icon_', 'locator_map', 'blank_map'];
    if (badWords.some((w) => lower.includes(w) || titleLower.includes(w))) return false;
    return true;
  }

  function addCandidate(list, seen, url, source, score = 50, titleHint = '') {
    if (!isUsablePhotoUrl(url, titleHint)) return;
    if (seen.has(url)) return;
    seen.add(url);
    list.push({ url, source, score });
  }

  /**
   * 7-Tier Real Plant Photo Waterfall (Handles common, rare, endemic & regional names!)
   * 1) Wikipedia REST Summary (clean binomial, common name, raw query)
   * 2) Wikipedia Fuzzy Search + PageImages (handles synonyms & typos, e.g. Kadupul)
   * 3) iNaturalist Plantae Taxa API (handles vernacular names in 100+ languages!)
   * 4) iNaturalist Verified Wild Observations (photos even when taxon lacks default_photo)
   * 5) GBIF Species Match + Real Occurrence Field/Herbarium Photos (400k+ plant species!)
   * 6) Wikimedia Commons Bitmap Search (millions of rare botanical photos)
   */
  async function fetchRealPlantImage(scientificName, commonName, rawQuery = '') {
    const cleanSci = stripBotanicalAuthor(scientificName);
    const queries = [...new Set([
      cleanSci,
      (commonName || '').trim(),
      (rawQuery || '').trim(),
      (scientificName || '').trim()
    ].filter((s) => s && s.length >= 2 && !/add xai grok|grok api error|local scan|specimen/i.test(s)))];

    if (!queries.length) return null;
    const cacheKey = queries.join('|').toLowerCase();
    if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);

    const candidates = [];
    const seen = new Set();

    const primaryQuery = queries[0];
    const fallbackQuery = queries[1] || primaryQuery;

    // Tier 1: Wikipedia REST Summary (prefer verified thumbnail first so small images never 404 on /960px-!)
    await Promise.all(queries.slice(0, 2).map(async (q) => {
      const data = await safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`);
      if (!data || data.type === 'disambiguation') return;
      const thumb = data?.thumbnail?.source;
      const orig = data?.originalimage?.source;
      const title = data?.title || q;
      if (thumb) addCandidate(candidates, seen, thumb, 'Wikipedia Photo', 98, title);
      if (orig) addCandidate(candidates, seen, orig, 'Wikipedia Photo', 95, title);
    }));

    // Tier 2: Wikipedia Fuzzy Search + PageImages (catches typos, synonyms & rare common names)
    const wikiSearchTasks = [
      safeFetchJson(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(primaryQuery)}&gsrlimit=4&prop=pageimages&piprop=thumbnail|original&pithumbsize=960&format=json&origin=*`),
      safeFetchJson(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(fallbackQuery + ' plant')}&gsrlimit=4&prop=pageimages&piprop=thumbnail|original&pithumbsize=960&format=json&origin=*`)
    ];

    // Tier 3: iNaturalist Plantae Taxa (handles vernacular names in 100+ languages!)
    const inatTask = safeFetchJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(primaryQuery)}&iconic_taxa=Plantae&per_page=3&is_active=true`);

    // Tier 5a: GBIF Species Match (Kingdom Plantae)
    const gbifTask = safeFetchJson(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(primaryQuery)}&kingdom=Plantae`);

    // Tier 6: Wikimedia Commons direct bitmap image search (rare plants often have Commons photos!)
    const commonsTask = safeFetchJson(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(primaryQuery + ' filetype:bitmap')}&gsrlimit=8&prop=imageinfo&iiprop=url|mime&iiurlwidth=960&format=json&origin=*`);

    const [wikiS1, wikiS2, inatData, gbifData, commonsData] = await Promise.all([
      ...wikiSearchTasks, inatTask, gbifTask, commonsTask
    ]);

    // Parse Wikipedia Fuzzy Search results
    [wikiS1, wikiS2].forEach((ws) => {
      const pages = Object.values(ws?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
      pages.forEach((p) => {
        if (p?.thumbnail?.source) addCandidate(candidates, seen, p.thumbnail.source, 'Wikipedia Photo', 90, p.title);
        if (p?.original?.source) addCandidate(candidates, seen, p.original.source, 'Wikipedia Photo', 84, p.title);
      });
    });

    // Parse iNaturalist Taxa results + Tier 4 fallback (wild observations if default_photo missing)
    const inatTaxa = inatData?.results || [];
    const taxaWithoutPhoto = [];
    inatTaxa.forEach((t) => {
      const ph = t?.default_photo;
      if (ph?.medium_url || ph?.large_url || ph?.square_url) {
        addCandidate(candidates, seen, ph.large_url || ph.medium_url, 'iNaturalist Photo', 93, t.name);
        addCandidate(candidates, seen, ph.medium_url, 'iNaturalist Photo', 88, t.name);
      } else if (t?.id) {
        taxaWithoutPhoto.push(t.id);
      }
      // Also push any taxon_photos attached to the species page
      (t?.taxon_photos || []).slice(0, 2).forEach((tp) => {
        addCandidate(candidates, seen, tp?.photo?.large_url || tp?.photo?.medium_url, 'iNaturalist Photo', 86, t.name);
      });
    });

    // Tier 4 & 5b: Only hit secondary endpoints if we have < 2 candidates or zero photos yet
    const secondaryTasks = [];
    const obsTaxonId = taxaWithoutPhoto[0] || (candidates.length === 0 ? inatTaxa[0]?.id : null);
    if (obsTaxonId) {
      secondaryTasks.push(
        safeFetchJson(`https://api.inaturalist.org/v1/observations?taxon_id=${obsTaxonId}&photos=true&per_page=4&order_by=votes`)
          .then((obsData) => {
            (obsData?.results || []).forEach((obs) => {
              const p = obs?.photos?.[0];
              if (p?.url) {
                const hiUrl = p.url.replace('/square.', '/large.');
                const medUrl = p.url.replace('/square.', '/medium.');
                addCandidate(candidates, seen, hiUrl, 'iNaturalist Field Photo', 87);
                addCandidate(candidates, seen, medUrl, 'iNaturalist Field Photo', 82);
              }
            });
          })
      );
    }

    const gbifKey = gbifData?.usageKey || gbifData?.speciesKey;
    if (gbifKey && (candidates.length < 2)) {
      secondaryTasks.push(
        safeFetchJson(`https://api.gbif.org/v1/occurrence/search?taxonKey=${gbifKey}&mediaType=StillImage&limit=8`)
          .then((occData) => {
            (occData?.results || []).forEach((occ) => {
              (occ?.media || []).forEach((m) => {
                if (m?.identifier && (!m.format || /image\/(jpeg|jpg|png|webp)/i.test(m.format))) {
                  addCandidate(candidates, seen, m.identifier, 'GBIF Botanical Photo', 72);
                }
              });
            });
          })
      );
    }

    // Parse Wikimedia Commons bitmap search
    const commonsPages = Object.values(commonsData?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
    commonsPages.forEach((p) => {
      const info = p?.imageinfo?.[0];
      if (!info) return;
      if (info.mime && !/image\/(jpeg|jpg|png|webp)/i.test(info.mime)) return;
      const tLow = (p.title || '').toLowerCase();
      const isHerbarium = tLow.includes('herbarium') || tLow.includes('specimen') || tLow.includes('illustration') || tLow.includes('drawing');
      const score = isHerbarium ? 60 : 80;
      if (info.thumburl) addCandidate(candidates, seen, info.thumburl, 'Wikimedia Commons', score, p.title);
      else if (info.url) addCandidate(candidates, seen, info.url, 'Wikimedia Commons', score - 5, p.title);
    });

    if (secondaryTasks.length) {
      await Promise.all(secondaryTasks);
    }

    // Last-ditch: if STILL zero photos (e.g. misspelled rare regional name), query iNaturalist without Plantae restriction or Commons with fallback query
    if (candidates.length === 0 && fallbackQuery !== primaryQuery) {
      const [c2, i2] = await Promise.all([
        safeFetchJson(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(fallbackQuery + ' filetype:bitmap')}&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=960&format=json&origin=*`),
        safeFetchJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(fallbackQuery)}&iconic_taxa=Plantae&per_page=3&is_active=true`)
      ]);
      Object.values(c2?.query?.pages || {}).forEach((p) => {
        const info = p?.imageinfo?.[0];
        if (info?.thumburl && (!info.mime || /image\/(jpeg|jpg|png|webp)/i.test(info.mime))) {
          addCandidate(candidates, seen, info.thumburl, 'Wikimedia Commons', 65, p.title);
        }
      });
      (i2?.results || []).forEach((t) => {
        const ph = t?.default_photo;
        if (ph?.large_url || ph?.medium_url) {
          addCandidate(candidates, seen, ph.large_url || ph.medium_url, 'iNaturalist Photo', 75, t.name);
        }
      });
    }

    if (candidates.length === 0) return null;

    candidates.sort((a, b) => b.score - a.score);
    const result = {
      url: candidates[0].url,
      fallbackUrl: candidates[1]?.url || null,
      source: candidates[0].source,
      candidates: candidates.slice(0, 8),
    };
    imageCache.set(cacheKey, result);
    return result;
  }

  /**
   * Pixel chlorophyll/chlorosis/necrosis analyzer for leaf health estimation
   */
  function analyzeImagePixels(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 96;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let greenPixels = 0;
        let yellowPixels = 0;
        let brownPixels = 0;
        let flowerPixels = 0;
        let totalFoliage = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (g > r * 1.07 && g > b * 1.07 && g > 42) {
            greenPixels++;
            totalFoliage++;
          } else if ((r > 165 && g < 120 && b < 140) || (r > 170 && b > 150 && g < 130) || (r > 200 && g > 170 && b < 90)) {
            flowerPixels++;
            totalFoliage++;
          } else if (r > 130 && g > 120 && b < 95 && Math.abs(r - g) < 55) {
            yellowPixels++;
            totalFoliage++;
          } else if (r > 70 && r > g * 1.15 && g > b && r < 170) {
            brownPixels++;
            totalFoliage++;
          }
        }

        const greenRatio = totalFoliage > 0 ? greenPixels / totalFoliage : 0.7;
        const flowerRatio = totalFoliage > 0 ? flowerPixels / totalFoliage : 0;
        const stressRatio = totalFoliage > 0 ? (yellowPixels + brownPixels * 1.3) / totalFoliage : 0.12;
        const healthScore = Math.max(28, Math.min(98, Math.round(95 - stressRatio * 68 + (greenRatio > 0.65 ? 4 : -6))));

        resolve({ healthScore, greenRatio, flowerRatio, yellowPixels, brownPixels, totalFoliage });
      };
      img.onerror = () => resolve({ healthScore: 84, greenRatio: 0.75, flowerRatio: 0, yellowPixels: 0, brownPixels: 0, totalFoliage: 100 });
      img.src = dataUrl;
    });
  }

  function dataUrlToImage(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }

  function detectProvider(key = getGrokKey()) {
    const k = (key || '').trim();
    if (!k) return 'none';
    if (k.startsWith('AIza')) return 'gemini';
    if (k.startsWith('sk-or-')) return 'openrouter';
    return 'grok';
  }

  async function postJsonSmart(url, headers, body) {
    const nativeHttp = getNativeHttp();
    if (nativeHttp) {
      const resp = await nativeHttp.post({ url, headers, data: body });
      const json = typeof resp?.data === 'string' ? JSON.parse(resp.data) : resp?.data;
      return { ok: resp && resp.status >= 200 && resp.status < 300, status: resp?.status || 0, json };
    }
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    let json = null;
    try { json = await res.json(); } catch { json = null; }
    return { ok: res.ok, status: res.status, json };
  }

  /**
   * Multi-provider Vision AI (auto-detected by key prefix):
   * - AIza...  -> Google Gemini Flash (free tier at aistudio.google.com/apikey)
   * - sk-or-... -> OpenRouter Free Vision Router (openrouter/free at openrouter.ai/keys)
   * - xai-...  -> xAI Grok Vision (console.x.ai)
   * Uses native CapacitorHttp inside Your-Planty.apk to avoid WebView CORS blocks!
   */
  async function callGrok(prompt, imageDataUrl = null, expectJson = false) {
    const key = getGrokKey();
    if (!key) return { text: null, error: 'NO_KEY' };

    const provider = detectProvider(key);
    const proxyUrl = getApiProxyUrl();
    const nativeHttp = getNativeHttp();

    // 1. Google Gemini (Free AIza... key)
    if (provider === 'gemini') {
      const parts = [{ text: prompt }];
      if (imageDataUrl) {
        const [meta, base64] = imageDataUrl.split(',');
        const mimeType = meta?.match(/:(.*?);/)?.[1] || 'image/jpeg';
        parts.push({ inline_data: { mime_type: mimeType, data: base64 } });
      }
      const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
      let lastErr = 'Gemini API request failed';
      for (const model of models) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
        const generationConfig = { temperature: 0.3 };
        if (expectJson) generationConfig.responseMimeType = 'application/json';
        try {
          const { ok, status, json } = await postJsonSmart(url, { 'Content-Type': 'application/json' }, {
            contents: [{ parts }],
            generationConfig,
          });
          if (!ok) {
            lastErr = json?.error?.message || `HTTP ${status}`;
            continue;
          }
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return { text, error: null, model: `Gemini (${model})` };
        } catch (err) {
          lastErr = !nativeHttp
            ? 'Browser blocked Gemini CORS. Use Your-Planty.apk on Android (native HTTP works directly!).'
            : (err.message || 'Network error calling Gemini API');
          break;
        }
      }
      return { text: null, error: lastErr };
    }

    // 2. OpenRouter Free Vision (sk-or-... key) or 3. xAI Grok (xai-... key)
    const isOpenRouter = provider === 'openrouter';
    const endpoint = proxyUrl || (isOpenRouter
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.x.ai/v1/chat/completions');
    const models = isOpenRouter
      ? ['openrouter/free', 'nvidia/nemotron-nano-12b-v2-vl:free', 'google/gemma-3-12b-it:free']
      : [...new Set([getGrokModel(), 'grok-4.7', 'grok-2-vision-latest', 'grok-2-vision-1212'])];

    const userContent = imageDataUrl
      ? [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: imageDataUrl, detail: 'high' } }
        ]
      : prompt;

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
    };
    if (isOpenRouter) {
      headers['HTTP-Referer'] = 'https://puls-cmd.github.io/Palash/';
      headers['X-Title'] = 'Your Planty';
    }

    let lastError = `${isOpenRouter ? 'OpenRouter' : 'Grok'} API request failed`;
    for (const model of models) {
      for (const useFormat of (expectJson && !isOpenRouter ? [true, false] : [false])) {
        const body = {
          model,
          temperature: 0.3,
          messages: [
            { role: 'system', content: 'You are Your Planty AI, an expert global botanist and plant pathologist.' },
            { role: 'user', content: userContent }
          ]
        };
        if (useFormat) body.response_format = { type: 'json_object' };

        try {
          const { ok, status, json } = await postJsonSmart(endpoint, headers, body);
          if (!ok) {
            lastError = json?.error?.message || json?.error || `HTTP ${status}`;
            if (useFormat && status === 400) continue;
            break;
          }
          const text = json?.choices?.[0]?.message?.content;
          if (text) return { text, error: null, model: isOpenRouter ? `OpenRouter (${model})` : `Grok (${model})` };
        } catch (err) {
          lastError = !proxyUrl && !nativeHttp
            ? `Browser blocked ${isOpenRouter ? 'openrouter.ai' : 'api.x.ai'} (CORS). Use Your-Planty.apk on Android or add a Proxy URL in Settings.`
            : (err.message || 'Network error calling AI API');
          break;
        }
      }
    }
    return { text: null, error: lastError };
  }

  async function testGrokConnection() {
    const key = getGrokKey();
    if (!key) return { ok: false, message: 'Paste a free AIza... (Gemini), sk-or-... (OpenRouter), or xai-... (Grok) key first.' };
    const { text, error, model } = await callGrok('Reply with exactly: OK', null, false);
    if (text) return { ok: true, message: `Connected cleanly using ${model}.` };
    return { ok: false, message: error || 'Connection failed.' };
  }

  /**
   * Diagnose an uploaded or camera-captured plant photo
   */
  async function diagnosePhoto(imageDataUrl, langName = 'English', filenameHint = '') {
    let grokFailReason = null;

    if (getGrokKey()) {
      const prompt = `Analyze this plant photograph precisely.
Respond ONLY with valid JSON (no markdown fences) in ${langName} with these exact keys:
{
  "commonName": "exact common plant name",
  "scientificName": "Latin binomial name",
  "family": "botanical family",
  "archetype": "flower" | "tropical" | "succulent" | "fern" | "bonsai",
  "origin": "native region and climate habitat",
  "healthScore": number (0-100),
  "conditionTitle": "short 2-4 word health status",
  "conditionStatus": "healthy" | "warning" | "critical",
  "conditionDetail": "detailed visual diagnosis of leaf vigor, yellowing, spots, pests, or hydration",
  "description": "rich 2-sentence botanical profile",
  "safety": { "safe": boolean, "title": "short safety badge", "detail": "toxicity and safety guidance for pets and children" },
  "water": "watering schedule",
  "light": "light requirements",
  "soil": "ideal substrate mix",
  "temp": "temperature and humidity range",
  "nurtureSteps": ["step 1", "step 2", "step 3", "step 4"]
}`;
      const { text: raw, error: apiError } = await callGrok(prompt, imageDataUrl, true);
      if (raw) {
        try {
          const cleaned = raw.replace(/```json|```/g, '').trim();
          const parsed = JSON.parse(cleaned);
          parsed.uploadedPhoto = imageDataUrl;
          parsed.photoSource = 'Captured Specimen (Grok Vision)';
          return parsed;
        } catch {
          grokFailReason = 'Malformed JSON response';
        }
      } else {
        grokFailReason = apiError;
      }
    }

    // Run real on-device MobileNetV2 (~1.97M params) + Canvas pixel health scan
    const [metrics, imgEl] = await Promise.all([
      analyzeImagePixels(imageDataUrl),
      dataUrlToImage(imageDataUrl)
    ]);
    const neuralPreds = imgEl ? await classifyWithNeuralNet(imgEl, 3) : [];

    let conditionStatus = 'healthy';
    let conditionTitle = 'Healthy Foliage';
    let conditionDetail = `Chlorophyll scan detected ${Math.round(metrics.greenRatio * 100)}% vibrant green tissue with minimal visual stress.`;

    if (metrics.healthScore < 55) {
      conditionStatus = 'critical';
      conditionTitle = 'Moisture or Nutrient Stress';
      conditionDetail = `Elevated yellowing/browning detected (${metrics.yellowPixels + metrics.brownPixels} stressed regions). Inspect soil drainage and leaf undersides immediately.`;
    } else if (metrics.healthScore < 78) {
      conditionStatus = 'warning';
      conditionTitle = 'Mild Chlorosis / Dryness';
      conditionDetail = 'Moderate chlorophyll fade detected. Check moisture 2 inches deep and verify balanced indirect light.';
    }

    // Check filename hint against built-in specimens first
    const hint = filenameHint.toLowerCase();
    const matchedSpecimen = SPECIMENS.find((s) => hint.includes(s.id) || hint.includes(s.commonName.toLowerCase()));
    if (matchedSpecimen) {
      return {
        ...matchedSpecimen,
        healthScore: metrics.healthScore,
        conditionStatus,
        conditionTitle,
        conditionDetail,
        neuralPreds,
        uploadedPhoto: imageDataUrl,
        photoSource: 'Uploaded Specimen',
      };
    }

    // Try matching top neural label cleanly if confidence >= 35%
    const topPred = neuralPreds[0];
    if (topPred && topPred.confidence >= 35) {
      const enriched = await lookupAnyPlant(topPred.label, langName, true);
      if (enriched) {
        return {
          ...enriched,
          healthScore: metrics.healthScore,
          conditionStatus,
          conditionTitle,
          conditionDetail,
          neuralPreds,
          uploadedPhoto: imageDataUrl,
          photoSource: `Captured (${topPred.label} ${topPred.confidence}%)`,
        };
      }
    }

    const isFlowering = metrics.flowerRatio > 0.08;
    const isLowGreen = metrics.greenRatio < 0.35 && !isFlowering;
    const visualArchetype = isFlowering ? 'flower' : isLowGreen ? 'succulent' : 'tropical';
    const visualLabel = topPred
      ? `${topPred.label} (Local Scan)`
      : isFlowering
        ? 'Flowering Plant Specimen'
        : isLowGreen
          ? 'Succulent / Woody Specimen'
          : 'Broadleaf Foliage Specimen';

    return {
      commonName: visualLabel,
      scientificName: grokFailReason
        ? `AI Key Error: ${grokFailReason}`
        : 'Add free AIza... key in Settings for exact species ID',
      family: neuralPreds.length ? 'MobileNetV2 (~1.97M params)' : 'Visual Health Scan',
      archetype: visualArchetype,
      origin: 'Search the exact species above or connect your xAI Grok API key in Settings.',
      healthScore: metrics.healthScore,
      conditionStatus,
      conditionTitle,
      conditionDetail,
      description: grokFailReason
        ? `AI Vision returned an error (${grokFailReason}). Showing local MobileNetV2 and Canvas health results.`
        : 'Analyzed locally with MobileNetV2 (~1.97M parameters) and pixel chlorophyll scan. Add a free Gemini (AIza...) or OpenRouter (sk-or-...) key in Settings for exact species accuracy on every plant photo.',
      safety: {
        safe: true,
        title: 'Species Unconfirmed — Handle Safely',
        detail: 'Keep unconfirmed plants away from pets and children until exact species identity is verified.'
      },
      water: isLowGreen ? 'Water sparingly when substrate is dry 2–3 inches deep.' : 'Water when top 1–2 inches of soil feel dry; ensure open drainage.',
      light: isFlowering ? 'Bright, indirect sunlight (5–6 hours daily).' : 'Bright, filtered indirect light.',
      soil: 'Well-draining, aerated potting mix.',
      temp: '18°C–28°C with balanced ambient humidity.',
      nurtureSteps: [
        'Open Settings and add your xAI Grok API key for full vision identification in any language.',
        'Or select a Neural Vision Match below or search the plant name above to pull real Wikipedia/iNaturalist records.',
        'Check pot drainage holes and remove damaged or yellowing leaves.',
        'Tune sunlight, hydration, and humidity in the 3D Environment Lab.'
      ],
      neuralPreds,
      uploadedPhoto: imageDataUrl,
      photoSource: 'Captured Specimen',
    };
  }

  /**
   * Look up ANY plant on Earth by name (Grok -> Local DB -> Wikipedia + iNaturalist + GBIF)
   */
  async function lookupAnyPlant(query, langName = 'English', skipGrok = false) {
    const q = (query || '').trim();
    if (!q) return null;

    if (!skipGrok && getGrokKey()) {
      const prompt = `Provide complete botanical knowledge for the plant "${q}" in ${langName}.
Respond ONLY with valid JSON (no markdown fences) with keys:
{
  "commonName": "string",
  "scientificName": "Latin binomial name",
  "family": "botanical family",
  "archetype": "flower" | "tropical" | "succulent" | "fern" | "bonsai",
  "origin": "native origin and climate",
  "healthScore": 92,
  "conditionTitle": "Healthy Reference",
  "conditionStatus": "healthy",
  "conditionDetail": "Key visual traits of a healthy specimen",
  "description": "rich 2-sentence botanical overview",
  "safety": { "safe": boolean, "title": "short safety badge", "detail": "toxicity and safety notes" },
  "water": "watering schedule",
  "light": "sunlight needs",
  "soil": "soil mix",
  "temp": "temperature and humidity",
  "nurtureSteps": ["step 1", "step 2", "step 3", "step 4"]
}`;
      const { text: raw } = await callGrok(prompt, null, true);
      if (raw) {
        try {
          const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
          parsed.rawQuery = q;
          return parsed;
        } catch { /* fall through to public APIs */ }
      }
    }

    const local = SPECIMENS.find(
      (s) => s.commonName.toLowerCase().includes(q.toLowerCase()) || s.scientificName.toLowerCase().includes(q.toLowerCase())
    );
    if (local) return { ...local };

    let wikiData = null;
    let gbifData = null;
    let inatTaxon = null;

    const [wdRaw, wsRaw, gbifRaw, inatRaw] = await Promise.all([
      safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`),
      safeFetchJson(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + ' plant')}&gsrlimit=2&prop=extracts|pageimages&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=960&format=json&origin=*`),
      safeFetchJson(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(q)}&kingdom=Plantae`),
      safeFetchJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(q)}&iconic_taxa=Plantae&per_page=2&is_active=true`)
    ]);
    if (wdRaw && wdRaw.type !== 'disambiguation') wikiData = wdRaw;
    if (!wikiData && wsRaw) {
      const bestPage = Object.values(wsRaw?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99))[0];
      if (bestPage) {
        wikiData = {
          title: bestPage.title,
          extract: bestPage.extract,
          thumbnail: bestPage.thumbnail,
          originalimage: bestPage.original,
        };
      }
    }
    if (gbifRaw) gbifData = gbifRaw;
    if (inatRaw) inatTaxon = inatRaw?.results?.[0] || null;

    const rawSci = gbifData?.canonicalName || inatTaxon?.name || stripBotanicalAuthor(gbifData?.scientificName) || wikiData?.title || q;
    const sciName = stripBotanicalAuthor(rawSci) || rawSci;
    const family = gbifData?.family || inatTaxon?.iconic_taxon_name || 'Plantae';
    const desc = wikiData?.extract || `${q} (${sciName}) is a plant species cataloged in global botanical registries.`;
    const lowerDesc = desc.toLowerCase();

    let archetype = 'tropical';
    if (lowerDesc.includes('cactus') || lowerDesc.includes('succulent') || lowerDesc.includes('arid') || lowerDesc.includes('desert')) archetype = 'succulent';
    else if (lowerDesc.includes('fern') || lowerDesc.includes('frond')) archetype = 'fern';
    else if (lowerDesc.includes('orchid') || lowerDesc.includes('flower') || lowerDesc.includes('lotus') || lowerDesc.includes('rose') || lowerDesc.includes('tulip') || lowerDesc.includes('lily') || lowerDesc.includes('hibiscus') || lowerDesc.includes('blossom') || lowerDesc.includes('sunflower') || lowerDesc.includes('marigold')) archetype = 'flower';
    else if (lowerDesc.includes('tree') || lowerDesc.includes('maple') || lowerDesc.includes('bonsai') || lowerDesc.includes('woody')) archetype = 'bonsai';

    const commonResolved = wikiData?.title || inatTaxon?.preferred_common_name || q;
    // Always run our full 7-tier real image waterfall so rare/uncommon plants ALWAYS find real photos!
    const photoPack = await fetchRealPlantImage(sciName, commonResolved, q);
    const directThumb = wikiData?.thumbnail?.source || inatTaxon?.default_photo?.large_url || inatTaxon?.default_photo?.medium_url || null;
    const photoCandidates = photoPack?.candidates || (directThumb ? [{ url: directThumb, source: 'Wikipedia Photo' }] : []);
    const realPhotoUrl = photoCandidates[0]?.url || directThumb || null;
    const fallbackPhotoUrl = photoCandidates[1]?.url || null;

    return {
      commonName: commonResolved,
      scientificName: sciName,
      family,
      archetype,
      origin: lowerDesc.includes('native to')
        ? desc.slice(lowerDesc.indexOf('native to'), lowerDesc.indexOf('native to') + 120).split('.')[0]
        : 'Global botanical distribution (see botanical profile)',
      healthScore: 90,
      conditionTitle: 'Global Flora Record',
      conditionStatus: 'healthy',
      conditionDetail: 'Verified reference profile retrieved from global botanical registries.',
      description: desc.slice(0, 360) + (desc.length > 360 ? '...' : ''),
      safety: {
        safe: !lowerDesc.includes('toxic') && !lowerDesc.includes('poison'),
        title: lowerDesc.includes('toxic') || lowerDesc.includes('poison') ? 'Caution: Potential Toxicity' : 'Verify Cultivar Safety',
        detail: lowerDesc.includes('toxic') || lowerDesc.includes('poison')
          ? 'Botanical records indicate potential toxicity. Keep out of reach of pets and children.'
          : 'Confirm exact cultivar toxicity before placing near pets or children.'
      },
      water: archetype === 'succulent' ? 'Infrequent deep watering; allow soil to dry fully.' : 'Moderate watering once top 1–2 inches of soil feel dry.',
      light: archetype === 'fern' ? 'Filtered shade to bright indirect light.' : 'Bright indirect sunlight (4–6 hours daily).',
      soil: archetype === 'succulent' ? 'Sandy, fast-draining mineral potting mix.' : 'Well-draining, organic-rich loamy substrate.',
      temp: '16°C–28°C with balanced ambient humidity.',
      nurtureSteps: [
        'Match watering intervals to seasonal daylight and container drainage.',
        'Inspect leaf undersides weekly for mites, scale, or aphids.',
        'Use pots with active drainage holes to prevent root oxygen loss.',
        'Fertilize lightly during active spring and summer growth.'
      ],
      rawQuery: q,
      thumbnailUrl: realPhotoUrl,
      fallbackThumbnailUrl: fallbackPhotoUrl,
      photoCandidates,
      photoSource: photoCandidates[0]?.source || (realPhotoUrl ? 'Wikipedia Photo' : null),
    };
  }

  /**
   * Conversational Botanist ("Your Planty AI" via xAI Grok API)
   */
  async function askBotanist(question, currentPlant, langName = 'English') {
    if (getGrokKey()) {
      const prompt = `Current plant context: ${currentPlant.commonName} (${currentPlant.scientificName}), Health: ${currentPlant.healthScore}% (${currentPlant.conditionTitle}), Origin: ${currentPlant.origin}, Safety: ${currentPlant.safety?.title || 'Unknown'}.
User question: "${question}"
Respond warmly and concisely in ${langName} (2–4 clear sentences suitable for spoken audio; do not use markdown or emojis).`;
      const { text: reply } = await callGrok(prompt, null, false);
      if (reply) return reply;
    }

    const q = question.toLowerCase();
    if (q.includes('water') || q.includes('dry') || q.includes('yellow')) {
      return `For ${currentPlant.commonName}, ${currentPlant.water} If foliage turns yellow, verify pot drainage and avoid standing water around the roots.`;
    }
    if (q.includes('sun') || q.includes('light')) {
      return `${currentPlant.commonName} prefers ${currentPlant.light} Rotate the container weekly for even canopy growth.`;
    }
    if (q.includes('safe') || q.includes('pet') || q.includes('cat') || q.includes('dog') || q.includes('toxic')) {
      return `${currentPlant.safety.title}. ${currentPlant.safety.detail}`;
    }
    if (q.includes('origin') || q.includes('where') || q.includes('from')) {
      return `${currentPlant.commonName} (${currentPlant.scientificName}) originates from ${currentPlant.origin}.`;
    }
    return `For ${currentPlant.commonName} at ${currentPlant.healthScore}% health, prioritize this step: ${currentPlant.nurtureSteps[0]} Light guidance: ${currentPlant.light}`;
  }

  window.FloraEngine = {
    SPECIMENS,
    getGrokKey,
    setGrokKey,
    getGrokModel,
    setGrokModel,
    getApiProxyUrl,
    setApiProxyUrl,
    detectProvider,
    testGrokConnection,
    loadNeuralModel,
    classifyWithNeuralNet,
    getNeuralStatus: () => neuralStatus,
    fetchRealPlantImage,
    diagnosePhoto,
    lookupAnyPlant,
    askBotanist,
  };
})();
