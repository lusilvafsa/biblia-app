const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const home = read('www/js/features/home/home.js');
const theme = read('www/js/state/theme.js');

test('Home escolhe a imagem inicial do hero conforme o tema atual', () => {
  assert.match(home, /theme === 'light' \? 'assets\/hero-light\.png' : 'assets\/hero\.webp'/);
  assert.match(home, /const heroImage = heroImageForTheme\(getTheme\(\)\)/);
  assert.match(home, /<img src="\$\{heroImage\}" alt="" aria-hidden="true" decoding="async" data-home-hero-image>/);
  assert.match(theme, /export function getTheme\(\)/);
});

test('mudança de tema atualiza somente a imagem hero atualmente montada', () => {
  assert.match(home, /onThemeChange\(\(theme\) => \{\s*const hero = document\.querySelector\('\[data-home-hero-image\]'\);\s*if \(hero\) hero\.src = heroImageForTheme\(theme\);\s*\}\)/);
  assert.match(theme, /export function onThemeChange\(fn\)[\s\S]*?return \(\) => listeners\.delete\(fn\)/);
  assert.match(theme, /listeners\.forEach\(\(fn\) => fn\(theme\)\)/);
});

test('hero claro existe como PNG esperado e hero escuro continua no projeto', () => {
  const light = fs.readFileSync(path.join(root, 'www/assets/hero-light.png'));
  const dark = path.join(root, 'www/assets/hero.webp');
  assert.equal(light.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.deepEqual([light.readUInt32BE(16), light.readUInt32BE(20)], [1774, 887]);
  assert.equal(fs.existsSync(dark), true);
  assert.match(home, /assets\/hero\.webp/);
});

test('layout do hero mantém imagens responsivas em celular e desktop', () => {
  const css = read('www/css/components.css');
  assert.match(css, /\.hero-card video, \.hero-card img\s*\{[^}]*width:\s*100%;[^}]*height:\s*180px;[^}]*object-fit:\s*cover/s);
  assert.match(css, /@media \(min-width:\s*900px\) and \(min-height:\s*600px\)[\s\S]*?\.home-grid > \.hero-card img\s*\{[^}]*width:\s*100%;[^}]*height:\s*auto !important/s);
});

test('atalho de leitura e referências bíblicas da Home usam o ícone de navegação compartilhado', () => {
  assert.match(home, /class=\"menu-icon\">\$\{icons\.bibleNav\}<\/div>\s*<div class=\"menu-title\">Ler Bíblia<\/div>/);
  assert.ok(home.includes('<div class=\"verse-label\">${icons.bibleNav} Versículo do Dia</div>'));
  assert.ok(home.includes('<h4>${icons.bibleNav} Salmos ${chapterIndex + 1}:1</h4>'));
});
