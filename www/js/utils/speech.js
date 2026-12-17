import { VOZ_MASCULINA_PADRAO } from '../state/voiceSettings.js';
import { getVoiceSettings } from '../state/voiceSettings.js';

const synth = window.speechSynthesis || null;

// Plugin TTS fornecido pelo Capacitor no aplicativo nativo.
// No navegador normal, permanece indisponível e usamos o fallback web.
const TextToSpeech = (() => {
  try {
    if (typeof window === 'undefined' || !window.Capacitor) {
      return null;
    }

    // Capacitor antigo/runtime atual do aplicativo:
    // os plugins nativos ficam disponíveis em Capacitor.Plugins.
    if (window.Capacitor.Plugins?.TextToSpeech) {
      return window.Capacitor.Plugins.TextToSpeech;
    }

    // Compatibilidade com runtimes que possuem registerPlugin().
    if (typeof window.Capacitor.registerPlugin === 'function') {
      const plugin = window.Capacitor.registerPlugin('TextToSpeech');

      if (plugin) {
        return plugin;
      }
    }

    console.error('[BIBLIA-TTS] Plugin TextToSpeech não encontrado');
  } catch (e) {
    console.error('[BIBLIA-TTS] Erro ao obter plugin:', e);
  }

  return null;
})();

let ptVoice = null;
let allVoices = [];
let currentWebUtterance = null;
let speaking = false;
let nativeTTS = false;
let speechRequestId = 0;

const voicesListeners = new Set();

const isNative = () =>
  !!(window.Capacitor &&
     typeof window.Capacitor.isNativePlatform === 'function' &&
     window.Capacitor.isNativePlatform());

async function loadNativeVoices() {
  console.log('[BIBLIA-TTS] loadNativeVoices() chamada');
  console.log('[BIBLIA-TTS] isNative =', isNative());
  console.log('[BIBLIA-TTS] TextToSpeech =', TextToSpeech);

  if (!isNative()) {
    console.log('[BIBLIA-TTS] NÃO está em plataforma nativa');
    return [];
  }

  if (!TextToSpeech) {
    console.error('[BIBLIA-TTS] TextToSpeech é NULL');
    return [];
  }

  try {
    console.log('[BIBLIA-TTS] chamando getSupportedVoices()...');

    const result = await TextToSpeech.getSupportedVoices();

    console.log('[BIBLIA-TTS] getSupportedVoices OK:', result);
    allVoices = result?.voices || [];

    if (allVoices.length > 0) {
      ptVoice =
        allVoices.find(v => v.voiceURI === VOZ_MASCULINA_PADRAO || v.name === VOZ_MASCULINA_PADRAO) ||
        allVoices.find(v => (v.lang || '').toLowerCase() === 'pt-br') ||
        allVoices.find(v => (v.lang || '').toLowerCase().startsWith('pt')) ||
        allVoices[0];
    }

    nativeTTS = true;

    voicesListeners.forEach(fn => {
      try {
        fn(getAvailableVoices());
      } catch (_) {}
    });

    return allVoices;
  } catch (error) {
    console.warn('Erro ao carregar vozes nativas:', error);
    nativeTTS = true;
    return [];
  }
}

function pickWebVoices() {
  if (!synth) return;

  const voices = synth.getVoices();
  if (!voices || voices.length === 0) return;

  allVoices = voices;

  const ptBR = v =>
    (v.lang || '').toLowerCase() === 'pt-br';

  const pt = v =>
    (v.lang || '').toLowerCase().startsWith('pt');

  ptVoice =
    voices.find(v => v.voiceURI === VOZ_MASCULINA_PADRAO || v.name === VOZ_MASCULINA_PADRAO) ||
    voices.find(ptBR) ||
    voices.find(pt) ||
    voices[0];

  voicesListeners.forEach(fn => {
    try {
      fn(getAvailableVoices());
    } catch (_) {}
  });
}

function containsWord(text, hint) {
  if (!text || !hint) return false;

  if (!/^[a-z]+$/i.test(hint)) {
    return text.toLowerCase().includes(hint.toLowerCase());
  }

  return new RegExp(`(?:^|[^a-z])${hint}(?:[^a-z]|$)`, 'i')
    .test(text);
}

const MALE_NAME_HINTS = [
  'daniel',
  'duarte',
  'felipe',
  'ricardo',
  'diego',
  'bruno',
  'rodrigo',
  'antonio',
  'joaquim',
  'paulo',
  'pedro',
  'carlos',
  'jorge',
  'miguel',
  'tiago',
  'thiago',
  'masculin',
  'x-ptd'
];

const FEMALE_NAME_HINTS = [
  'maria',
  'luciana',
  'camila',
  'fernanda',
  'joana',
  'ines',
  'inês',
  'raquel',
  'helia',
  'hélia',
  'catarina',
  'femin'
];

export function guessVoiceGender(voice) {
  if (!voice) return 'unknown';

  const haystack =
    `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();

  const isFemale = FEMALE_NAME_HINTS.some(
    hint => haystack.includes(hint) || containsWord(haystack, 'female')
  );

  if (isFemale) return 'female';

  const isMale = MALE_NAME_HINTS.some(
    hint => haystack.includes(hint) || containsWord(haystack, 'male')
  );

  if (isMale) return 'male';

  return 'unknown';
}

export function getAvailableVoices() {
  const rank = v => {
    const lang = (v.lang || '').toLowerCase();
    const male = guessVoiceGender(v) === 'male';

    if (lang === 'pt-br') return male ? 0 : 1;
    if (lang.startsWith('pt')) return male ? 2 : 3;

    return 4;
  };

  return [...allVoices].sort((a, b) => rank(a) - rank(b));
}

export function onVoicesChanged(fn) {
  voicesListeners.add(fn);

  return () => voicesListeners.delete(fn);
}

export function findVoiceByGender(genderPreference) {
  if (!genderPreference) return ptVoice;

  const matches = v =>
    guessVoiceGender(v) === genderPreference;

  const isPtBR = v =>
    v.lang &&
    v.lang.toLowerCase() === 'pt-br';

  const isPt = v =>
    v.lang &&
    v.lang.toLowerCase().startsWith('pt');

  return (
    (genderPreference === 'male' && allVoices.find(v => v.voiceURI === VOZ_MASCULINA_PADRAO || v.name === VOZ_MASCULINA_PADRAO)) ||
    allVoices.find(v => isPtBR(v) && matches(v)) ||
    allVoices.find(v => isPt(v) && matches(v)) ||
    allVoices.find(v => matches(v)) ||
    ptVoice
  );
}

async function ensureReady() {
  if (isNative()) {
    if (!nativeTTS || allVoices.length === 0) {
      await loadNativeVoices();
    }

    return true;
  }

  if (synth) {
    pickWebVoices();
    return true;
  }

  return false;
}

async function cancelActiveSpeech(reason = 'intentional') {
  speaking = false;
  if (currentWebUtterance) {
    currentWebUtterance.intentionalCancellation = true;
    currentWebUtterance.cancelReason = reason;
    currentWebUtterance = null;
  }

  if (isNative()) {
    try {
      await TextToSpeech.stop();
    } catch (_) {}
    return;
  }

  if (synth) {
    try {
      synth.cancel();
    } catch (_) {}
  }
}

export async function speak(
  text,
  { onStart, onEnd, onError, onInterruption, onPause, onResume, onBoundary } = {}
) {
  if (!text || !text.trim()) {
    if (onEnd) onEnd();
    return false;
  }

  const requestId = ++speechRequestId;

  const settings = getVoiceSettings() || {};

  const pitch = Number(settings.pitch ?? 1);
  const rate = Number(settings.rate ?? 1);
  const voiceURI = settings.voiceURI;

  try {
    await cancelActiveSpeech('replacement');
  } catch (_) {}

  if (requestId !== speechRequestId) return false;

  // =========================
  // TTS NATIVO DO ANDROID
  // =========================
  if (isNative()) {
    try {
      await ensureReady();
      if (requestId !== speechRequestId) return false;

      let voiceIndex;

      if (voiceURI && allVoices.length) {
        const index = allVoices.findIndex(
          v => v.voiceURI === voiceURI
        );

        if (index >= 0) {
          voiceIndex = index;
        }
      }

      const selectedVoice =
        voiceURI
          ? allVoices.find(v => v.voiceURI === voiceURI)
          : ptVoice;

      const lang =
        selectedVoice?.lang ||
        settings.lang ||
        'pt-BR';

      if (onStart) onStart();
      if (requestId !== speechRequestId) return false;

      speaking = true;

      const textToSpeak = text.trim();

      // Proteção contra o TTS nativo ficar aguardando indefinidamente
      // quando o Android não entrega o callback onDone em segundo plano.
      const safeRate = Math.max(Number(rate) || 1, 0.25);
      const estimatedMs = Math.max(
        15000,
        (textToSpeak.length / (11 * safeRate)) * 1000 + 15000
      );
      const watchdogMs = Math.min(120000, estimatedMs);

      let watchdogTimer;

      const nativeSpeak = TextToSpeech.speak({
        text: textToSpeak,
        lang,
        rate,
        pitch,
        volume: 1,
        ...(voiceIndex !== undefined
          ? { voice: voiceIndex }
          : {}),
        queueStrategy: 0
      });

      const watchdog = new Promise((resolve) => {
        watchdogTimer = setTimeout(async () => {
          console.warn(
            `[BIBLIA-TTS] Watchdog acionado após ${watchdogMs}ms; recuperando leitura.`
          );

          try {
            await TextToSpeech.stop();
          } catch (_) {}

          resolve('watchdog');
        }, watchdogMs);
      });

      const result = await Promise.race([
        nativeSpeak.then(() => 'done'),
        watchdog
      ]);

      clearTimeout(watchdogTimer);
      if (requestId !== speechRequestId) return false;
      speaking = false;

      if (result === 'watchdog') {
        if (onEnd) onEnd();
        return true;
      }

      if (onEnd) onEnd();
      return true;
    } catch (error) {
      if (requestId !== speechRequestId) return false;
      speaking = false;

      console.error('Erro no TTS nativo:', error);

      if (onError) onError(error);

      if (onEnd) onEnd();

      return false;
    }
  }

  // =========================
  // FALLBACK PARA NAVEGADOR
  // =========================
  if (!synth) {
    const error = new Error(
      'TTS não suportado neste navegador'
    );

    if (onError) onError(error);

    return false;
  }

  try {
    pickWebVoices();

    const voice =
      allVoices.find(v => v.voiceURI === voiceURI) ||
      ptVoice;

    const utterance =
      new SpeechSynthesisUtterance(text.trim());

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'pt-BR';
    } else {
      utterance.lang = 'pt-BR';
    }

    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;

    const activeUtterance = {
      utterance,
      requestId,
      intentionalCancellation: false,
      cancelReason: null,
      settled: false,
      started: false,
      ended: false,
      boundaryCount: 0,
      lastBoundaryCharIndex: null,
    };
    currentWebUtterance = activeUtterance;

    const isCurrentUtterance = () =>
      currentWebUtterance === activeUtterance && requestId === speechRequestId;
    const settleUtterance = () => {
      if (activeUtterance.settled || !isCurrentUtterance()) return false;
      activeUtterance.settled = true;
      currentWebUtterance = null;
      speaking = false;
      return true;
    };

    utterance.onstart = () => {
      if (!isCurrentUtterance() || activeUtterance.settled || activeUtterance.started) return;
      activeUtterance.started = true;
      speaking = true;
      if (onStart) onStart();
    };

    utterance.onend = () => {
      activeUtterance.ended = true;
      if (!settleUtterance()) return;

      if (onEnd) onEnd();
    };

    utterance.onpause = event => {
      if (!isCurrentUtterance() || activeUtterance.settled) return;
      if (onPause) onPause(event);
    };

    utterance.onresume = event => {
      if (!isCurrentUtterance() || activeUtterance.settled) return;
      if (onResume) onResume(event);
    };

    utterance.onboundary = event => {
      if (!isCurrentUtterance() || activeUtterance.settled) return;
      activeUtterance.boundaryCount += 1;
      if (Number.isFinite(event?.charIndex)) {
        activeUtterance.lastBoundaryCharIndex = event.charIndex;
      }
      if (onBoundary) onBoundary(event);
    };

    utterance.onerror = error => {
      if (activeUtterance.settled) return;
      const isCancellation =
        error.error === 'canceled' ||
        error.error === 'interrupted';

      if (isCancellation && activeUtterance.intentionalCancellation) {
        activeUtterance.settled = true;
        return;
      }

      if (!settleUtterance()) return;

      if (isCancellation) {
        const interruption = new Error('A narração foi interrompida pelo navegador.');
        interruption.name = 'SpeechInterruptionError';
        interruption.code = error.error;
        interruption.cancelReason = activeUtterance.cancelReason;
        if (onInterruption) onInterruption(interruption);
        else if (onError) onError(interruption);
        return;
      }

      if (onError) onError(error);
      if (onEnd) onEnd();
    };

    synth.speak(utterance);

    return true;
  } catch (error) {
    if (requestId !== speechRequestId) return false;
    speaking = false;
    currentWebUtterance = null;

    if (onError) onError(error);

    return false;
  }
}

export async function stopSpeech(reason = 'intentional') {
  speechRequestId++;
  speaking = false;
  await cancelActiveSpeech(reason);
}

export function pauseSpeech() {
  if (!isNative() && synth) {
    try {
      synth.pause();
    } catch (_) {}
  }
}

export async function resumeSpeech(timeoutMs = 900) {
  if (isNative() || !synth || !currentWebUtterance) return false;
  const activeUtterance = currentWebUtterance;
  const boundaryCountAtResume = activeUtterance.boundaryCount;
  const charIndexAtResume = activeUtterance.lastBoundaryCharIndex;

  try {
    synth.resume();
  } catch (_) {
    return false;
  }

  // Os flags speaking/paused podem continuar aparentando reprodução em
  // navegadores móveis mesmo quando não há progresso audível. Exigimos um
  // novo evento de limite (progresso de texto) ou o término da fala.
  const attempts = Math.max(1, Math.ceil(timeoutMs / 75));
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 75));
    if (activeUtterance.ended || currentWebUtterance !== activeUtterance) return activeUtterance.ended;
    const boundaryAdvanced = activeUtterance.boundaryCount > boundaryCountAtResume &&
      (charIndexAtResume === null || activeUtterance.lastBoundaryCharIndex === null ||
        activeUtterance.lastBoundaryCharIndex > charIndexAtResume);
    if (boundaryAdvanced) return true;
  }

  return false;
}

export function isSpeaking() {
  if (isNative()) {
    return speaking;
  }

  return !!(synth && synth.speaking);
}

export function isSpeechSupported() {
  return isNative() || !!synth;
}

// Inicialização
if (isNative()) {
  loadNativeVoices();
} else if (synth) {
  pickWebVoices();

  if ('onvoiceschanged' in synth) {
    synth.onvoiceschanged = pickWebVoices;
  }

  setTimeout(pickWebVoices, 1000);
  setTimeout(pickWebVoices, 3000);
}
