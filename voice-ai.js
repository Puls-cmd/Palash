/**
 * Your Planty — Multilingual Talking AI Engine (Web + Native Android Capacitor)
 *
 * - Inside Your-Planty.apk (Android): uses native @capacitor-community/text-to-speech
 *   and @capacitor-community/speech-recognition so voice works in all device languages
 *   even though Android WebView lacks Web Speech APIs.
 * - On desktop/mobile browsers: uses sentence-chunked Web Speech Synthesis + SpeechRecognition.
 */
(function () {
  const synth = window.speechSynthesis;
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

  let voiceEnabled = true;
  let recognition = null;
  let isListening = false;
  let speechQueueId = 0;

  const orbEl = () => document.getElementById('ai-voice-indicator');
  const statusEl = () => document.getElementById('voice-status-text');

  function getNativeTTS() {
    const cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
      return cap.Plugins?.TextToSpeech || null;
    }
    return null;
  }

  function getNativeSTT() {
    const cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
      return cap.Plugins?.SpeechRecognition || null;
    }
    return null;
  }

  function getVoicesSafe() {
    if (!synth) return [];
    return synth.getVoices() || [];
  }

  function rankVoiceForLang(langCode) {
    const voices = getVoicesSafe();
    if (!voices.length) return { voice: null, exactMatch: false };

    const targetFull = langCode.toLowerCase();
    const targetBase = targetFull.split('-')[0];

    const exact = voices.filter((v) => v.lang.toLowerCase() === targetFull);
    if (exact.length) {
      const preferred = exact.find((v) => /natural|neural|google|microsoft/i.test(v.name)) || exact[0];
      return { voice: preferred, exactMatch: true };
    }

    const prefix = voices.filter((v) => v.lang.toLowerCase().startsWith(targetBase));
    if (prefix.length) {
      const preferred = prefix.find((v) => /natural|neural|google|microsoft/i.test(v.name)) || prefix[0];
      return { voice: preferred, exactMatch: true };
    }

    return { voice: null, exactMatch: false };
  }

  function splitIntoSentences(text) {
    const clean = (text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const raw = clean.match(/[^.!?\u0964\u3002\uFF01\uFF1F]+[.!?\u0964\u3002\uFF01\uFF1F]*/g) || [clean];
    const chunks = [];
    for (const part of raw) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      if (trimmed.length <= 180) {
        chunks.push(trimmed);
      } else {
        const subParts = trimmed.split(/[,;\u060C\u3001]/);
        let buf = '';
        for (const s of subParts) {
          if ((buf + ' ' + s).length > 160) {
            if (buf) chunks.push(buf.trim());
            buf = s;
          } else {
            buf = buf ? `${buf}, ${s}` : s;
          }
        }
        if (buf.trim()) chunks.push(buf.trim());
      }
    }
    return chunks;
  }

  async function speakNative(nativeTTS, text, langCode, myId) {
    const chunks = splitIntoSentences(text);
    if (!chunks.length) return;

    orbEl()?.classList.add('speaking');
    if (statusEl()) statusEl().textContent = `Speaking (${langCode})...`;

    for (const chunk of chunks) {
      if (myId !== speechQueueId || !voiceEnabled) break;
      try {
        await nativeTTS.speak({
          text: chunk,
          lang: langCode,
          rate: 0.98,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient',
        });
      } catch {
        // Fallback to base language tag (e.g. "hi-IN" -> "hi") if exact region missing
        const baseLang = langCode.split('-')[0];
        if (baseLang && baseLang !== langCode) {
          try {
            await nativeTTS.speak({ text: chunk, lang: baseLang, rate: 0.98, pitch: 1.0, volume: 1.0 });
          } catch {
            try {
              await nativeTTS.speak({ text: chunk, lang: 'en-US', rate: 0.98, pitch: 1.0, volume: 1.0 });
            } catch { /* ignore */ }
          }
        }
      }
    }

    if (myId === speechQueueId) {
      orbEl()?.classList.remove('speaking');
      if (statusEl()) statusEl().textContent = 'Your Planty AI is ready';
    }
  }

  function speak(text, langCode = 'en-US') {
    if (!voiceEnabled || !text) return;
    stopSpeaking();

    const myId = ++speechQueueId;
    const nativeTTS = getNativeTTS();
    if (nativeTTS) {
      speakNative(nativeTTS, text, langCode, myId);
      return;
    }

    if (!synth) {
      if (statusEl()) statusEl().textContent = 'Speech output unavailable on this browser';
      return;
    }

    const chunks = splitIntoSentences(text);
    if (!chunks.length) return;

    const { voice, exactMatch } = rankVoiceForLang(langCode);
    const status = statusEl();
    if (status) {
      if (voice && exactMatch) {
        status.textContent = `Speaking (${langCode}) — ${voice.name}`;
      } else {
        status.textContent = `Speaking (${langCode}) — system voice fallback`;
      }
    }

    orbEl()?.classList.add('speaking');

    let index = 0;
    function speakNext() {
      if (myId !== speechQueueId || !voiceEnabled) {
        orbEl()?.classList.remove('speaking');
        return;
      }
      if (index >= chunks.length) {
        orbEl()?.classList.remove('speaking');
        if (statusEl()) statusEl().textContent = 'Your Planty AI is ready';
        return;
      }

      const utter = new SpeechSynthesisUtterance(chunks[index]);
      utter.lang = langCode;
      if (voice && exactMatch) utter.voice = voice;
      utter.rate = 0.98;
      utter.pitch = 1.0;

      utter.onend = () => { index++; speakNext(); };
      utter.onerror = () => { index++; speakNext(); };
      synth.speak(utter);
    }

    speakNext();
  }

  function stopSpeaking() {
    speechQueueId++;
    const nativeTTS = getNativeTTS();
    if (nativeTTS) {
      try { nativeTTS.stop().catch(() => {}); } catch { /* ignore */ }
    }
    if (synth) synth.cancel();
    orbEl()?.classList.remove('speaking');
    if (statusEl()) statusEl().textContent = 'Your Planty AI is ready';
  }

  async function startListeningNative(nativeSTT, langCode, onTranscript, onError) {
    if (isListening) {
      try { await nativeSTT.stop(); } catch { /* ignore */ }
      isListening = false;
      orbEl()?.classList.remove('listening');
      document.getElementById('mic-btn')?.classList.remove('recording');
      if (statusEl()) statusEl().textContent = 'Your Planty AI is ready';
      return;
    }

    stopSpeaking();
    try {
      const avail = await nativeSTT.available();
      if (!avail?.available) {
        onError?.('Speech recognition service is not installed on this Android device.');
        return;
      }
      const perm = await nativeSTT.checkPermissions();
      if (perm?.speechRecognition !== 'granted') {
        const req = await nativeSTT.requestPermissions();
        if (req?.speechRecognition !== 'granted') {
          onError?.('Microphone permission denied. Allow Microphone in Android Settings.');
          return;
        }
      }

      isListening = true;
      orbEl()?.classList.add('listening');
      document.getElementById('mic-btn')?.classList.add('recording');
      if (statusEl()) statusEl().textContent = `Listening (${langCode})...`;

      const result = await nativeSTT.start({
        language: langCode,
        maxResults: 1,
        prompt: 'Speak to Your Planty AI',
        partialResults: false,
        popup: true,
      });

      const spoken = result?.matches?.[0];
      if (spoken) onTranscript?.(spoken);
    } catch (e) {
      const msg = e?.message || String(e);
      if (!/cancel|no match/i.test(msg)) {
        onError?.(`Voice input error: ${msg}`);
      }
    } finally {
      isListening = false;
      orbEl()?.classList.remove('listening');
      document.getElementById('mic-btn')?.classList.remove('recording');
      if (statusEl()) statusEl().textContent = 'Your Planty AI is ready';
    }
  }

  function startListening(langCode, onTranscript, onError) {
    const nativeSTT = getNativeSTT();
    if (nativeSTT) {
      startListeningNative(nativeSTT, langCode, onTranscript, onError);
      return;
    }

    if (!SpeechRec) {
      onError?.('Speech recognition requires Chrome, Edge, Safari, or the Your Planty Android APK.');
      return;
    }
    if (isListening && recognition) {
      recognition.stop();
      return;
    }

    stopSpeaking();
    recognition = new SpeechRec();
    recognition.lang = langCode;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      orbEl()?.classList.add('listening');
      document.getElementById('mic-btn')?.classList.add('recording');
      if (statusEl()) statusEl().textContent = `Listening (${langCode})...`;
    };

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) onTranscript?.(transcript);
    };

    recognition.onerror = (e) => {
      onError?.(`Microphone error: ${e.error}`);
    };

    recognition.onend = () => {
      isListening = false;
      orbEl()?.classList.remove('listening');
      document.getElementById('mic-btn')?.classList.remove('recording');
      if (statusEl()) statusEl().textContent = 'Your Planty AI is ready';
    };

    recognition.start();
  }

  if (synth && synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = () => synth.getVoices();
  }

  window.FloraVoice = {
    speak,
    stopSpeaking,
    startListening,
    hasVoiceForLang: (code) => Boolean(getNativeTTS()) || rankVoiceForLang(code).exactMatch,
    setEnabled(val) {
      voiceEnabled = val;
      if (!val) stopSpeaking();
    },
    isEnabled: () => voiceEnabled,
  };
})();
