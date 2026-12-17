const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('ações de explicação do Cantinho e do leitor usam o ícone acessível compartilhado', () => {
  const corner = read('www/js/features/bible/studyCorner.js');
  const verse = read('www/js/features/bible/verseExplanation.js');
  const css = read('www/css/components.css');
  assert.match(corner, /id="btnStudyAiExplain"[^>]*><span class="ministry-ai-icon">\$\{icons\.angel\}<\/span>/);
  assert.match(verse, /class="ministry-ai-icon">\$\{icons\.angel\}<\/span> Pedir explicação ao Assistente/);
  assert.match(css, /\.ministry-ai-icon \.assistant-angel-image\s*\{/);
});
