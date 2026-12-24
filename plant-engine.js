/**
 * Your Planty — Fast 2D Plant Vision, Google Search Engine & 7-Tier Real Photo Engine
 *
 * Search & Recognition Stack:
 * 1) Google Search Engine:
 *    - Official Google Search Grounding inside Gemini (AQ... / AIza... -> tools: [{ google_search: {} }])
 *    - Official Google Programmable Search Engine / Custom Search JSON API (optional key + cx)
 *      for embedded Google Web results and Google Images photos
 *    - Direct 1-tap Google Web / Google Images / Google Lens links
 * 2) Vision AI (compressed max 800px JPEG for fast mobile scans):
 *    - Google Gemini Flash (primary, AQ... / AIza... -> gemini-2.5-flash / 2.0-flash / 1.5-flash)
 *    - OpenRouter Free Vision (optional, sk-or-...)
 *    - xAI Grok Vision (optional, xai-...)
 *    Uses native CapacitorHttp inside Your-Planty.apk to avoid WebView CORS blocks!
 * 3) Botanical Enrichment & Zero-Key Fallback (Wikipedia -> Wikidata -> iNaturalist -> GBIF -> Commons -> OpenAlex)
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

  // Common, rare & regional flower/plant alias map (solves flower search & disambiguation bugs!)
  const FLOWER_ALIASES = {
    'rose': 'Rosa',
    'red rose': 'Rosa chinensis',
    'china rose': 'Hibiscus rosa-sinensis',
    'desert rose': 'Adenium obesum',
    'moss rose': 'Portulaca grandiflora',
    'hibiscus': 'Hibiscus rosa-sinensis',
    'gudhal': 'Hibiscus rosa-sinensis',
    'jaswand': 'Hibiscus rosa-sinensis',
    'lotus': 'Nelumbo nucifera',
    'sacred lotus': 'Nelumbo nucifera',
    'kamal': 'Nelumbo nucifera',
    'blue lotus': 'Nymphaea caerulea',
    'water lily': 'Nymphaea',
    'jasmine': 'Jasminum sambac',
    'mogra': 'Jasminum sambac',
    'chameli': 'Jasminum grandiflorum',
    'marigold': 'Tagetes erecta',
    'genda': 'Tagetes erecta',
    'champa': 'Plumeria',
    'frangipani': 'Plumeria',
    'parijat': 'Nyctanthes arbor-tristis',
    'night jasmine': 'Nyctanthes arbor-tristis',
    'harsingar': 'Nyctanthes arbor-tristis',
    'raat ki rani': 'Cestrum nocturnum',
    'aparajita': 'Clitoria ternatea',
    'butterfly pea': 'Clitoria ternatea',
    'brahma kamal': 'Saussurea obvallata',
    'kadupul': 'Epiphyllum oxypetalum',
    'queen of the night': 'Epiphyllum oxypetalum',
    'sadabahar': 'Catharanthus roseus',
    'periwinkle': 'Catharanthus roseus',
    'kaner': 'Nerium oleander',
    'oleander': 'Nerium oleander',
    'nilakurinji': 'Strobilanthes kunthiana',
    'tulsi': 'Ocimum tenuiflorum',
    'holy basil': 'Ocimum tenuiflorum',
    'neem': 'Azadirachta indica',
    'sunflower': 'Helianthus annuus',
    'surajmukhi': 'Helianthus annuus',
    'tulip': 'Tulipa',
    'orchid': 'Orchidaceae',
    'lily': 'Lilium',
    'peace lily': 'Spathiphyllum wallisii',
    'lavender': 'Lavandula',
    'daffodil': 'Narcissus',
    'daisy': 'Bellis perennis',
    'dahlia': 'Dahlia',
    'chrysanthemum': 'Chrysanthemum',
    'bougainvillea': 'Bougainvillea',
    'hydrangea': 'Hydrangea',
    'peony': 'Paeonia',
    'poppy': 'Papaver',
    'petunia': 'Petunia',
    'zinnia': 'Zinnia',
    'corpse flower': 'Amorphophallus titanum',
    'titan arum': 'Amorphophallus titanum',
    'rafflesia': 'Rafflesia arnoldii',
    'ghost orchid': 'Dendrophylax lindenii',
    "middlemist's red": 'Camellia japonica',
    'middlemist red': 'Camellia japonica',
    'middlemists red': 'Camellia japonica',
    "middlemist's camellia": 'Camellia japonica',
    'middlemist camellia': 'Camellia japonica',
    'middlemist': 'Camellia japonica',
    'camellia': 'Camellia japonica',
    'golden camellia': 'Camellia nitidissima',
    'jade vine': 'Strongylodon macrobotrys',
    'chocolate cosmos': 'Cosmos atrosanguineus',
    'franklin tree': 'Franklinia alatamaha',
    'gibraltar campion': 'Silene tomentosa',
    "parrot's beak": 'Lotus berthelotii',
    'parrots beak': 'Lotus berthelotii',
    "koki'o": 'Kokia cookei',
    "wood's cycad": 'Encephalartos woodii',
    'welwitschia': 'Welwitschia mirabilis',
    "dragon's blood tree": 'Dracaena cinnabari',
    'black bat flower': 'Tacca chantrieri',
    'monkey orchid': 'Dracula simia',
    'bee orchid': 'Ophrys apifera',
    'blue poppy': 'Meconopsis betonicifolia',
    'himalayan blue poppy': 'Meconopsis betonicifolia',
    'bleeding heart': 'Lamprocapnos spectabilis',
    "rothschild's slipper orchid": 'Paphiopedilum rothschildianum',
    "lady's slipper orchid": 'Cypripedium calceolus',
    'fire lily': 'Gloriosa superba',
    'flame lily': 'Gloriosa superba',
    'bird of paradise': 'Strelitzia reginae',
    'juliet rose': 'Rosa',
    'rainbow eucalyptus': 'Eucalyptus deglupta',
    'western underground orchid': 'Rhizanthella gardneri',
    'silversword': 'Argyroxiphium sandwicense',
    'silver sword': 'Argyroxiphium sandwicense',
    'sakura': 'Prunus serrulata',
    'cherry blossom': 'Prunus serrulata',
    'wisteria': 'Wisteria',
    'pitcher plant': 'Nepenthes',
    'venus flytrap': 'Dionaea muscipula',
    'sundew': 'Drosera',
    'edelweiss': 'Leontopodium alpinum',
    'snowdrop': 'Galanthus',
    'king protea': 'Protea cynaroides',
    'night blooming cereus': 'Epiphyllum oxypetalum',
    'blue pea': 'Clitoria ternatea',
    'madhumalti': 'Combretum indicum',
    'kamini': 'Murraya paniculata',
    'indian lotus': 'Nelumbo nucifera',
    'money plant': 'Epipremnum aureum',
    'gulmohar': 'Delonix regia',
    'amaltas': 'Cassia fistula',
    'palash': 'Butea monosperma',
    'ashoka': 'Saraca asoca',
    'banyan': 'Ficus benghalensis',
    'peepal': 'Ficus religiosa',
  };

  // Verified metadata for ultra-rare cultivars & species lacking standalone binomial entries
  const RARE_CULTIVARS = {
    "middlemist's red": {
      commonName: "Middlemist's Red",
      scientificName: "Camellia japonica 'Middlemist's Red'",
      lookupName: 'Camellia japonica',
      family: 'Theaceae',
      archetype: 'flower',
      origin: 'Bred in China; brought to Britain in 1804 by nurseryman John Middlemist. Only two widely known surviving specimens exist today: Chiswick House (London) and Treaty House (Waitangi, New Zealand).',
      description: "One of the world's rarest flowering plants, Middlemist's Red is a deep rose-pink cultivar of Camellia japonica that blooms in conservatory conditions with layered velvet petals resembling a rose.",
      safety: { safe: true, title: 'Non-Toxic to Pets & Children', detail: 'Camellia japonica is generally non-toxic to cats, dogs, and horses.' },
      water: 'Keep soil evenly moist (never soggy) with rainwater or soft filtered water.',
      light: 'Bright filtered light or gentle morning sun; protect from harsh afternoon heat.',
      soil: 'Acidic, humus-rich, well-draining ericaceous potting mix (pH 5.5–6.2).',
      temp: '10°C–22°C cool conservatory climate with moderate humidity (50–65%).',
    },
    'juliet rose': {
      commonName: 'Juliet Rose',
      scientificName: "Rosa 'Ausjameson' (Juliet)",
      lookupName: 'Rosa',
      family: 'Rosaceae',
      archetype: 'flower',
      origin: 'Bred in England by David Austin over 15 years and unveiled at the 2006 Chelsea Flower Show.',
      description: 'Famous as one of the rarest luxury cut-flower roses, the Juliet Rose produces apricot-peach rosette blooms with a light tea fragrance.',
      safety: { safe: true, title: 'Non-Toxic Petals', detail: 'Petals are non-toxic to cats and dogs, though thorns can irritate skin.' },
      water: 'Deep watering every 3–4 days at the soil base.',
      light: 'Full sunlight (6+ hours daily).',
      soil: 'Rich, slightly acidic loamy soil (pH 6.0–6.5).',
      temp: '15°C–26°C temperate climate.',
    },
    'jade vine': {
      commonName: 'Jade Vine',
      scientificName: 'Strongylodon macrobotrys',
      lookupName: 'Strongylodon macrobotrys',
      family: 'Fabaceae',
      archetype: 'flower',
      origin: 'Native to tropical rainforests of the Philippines (Luzon, Mindoro, and Catanduanes).',
      description: 'An extraordinary rare woody climbing vine producing hanging clusters of luminous turquoise-jade claw-shaped flowers pollinated in the wild by fruit bats.',
      safety: { safe: true, title: 'Verify Cultivar Safety', detail: 'Keep ornamental vines out of reach of chewing pets until confirmed.' },
      water: 'Keep evenly moist in warm weather with excellent drainage.',
      light: 'Bright filtered sunlight; warm tropical conservatory conditions.',
      soil: 'Humus-rich, moist, well-aerating tropical potting mix.',
      temp: '20°C–30°C with high humidity (65–85%).',
    },
    'chocolate cosmos': {
      commonName: 'Chocolate Cosmos',
      scientificName: 'Cosmos atrosanguineus',
      lookupName: 'Cosmos atrosanguineus',
      family: 'Asteraceae',
      archetype: 'flower',
      origin: 'Endemic to central Mexico; believed extinct in the wild and propagated from a single clone since 1902.',
      description: 'A velvety dark maroon-brown tuberous perennial celebrated for its unmistakable sweet vanilla-chocolate fragrance in warm sunshine.',
      safety: { safe: true, title: 'Generally Non-Toxic', detail: 'Considered non-toxic to pets and children; avoid ingesting tubers.' },
      water: 'Moderate watering during active growth; keep drier during winter dormancy.',
      light: 'Full direct sunlight (6+ hours daily) enhances bloom fragrance.',
      soil: 'Fertile, light, well-draining sandy loam.',
      temp: '15°C–26°C; protect tubers from frost.',
    },
    'franklin tree': {
      commonName: 'Franklin Tree',
      scientificName: 'Franklinia alatamaha',
      lookupName: 'Franklinia alatamaha',
      family: 'Theaceae',
      archetype: 'flower',
      origin: 'Formerly native to the Altamaha River valley in Georgia, USA; extinct in the wild since 1803.',
      description: 'Saved by botanists John and William Bartram, this rare small tree produces fragrant white camellia-like blooms with golden stamens in late summer alongside brilliant crimson autumn foliage.',
      safety: { safe: true, title: 'Non-Toxic Ornamental Tree', detail: 'Generally non-toxic to pets and children.' },
      water: 'Keep soil consistently moist, especially in young trees.',
      light: 'Full sun to light afternoon shade.',
      soil: 'Acidic, organically rich, well-draining loam (pH 5.0–6.0).',
      temp: 'Temperate climate (hardy to roughly -20°C once established).',
    },
    'ghost orchid': {
      commonName: 'Ghost Orchid',
      scientificName: 'Dendrophylax lindenii',
      lookupName: 'Dendrophylax lindenii',
      family: 'Orchidaceae',
      archetype: 'flower',
      origin: 'Rare endangered epiphyte native to swampy forests of southern Florida, Cuba, and the Bahamas.',
      description: 'A leafless orchid whose white nocturnal blossoms appear to float on tree trunks, sustained by photosynthetic roots clinging to rough bark.',
      safety: { safe: true, title: 'Protected Rare Species', detail: 'Legally protected in the wild — never collect wild specimens.' },
      water: 'Frequent soft rainwater misting with strong airflow.',
      light: 'Dappled canopy shade.',
      soil: 'Epiphytic — mounted on bark, never potted in soil.',
      temp: '20°C–30°C with very high humidity (75–90%).',
    },
  };

  function normalizeQuery(rawQuery) {
    return String(rawQuery || '')
      .replace(/[\u2018\u2019\u201B\u02BC`]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function resolveCultivarMeta(rawQuery) {
    const low = normalizeQuery(rawQuery).toLowerCase();
    const compact = low.replace(/['’]/g, '');
    if (RARE_CULTIVARS[low]) return RARE_CULTIVARS[low];
    for (const [key, meta] of Object.entries(RARE_CULTIVARS)) {
      if (key.replace(/['’]/g, '') === compact || low.includes(key) || (key.includes('middlemist') && compact.includes('middlemist'))) {
        return meta;
      }
    }
    return null;
  }

  function resolveFlowerAlias(rawQuery) {
    const q = normalizeQuery(rawQuery);
    const low = q.toLowerCase();
    const noApos = low.replace(/'s\b/g, '').replace(/'/g, '');
    const cultivar = resolveCultivarMeta(q);
    if (cultivar) return cultivar.lookupName;
    if (FLOWER_ALIASES[low]) return FLOWER_ALIASES[low];
    if (FLOWER_ALIASES[noApos]) return FLOWER_ALIASES[noApos];
    const sorted = Object.keys(FLOWER_ALIASES).sort((a, b) => b.length - a.length);
    for (const alias of sorted) {
      if (alias.length >= 4 && new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(low)) {
        return FLOWER_ALIASES[alias];
      }
    }
    return q;
  }

  // Detect if we are being served directly by our Python Flask backend (/api/research)
  let pythonBackendAvailable = null;
  async function checkPythonBackend() {
    if (pythonBackendAvailable !== null) return pythonBackendAvailable;
    if (!location.protocol.startsWith('http')) { pythonBackendAvailable = false; return false; }
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 1200);
      const res = await fetch('/api/health', { signal: ctrl.signal });
      clearTimeout(t);
      pythonBackendAvailable = res.ok;
    } catch {
      pythonBackendAvailable = false;
    }
    return pythonBackendAvailable;
  }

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

  function getGeminiModel() {
    return localStorage.getItem('planty_gemini_model') || 'gemini-2.5-flash';
  }

  function setGeminiModel(model) {
    if (model && model.trim()) localStorage.setItem('planty_gemini_model', model.trim());
  }

  function isBotanicalText(text) {
    if (!text || typeof text !== 'string') return false;
    return /\b(plant|plants|flower|flowers|flowering|species|genus|family|herb|shrub|tree|perennial|annual|biennial|vine|orchid|cactus|succulent|fern|blossom|petal|cultivar|flora|native to|botan|angiosperm|shrub|deciduous|evergreen|aquatic)\b/i.test(text);
  }

  function isGoodGbifMatch(gbif) {
    if (!gbif || typeof gbif !== 'object') return false;
    if (gbif.matchType === 'NONE') return false;
    const rank = String(gbif.rank || '').toUpperCase();
    const canon = String(gbif.canonicalName || '');
    if (!canon || rank === 'KINGDOM' || canon.toLowerCase() === 'plantae') return false;
    if (typeof gbif.confidence === 'number' && gbif.confidence < 70) return false;
    return true;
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

  // Official Google Programmable Search Engine / Custom Search JSON API settings
  function getGoogleCseKey() {
    return (localStorage.getItem('planty_google_cse_key') || '').trim();
  }

  function setGoogleCseKey(key) {
    if (key && key.trim()) localStorage.setItem('planty_google_cse_key', key.trim());
    else localStorage.removeItem('planty_google_cse_key');
  }

  function getGoogleCseCx() {
    return (localStorage.getItem('planty_google_cse_cx') || '').trim();
  }

  function setGoogleCseCx(cx) {
    if (cx && cx.trim()) localStorage.setItem('planty_google_cse_cx', cx.trim());
    else localStorage.removeItem('planty_google_cse_cx');
  }

  function hasGoogleCse() {
    return Boolean(getGoogleCseKey() && getGoogleCseCx());
  }

  /**
   * Build official Google Search URLs (Web, Images, Lens) for any plant/flower query
   */
  function buildGoogleUrls(query) {
    const q = (query || '').trim() || 'plant';
    return {
      web: `https://www.google.com/search?q=${encodeURIComponent(q + ' plant flower care')}`,
      images: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q + ' flower plant')}`,
      lens: 'https://lens.google.com/',
    };
  }

  const googleCseCache = new Map();

  /**
   * Official Google Custom Search JSON API (no HTML scraping, no CAPTCHAs).
   * Returns web results when imageMode=false, or real image items when imageMode=true.
   */
  async function searchGoogleCSE(query, imageMode = false, num = 6) {
    const cseKey = getGoogleCseKey();
    const cseCx = getGoogleCseCx();
    const q = (query || '').trim();
    if (!cseKey || !cseCx || q.length < 2) return [];

    const cacheKey = `${imageMode ? 'img' : 'web'}|${q.toLowerCase()}|${cseCx}`;
    if (googleCseCache.has(cacheKey)) return googleCseCache.get(cacheKey);

    const searchQuery = imageMode ? `${q} plant flower` : `${q} plant flower care`;
    const params = new URLSearchParams({
      key: cseKey,
      cx: cseCx,
      q: searchQuery,
      num: String(Math.max(1, Math.min(10, num))),
      safe: 'active',
    });
    if (imageMode) params.set('searchType', 'image');

    const data = await safeFetchJson(`https://www.googleapis.com/customsearch/v1?${params.toString()}`, 8000);
    const items = Array.isArray(data?.items) ? data.items : [];
    const mapped = items.map((item) => (imageMode
      ? {
          url: item.link || '',
          thumb: item.image?.thumbnailLink || '',
          title: item.title || 'Google Image',
          source: 'Google Images',
          contextUrl: item.image?.contextLink || '',
        }
      : {
          label: String(item.title || 'Google Result').slice(0, 80),
          snippet: String(item.snippet || ''),
          url: item.link || '',
          displayLink: item.displayLink || 'google.com',
          source: 'Google Search',
        })).filter((x) => x.url && /^https?:\/\//i.test(x.url));

    if (mapped.length) googleCseCache.set(cacheKey, mapped);
    return mapped;
  }

  async function testGoogleCseConnection() {
    const key = getGoogleCseKey();
    const cx = getGoogleCseCx();
    if (!key || !cx) {
      return { ok: false, message: 'Enter both Google Search API Key and Search Engine ID (cx).' };
    }
    const params = new URLSearchParams({ key, cx, q: 'Rosa chinensis flower', num: '1', safe: 'active' });
    const url = `https://www.googleapis.com/customsearch/v1?${params.toString()}`;
    try {
      const nativeHttp = getNativeHttp();
      let ok = false;
      let status = 0;
      let data = null;
      if (nativeHttp) {
        const resp = await nativeHttp.get({ url, headers: { 'Accept': 'application/json' } });
        status = resp?.status || 0;
        ok = status >= 200 && status < 300;
        data = typeof resp?.data === 'string' ? JSON.parse(resp.data) : resp?.data;
      } else {
        const resp = await fetch(url);
        status = resp.status;
        ok = resp.ok;
        data = await resp.json().catch(() => null);
      }
      if (!ok) return { ok: false, message: data?.error?.message || `Google CSE HTTP ${status}` };
      const count = Array.isArray(data?.items) ? data.items.length : 0;
      return { ok: true, message: `Google Search Engine connected (${count > 0 ? 'live results verified' : 'valid key/cx'}).` };
    } catch (err) {
      return { ok: false, message: err?.message || 'Could not reach Google Custom Search API.' };
    }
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
    const cleaned = normalizeQuery(name)
      .replace(/\s*'.*'\s*/g, ' ')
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

    // Tier 0: Official Google Images (Custom Search JSON API) if configured — highest priority!
    const googleImgTask = hasGoogleCse() ? searchGoogleCSE(primaryQuery, true, 6) : Promise.resolve([]);

    // Tier 1: Wikipedia REST Summary (prefer verified thumbnail first so small images never 404 on /960px-!)
    await Promise.all([
      googleImgTask.then((gImgs) => {
        gImgs.forEach((gi) => {
          if (gi.url && /^https:\/\//i.test(gi.url)) addCandidate(candidates, seen, gi.url, 'Google Images', 100, gi.title);
          if (gi.thumb && /^https:\/\//i.test(gi.thumb)) addCandidate(candidates, seen, gi.thumb, 'Google Images', 96, gi.title);
        });
      }),
      ...queries.slice(0, 2).map(async (q) => {
        const data = await safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`);
        if (!data || data.type === 'disambiguation') return;
        const thumb = data?.thumbnail?.source;
        const orig = data?.originalimage?.source;
        const title = data?.title || q;
        if (thumb) addCandidate(candidates, seen, thumb, 'Wikipedia Photo', 98, title);
        if (orig) addCandidate(candidates, seen, orig, 'Wikipedia Photo', 95, title);
      }),
    ]);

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
    // Filter strictly to Plantae so animals with matching names (e.g. "Jade Vine" whipsnake!) never leak in
    const inatTaxa = (inatData?.results || []).filter((t) => !t?.iconic_taxon_name || t.iconic_taxon_name === 'Plantae');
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
    if (k.startsWith('AQ') || k.startsWith('AIza')) return 'gemini';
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
   * Compress & resize phone camera/gallery photos to max 800px JPEG (~60-140 KB)
   * so free vision models (OpenRouter / Gemini / Grok) respond fast without 413/timeouts.
   */
  function compressImageForAI(dataUrl, maxDim = 800, quality = 0.78) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const srcW = img.naturalWidth || img.width || 640;
        const srcH = img.naturalHeight || img.height || 480;
        const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
        const w = Math.max(16, Math.round(srcW * scale));
        const h = Math.max(16, Math.round(srcH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  /**
   * Safely parse JSON even when free vision models emit <think> blocks, markdown fences,
   * or extra explanation text around the JSON object.
   */
  function extractJsonObject(raw) {
    if (!raw || typeof raw !== 'string') return null;
    let cleaned = raw
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/```json\s*/gi, '')
      .replace(/```/g, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch { /* fall through to balanced brace search */ }

    const start = cleaned.indexOf('{');
    if (start === -1) return null;
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let i = start; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          const slice = cleaned.slice(start, i + 1);
          try { return JSON.parse(slice); } catch { return null; }
        }
      }
    }
    return null;
  }

  /**
   * Parse Gemini groundingMetadata into rich in-app Google search results with real snippets
   * mapped from groundingSupports -> groundingChunks, plus webSearchQueries.
   */
  function parseGroundingMetadata(cand) {
    const meta = cand?.groundingMetadata || {};
    const chunks = Array.isArray(meta.groundingChunks) ? meta.groundingChunks : [];
    const supports = Array.isArray(meta.groundingSupports) ? meta.groundingSupports : [];
    const webSearchQueries = Array.isArray(meta.webSearchQueries)
      ? meta.webSearchQueries.filter((q) => typeof q === 'string' && q.trim()).slice(0, 4)
      : [];

    const snippetsByIdx = {};
    supports.forEach((sup) => {
      const segText = String(sup?.segment?.text || '').trim();
      const idxs = Array.isArray(sup?.groundingChunkIndices) ? sup.groundingChunkIndices : [];
      if (!segText) return;
      idxs.forEach((ci) => {
        if (!snippetsByIdx[ci]) snippetsByIdx[ci] = segText;
        else if (snippetsByIdx[ci].length < 180 && !snippetsByIdx[ci].includes(segText)) {
          snippetsByIdx[ci] += ` ${segText}`;
        }
      });
    });

    const groundingLinks = chunks
      .slice(0, 8)
      .map((c, idx) => {
        const w = c?.web;
        if (!w?.uri) return null;
        let host = 'google.com';
        try { host = new URL(w.uri).hostname.replace(/^www\./, ''); } catch { /* ignore */ }
        return {
          label: w.title || host || 'Google Search Result',
          url: w.uri,
          snippet: (snippetsByIdx[idx] || '').slice(0, 220),
          displayLink: host,
          source: 'Google Search Grounding',
        };
      })
      .filter(Boolean);

    return { groundingLinks, webSearchQueries };
  }

  /**
   * Multi-provider Vision AI (auto-detected by key prefix):
   * - AQ... / AIza... -> Google Gemini Flash (free tier at aistudio.google.com/api-keys)
   * - sk-or-...       -> OpenRouter Free Vision Router (openrouter/free at openrouter.ai/keys)
   * - xai-...         -> xAI Grok Vision (console.x.ai)
   * Uses native CapacitorHttp inside Your-Planty.apk to avoid WebView CORS blocks!
   */
  async function callGrok(prompt, imageDataUrl = null, expectJson = false) {
    const key = getGrokKey();
    if (!key) return { text: null, error: 'NO_KEY', groundingLinks: [], webSearchQueries: [] };

    const provider = detectProvider(key);
    const proxyUrl = getApiProxyUrl();
    const nativeHttp = getNativeHttp();

    // 1. Google Gemini (Free AQ... / AIza... key) WITH Official Google Search Grounding!
    if (provider === 'gemini') {
      const parts = [{ text: prompt }];
      if (imageDataUrl) {
        const [meta, base64] = imageDataUrl.split(',');
        const mimeType = meta?.match(/:(.*?);/)?.[1] || 'image/jpeg';
        parts.push({ inline_data: { mime_type: mimeType, data: base64 } });
      }
      const models = [...new Set([getGeminiModel(), 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'])];
      let lastErr = 'Gemini API request failed';
      for (const model of models) {
        for (const useSearch of [true, false]) {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
          const generationConfig = { temperature: 0.25 };
          if (expectJson && !useSearch) generationConfig.responseMimeType = 'application/json';
          const payload = { contents: [{ parts }], generationConfig };
          if (useSearch) payload.tools = [{ google_search: {} }];
          try {
            const { ok, status, json } = await postJsonSmart(
              url,
              { 'Content-Type': 'application/json', 'x-goog-api-key': key },
              payload
            );
            if (!ok) {
              lastErr = json?.error?.message || `HTTP ${status}`;
              if (status === 401 && key.startsWith('AQ')) {
                lastErr += ' (New AQ. keys can take ~60 seconds to activate — wait briefly and retry.)';
              }
              if (useSearch && status === 400) continue;
              break;
            }
            const cand = json?.candidates?.[0];
            // Filter out Gemini 2.5 thinking parts (p.thought === true) so JSON parsing stays clean!
            const text = (cand?.content?.parts || []).filter((p) => !p.thought && p.text).map((p) => p.text).join('\n').trim();
            const { groundingLinks, webSearchQueries } = parseGroundingMetadata(cand);
            if (text) {
              return {
                text,
                error: null,
                model: `Gemini (${model})${groundingLinks.length || webSearchQueries.length ? ' + Google Search' : ''}`,
                groundingLinks,
                webSearchQueries,
              };
            }
          } catch (err) {
            lastErr = !nativeHttp
              ? 'Browser blocked Gemini CORS. Use the Python server (run-python.bat) or Your-Planty.apk.'
              : (err.message || 'Network error calling Gemini API');
            break;
          }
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
      ? ['openrouter/free', 'nvidia/nemotron-3.5-super-vl:free', 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free']
      : [...new Set([getGrokModel(), 'grok-4.7', 'grok-2-vision-latest', 'grok-2-vision-1212'])];

    // Place text before image_url and omit detail:'high' for maximum free vision compatibility
    const userContent = imageDataUrl
      ? [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: imageDataUrl } }
        ]
      : prompt;

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
    };
    if (isOpenRouter) {
      headers['HTTP-Referer'] = 'https://puls-cmd.github.io/Your-Planty/';
      headers['X-Title'] = 'Your Planty';
    }

    let lastError = `${isOpenRouter ? 'OpenRouter' : 'Grok'} API request failed`;
    for (const model of models) {
      for (const useFormat of (expectJson && !isOpenRouter ? [true, false] : [false])) {
        const body = {
          model,
          temperature: 0.25,
          max_tokens: 900,
          messages: [
            { role: 'system', content: 'You are Your Planty AI, an expert global botanist. When asked for JSON, output ONLY raw valid JSON with no markdown or extra text.' },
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
          const content = json?.choices?.[0]?.message?.content;
          const text = Array.isArray(content)
            ? content.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('\n').trim()
            : content;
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
    if (!key) return { ok: false, message: 'Paste a free AQ... / AIza... (Gemini), sk-or-... (OpenRouter), or xai-... (Grok) key first.' };
    const { text, error, model } = await callGrok('Reply with exactly: OK', null, false);
    if (text) return { ok: true, message: `Connected cleanly using ${model}.` };
    return { ok: false, message: error || 'Connection failed.' };
  }

  /**
   * Diagnose an uploaded or camera-captured plant photo (Fast 2D + compressed AI vision)
   */
  async function diagnosePhoto(imageDataUrl, langName = 'English', filenameHint = '') {
    let aiErrorReason = null;
    const compactDataUrl = await compressImageForAI(imageDataUrl, 800, 0.78);

    // If served by our Python Flask backend, use zero-CORS server-side Pillow + Google-grounded AI!
    if (await checkPythonBackend()) {
      try {
        const pyRes = await fetch('/api/identify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: compactDataUrl,
            lang: langName,
            apiKey: getGrokKey(),
            geminiModel: getGeminiModel(),
            grokModel: getGrokModel(),
            cseKey: getGoogleCseKey(),
            cseCx: getGoogleCseCx(),
          }),
        });
        if (pyRes.ok) {
          const data = await pyRes.json();
          if (data && data.commonName) return data;
        }
      } catch { /* fall through to client-side path */ }
    }

    const metrics = await analyzeImagePixels(compactDataUrl);

    if (getGrokKey()) {
      const prompt = `Identify the plant in this photo accurately. If unsure, give your best botanical identification.
Reply ONLY with a single JSON object in ${langName} with these exact keys (no markdown fences, no extra text):
{
  "commonName": "exact common name",
  "scientificName": "Latin binomial name",
  "family": "botanical family",
  "origin": "native region and habitat",
  "healthScore": ${metrics.healthScore},
  "conditionTitle": "short 2-4 word health status",
  "conditionStatus": "healthy" or "warning" or "critical",
  "conditionDetail": "visual diagnosis of leaf health, spots, pests, or watering",
  "description": "2 concise sentences describing this plant",
  "safety": { "safe": true or false, "title": "pet/child safety badge", "detail": "toxicity and handling note" },
  "water": "watering schedule",
  "light": "light needs",
  "soil": "ideal soil mix",
  "temp": "temperature and humidity range",
  "nurtureSteps": ["step 1", "step 2", "step 3", "step 4"]
}`;
      const { text: raw, error: apiError, model: usedModel, groundingLinks, webSearchQueries } = await callGrok(prompt, compactDataUrl, true);
      if (raw) {
        const parsed = extractJsonObject(raw);
        if (parsed && (parsed.commonName || parsed.scientificName)) {
          parsed.commonName = parsed.commonName || parsed.scientificName;
          parsed.scientificName = parsed.scientificName || parsed.commonName;
          parsed.family = parsed.family || 'Plantae';
          parsed.healthScore = Number.isFinite(Number(parsed.healthScore)) ? Math.max(5, Math.min(100, Math.round(Number(parsed.healthScore)))) : metrics.healthScore;
          parsed.conditionStatus = ['healthy', 'warning', 'critical'].includes(parsed.conditionStatus) ? parsed.conditionStatus : 'healthy';
          parsed.safety = parsed.safety || { safe: true, title: 'Verify Cultivar Safety', detail: 'Confirm exact toxicity before placing near pets or children.' };
          parsed.nurtureSteps = Array.isArray(parsed.nurtureSteps) && parsed.nurtureSteps.length ? parsed.nurtureSteps : ['Check soil moisture before watering.', 'Provide bright indirect light.', 'Inspect leaves weekly for pests.'];
          parsed.uploadedPhoto = compactDataUrl;
          parsed.photoSource = `Captured (${usedModel || 'AI Vision'})`;
          if (Array.isArray(groundingLinks) && groundingLinks.length) parsed.googleResults = groundingLinks;
          if (Array.isArray(webSearchQueries) && webSearchQueries.length) parsed.googleQueries = webSearchQueries;
          return parsed;
        }
        // Plain-text rescue if a free model ignored JSON formatting
        const plain = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        if (plain.length > 12) {
          const firstLine = plain.split('\n')[0].replace(/[*#:-]+/g, '').trim().slice(0, 60);
          return {
            commonName: firstLine || 'Identified Plant',
            scientificName: usedModel || 'AI Vision Result',
            family: 'Botanical Analysis',
            origin: 'See botanical profile below for full AI answer.',
            healthScore: metrics.healthScore,
            conditionTitle: 'AI Visual Diagnosis',
            conditionStatus: metrics.healthScore >= 75 ? 'healthy' : metrics.healthScore >= 50 ? 'warning' : 'critical',
            conditionDetail: plain.slice(0, 260),
            description: plain.slice(0, 420),
            safety: { safe: true, title: 'Verify Species Safety', detail: 'Keep away from pets and children until exact species toxicity is confirmed.' },
            water: 'Water when top 1–2 inches of soil feel dry.',
            light: 'Match species-specific sunlight guidance.',
            soil: 'Well-draining potting mix.',
            temp: '18°C–28°C ambient range.',
            nurtureSteps: ['Verify drainage holes and moisture depth.', 'Inspect leaf undersides for pests.', 'Follow the AI care notes above.'],
            uploadedPhoto: compactDataUrl,
            photoSource: `Captured (${usedModel || 'AI Vision'})`,
          };
        }
        aiErrorReason = 'AI returned an unreadable response — try Re-scan.';
      } else {
        aiErrorReason = apiError;
      }
    }

    let conditionStatus = 'healthy';
    let conditionTitle = 'Healthy Foliage';
    let conditionDetail = `Leaf scan detected ${Math.round(metrics.greenRatio * 100)}% healthy green tissue with minimal stress markers.`;
    if (metrics.healthScore < 55) {
      conditionStatus = 'critical';
      conditionTitle = 'Moisture or Nutrient Stress';
      conditionDetail = `Elevated yellowing/browning detected (${metrics.yellowPixels + metrics.brownPixels} stressed regions). Inspect watering and drainage immediately.`;
    } else if (metrics.healthScore < 78) {
      conditionStatus = 'warning';
      conditionTitle = 'Mild Chlorosis / Dryness';
      conditionDetail = 'Moderate chlorophyll fade detected. Check soil moisture 2 inches deep and verify light exposure.';
    }

    // Check filename hint against built-in specimens
    const hint = (filenameHint || '').toLowerCase();
    const matchedSpecimen = SPECIMENS.find((s) => hint.includes(s.id) || hint.includes(s.commonName.toLowerCase()));
    if (matchedSpecimen) {
      return {
        ...matchedSpecimen,
        healthScore: metrics.healthScore,
        conditionStatus,
        conditionTitle,
        conditionDetail,
        uploadedPhoto: compactDataUrl,
        photoSource: 'Uploaded Specimen',
      };
    }

    const isFlowering = metrics.flowerRatio > 0.08;
    const isLowGreen = metrics.greenRatio < 0.35 && !isFlowering;
    return {
      commonName: isFlowering ? 'Flowering Plant' : isLowGreen ? 'Succulent / Woody Plant' : 'Broadleaf Foliage Plant',
      scientificName: aiErrorReason ? `API Error: ${aiErrorReason}` : 'API Key Required for Exact Species Name',
      family: 'Fast 2D Health Scan',
      origin: 'Open Settings to add a free Google Gemini (AQ... or AIza...) key for exact species identification.',
      healthScore: metrics.healthScore,
      conditionStatus,
      conditionTitle,
      conditionDetail,
      description: aiErrorReason
        ? `Could not reach Vision AI (${aiErrorReason}). Showing instant 2D pixel chlorophyll health analysis.`
        : 'Your Planty measured chlorophyll health locally in milliseconds. For exact naming of any plant photo you capture, add a free Google Gemini (AQ... or AIza...) key in Settings — or search any flower on Google using the bar above.',
      safety: {
        safe: true,
        title: 'Species Unconfirmed — Handle Safely',
        detail: 'Keep unconfirmed plants away from pets and children until exact species identity is verified.'
      },
      water: isLowGreen ? 'Water sparingly when soil dries 2–3 inches deep.' : 'Water when top 1–2 inches of soil feel dry; ensure open drainage.',
      light: isFlowering ? 'Bright indirect sunlight (5–6 hours daily).' : 'Bright filtered indirect light.',
      soil: 'Well-draining, aerated potting mix.',
      temp: '18°C–28°C with balanced ambient humidity.',
      nurtureSteps: [
        'Tap Settings and paste a free Google Gemini (AQ... or AIza...) key for Google-grounded naming, then tap Re-scan.',
        'Or search the plant name above via Google Search and botanical registries.',
        'Check pot drainage holes and remove damaged or yellowing leaves.',
        'Retake photo in bright daylight with one leaf or flower filling the frame.'
      ],
      needsKeyHint: true,
      apiErrorMessage: aiErrorReason || null,
      uploadedPhoto: compactDataUrl,
      photoSource: 'Captured Photo (Local Scan)',
    };
  }

  /**
   * Look up ANY plant or flower on Earth by name (Python Backend -> Alias Resolver -> AI -> Wikipedia/Wikidata/iNaturalist/GBIF)
   */
  async function lookupAnyPlant(query, langName = 'English', skipGrok = false) {
    const q = (query || '').trim();
    if (!q) return null;

    // 0. If served by our Python Flask backend, use server-side Google CSE + botanical flower research!
    if (!skipGrok && await checkPythonBackend()) {
      try {
        const pyHeaders = {};
        if (getGoogleCseKey() && getGoogleCseCx()) {
          pyHeaders['X-Google-CSE-Key'] = getGoogleCseKey();
          pyHeaders['X-Google-CSE-CX'] = getGoogleCseCx();
        }
        const pyRes = await fetch(`/api/research?q=${encodeURIComponent(q)}`, { headers: pyHeaders });
        if (pyRes.ok) {
          const data = await pyRes.json();
          if (data && data.commonName) return data;
        }
      } catch { /* fall through to direct browser APIs */ }
    }

    // 1. Resolve regional/common/rare cultivar names (e.g. "middlemist's red" -> Camellia japonica 'Middlemist's Red')
    const normalizedQ = normalizeQuery(q);
    const cultivarMeta = resolveCultivarMeta(normalizedQ);
    const resolvedQ = cultivarMeta ? cultivarMeta.lookupName : resolveFlowerAlias(normalizedQ);

    // Run official Google Custom Search in parallel if configured
    const googleWebPromise = hasGoogleCse() ? searchGoogleCSE(q, false, 6) : Promise.resolve([]);

    if (!skipGrok && getGrokKey()) {
      const prompt = `Search Google and your botanical knowledge for the plant or flower "${q}" (possible latin: "${resolvedQ}").
Respond ONLY with valid JSON (no markdown fences) in ${langName} with keys:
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
      const { text: raw, groundingLinks, webSearchQueries } = await callGrok(prompt, null, true);
      if (raw) {
        const parsed = extractJsonObject(raw);
        if (parsed && (parsed.commonName || parsed.scientificName)) {
          const googleHits = await googleWebPromise;
          parsed.rawQuery = q;
          parsed.googleResults = [...googleHits, ...(groundingLinks || [])].slice(0, 8);
          parsed.googleQueries = Array.isArray(webSearchQueries) && webSearchQueries.length ? webSearchQueries : [q];
          parsed.googleSummary = parsed.description || '';
          return parsed;
        }
      }
    }

    // Only match hardcoded SPECIMENS on exact name match (fixes "rose"/"red"/"lily" hijacking searches!)
    const local = SPECIMENS.find(
      (s) => s.commonName.toLowerCase() === q.toLowerCase() || s.scientificName.toLowerCase() === q.toLowerCase() || s.scientificName.toLowerCase() === resolvedQ.toLowerCase()
    );
    if (local) {
      const googleHits = await googleWebPromise;
      return { ...local, rawQuery: q, googleResults: googleHits };
    }

    let wikiData = null;
    let gbifData = null;
    let inatTaxon = null;

    const [googleHits, wdRaw, wsRaw, wikidataRaw, gbifRaw, gbifSearchRaw, inatRaw] = await Promise.all([
      googleWebPromise,
      safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(resolvedQ)}`),
      safeFetchJson(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(resolvedQ)}&gsrlimit=6&prop=extracts|pageimages&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=960&format=json&origin=*`),
      safeFetchJson(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(normalizedQ)}&language=en&limit=4&format=json&origin=*`),
      safeFetchJson(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(resolvedQ)}&kingdom=Plantae`),
      safeFetchJson(`https://api.gbif.org/v1/species/search?q=${encodeURIComponent(resolvedQ)}&highertaxonKey=6&limit=4`),
      safeFetchJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(resolvedQ)}&iconic_taxa=Plantae&per_page=6&is_active=true`)
    ]);
    // Reject non-plant Wikipedia pages (movies, cars, singers named Rose/Lotus/Lily/Iris!)
    if (wdRaw && wdRaw.type !== 'disambiguation' && isBotanicalText(wdRaw.extract || wdRaw.description || '')) {
      wikiData = wdRaw;
    }
    if (!wikiData && wsRaw) {
      const pages = Object.values(wsRaw?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
      const bestBotanical = pages.find((p) => isBotanicalText(p.extract || ''));
      if (bestBotanical) {
        wikiData = {
          title: bestBotanical.title,
          extract: bestBotanical.extract,
          thumbnail: bestBotanical.thumbnail,
          originalimage: bestBotanical.original,
        };
      }
    }
    if (isGoodGbifMatch(gbifRaw)) {
      gbifData = gbifRaw;
    } else if (Array.isArray(gbifSearchRaw?.results)) {
      const goodFt = gbifSearchRaw.results.find((r) => isGoodGbifMatch(r));
      if (goodFt) gbifData = goodFt;
    }
    // Strictly filter iNaturalist to Plantae (prevents reptiles/insects with matching names like Jade Vine whipsnake!)
    if (inatRaw) {
      const plantTaxa = (inatRaw?.results || []).filter((t) => t?.iconic_taxon_name === 'Plantae');
      inatTaxon = plantTaxa[0] || null;
    }

    // Prioritize verified cultivar metadata -> GBIF/iNaturalist binomial -> botanical Wikipedia title!
    const rawSci =
      (cultivarMeta && cultivarMeta.scientificName) ||
      (gbifData && gbifData.canonicalName) ||
      (inatTaxon && inatTaxon.name) ||
      (wikiData && wikiData.title) ||
      resolvedQ;
    const sciName = cultivarMeta ? cultivarMeta.scientificName : (stripBotanicalAuthor(rawSci) || rawSci);
    const family = (cultivarMeta && cultivarMeta.family) || (gbifData && gbifData.family) || (inatTaxon && inatTaxon.iconic_taxon_name) || 'Plantae';
    const botanicalWd = (wikidataRaw?.search || []).find((e) => isBotanicalText(e?.description || ''));
    const wdDesc = botanicalWd?.description || '';
    const desc = (cultivarMeta && cultivarMeta.description) || wikiData?.extract || wdDesc || googleHits?.[0]?.snippet || `${inatTaxon?.preferred_common_name || normalizedQ} (${sciName}) is a plant species cataloged in global botanical registries.`;
    const lowerDesc = desc.toLowerCase();

    let archetype = (cultivarMeta && cultivarMeta.archetype) || 'tropical';
    if (!cultivarMeta) {
      if (lowerDesc.includes('cactus') || lowerDesc.includes('succulent') || lowerDesc.includes('arid') || lowerDesc.includes('desert')) archetype = 'succulent';
      else if (lowerDesc.includes('fern') || lowerDesc.includes('frond')) archetype = 'fern';
      else if (lowerDesc.includes('orchid') || lowerDesc.includes('flower') || lowerDesc.includes('lotus') || lowerDesc.includes('rose') || lowerDesc.includes('tulip') || lowerDesc.includes('lily') || lowerDesc.includes('hibiscus') || lowerDesc.includes('blossom') || lowerDesc.includes('sunflower') || lowerDesc.includes('marigold') || lowerDesc.includes('camellia')) archetype = 'flower';
      else if (lowerDesc.includes('tree') || lowerDesc.includes('maple') || lowerDesc.includes('bonsai') || lowerDesc.includes('woody')) archetype = 'bonsai';
    }

    const commonResolved = (cultivarMeta && cultivarMeta.commonName) || wikiData?.title || inatTaxon?.preferred_common_name || normalizedQ;
    // Always run our full 7-tier real image waterfall so rare/uncommon plants ALWAYS find real photos!
    const photoLookupSci = cultivarMeta ? cultivarMeta.lookupName : sciName;
    const photoPack = await fetchRealPlantImage(photoLookupSci, commonResolved, normalizedQ);
    const directThumb = wikiData?.thumbnail?.source || inatTaxon?.default_photo?.large_url || inatTaxon?.default_photo?.medium_url || null;
    const photoCandidates = photoPack?.candidates || (directThumb ? [{ url: directThumb, source: 'Wikipedia Photo' }] : []);
    const realPhotoUrl = photoCandidates[0]?.url || directThumb || null;
    const fallbackPhotoUrl = photoCandidates[1]?.url || null;

    return {
      commonName: commonResolved,
      scientificName: sciName,
      family,
      archetype,
      origin: (cultivarMeta && cultivarMeta.origin) || (lowerDesc.includes('native to')
        ? desc.slice(lowerDesc.indexOf('native to'), lowerDesc.indexOf('native to') + 120).split('.')[0]
        : 'Global botanical distribution (see botanical profile)'),
      healthScore: 90,
      conditionTitle: cultivarMeta ? 'Rare Cultivar Record' : 'Global Flora Record',
      conditionStatus: 'healthy',
      conditionDetail: cultivarMeta
        ? 'Verified botanical cultivar profile paired with live species imagery & research.'
        : 'Verified reference profile retrieved from global botanical registries.',
      description: desc.slice(0, 360) + (desc.length > 360 ? '...' : ''),
      safety: (cultivarMeta && cultivarMeta.safety) || {
        safe: !lowerDesc.includes('toxic') && !lowerDesc.includes('poison'),
        title: lowerDesc.includes('toxic') || lowerDesc.includes('poison') ? 'Caution: Potential Toxicity' : 'Verify Cultivar Safety',
        detail: lowerDesc.includes('toxic') || lowerDesc.includes('poison')
          ? 'Botanical records indicate potential toxicity. Keep out of reach of pets and children.'
          : 'Confirm exact cultivar toxicity before placing near pets or children.'
      },
      water: (cultivarMeta && cultivarMeta.water) || (archetype === 'succulent' ? 'Infrequent deep watering; allow soil to dry fully.' : 'Moderate watering once top 1–2 inches of soil feel dry.'),
      light: (cultivarMeta && cultivarMeta.light) || (archetype === 'fern' ? 'Filtered shade to bright indirect light.' : 'Bright indirect sunlight (4–6 hours daily).'),
      soil: (cultivarMeta && cultivarMeta.soil) || (archetype === 'succulent' ? 'Sandy, fast-draining mineral potting mix.' : 'Well-draining, organic-rich loamy substrate.'),
      temp: (cultivarMeta && cultivarMeta.temp) || '16°C–28°C with balanced ambient humidity.',
      nurtureSteps: [
        'Match watering intervals to seasonal daylight and container drainage.',
        'Inspect leaf undersides weekly for mites, scale, or aphids.',
        'Use pots with active drainage holes to prevent root oxygen loss.',
        'Fertilize lightly during active spring and summer growth.'
      ],
      rawQuery: q,
      googleResults: googleHits || [],
      thumbnailUrl: realPhotoUrl,
      fallbackThumbnailUrl: fallbackPhotoUrl,
      photoCandidates,
      photoSource: photoCandidates[0]?.source || (realPhotoUrl ? 'Wikipedia Photo' : null),
    };
  }

  /**
   * Real-Time Google Search & Botanical Research Engine
   * Priority:
   * 1) Official Google Custom Search JSON API (key + cx) & Gemini Google Search Grounding
   * 2) Wikipedia REST, GBIF Taxa/Occurrences, iNaturalist Wild Sightings, OpenAlex Scientific Works
   */
  const liveResearchCache = new Map();

  async function researchPlantLive(plant, forceRefresh = false) {
    const rawSci = stripBotanicalAuthor(plant?.scientificName || '');
    const common = (plant?.commonName || '').trim();
    const candidate = rawSci && !/api key|error|local scan|broadleaf|flowering|succulent/i.test(rawSci)
      ? rawSci
      : (plant?.rawQuery || common);
    const query = resolveFlowerAlias(candidate);
    const cleanSci = query;

    if (!query || query.length < 2) return null;
    const cacheKey = `${query.toLowerCase()}|${getGoogleCseCx() ? 'cse' : 'nocse'}`;
    if (!forceRefresh && liveResearchCache.has(cacheKey)) {
      const cached = liveResearchCache.get(cacheKey);
      if (Array.isArray(plant?.googleResults) && plant.googleResults.length && !cached.googleResults?.length) {
        return { ...cached, googleResults: plant.googleResults };
      }
      return cached;
    }

    const [googleHits, googleImgHits, wikiSum, gbifRaw, gbifSearchRaw, inatTaxa, openAlex] = await Promise.all([
      hasGoogleCse() ? searchGoogleCSE(plant?.rawQuery || common || query, false, 6) : Promise.resolve([]),
      hasGoogleCse() ? searchGoogleCSE(plant?.rawQuery || common || query, true, 6) : Promise.resolve([]),
      safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`),
      safeFetchJson(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(query)}&kingdom=Plantae`),
      safeFetchJson(`https://api.gbif.org/v1/species/search?q=${encodeURIComponent(query)}&highertaxonKey=6&limit=4`),
      safeFetchJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(query)}&iconic_taxa=Plantae&per_page=5&is_active=true`),
      safeFetchJson(`https://api.openalex.org/works?search=${encodeURIComponent(query + ' plant')}&per-page=3&sort=relevance_score:desc`)
    ]);

    const gbifMatch = isGoodGbifMatch(gbifRaw)
      ? gbifRaw
      : ((gbifSearchRaw?.results || []).find((r) => isGoodGbifMatch(r)) || null);
    const taxonKey = gbifMatch?.usageKey || gbifMatch?.speciesKey || null;
    const inatTaxon = (inatTaxa?.results || []).filter((t) => t?.iconic_taxon_name === 'Plantae')[0] || null;
    const inatId = inatTaxon?.id || null;

    // If user has a Gemini key (AQ./AIza) and no Google results were attached yet, fetch live Google Grounding directly!
    let liveGroundingLinks = [];
    let liveGroundingQueries = Array.isArray(plant?.googleQueries) ? plant.googleQueries : [];
    let liveGoogleSummary = plant?.googleSummary || '';
    const existingGoogle = Array.isArray(plant?.googleResults) ? plant.googleResults : [];

    if (!googleHits.length && !existingGoogle.length && detectProvider() === 'gemini') {
      const gRes = await callGrok(
        `Search Google for the plant or flower "${common || query}" (${query}). Summarize its identity, native origin, sunlight, watering, and pet safety in 2-3 clear plain-text sentences.`,
        null,
        false
      );
      if (gRes?.text) {
        liveGoogleSummary = gRes.text.slice(0, 420);
        liveGroundingLinks = gRes.groundingLinks || [];
        if (gRes.webSearchQueries?.length) liveGroundingQueries = gRes.webSearchQueries;
      }
    }

    // Merge Google CSE results + Gemini Google Grounding results (never empty when live botanical sources exist!)
    const googleSeen = new Set();
    const googleResults = [];
    const pushGoogle = (g) => {
      if (!g?.url || googleSeen.has(g.url)) return;
      googleSeen.add(g.url);
      let host = g.displayLink || 'google.com';
      if (!g.displayLink) {
        try { host = new URL(g.url).hostname.replace(/^www\./, ''); } catch { host = 'google.com'; }
      }
      googleResults.push({
        label: g.label || 'Google Search Result',
        snippet: g.snippet || '',
        url: g.url,
        displayLink: host,
        source: g.source || 'Google Search',
      });
    };
    [...googleHits, ...existingGoogle, ...liveGroundingLinks].forEach(pushGoogle);

    // Fetch live global occurrence records & recent wild sightings in parallel
    const [gbifOcc, inatObs] = await Promise.all([
      taxonKey ? safeFetchJson(`https://api.gbif.org/v1/occurrence/search?taxonKey=${taxonKey}&limit=16`) : Promise.resolve(null),
      inatId ? safeFetchJson(`https://api.inaturalist.org/v1/observations?taxon_id=${inatId}&order_by=created_at&per_page=4`) : Promise.resolve(null),
    ]);

    const countryCounts = {};
    (gbifOcc?.results || []).forEach((r) => {
      if (r.country) countryCounts[r.country] = (countryCounts[r.country] || 0) + 1;
    });
    const topCountries = Object.entries(countryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name]) => name);

    const sightings = (inatObs?.results || []).map((o) => ({
      place: o.place_guess || 'Wild location',
      date: o.observed_on || (o.created_at ? o.created_at.slice(0, 10) : 'Recent'),
      observer: o.user?.login || 'iNaturalist contributor',
      url: o.uri || `https://www.inaturalist.org/observations/${o.id}`,
    }));

    const papers = (openAlex?.results || []).map((w) => ({
      title: w.title || 'Botanical research study',
      year: w.publication_year || '',
      citations: w.cited_by_count ?? 0,
      journal: w.primary_location?.source?.display_name || 'OpenAlex Scholarly Index',
      url: w.doi || w.id || '',
    }));

    const taxonomyParts = [
      gbifMatch?.kingdom || 'Plantae',
      gbifMatch?.phylum,
      gbifMatch?.class,
      gbifMatch?.order,
      gbifMatch?.family || plant?.family,
      gbifMatch?.genus,
      gbifMatch?.species || cleanSci,
    ].filter(Boolean);

    const wikiUrl = (wikiSum && wikiSum.type !== 'disambiguation' && wikiSum.content_urls?.desktop?.page)
      ? wikiSum.content_urls.desktop.page
      : (inatTaxon?.wikipedia_url || `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`);

    const conservation = inatTaxon?.conservation_status?.status_name
      ? inatTaxon.conservation_status.status_name.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())
      : (inatTaxon?.threatened ? 'Threatened' : 'Not Listed / Common');

    const googleUrls = buildGoogleUrls(common || query);
    const sources = [
      { label: 'Google Search', url: googleUrls.web },
      { label: 'Google Images', url: googleUrls.images },
      { label: 'Google Lens', url: googleUrls.lens },
      ...googleResults.slice(0, 3).map((g) => ({ label: g.label.slice(0, 42), url: g.url })),
      { label: 'Wikipedia', url: wikiUrl },
      { label: 'iNaturalist', url: inatId ? `https://www.inaturalist.org/taxa/${inatId}` : `https://www.inaturalist.org/search?q=${encodeURIComponent(query)}` },
      { label: 'GBIF Database', url: taxonKey ? `https://www.gbif.org/species/${taxonKey}` : `https://www.gbif.org/species/search?q=${encodeURIComponent(query)}` },
      { label: 'POWO (Kew Gardens)', url: `https://powo.science.kew.org/?q=${encodeURIComponent(cleanSci || query)}` },
      { label: 'OpenAlex Papers', url: `https://openalex.org/works?page=1&filter=default.search:${encodeURIComponent(query)}` },
    ];

    let activeSourcesCount = 0;
    if (googleResults.length) activeSourcesCount++;
    if (wikiSum?.extract) activeSourcesCount++;
    if (gbifMatch?.usageKey) activeSourcesCount++;
    if (inatTaxon?.id) activeSourcesCount++;
    if (papers.length) activeSourcesCount++;
    if (sightings.length) activeSourcesCount++;

    // If neither Google CSE nor Gemini grounding returned results, populate real live botanical web hits in-app!
    const hasNativeGoogle = googleResults.length > 0;
    if (!hasNativeGoogle) {
      if (wikiSum && wikiSum.type !== 'disambiguation' && wikiSum.content_urls?.desktop?.page) {
        pushGoogle({
          label: `${wikiSum.title || common || query} — Wikipedia`,
          snippet: (wikiSum.extract || '').slice(0, 220),
          url: wikiSum.content_urls.desktop.page,
          displayLink: 'en.wikipedia.org',
          source: 'Live Web (Wikipedia)',
        });
      }
      if (inatTaxon?.id) {
        pushGoogle({
          label: `${inatTaxon.preferred_common_name || inatTaxon.name} — iNaturalist`,
          snippet: `${(inatTaxon.observations_count || 0).toLocaleString()} real-world plant observations (${conservation}).`,
          url: `https://www.inaturalist.org/taxa/${inatTaxon.id}`,
          displayLink: 'inaturalist.org',
          source: 'Live Web (iNaturalist)',
        });
      }
      if (taxonKey) {
        pushGoogle({
          label: `${gbifMatch?.canonicalName || query} — GBIF Global Registry`,
          snippet: `Taxonomy: ${taxonomyParts.join(' › ')}.`,
          url: `https://www.gbif.org/species/${taxonKey}`,
          displayLink: 'gbif.org',
          source: 'Live Web (GBIF)',
        });
      }
      papers.slice(0, 2).forEach((p) => {
        if (p.url) {
          pushGoogle({
            label: p.title.slice(0, 80),
            snippet: `${p.journal}${p.year ? ' (' + p.year + ')' : ''} • ${p.citations} citations`,
            url: p.url,
            displayLink: 'openalex.org',
            source: 'Scholarly Paper',
          });
        }
      });
    }

    const googleImages = googleImgHits.length
      ? googleImgHits.slice(0, 6).map((gi) => ({ url: gi.thumb || gi.url, fullUrl: gi.url, title: gi.title || common || query, source: 'Google Images' }))
      : (Array.isArray(plant?.photoCandidates) && plant.photoCandidates.length
          ? plant.photoCandidates.slice(0, 6).map((c) => ({ url: c.url, fullUrl: c.url, title: common || query, source: c.source || 'Botanical Photo' }))
          : (wikiSum?.thumbnail?.source ? [{ url: wikiSum.thumbnail.source, fullUrl: wikiSum.originalimage?.source || wikiSum.thumbnail.source, title: common || query, source: 'Wikipedia Photo' }] : []));

    const searchEngineMode = googleHits.length
      ? 'Google Custom Search'
      : (existingGoogle.length || liveGroundingLinks.length ? 'Gemini + Google Search' : 'Live Botanical Web');

    const result = {
      query,
      updatedAt: new Date().toLocaleTimeString(),
      searchEngine: 'Google',
      searchEngineMode,
      hasNativeGoogle,
      googleUrls,
      googleSummary: liveGoogleSummary || ((wikiSum && wikiSum.type !== 'disambiguation' && wikiSum.extract) ? wikiSum.extract.slice(0, 340) : ''),
      googleQueries: liveGroundingQueries,
      googleResults,
      googleImages,
      onlineSources: activeSourcesCount,
      liveExtract: (wikiSum && wikiSum.type !== 'disambiguation' && wikiSum.extract) ? wikiSum.extract : null,
      gbifCount: typeof gbifOcc?.count === 'number' ? gbifOcc.count : null,
      inatCount: typeof inatTaxon?.observations_count === 'number' ? inatTaxon.observations_count : null,
      conservation,
      rank: gbifMatch?.rank || inatTaxon?.rank || 'SPECIES',
      taxonomy: taxonomyParts.join(' › '),
      topCountries,
      sightings,
      papers,
      sources,
    };

    liveResearchCache.set(cacheKey, result);
    return result;
  }

  /**
   * Dedicated In-App Google Search (used by the top-bar "Google" button — stays 100% inside the app!).
   * Uses Google CSE + Gemini Google Search Grounding + live botanical web/image fallback.
   */
  async function runGoogleSearchInApp(query, langName = 'English') {
    const q = (query || '').trim();
    if (!q) return null;

    if (await checkPythonBackend()) {
      try {
        const res = await fetch('/api/google-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: q,
            lang: langName,
            apiKey: getGrokKey(),
            geminiModel: getGeminiModel(),
            cseKey: getGoogleCseKey(),
            cseCx: getGoogleCseCx(),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data && (data.results?.length || data.summary)) return data;
        }
      } catch { /* fall through to client-side path */ }
    }

    const resolvedQ = resolveFlowerAlias(q);
    const [cseWeb, cseImg, photoPack, wikiSearch, openAlex, gRes] = await Promise.all([
      hasGoogleCse() ? searchGoogleCSE(q, false, 6) : Promise.resolve([]),
      hasGoogleCse() ? searchGoogleCSE(q, true, 6) : Promise.resolve([]),
      fetchRealPlantImage(resolvedQ, q, q),
      safeFetchJson(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + ' plant flower')}&gsrlimit=4&prop=extracts|pageimages&exintro=1&explaintext=1&exchars=240&piprop=thumbnail&pithumbsize=480&format=json&origin=*`),
      safeFetchJson(`https://api.openalex.org/works?search=${encodeURIComponent(resolvedQ + ' plant')}&per-page=2&sort=relevance_score:desc`),
      detectProvider() === 'gemini'
        ? callGrok(`Search Google for "${q}" (plant/flower). Give a concise factual answer in ${langName} (3 sentences, plain text) covering its botanical name, origin, care, and safety.`, null, false)
        : Promise.resolve({ text: null, groundingLinks: [], webSearchQueries: [] }),
    ]);

    const seen = new Set();
    const results = [];
    const push = (item) => {
      if (!item?.url || seen.has(item.url)) return;
      seen.add(item.url);
      let host = item.displayLink || 'google.com';
      if (!item.displayLink) {
        try { host = new URL(item.url).hostname.replace(/^www\./, ''); } catch { host = 'google.com'; }
      }
      results.push({
        label: item.label || host,
        snippet: item.snippet || '',
        url: item.url,
        displayLink: host,
        source: item.source || 'Google Search',
      });
    };

    cseWeb.forEach(push);
    (gRes?.groundingLinks || []).forEach(push);
    const hasNativeGoogle = results.length > 0;

    // Add live Wikipedia & OpenAlex results when native Google hits aren't present (or to fill out short lists)
    if (results.length < 3) {
      const pages = Object.values(wikiSearch?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
      pages.forEach((p) => {
        push({
          label: `${p.title} — Wikipedia`,
          snippet: p.extract || '',
          url: `https://en.wikipedia.org/?curid=${p.pageid}`,
          displayLink: 'en.wikipedia.org',
          source: 'Live Web (Wikipedia)',
        });
      });
      (openAlex?.results || []).forEach((w) => {
        if (w?.doi || w?.id) {
          push({
            label: w.title || 'Botanical Research Study',
            snippet: `${w.primary_location?.source?.display_name || 'OpenAlex'} • ${w.publication_year || ''} • ${w.cited_by_count || 0} citations`,
            url: w.doi || w.id,
            displayLink: 'openalex.org',
            source: 'Scholarly Paper',
          });
        }
      });
    }

    const images = cseImg.length
      ? cseImg.slice(0, 6).map((gi) => ({ url: gi.thumb || gi.url, fullUrl: gi.url, title: gi.title || q, source: 'Google Images' }))
      : (photoPack?.candidates || []).slice(0, 6).map((c) => ({ url: c.url, fullUrl: c.url, title: q, source: c.source || 'Botanical Photo' }));

    const mode = cseWeb.length
      ? 'Google Custom Search'
      : (gRes?.groundingLinks?.length || gRes?.text ? 'Gemini + Google Search' : 'Live Botanical Web');

    return {
      query: q,
      updatedAt: new Date().toLocaleTimeString(),
      searchEngine: 'Google',
      searchEngineMode: mode,
      hasNativeGoogle,
      googleUrls: buildGoogleUrls(q),
      googleSummary: gRes?.text ? gRes.text.slice(0, 420) : (results[0]?.snippet || ''),
      googleQueries: gRes?.webSearchQueries?.length ? gRes.webSearchQueries : [q],
      googleResults: results.slice(0, 8),
      googleImages: images,
    };
  }

  /**
   * Real-time Google + botanical web snippet lookup for grounding Talking AI answers (Live RAG)
   */
  async function fetchLiveWebSnippets(question, plant) {
    const searchTopic = `${plant?.commonName || ''} ${question}`.trim();
    const [googleHits, wikiQ, oaQ] = await Promise.all([
      hasGoogleCse() ? searchGoogleCSE(searchTopic, false, 3) : Promise.resolve([]),
      safeFetchJson(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchTopic)}&gsrlimit=2&prop=extracts&exintro=1&explaintext=1&exchars=320&format=json&origin=*`, 5000),
      safeFetchJson(`https://api.openalex.org/works?search=${encodeURIComponent(searchTopic)}&per-page=2&sort=relevance_score:desc`, 5000),
    ]);

    const snippets = [];
    const links = [];
    googleHits.slice(0, 3).forEach((g) => {
      if (g?.snippet) snippets.push(`[Google: ${g.label}] ${g.snippet}`);
      if (g?.url) links.push({ label: g.label.slice(0, 38), url: g.url });
    });
    const pages = Object.values(wikiQ?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
    pages.slice(0, 2).forEach((p) => {
      if (p?.extract) {
        snippets.push(`[Wikipedia: ${p.title}] ${p.extract}`);
        links.push({ label: p.title, url: `https://en.wikipedia.org/?curid=${p.pageid}` });
      }
    });
    (oaQ?.results || []).slice(0, 1).forEach((w) => {
      if (w?.title) {
        snippets.push(`[Research Paper ${w.publication_year || ''}] ${w.title} (${w.cited_by_count || 0} citations)`);
        if (w.doi || w.id) links.push({ label: `Paper (${w.publication_year || 'Study'})`, url: w.doi || w.id });
      }
    });
    return { snippets, links };
  }

  /**
   * Conversational Botanist ("Your Planty AI") grounded in real-time web research!
   * Returns { text, sources } so chat bubbles display clickable verified web sources.
   */
  async function askBotanist(question, currentPlant, langName = 'English') {
    const webCtx = await fetchLiveWebSnippets(question, currentPlant);
    const liveData = currentPlant.liveResearch || null;

    const liveFacts = [
      ...webCtx.snippets,
      liveData?.conservation ? `Conservation status: ${liveData.conservation}` : '',
      liveData?.gbifCount ? `GBIF global records: ${liveData.gbifCount.toLocaleString()}` : '',
      liveData?.topCountries?.length ? `Observed countries: ${liveData.topCountries.join(', ')}` : '',
    ].filter(Boolean).join('\n');

    if (getGrokKey()) {
      const prompt = `Plant: ${currentPlant.commonName} (${currentPlant.scientificName}), Health: ${currentPlant.healthScore}% (${currentPlant.conditionTitle}), Origin: ${currentPlant.origin}, Safety: ${currentPlant.safety?.title || 'Unknown'}.
LIVE INTERNET RESEARCH CONTEXT:
${liveFacts || 'No extra snippets returned.'}

User question: "${question}"
Answer concisely (2–4 clear sentences suitable for spoken audio, plain text without markdown) in ${langName} using the live research context when relevant.`;
      const { text: reply, groundingLinks } = await callGrok(prompt, null, false);
      if (reply) return { text: reply, sources: (groundingLinks && groundingLinks.length) ? groundingLinks : (webCtx.links.length ? webCtx.links : (liveData?.sources?.slice(0, 2) || [])) };
    }

    const q = question.toLowerCase();
    let answer = '';
    if (q.includes('water') || q.includes('dry') || q.includes('yellow')) {
      answer = `For ${currentPlant.commonName}, ${currentPlant.water} If foliage turns yellow, verify pot drainage and avoid standing water around the roots.`;
    } else if (q.includes('sun') || q.includes('light')) {
      answer = `${currentPlant.commonName} prefers ${currentPlant.light} Rotate the container weekly for even growth.`;
    } else if (q.includes('safe') || q.includes('pet') || q.includes('cat') || q.includes('dog') || q.includes('toxic')) {
      answer = `${currentPlant.safety.title}. ${currentPlant.safety.detail}`;
    } else if (q.includes('origin') || q.includes('where') || q.includes('country') || q.includes('from')) {
      const countries = liveData?.topCountries?.length ? ` Recent GBIF records include: ${liveData.topCountries.join(', ')}.` : '';
      answer = `${currentPlant.commonName} (${currentPlant.scientificName}) originates from ${currentPlant.origin}.${countries}`;
    } else if (q.includes('paper') || q.includes('research') || q.includes('study') || q.includes('news') || q.includes('latest')) {
      if (liveData?.papers?.length) {
        const p = liveData.papers[0];
        answer = `Latest live OpenAlex research on ${currentPlant.commonName}: "${p.title}" (${p.year}, ${p.citations} citations). Check the Live Research tab for full links.`;
      } else if (webCtx.snippets.length) {
        answer = webCtx.snippets[0].replace(/^\[[^\]]+\]\s*/, '');
      }
    } else if (q.includes('rare') || q.includes('endangered') || q.includes('status') || q.includes('conservation')) {
      answer = `Live conservation status for ${currentPlant.commonName}: ${liveData?.conservation || 'Not Listed'}. Global iNaturalist sightings: ${liveData?.inatCount?.toLocaleString() || 'N/A'}.`;
    } else if (webCtx.snippets.length) {
      answer = webCtx.snippets[0].replace(/^\[[^\]]+\]\s*/, '');
    } else {
      answer = `For ${currentPlant.commonName} at ${currentPlant.healthScore}% health, focus on: ${currentPlant.nurtureSteps[0]} Light: ${currentPlant.light}`;
    }

    return {
      text: answer,
      sources: webCtx.links.length ? webCtx.links : (liveData?.sources?.slice(0, 2) || []),
    };
  }

  window.FloraEngine = {
    SPECIMENS,
    getGrokKey,
    setGrokKey,
    getGrokModel,
    setGrokModel,
    getGeminiModel,
    setGeminiModel,
    getApiProxyUrl,
    setApiProxyUrl,
    getGoogleCseKey,
    setGoogleCseKey,
    getGoogleCseCx,
    setGoogleCseCx,
    hasGoogleCse,
    buildGoogleUrls,
    searchGoogleCSE,
    testGoogleCseConnection,
    detectProvider,
    testGrokConnection,
    compressImageForAI,
    loadNeuralModel,
    classifyWithNeuralNet,
    getNeuralStatus: () => neuralStatus,
    fetchRealPlantImage,
    researchPlantLive,
    runGoogleSearchInApp,
    diagnosePhoto,
    lookupAnyPlant,
    askBotanist,
  };
})();
