const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const speechSource = fs.readFileSync(path.join(__dirname, '../www/js/utils/speech.js'), 'utf8');
const readerSource = fs.readFileSync(path.join(__dirname, '../www/js/features/bible/reader.js'), 'utf8');

function functionBody(source, signature) {
  const signatureStart = source.indexOf(signature);
  if (signatureStart < 0) return null;
  const open = source.indexOf('{', signatureStart);
  let depth = 0;
  for (let index = open; index < source.length; index++) {
    if (source[index] === '{') depth++;
    else if (source[index] === '}' && --depth === 0) return source.slice(open + 1, index);
  }
  return null;
}

function createSpeechHarness() {
  const utterances = [];
  const synth = {
    speaking: false,
    paused: false,
    resumeWorks: true,
    charIndex: 0,
    getVoices: () => [{ lang: 'pt-BR', voiceURI: 'test-pt' }],
    speak(utterance) { this.current = utterance; this.speaking = true; this.paused = false; utterances.push(utterance); },
    cancel() {
      this.speaking = false;
      this.paused = false;
      const active = this.current;
      this.current = null;
      active?.onerror?.({ error: 'canceled' });
    },
    pause() { this.paused = true; },
    resume() {
      // Simula engines que limpam os flags mas não retomam áudio: só um novo
      // boundary representa progresso observável da fala.
      this.paused = false;
      this.speaking = true;
      if (this.resumeWorks) {
        this.charIndex += 1;
        this.current?.onboundary?.({ charIndex: this.charIndex });
      }
    },
  };
  class FakeUtterance {
    constructor(text) { this.text = text; }
  }

  let source = speechSource
    .replace(/^import \{ VOZ_MASCULINA_PADRAO \} from .*;\s*$/m, "const VOZ_MASCULINA_PADRAO = 'test-voice';")
    .replace(/^import \{ getVoiceSettings \} from .*;\s*$/m, 'const getVoiceSettings = () => ({ rate: 1, pitch: 1 });')
    .replace(/export async function /g, 'async function ')
    .replace(/export function /g, 'function ');
  source += '\nglobalThis.__speechApi = { speak, stopSpeech, pauseSpeech, resumeSpeech, isSpeaking };';

  const context = vm.createContext({
    window: { speechSynthesis: synth, Capacitor: null },
    SpeechSynthesisUtterance: FakeUtterance,
    setTimeout: callback => { queueMicrotask(callback); return 0; },
    clearTimeout: () => {},
    console: { log() {}, warn() {}, error() {} },
  });
  vm.runInContext(source, context, { filename: 'speech.js' });
  return { api: context.__speechApi, synth, utterances };
}

test('pausa intencional cancela a utterance sem avançar nem reportar interrupção', async () => {
  const { api, synth } = createSpeechHarness();
  const callbacks = { start: 0, end: 0, error: 0, interruption: 0 };
  await api.speak('versículo atual', {
    onStart: () => callbacks.start++,
    onEnd: () => callbacks.end++,
    onError: () => callbacks.error++,
    onInterruption: () => callbacks.interruption++,
  });
  const active = synth.current;
  active.onstart();
  await api.stopSpeech('pause');
  active.onerror({ error: 'canceled' });
  assert.deepEqual(callbacks, { start: 1, end: 0, error: 0, interruption: 0 });
});

test('parada intencional e substituição não emitem callbacks de avanço ou interrupção', async () => {
  const { api, synth, utterances } = createSpeechHarness();
  let ended = 0;
  let interrupted = 0;
  await api.speak('fala anterior', { onEnd: () => ended++, onInterruption: () => interrupted++ });
  const first = synth.current;
  await api.speak('fala substituta', { onEnd: () => ended++, onInterruption: () => interrupted++ });
  first.onerror({ error: 'interrupted' });
  assert.equal(synth.current.text, 'fala substituta');
  assert.equal(ended, 0);
  assert.equal(interrupted, 0);

  const second = synth.current;
  await api.stopSpeech('stop');
  second.onerror({ error: 'canceled' });
  assert.equal(ended, 0);
  assert.equal(interrupted, 0);
  assert.equal(utterances.length, 2);
});

test('interrupções inesperadas canceled/interrupted notificam uma única vez sem onEnd', async () => {
  for (const code of ['canceled', 'interrupted']) {
    const { api, synth } = createSpeechHarness();
    const callbacks = { start: 0, end: 0, error: 0, interruption: 0 };
    await api.speak('versículo interrompido', {
      onStart: () => callbacks.start++,
      onEnd: () => callbacks.end++,
      onError: () => callbacks.error++,
      onInterruption: error => {
        assert.equal(error.name, 'SpeechInterruptionError');
        assert.equal(error.code, code);
        callbacks.interruption++;
      },
    });
    const active = synth.current;
    assert.equal(callbacks.start, 0); // speak() apenas enfileira; onstart confirma.
    active.onstart();
    active.onerror({ error: code });
    active.onend(); // callback terminal duplicado do navegador deve ser ignorado.
    assert.deepEqual(callbacks, { start: 1, end: 0, error: 0, interruption: 1 });
  }

  const { api, synth } = createSpeechHarness();
  let errorCount = 0;
  let endCount = 0;
  await api.speak('consumidor com fallback onError', {
    onError: error => { assert.equal(error.name, 'SpeechInterruptionError'); errorCount++; },
    onEnd: () => endCount++,
  });
  synth.current.onerror({ error: 'interrupted' });
  assert.equal(errorCount, 1);
  assert.equal(endCount, 0);
});

test('resumeSpeech exige progresso de boundary e rejeita flags ativos sem retomada real', async () => {
  const { api, synth } = createSpeechHarness();
  await api.speak('trecho atual', {});
  synth.current.onstart();
  api.pauseSpeech();
  assert.equal(synth.paused, true);
  assert.equal(await api.resumeSpeech(75), true);
  assert.equal(synth.paused, false);

  api.pauseSpeech();
  synth.resumeWorks = false;
  assert.equal(await api.resumeSpeech(150), false);
  assert.equal(synth.paused, false); // flags parecem ativos, mas não houve progresso/boundary.
  assert.equal(synth.current.text, 'trecho atual');
});

test('SpeechSynthesis encaminha pause, resume e boundary da utterance vigente', async () => {
  const { api, synth } = createSpeechHarness();
  const events = [];
  await api.speak('trecho atual', {
    onPause: () => events.push('pause'),
    onResume: () => events.push('resume'),
    onBoundary: event => events.push(`boundary:${event.charIndex}`),
  });
  const active = synth.current;
  active.onstart();
  active.onpause({});
  active.onresume({});
  active.onboundary({ charIndex: 4 });
  assert.deepEqual(events, ['pause', 'resume', 'boundary:4']);
});

test('leitor preserva o versículo na interrupção e só avança no término confirmado', () => {
  const interruption = functionBody(readerSource, 'function handleWebSpeechInterruption(runId)');
  const continueReading = functionBody(readerSource, 'function continueReading()');
  const readLoop = functionBody(readerSource, 'function readLoop()');
  assert.ok(interruption && continueReading && readLoop);
  assert.match(interruption, /readingState = 'paused'/);
  assert.match(interruption, /syncBackgroundPlayback\(false\)/);
  assert.match(interruption, /persistVerseProgress\(\)/);
  assert.doesNotMatch(interruption, /readingIndex\+\+|readingIndex\s*\+=/);
  assert.match(readLoop, /onInterruption: \(\) => handleWebSpeechInterruption\(runId\)/);
  assert.match(readLoop, /if \(runId !== webSpeechRunId \|\| readingState !== 'playing'\) return/);
  assert.match(readLoop, /readingIndex\+\+/);
  assert.match(continueReading, /readingState = 'starting'/);
  assert.match(continueReading, /readLoop\(\)/);
  assert.doesNotMatch(continueReading, /readingIndex\+\+/);
});

test('primeiro plano oferece retomada manual e limpa o listener ao desmontar', () => {
  assert.match(readerSource, /function handleSpeechVisibilityChange\(\)[\s\S]*interruptionNoticePending[\s\S]*toast\.info/);
  assert.match(readerSource, /document\.addEventListener\('visibilitychange', handleSpeechVisibilityChange\)/);
  assert.match(readerSource, /document\.removeEventListener\('visibilitychange', handleSpeechVisibilityChange\)/);
  assert.match(readerSource, /onStart: \(\) => confirmWebSpeechStarted\(runId\)/);
  assert.match(readerSource, /function confirmWebSpeechStarted\(runId\)[\s\S]*readingState = 'playing'[\s\S]*syncBackgroundPlayback\(true\)/);
  const pauseReading = functionBody(readerSource, 'function pauseReading()');
  assert.match(pauseReading, /stopSpeech\('pause'\)/);
  assert.match(pauseReading, /readingState = 'paused'/);
});

test('a interrupção Web é ignorada para TTS nativo Android e o serviço nativo permanece ativo', () => {
  const interruption = functionBody(readerSource, 'function handleWebSpeechInterruption(runId)');
  const nativeStart = functionBody(readerSource, 'function startNativeNarration(fromVerse, skipIntro)');
  assert.ok(interruption && nativeStart);
  assert.match(interruption, /nativeNarrationActive/);
  assert.match(nativeStart, /p\.startChapterNarration\(/);
  assert.match(nativeStart, /buildNativeItems\(fromVerse, skipIntro\)/);
  assert.match(readerSource, /function nativePlaybackStateChanged\(e\)/);
});
