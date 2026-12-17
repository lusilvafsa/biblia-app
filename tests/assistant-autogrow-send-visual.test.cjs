const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const assistant = read('www/js/features/assistant/assistant.js');
const css = read('www/css/components.css');

function fakeTextarea() {
  const listeners = {};
  return {
    value: '',
    style: {},
    listeners,
    addEventListener(type, callback) {
      (listeners[type] ||= []).push(callback);
    },
    emit(type, event = {}) {
      for (const callback of listeners[type] || []) callback(event);
    },
    get scrollHeight() {
      if (!this.value) return 56;
      const lines = this.value.split('\n').reduce((count, line) => count + Math.max(1, Math.ceil(line.length / 26)), 0);
      return 32 + lines * 24;
    },
  };
}

async function loadAutoGrow() {
  const source = read('www/js/utils/textareaAutoGrow.js');
  const dataUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
  return import(dataUrl);
}

test('existe um botão único de envio e apenas um desenho fica visível por tema', () => {
  assert.equal((assistant.match(/id="assistantSendButton"/g) || []).length, 1);
  assert.equal((assistant.match(/type="submit"/g) || []).length, 1);
  assert.match(assistant, /id="assistantSendButton"[\s\S]*?aria-label="Enviar pergunta"/);
  assert.match(css, /\.assistant-page \.assistant-form \.btn-primary \.assistant-send-svg\s*\{\s*display:\s*none;/);
  assert.match(css, /\[data-theme="light"\] \.assistant-page \.assistant-form \.btn-primary \.assistant-send-svg\s*\{\s*display:\s*block;/);
  assert.match(css, /\[data-theme="light"\] \.assistant-page \.assistant-form \.assistant-send-image\s*\{\s*display:\s*none;/);
});

test('causa da duplicação é corrigida por especificidade na regra SVG padrão e no override claro', () => {
  assert.match(css, /\.assistant-page \.assistant-form \.btn-primary \.assistant-send-svg\s*\{\s*display:\s*none;/);
  assert.match(css, /\[data-theme="light"\] \.assistant-page \.assistant-form \.btn-primary \.assistant-send-svg\s*\{\s*display:\s*block;/);
  assert.doesNotMatch(css, /#assistantSendButton::before|#assistantSendButton::after|\.assistant-send-svg::before|\.assistant-send-svg::after/);
  assert.doesNotMatch(css, /#assistantSendButton\s*\{[^}]*content:/s);
});

test('o envio mantém evento, loading, acessibilidade e navegação por teclado', () => {
  assert.match(assistant, /form\.addEventListener\('submit', async \(event\) =>/);
  assert.match(assistant, /submeterNoEnter\(event, form\)/);
  assert.match(read('www/js/utils/textareaAutoGrow.js'), /form\.requestSubmit\(\)/);
  assert.match(assistant, /sendButton\.disabled = true/);
  assert.match(assistant, /sendButton\.disabled = false/);
  assert.match(assistant, /id="assistantSendButton"[\s\S]*?aria-label="Enviar pergunta"[\s\S]*?aria-hidden="true"/);
});

test('cartão de resposta claro tem destaque creme, borda sutil e texto escuro', () => {
  assert.match(css, /\[data-theme="light"\] \.assistant-page \.assistant-message--bot\s*\{[^}]*color:\s*#1a2744;[^}]*background:\s*#fff8eb;[^}]*border-color:[^;]+;[^}]*box-shadow:/s);
  assert.match(css, /\[data-theme="light"\] \.assistant-page \.assistant-message-role\s*\{\s*color:\s*#8a6426/);
  assert.match(assistant, /class="assistant-message-avatar" aria-hidden="true">\$\{icons\.angel\}/);
  assert.match(css, /\[data-theme="light"\] \.assistant-page \.assistant-message-avatar \.assistant-angel-image\s*\{[^}]*assistant-angel-gold\.png/s);
});

test('resposta e cartão permanecem azul profundo no tema escuro', () => {
  assert.match(css, /\.assistant-page \.assistant-intro\s*\{[^}]*linear-gradient\(155deg, var\(--navy-lighter\), var\(--navy-light\)\)/s);
  assert.match(css, /\.assistant-page \.assistant-message--bot\s*\{[^}]*linear-gradient\(145deg, rgba\(48,76,108,\.52\), rgba\(24,45,69,\.72\)\)/s);
  assert.match(css, /\.assistant-page \.assistant-form \.btn-primary \.assistant-send-image\s*\{[^}]*mix-blend-mode:\s*screen/s);
});

test('campo tem altura mínima, cresce ao digitar e reduz ao apagar', async () => {
  const originalGetComputedStyle = globalThis.getComputedStyle;
  globalThis.getComputedStyle = () => ({ minHeight: '56px', maxHeight: '140px' });
  try {
    const { observarAutoAlturaTextarea } = await loadAutoGrow();
    const textarea = fakeTextarea();
    const resize = observarAutoAlturaTextarea(textarea);
    assert.equal(textarea.style.height, '56px');
    textarea.value = 'texto '.repeat(30);
    textarea.emit('input');
    assert.ok(Number.parseFloat(textarea.style.height) > 56);
    textarea.value = '';
    textarea.emit('input');
    assert.equal(textarea.style.height, '56px');
    assert.equal(textarea.style.overflowY, 'hidden');
    resize();
  } finally {
    if (originalGetComputedStyle) globalThis.getComputedStyle = originalGetComputedStyle;
    else delete globalThis.getComputedStyle;
  }
});

test('campo cresce com colagem e quebras de linha, sem rolagem horizontal', async () => {
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const originalRaf = globalThis.requestAnimationFrame;
  const frames = [];
  globalThis.getComputedStyle = () => ({ minHeight: '56px', maxHeight: '140px' });
  globalThis.requestAnimationFrame = (callback) => frames.push(callback);
  try {
    const { observarAutoAlturaTextarea } = await loadAutoGrow();
    const textarea = fakeTextarea();
    observarAutoAlturaTextarea(textarea);
    textarea.emit('paste');
    textarea.value = 'colado '.repeat(30);
    frames.shift()();
    assert.ok(Number.parseFloat(textarea.style.height) > 56);
    textarea.value = 'linha 1\nlinha 2\nlinha 3\nlinha 4';
    textarea.emit('input');
    assert.ok(Number.parseFloat(textarea.style.height) > 56);
    assert.equal(textarea.style.overflowX, 'hidden');
  } finally {
    if (originalGetComputedStyle) globalThis.getComputedStyle = originalGetComputedStyle;
    else delete globalThis.getComputedStyle;
    if (originalRaf) globalThis.requestAnimationFrame = originalRaf;
    else delete globalThis.requestAnimationFrame;
  }
});

test('campo limita altura, ativa rolagem interna e não oferece alça manual', async () => {
  const originalGetComputedStyle = globalThis.getComputedStyle;
  globalThis.getComputedStyle = () => ({ minHeight: '56px', maxHeight: '140px' });
  try {
    const { ajustarAlturaTextarea } = await loadAutoGrow();
    const textarea = fakeTextarea();
    textarea.value = 'conteúdo longo\n'.repeat(20);
    assert.equal(ajustarAlturaTextarea(textarea), 140);
    assert.equal(textarea.style.height, '140px');
    assert.equal(textarea.style.overflowY, 'auto');
    assert.equal(textarea.style.overflowX, 'hidden');
  } finally {
    if (originalGetComputedStyle) globalThis.getComputedStyle = originalGetComputedStyle;
    else delete globalThis.getComputedStyle;
  }
  assert.match(css, /\.assistant-page \.assistant-form \.assistant-input\s*\{[^}]*min-height:\s*56px;[^}]*max-height:\s*140px;[^}]*resize:\s*none;[^}]*overflow-x:\s*hidden/s);
  assert.match(css, /\.assistant-page \.assistant-form\s*\{\s*grid-template-rows:\s*minmax\(56px, auto\) auto;/);
  assert.match(css, /\.assistant-page \.assistant-form \.btn-primary\s*\{[^}]*align-self:\s*center/s);
});

test('renderização inicial, envio, nova conversa e sugestões recalculam a altura', () => {
  assert.match(assistant, /const ajustarAlturaPergunta = observarAutoAlturaTextarea\(input\)/);
  assert.match(assistant, /input\.value = '';\s*ajustarAlturaPergunta\(\);/);
  assert.match(assistant, /input\.value = sugestao;\s*ajustarAlturaPergunta\(\);/);
  assert.match(assistant, /ajustarAlturaPergunta,\s*sendButton/);
});

test('Enter normal submete o formulário e previne a ação padrão', async () => {
  const { submeterNoEnter } = await loadAutoGrow();
  let submits = 0;
  let prevented = false;
  const accepted = submeterNoEnter({
    key: 'Enter', shiftKey: false, isComposing: false, keyCode: 13,
    preventDefault() { prevented = true; },
  }, { requestSubmit() { submits++; } });
  assert.equal(accepted, true);
  assert.equal(submits, 1);
  assert.equal(prevented, true);
});

test('Shift+Enter não submete e deixa inserir quebra de linha', async () => {
  const { submeterNoEnter } = await loadAutoGrow();
  let submits = 0;
  let prevented = false;
  const accepted = submeterNoEnter({
    key: 'Enter', shiftKey: true, isComposing: false, keyCode: 13,
    preventDefault() { prevented = true; },
  }, { requestSubmit() { submits++; } });
  assert.equal(accepted, false);
  assert.equal(submits, 0);
  assert.equal(prevented, false);
});

test('Enter durante composição IME não submete', async () => {
  const { submeterNoEnter } = await loadAutoGrow();
  let submits = 0;
  let prevented = false;
  const accepted = submeterNoEnter({
    key: 'Enter', shiftKey: false, isComposing: true, keyCode: 13,
    preventDefault() { prevented = true; },
  }, { requestSubmit() { submits++; } });
  assert.equal(accepted, false);
  assert.equal(submits, 0);
  assert.equal(prevented, false);
});

test('Enter com keyCode 229 não submete durante composição móvel', async () => {
  const { submeterNoEnter } = await loadAutoGrow();
  let submits = 0;
  let prevented = false;
  const accepted = submeterNoEnter({
    key: 'Enter', shiftKey: false, isComposing: false, keyCode: 229,
    preventDefault() { prevented = true; },
  }, { requestSubmit() { submits++; } });
  assert.equal(accepted, false);
  assert.equal(submits, 0);
  assert.equal(prevented, false);
});
