/**
 * Your Planty — 40+ World Language Engine & Clean Translation Layer
 * Provides UI localization, BCP-47 speech codes, and full-sentence translation
 * (chunked + cached) so the AI speaks in nearly every selected language.
 */
(function () {
  const LANGUAGES = [
    { code: 'en-US', short: 'en', name: 'English' },
    { code: 'hi-IN', short: 'hi', name: 'हिन्दी (Hindi)' },
    { code: 'es-ES', short: 'es', name: 'Español (Spanish)' },
    { code: 'fr-FR', short: 'fr', name: 'Français (French)' },
    { code: 'de-DE', short: 'de', name: 'Deutsch (German)' },
    { code: 'ja-JP', short: 'ja', name: '日本語 (Japanese)' },
    { code: 'zh-CN', short: 'zh-CN', name: '中文 简体 (Chinese)' },
    { code: 'zh-TW', short: 'zh-TW', name: '中文 繁體 (Traditional)' },
    { code: 'ar-SA', short: 'ar', name: 'العربية (Arabic)' },
    { code: 'pt-BR', short: 'pt', name: 'Português (Portuguese)' },
    { code: 'ko-KR', short: 'ko', name: '한국어 (Korean)' },
    { code: 'ru-RU', short: 'ru', name: 'Русский (Russian)' },
    { code: 'it-IT', short: 'it', name: 'Italiano (Italian)' },
    { code: 'bn-IN', short: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'ta-IN', short: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'te-IN', short: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'mr-IN', short: 'mr', name: 'मराठी (Marathi)' },
    { code: 'gu-IN', short: 'gu', name: 'ગુજરાતી (Gujarati)' },
    { code: 'kn-IN', short: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
    { code: 'ml-IN', short: 'ml', name: 'മലയാളം (Malayalam)' },
    { code: 'pa-IN', short: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'ur-PK', short: 'ur', name: 'اردو (Urdu)' },
    { code: 'tr-TR', short: 'tr', name: 'Türkçe (Turkish)' },
    { code: 'vi-VN', short: 'vi', name: 'Tiếng Việt (Vietnamese)' },
    { code: 'th-TH', short: 'th', name: 'ไทย (Thai)' },
    { code: 'id-ID', short: 'id', name: 'Bahasa Indonesia' },
    { code: 'ms-MY', short: 'ms', name: 'Bahasa Melayu (Malay)' },
    { code: 'fil-PH', short: 'tl', name: 'Filipino (Tagalog)' },
    { code: 'nl-NL', short: 'nl', name: 'Nederlands (Dutch)' },
    { code: 'pl-PL', short: 'pl', name: 'Polski (Polish)' },
    { code: 'uk-UA', short: 'uk', name: 'Українська (Ukrainian)' },
    { code: 'sv-SE', short: 'sv', name: 'Svenska (Swedish)' },
    { code: 'nb-NO', short: 'no', name: 'Norsk (Norwegian)' },
    { code: 'da-DK', short: 'da', name: 'Dansk (Danish)' },
    { code: 'fi-FI', short: 'fi', name: 'Suomi (Finnish)' },
    { code: 'cs-CZ', short: 'cs', name: 'Čeština (Czech)' },
    { code: 'ro-RO', short: 'ro', name: 'Română (Romanian)' },
    { code: 'hu-HU', short: 'hu', name: 'Magyar (Hungarian)' },
    { code: 'el-GR', short: 'el', name: 'Ελληνικά (Greek)' },
    { code: 'he-IL', short: 'he', name: 'עברית (Hebrew)' },
    { code: 'fa-IR', short: 'fa', name: 'فارسی (Persian)' },
    { code: 'sw-KE', short: 'sw', name: 'Kiswahili (Swahili)' },
  ];

  const UI_STRINGS = {
    en: {
      searchPlaceholder: 'Search any plant (Monstera, Lotus, Neem, Rose, Baobab)...',
      lookupBtn: 'Search',
      scannerTitle: 'Specimen Scanner',
      dropTitle: 'Upload or drop plant photo',
      dropSub: 'Neural scan + Grok Vision analysis',
      rescan: 'Re-scan',
      liveCamera: 'Live Camera',
      diagnoseBtn: 'Diagnose Plant',
      quickDemo: 'Instant Specimens',
      envSim: '3D Environment Lab',
      sunlight: 'Sunlight',
      hydration: 'Hydration',
      humidity: 'Humidity',
      model3d: '3D Plant Form',
      tabDiagnosis: 'Overview',
      tabNurture: 'Care & Safety',
      tabTalk: 'Talking AI',
      originLabel: 'Native Origin & Habitat',
      conditionLabel: 'Current Health Condition',
      aboutLabel: 'Botanical Profile',
      speakReportBtn: 'Speak Full Diagnosis',
      careWater: 'Watering Schedule',
      careLight: 'Sunlight Requirement',
      careSoil: 'Soil & Substrate',
      careTemp: 'Temperature & Humidity',
      nurtureChecklist: 'How to Keep Safe & Nurture',
      voiceReady: 'Your Planty AI is ready to speak and listen',
      chatPlaceholder: 'Ask Your Planty AI anything...',
      cameraTitle: 'Live Neural Plant Camera',
      captureBtn: 'Capture & Recognize Plant',
    },
    hi: {
      searchPlaceholder: 'कोई भी पौधा खोजें (तुलसी, नीम, कमल, गुलाब)...',
      lookupBtn: 'खोजें',
      scannerTitle: 'पौधा स्कैनर',
      dropTitle: 'पौधे की फोटो अपलोड करें',
      dropSub: 'न्यूरल स्कैन + ग्रोक विज़न जांच',
      rescan: 'पुनः स्कैन',
      liveCamera: 'लाइव कैमरा',
      diagnoseBtn: 'जांच करें',
      quickDemo: 'त्वरित पौधे',
      envSim: '3D पर्यावरण लैब',
      sunlight: 'धूप',
      hydration: 'पानी',
      humidity: 'नमी',
      model3d: '3D पौधा आकार',
      tabDiagnosis: 'परिचय',
      tabNurture: 'देखभाल और सुरक्षा',
      tabTalk: 'बोलने वाला AI',
      originLabel: 'मूल स्थान और आवास',
      conditionLabel: 'वर्तमान स्वास्थ्य स्थिति',
      aboutLabel: 'वानस्पतिक विवरण',
      speakReportBtn: 'पूरा निदान सुनें',
      careWater: 'सिंचाई समय-सारिणी',
      careLight: 'धूप की आवश्यकता',
      careSoil: 'मिट्टी और मिश्रण',
      careTemp: 'तापमान और नमी',
      nurtureChecklist: 'सुरक्षित रखने और पोषण के उपाय',
      voiceReady: 'Your Planty AI बोलने और सुनने के लिए तैयार है',
      chatPlaceholder: 'Your Planty AI से कुछ भी पूछें...',
      cameraTitle: 'लाइव न्यूरल प्लांट कैमरा',
      captureBtn: 'फोटो लें और पहचानें',
    },
    es: {
      searchPlaceholder: 'Busca cualquier planta (Monstera, Loto, Rosa)...',
      lookupBtn: 'Buscar',
      scannerTitle: 'Escáner',
      dropTitle: 'Sube una foto de la planta',
      dropSub: 'Análisis neuronal + Grok Vision',
      rescan: 'Reescanear',
      liveCamera: 'Cámara en Vivo',
      diagnoseBtn: 'Diagnosticar',
      quickDemo: 'Especímenes',
      envSim: 'Laboratorio 3D',
      sunlight: 'Luz Solar',
      hydration: 'Hidratación',
      humidity: 'Humedad',
      model3d: 'Forma 3D',
      tabDiagnosis: 'Resumen',
      tabNurture: 'Cuidado y Seguridad',
      tabTalk: 'IA Parlante',
      originLabel: 'Origen Nativo y Hábitat',
      conditionLabel: 'Condición Actual',
      aboutLabel: 'Perfil Botánico',
      speakReportBtn: 'Escuchar Diagnóstico Completo',
      careWater: 'Programa de Riego',
      careLight: 'Luz Solar',
      careSoil: 'Sustrato',
      careTemp: 'Temperatura y Humedad',
      nurtureChecklist: 'Cómo Protegerla y Nutrirla',
      voiceReady: 'Your Planty IA lista para hablar y escuchar',
      chatPlaceholder: 'Pregunta a Your Planty IA...',
      cameraTitle: 'Cámara Neuronal en Vivo',
      captureBtn: 'Capturar y Reconocer',
    },
    fr: {
      searchPlaceholder: 'Cherchez une plante (Monstera, Lotus, Rose)...',
      lookupBtn: 'Chercher',
      scannerTitle: 'Scanner',
      dropTitle: 'Importer une photo de plante',
      dropSub: 'Analyse neurale + Grok Vision',
      rescan: 'Rescanner',
      liveCamera: 'Caméra Live',
      diagnoseBtn: 'Diagnostiquer',
      quickDemo: 'Spécimens',
      envSim: 'Laboratoire 3D',
      sunlight: 'Soleil',
      hydration: 'Hydratation',
      humidity: 'Humidité',
      model3d: 'Forme 3D',
      tabDiagnosis: 'Aperçu',
      tabNurture: 'Soins & Sécurité',
      tabTalk: 'IA Vocale',
      originLabel: 'Origine Native et Habitat',
      conditionLabel: 'État de Santé Actuel',
      aboutLabel: 'Profil Botanique',
      speakReportBtn: 'Écouter le Diagnostic',
      careWater: 'Arrosage',
      careLight: 'Lumière',
      careSoil: 'Substrat',
      careTemp: 'Température & Humidité',
      nurtureChecklist: 'Protéger et Nourrir',
      voiceReady: 'Your Planty IA prête à parler et écouter',
      chatPlaceholder: 'Posez une question à Your Planty...',
      cameraTitle: 'Caméra Neurale Live',
      captureBtn: 'Capturer et Identifier',
    },
  };

  let currentLang = LANGUAGES[0];
  const translationCache = new Map();

  function populateLanguageSelector(selectEl) {
    selectEl.innerHTML = '';
    LANGUAGES.forEach((lang) => {
      const opt = document.createElement('option');
      opt.value = lang.code;
      opt.textContent = lang.name;
      selectEl.appendChild(opt);
    });
  }

  function setLanguage(code) {
    currentLang = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
    const base = currentLang.short.split('-')[0];
    const dict = UI_STRINGS[currentLang.short] || UI_STRINGS[base] || UI_STRINGS.en;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) el.placeholder = dict[key];
    });
    return currentLang;
  }

  async function translateChunk(text, targetShort) {
    const clean = (text || '').trim();
    if (!clean || targetShort === 'en') return clean;
    const key = `${targetShort}::${clean}`;
    if (translationCache.has(key)) return translationCache.get(key);

    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 450))}&langpair=en|${encodeURIComponent(targetShort)}`;
      const res = await fetch(url);
      if (!res.ok) return clean;
      const data = await res.json();
      const translated = data?.responseData?.translatedText || clean;
      if (translated && !translated.includes('MYMEMORY WARNING')) {
        translationCache.set(key, translated);
        return translated;
      }
      return clean;
    } catch {
      return clean;
    }
  }

  async function translateText(text, targetShort) {
    const clean = (text || '').trim();
    if (!clean || targetShort === 'en') return clean;
    if (clean.length <= 420) return translateChunk(clean, targetShort);

    const sentences = clean.match(/[^.!?]+[.!?]*/g) || [clean];
    const chunks = [];
    let buf = '';
    for (const s of sentences) {
      if ((buf + s).length > 380) {
        if (buf) chunks.push(buf);
        buf = s;
      } else {
        buf += s;
      }
    }
    if (buf) chunks.push(buf);

    const translatedChunks = await Promise.all(chunks.map((c) => translateChunk(c, targetShort)));
    return translatedChunks.join(' ').trim();
  }

  window.FloraI18n = {
    LANGUAGES,
    populateLanguageSelector,
    setLanguage,
    getLanguage: () => currentLang,
    translateText,
  };
})();
