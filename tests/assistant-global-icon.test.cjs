const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('a entrada global do Assistente usa o ícone oficial e mantém estilo de estado ativo', () => {
  const html = fs.readFileSync('www/index.html', 'utf8');
  const main = fs.readFileSync('www/js/main.js', 'utf8');
  const icons = fs.readFileSync('www/js/components/icons.js', 'utf8');
  const css = fs.readFileSync('www/css/components.css', 'utf8');

  assert.match(html, /data-nav-key="assistant"[\s\S]*?<span class="nav-icon"><img src="assets\/icons\/assistant-angel\.jpg" alt="" class="assistant-angel-image"><\/span><span>Assistente<\/span>/);
  assert.match(main, /assistant:\s*icons\.angel/);
  assert.match(icons, /angel:\s*'<img src="assets\/icons\/assistant-angel\.jpg" alt="" class="assistant-angel-image">'/);
  assert.match(css, /\.bottom-nav\.compact-menu \.nav-item \.nav-icon \.assistant-angel-image\s*\{[^}]*width:\s*24px;[^}]*height:\s*24px;[^}]*object-fit:\s*cover;/s);
  assert.match(css, /\.bottom-nav\.compact-menu \.nav-item\.active \.nav-icon \.assistant-angel-image\s*\{[^}]*box-shadow:/s);
  assert.doesNotMatch(main, /assistant-menu-angel/);
  assert.doesNotMatch(css, /assistant-menu-angel/);
});
