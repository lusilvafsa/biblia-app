const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const reader = fs.readFileSync(
  path.join(__dirname, '../www/js/features/bible/reader.js'),
  'utf8'
);

function body(signature) {
  const start = reader.indexOf(signature);
  if (start < 0) return null;
  const open = reader.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < reader.length; i++) {
    if (reader[i] === '{') depth++;
    else if (reader[i] === '}' && --depth === 0) return reader.slice(open + 1, i);
  }
  return null;
}

test('cartão do estudo usa chave estável do catálogo e acompanha início da fala', () => {
  const highlight = body('function highlightTitleStudyCard(studyKey, runId)');
  const studySpeech = body('function falarEstudoPendente()');
  assert.match(reader, /'data-title-study-key': chaveEstudo/);
  assert.ok(highlight && studySpeech);
  assert.match(highlight, /runId !== webSpeechRunId/);
  assert.match(highlight, /data-title-study-key=/);
  assert.match(highlight, /classList\.add\('audio-reading-current'\)/);
  assert.match(highlight, /scrollIntoView\(\{ behavior: 'smooth', block: 'nearest' \}\)/);
  assert.match(studySpeech, /onStart: \(\) => confirmTitleStudySpeechStarted\(studyKey, runId\)/);
});

test('pausa preserva o destaque e a retomada fala novamente o estudo pendente', () => {
  const pause = body('function pauseReading()');
  const continuation = body('function continueReading()');
  const loop = body('function readLoop()');
  assert.ok(pause && continuation && loop);
  assert.doesNotMatch(pause, /clearTitleStudyHighlight/);
  assert.match(pause, /stopSpeech\('pause'\)/);
  assert.match(loop, /if \(pendingTitleStudyText\)[\s\S]*falarEstudoPendente\(\)/);
  assert.match(continuation, /readLoop\(\)/);
  assert.match(body('function falarEstudoPendente()'), /const studyKey = pendingTitleStudyKey/);
});

test('conclusão, interrupção, erro, parada, troca de capítulo e desmontagem limpam o cartão', () => {
  const speech = body('function falarEstudoPendente()');
  const interruption = body('function handleWebSpeechInterruption(runId)');
  const error = body('function handleWebSpeechError(runId)');
  const stop = body('function stopReading()');
  const chapterChange = body('function changeNotificationChapter(delta)');
  assert.match(speech, /onEnd:[\s\S]*clearTitleStudyHighlight\(runId\)/);
  assert.match(interruption, /runId !== webSpeechRunId[\s\S]*clearTitleStudyHighlight\(runId\)/);
  assert.match(error, /clearTitleStudyHighlight\(runId\)/);
  assert.match(stop, /clearTitleStudyHighlight\(\)/);
  assert.match(chapterChange, /clearTitleStudyHighlight\(\)/);
  assert.match(reader, /function onChapterFinished\(\)[\s\S]*clearTitleStudyHighlight\(\)/);
  assert.match(reader, /return \(\) => \{\s*clearTitleStudyHighlight\(\)/);
});

test('callbacks antigos não alteram nem removem destaque de execução posterior', () => {
  const clearer = body('function clearTitleStudyHighlight(expectedRunId)');
  const interruption = body('function handleWebSpeechInterruption(runId)');
  const studySpeech = body('function falarEstudoPendente()');
  assert.match(clearer, /expectedRunId !== undefined && activeTitleStudyHighlightRunId !== expectedRunId/);
  assert.match(interruption, /runId !== webSpeechRunId/);
  assert.match(studySpeech, /if \(runId !== webSpeechRunId \|\| readingState !== 'playing'\) return/);
});

test('destaque normal de versículos e fluxo Android permanecem separados', () => {
  const verseHighlight = body('function highlightVerse(idx)');
  assert.match(verseHighlight, /verseEls\.forEach\(\(v, i\) => v\.classList\.toggle\('reading', i === idx\)\)/);
  assert.doesNotMatch(verseHighlight, /title-study-card|audio-reading-current/);
  assert.match(reader, /function startNativeNarration\(fromVerse, skipIntro\)/);
  assert.match(reader, /p\.startChapterNarration\(/);
  assert.match(reader, /function nativeChapterComplete\(\)/);
});
