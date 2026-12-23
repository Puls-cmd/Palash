/**
 * Your Planty — Multilingual Talking AI Engine
 * Handles 40+ world languages with sentence-chunked Web Speech Synthesis
 * (prevents browser 15-second silent cutoff) and smart voice ranking.
 */
(function () {
  const synth = window.speechSynthesis;
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

  let voiceEnabled = true;
  let recognition = null;
  let isListening = false;
  let speechQueueId = 0;

  const orbEl = () => document.getElementById('ai-voice-orb');
  const statusEl = () => document.getElementById('voice-status-text');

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

  function speak(text, langCode = 'en-US') {
    if (!voiceEnabled || !synth || !text) return;
    stopSpeaking();

    const myId = ++speechQueueId;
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

      utter.onend = () => {
        index++;
        speakNext();
      };
      utter.onerror = () => {
        index++;
        speakNext();
      };

      synth.speak(utter);
    }

    speakNext();
  }

  function stopSpeaking() {
    speechQueueId++;
    if (synth) synth.cancel();
    orbEl()?.classList.remove('speaking');
    if (statusEl()) statusEl().textContent = 'Your Planty AI is ready';
  }

  function startListening(langCode, onTranscript, onError) {
    if (!SpeechRec) {
      onError?.('Speech recognition requires Chrome, Edge, or Safari.');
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
    hasVoiceForLang: (code) => rankVoiceForLang(code).exactMatch,
    setEnabled(val) {
      voiceEnabled = val;
      if (!val) stopSpeaking();
    },
    isEnabled: () => voiceEnabled,
  };
})();
