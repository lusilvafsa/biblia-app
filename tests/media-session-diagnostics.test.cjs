const test = require('node:test');
const assert = require('node:assert/strict');

test('diagnóstico inicia desligado e permite ativar e pausar', async () => {
  const { createMediaSessionDiagnostics } = await import('../www/js/utils/mediaSessionDiagnostics.mjs');
  const diagnostics = createMediaSessionDiagnostics();
  assert.equal(diagnostics.isEnabled(), false);
  assert.equal(diagnostics.record('queue-state', { status: 'playing' }), false);
  diagnostics.start();
  assert.equal(diagnostics.record('queue-state', { status: 'playing' }), true);
  diagnostics.stop();
  assert.equal(diagnostics.record('queue-state', { status: 'paused' }), false);
  assert.match(diagnostics.getReport(), /playing/);
  assert.doesNotMatch(diagnostics.getReport(), /paused/);
});

test('limita o buffer a 200 eventos', async () => {
  const { createMediaSessionDiagnostics } = await import('../www/js/utils/mediaSessionDiagnostics.mjs');
  const diagnostics = createMediaSessionDiagnostics();
  diagnostics.start();
  for (let i = 0; i < 250; i++) diagnostics.record('queue-state', { status: String(i) });
  const report = JSON.parse(diagnostics.getReport());
  assert.equal(report.events.length, 200);
  assert.equal(report.events[0].status, '50');
});

test('relatório omite títulos, texto bíblico e metadados de conteúdo', async () => {
  const { createMediaSessionDiagnostics } = await import('../www/js/utils/mediaSessionDiagnostics.mjs');
  const diagnostics = createMediaSessionDiagnostics();
  diagnostics.start();
  diagnostics.record('metadata', { result: 'success', title: 'João 3:16', text: 'texto bíblico', artist: 'pessoa', status: 'playing' });
  const report = diagnostics.getReport();
  assert.doesNotMatch(report, /João 3:16|texto bíblico|pessoa|title|artist/);
  assert.match(report, /success/);
});

test('logger não propaga erros com dados inválidos ou exceções', async () => {
  const { createMediaSessionDiagnostics } = await import('../www/js/utils/mediaSessionDiagnostics.mjs');
  const diagnostics = createMediaSessionDiagnostics({ now: () => { throw new Error('bad clock'); } });
  diagnostics.start();
  const hostile = new Proxy({}, { ownKeys() { throw new Error('bad data'); } });
  assert.doesNotThrow(() => diagnostics.record('queue-state', hostile));
  assert.doesNotThrow(() => diagnostics.record(Symbol('invalid'), null));
  assert.doesNotThrow(() => diagnostics.getReport());
  assert.doesNotThrow(() => diagnostics.stop());
});
