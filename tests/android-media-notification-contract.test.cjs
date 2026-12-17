const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const service = fs.readFileSync(
  path.join(__dirname, '../android/app/src/main/java/com/biblia/deestudo/MediaNotificationService.java'),
  'utf8'
);
const activity = fs.readFileSync(
  path.join(__dirname, '../android/app/src/main/java/com/biblia/deestudo/MainActivity.java'),
  'utf8'
);
const engine = fs.readFileSync(
  path.join(__dirname, '../www/js/features/audio/audioEngines.mjs'),
  'utf8'
);

test('notificação omite próximo capítulo em estudos e serviço ignora capítulo em fila de estudo', () => {
  assert.match(service, /if \(!"title-study"\.equals\(queueType\)\)\s*\{\s*builder\.addAction\([^;]*ACTION_NEXT_CHAPTER/s);

  for (const action of ['ACTION_PREV_CHAPTER', 'ACTION_NEXT_CHAPTER']) {
    const branch = service.match(new RegExp(`else if \\(${action}\\.equals\\(action\\)\\) \\{([\\s\\S]*?)\\n\\s*\\} else if`));
    assert.ok(branch, `ramo ${action} deve continuar presente`);
    assert.match(branch[1], /"title-study"\.equals\(queueType\)/);
    assert.match(branch[1], /return START_STICKY/);
  }
});

test('próximo e anterior da notificação mantêm semântica de estudo ou Bíblia conforme fila', () => {
  const next = service.match(/else if \(ACTION_NEXT\.equals\(action\)\) \{([\s\S]*?)\n\s*\} else if \(ACTION_PREV\.equals/);
  const previous = service.match(/else if \(ACTION_PREV\.equals\(action\)\) \{([\s\S]*?)\n\s*\} else if \(ACTION_PREV_CHAPTER/);

  assert.ok(next && previous);
  assert.match(next[1], /EVENT_REQUEST_NEXT_STUDY/);
  assert.match(next[1], /currentIndex\+\+/);
  assert.match(previous[1], /EVENT_REQUEST_PREV_STUDY/);
  assert.match(previous[1], /currentIndex--/);
  assert.match(service, /if \("title-study"\.equals\(queueType\)\) intent\.putExtra\(EXTRA_SESSION_ID, sessionId\)/);
  assert.match(activity, /EVENT_REQUEST_NEXT_STUDY\.equals\(action\)[\s\S]*?dispatchToWebWithSessionId\(/);
  assert.match(activity, /EVENT_REQUEST_PREV_STUDY\.equals\(action\)[\s\S]*?dispatchToWebWithSessionId\(/);
  assert.match(activity, /EVENT_REQUEST_NEXT_CHAPTER\.equals\(action\)[\s\S]*?dispatchToWeb\("media-notification-next-chapter"\)/);
});

test('evento nativo de segmento transporta índice e sessionId até a página', () => {
  const receiver = activity.match(
    /if \(MediaNotificationService\.EVENT_STUDY_SEGMENT_CHANGED\.equals\(action\)\) \{([\s\S]*?)\n\s*\}/
  );

  assert.ok(receiver, 'receiver de mudança de segmento deve existir');
  assert.match(receiver[1], /dispatchToWebWithStudySegment\(intent\)/);

  const helper = activity.match(
    /private void dispatchToWebWithStudySegment\([\s\S]*?(?=\n\s*private void dispatchToWebWithStudyItem)/
  );

  assert.ok(helper, 'helper de envio do segmento deve existir');
  assert.match(helper[0], /quote\(data\.getStringExtra/);
  assert.match(helper[0], /verseIndex:/);
  assert.match(helper[0], /sessionId:/);

  assert.match(service, /EVENT_STUDY_SEGMENT_CHANGED/);
  assert.match(service, /EXTRA_VERSE_INDEX/);
  assert.match(service, /EXTRA_SESSION_ID/);
});

test('motor Android só atualiza destaque para a sessão ativa e índice válido', () => {
  const listener = engine.match(
    /listen\('media-notification-study-segment-changed',\s*event\s*=>\s*\{([\s\S]*?)\n\s*\}\);/
  );

  assert.ok(listener, 'listener de mudança de segmento deve existir');
  assert.match(listener[1], /isActiveSession\(event\)/);
  assert.match(listener[1], /event\.detail\?\.verseIndex/);
  assert.match(listener[1], /Number\.isInteger\(segmentIndex\)/);
  assert.match(listener[1], /segmentIndex\s*<\s*0/);
  assert.match(listener[1], /segmentIndex\s*>=\s*item\.segments\.length/);
  assert.match(listener[1], /options\.onSegment\?\.\(segment,\s*segmentIndex,\s*event\.detail\)/);
});

test('estado de reprodução nativo também preserva o sessionId', () => {
  assert.match(
    activity,
    /dispatchToWebWithPlaybackState\("media-notification-playback-state",\s*playing,\s*sessionId\)/
  );

  const helper = activity.match(
    /private void dispatchToWebWithPlaybackState\([\s\S]*?\n    }\n\n    @Override/
  );

  assert.ok(helper, 'helper de estado de reprodução deve existir');
  assert.match(helper[0], /final String sessionId/);
  assert.match(helper[0], /JSONObject\.quote/);
  assert.match(helper[0], /sessionId:\s*"\s*\+\s*safeSessionId/);
});


test('troca de fila invalida a fala anterior antes de substituir a sessão', () => {
  const start = service.match(
    /if \(ACTION_START_NARRATION\.equals\(action\)\) \{([\s\S]*?)\n\s*\} else if \(ACTION_PLAY/
  );

  assert.ok(start, 'bloco de início da narração deve existir');

  const invalidacao = start[1].indexOf('pararFala();');
  const trocaSessao = start[1].indexOf('sessionId = intent.getStringExtra(EXTRA_SESSION_ID)');
  const trocaFila = start[1].indexOf('verses.clear();');

  assert.notEqual(invalidacao, -1, 'fala anterior deve ser interrompida');
  assert.ok(trocaSessao > invalidacao, 'sessão só pode ser substituída após invalidar a fala');
  assert.ok(trocaFila > invalidacao, 'fila só pode ser substituída após invalidar a fala');
});

test('falha na inicialização do TTS encerra o estado de reprodução e atualiza a interface', () => {
  const init = service.match(
    /public void onInit\(int status\) \{([\s\S]*?)\n\s*tts\.setLanguage/
  );

  assert.ok(init, 'onInit deve existir');

  const failure = init[1].match(
    /if \(!ttsPronto\) \{([\s\S]*?)\n\s*\}/
  );

  assert.ok(failure, 'tratamento de falha do TTS deve existir');
  assert.match(failure[1], /utteranceAtual = null/);
  assert.match(failure[1], /playing = false/);
  assert.match(failure[1], /MediaNotificationPlugin\.isNarrating = false/);
  assert.match(failure[1], /updateWakeLock\(\)/);
  assert.match(failure[1], /notificarEstadoReproducao\(\)/);
  assert.match(failure[1], /atualizarNotificacao\(\)/);
});
