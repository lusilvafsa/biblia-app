const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('onboarding usa o ícone compartilhado e dimensiona a imagem do Assistente', () => {
  const onboarding = fs.readFileSync('www/js/features/onboarding/onboarding.js', 'utf8');
  const icons = fs.readFileSync('www/js/components/icons.js', 'utf8');
  const css = fs.readFileSync('www/css/components.css', 'utf8');

  assert.match(onboarding, /icon: icons\.angel,[\s\S]*?title: 'Assistente Bíblico'/);
  assert.match(icons, /angel:\s*'<img src="assets\/icons\/assistant-angel\.jpg"/);
  assert.match(css, /\.onboarding-icon \.assistant-angel-image\s*\{[^}]*width:\s*48px;[^}]*height:\s*48px;[^}]*object-fit:\s*cover/s);
});
