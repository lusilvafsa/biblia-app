const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('pontos do leitor e toolbar usam o ícone compartilhado com dimensões adequadas', () => {
  const reader = fs.readFileSync('www/js/features/bible/reader.js', 'utf8');
  const chapter = fs.readFileSync('www/js/features/bible/chapterExplanation.js', 'utf8');
  const toolbar = fs.readFileSync('www/js/features/bible/selectionToolbar.js', 'utf8');
  const css = fs.readFileSync('www/css/components.css', 'utf8');
  const icons = fs.readFileSync('www/js/components/icons.js', 'utf8');

  assert.match(reader, /id="btnExplainChapter"[^>]*>\$\{icons\.angel\}/);
  assert.match(chapter, /ministry-ai-icon">\$\{icons\.angel\}/);
  assert.match(toolbar, /icon: icons\.angel, label: 'Explicar'/);
  assert.match(css, /\.read-toolbar #btnExplainChapter \.assistant-angel-image\s*\{[^}]*width:\s*24px;[^}]*height:\s*24px/s);
  assert.match(css, /\.selection-toolbar \.sel-ico \.assistant-angel-image\s*\{[^}]*width:\s*28px;[^}]*height:\s*28px/s);
  assert.match(icons, /angel:\s*'<img src="assets\/icons\/assistant-angel\.jpg"/);
});
