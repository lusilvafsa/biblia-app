const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('manifest principal entrega somente o destino OAuth nativo ao Activity exportado', () => {
  const manifest = fs.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8');
  const activity = manifest.match(/<activity\b[^>]*\.MainActivity[\s\S]*?<\/activity>/);
  assert.ok(activity, 'MainActivity deve existir no manifest');
  assert.match(activity[0], /android:exported="true"/);
  const viewFilter = activity[0].match(/<intent-filter>[\s\S]*?android\.intent\.action\.VIEW[\s\S]*?<\/intent-filter>/);
  assert.ok(viewFilter, 'intent-filter VIEW OAuth deve existir');
  assert.match(viewFilter[0], /android\.intent\.category\.DEFAULT/);
  assert.match(viewFilter[0], /android\.intent\.category\.BROWSABLE/);
  assert.match(viewFilter[0], /android:scheme="com\.biblia\.deestudo"/);
  assert.match(viewFilter[0], /android:host="auth"/);
  assert.match(viewFilter[0], /android:path="\/callback"/);
});
