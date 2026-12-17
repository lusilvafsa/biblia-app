const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('banner de sequência usa o ícone bíblico compartilhado', () => {
  const home = read('www/js/features/home/home.js');
  const banner = home.match(/<div class="streak-banner">([\s\S]*?)<\/div>/);
  assert.ok(banner);
  assert.match(banner[1], /class="streak-flame">\$\{icons\.bibleNav\}/);
});

test('rota do Assistente ativa o item correspondente na navegação inferior', () => {
  const main = read('www/js/main.js');
  assert.match(main, /registerRoute\('\/assistente', assistantPage, \{[^}]*navKey: 'assistant'/);
});
