const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const profile = fs.readFileSync('www/js/features/profile/profile.js', 'utf8');

test('modal do perfil acompanha o retorno OAuth e remove seu listener ao fechar', () => {
  assert.match(profile, /observarEstadoOAuthGoogle/);
  assert.match(profile, /state\.status === 'processing'/);
  assert.match(profile, /state\.status === 'authenticated'/);
  assert.match(profile, /state\.status === 'cancelled' \|\| state\.status === 'error'/);
  assert.match(profile, /authModalOAuthUnsubscribe\(\)/);
  assert.match(profile, /closeAuthModal\(\)/);
  assert.match(profile, /Login com Google realizado com sucesso/);
  assert.doesNotMatch(profile, /autorizado no Firebase|habilitado no Firebase/);
});
