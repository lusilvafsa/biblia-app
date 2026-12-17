import { supabase } from '../../supabaseClient.js';
import { toast } from '../../utils/toast.js';
import { icons } from '../../components/icons.js';
import { favoritesRepository } from '../../data-access/favoritesRepository.js';
import { progressRepository } from '../../data-access/progressRepository.js';
import { highlightRepository } from '../../data-access/highlightRepository.js';
import { planProgressRepository } from '../../data-access/planProgressRepository.js';
import { navigateTo } from '../../router.js';
import { statsRepository } from '../../data-access/statsRepository.js';

import {
  criarConta,
  entrar,
  entrarComGoogle,
  observarEstadoOAuthGoogle,
  sair,
  excluirContaAtual,
  observarUsuario,
  contasLembradas,
  usuarioAtual
} from '../../supabaseAuth.js';

const BADGES = [
  { icon: icons.badgeFirst, name: 'Primeira Leitura', unlocked: true },
  { icon: icons.badgeStreak, name: '7 Dias Seguidos', unlocked: true },
  { icon: icons.prayer, name: 'Guerreiro de Oração', unlocked: true },
  { icon: icons.badgeDouble, name: 'Estudioso da Bíblia', unlocked: false },
  { icon: icons.badgeQuiz, name: 'Mestre do Quiz', unlocked: false },
  { icon: icons.bibleNav, name: 'Bíblia Completa', unlocked: false },
];

let currentContainer = null;
let authModalOAuthUnsubscribe = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function accountTemplate(user = null) {
  const accounts = contasLembradas();

  if (user) {
    return `
      <div class="section-title">Minha Conta</div>

      <div class="menu-item profile-account-summary" style="margin-bottom:16px;">
        <div class="menu-icon" aria-hidden="true">${icons.profile}</div>
        <div class="menu-title">
          ${escapeHtml(user.email || 'Usuário')}
        </div>
        <div class="menu-desc">
          Sessão salva neste aparelho
        </div>
      </div>

        <div class="profile-account-actions">
      ${
        accounts.length > 1
          ? `
            <button
              type="button"
              class="menu-item profile-action-item profile-account-action"
              id="btnProfileSwitch"
              style="width:100%;border:none;cursor:pointer;margin-bottom:10px;"
            >
              <div class="menu-icon">🔄</div>
              <div class="menu-title">Alternar conta</div>
              <div class="menu-desc">
                Usar outra conta salva neste aparelho
              </div>
            </button>
          `
          : ''
      }

      <button
        type="button"
        class="menu-item profile-action-item profile-account-action"
        id="btnProfileAddAccount"
        style="width:100%;border:none;cursor:pointer;margin-bottom:10px;"
      >
        <div class="menu-icon">➕</div>
        <div class="menu-title">Adicionar conta</div>
        <div class="menu-desc">
          Entrar com outra conta
        </div>
      </button>

      <button
        type="button"
        class="menu-item profile-action-item profile-account-action"
        id="btnProfileLogout"
        style="width:100%;border:none;cursor:pointer;"
      >
        <div class="menu-icon">↪</div>
        <div class="menu-title">Sair</div>
        <div class="menu-desc">
          Encerrar todas as sessões neste dispositivo
        </div>
      </button>
        </div>
    `;
  }

  return `
    <div class="section-title">Minha Conta</div>

    <div class="menu-item profile-account-summary" style="margin-bottom:16px;">
      <div class="menu-icon" aria-hidden="true">${icons.profile}</div>
      <div class="menu-title">Sincronize seus dados</div>
      <div class="menu-desc">
        Entre ou crie uma conta para sincronizar
        favoritos, progresso e estatísticas.
      </div>
    </div>

    ${
      accounts.length
        ? `
          <div
            style="
              margin-bottom:16px;
              padding:14px;
              border-radius:12px;
              background:var(--card-bg, rgba(127,127,127,.08));
            "
          >
            <div
              style="
                font-weight:600;
                margin-bottom:10px;
              "
            >
              Contas neste aparelho
            </div>

            ${accounts.map(email => `
              <button
                type="button"
                class="remembered-account-btn"
                data-account-email="${escapeHtml(email)}"
                style="
                  width:100%;
                  text-align:left;
                  padding:10px;
                  margin-bottom:6px;
                  border:none;
                  border-radius:8px;
                  cursor:pointer;
                  background:transparent;
                  color:var(--text-primary);
                  font-family:inherit;
                  font-size:inherit;
                "
              >
                👤 ${escapeHtml(email)}
              </button>
            `).join('')}

            <button
              type="button"
              id="btnProfileAddAccount"
              style="
                width:100%;
                padding:10px;
                border:none;
                background:transparent;
                cursor:pointer;
                text-align:left;
                color:var(--text-primary);
                font-family:inherit;
                font-size:inherit;
              "
            >
              ➕ Adicionar outra conta
            </button>
          </div>
        `
        : `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px;">
            <button
              type="button"
              class="menu-item profile-action-item"
              id="btnProfileLogin"
              style="border:none;cursor:pointer;"
            >
              <div class="menu-icon">🔐</div>
              <div class="menu-title">Entrar</div>
              <div class="menu-desc">Acessar conta</div>
            </button>

            <button
              type="button"
              class="menu-item profile-action-item"
              id="btnProfileCreate"
              style="border:none;cursor:pointer;"
            >
              <div class="menu-icon">➕</div>
              <div class="menu-title">Criar conta</div>
              <div class="menu-desc">Nova conta</div>
            </button>
          </div>
        `
    }
  `;
}

function template(user = null) {
  const favoritesCount =
    favoritesRepository.getFavorites().length;

  const notesCount =
    favoritesRepository.getNotes().length;

  const statsState = statsRepository.getStatsState();
  const stats = statsState.stats;

  const readVersesCount = statsState.ok ? stats.readVerses.length : null;
  const audioVersesCount = statsState.ok ? stats.audioVerses.length : null;
  const prayerCount = statsState.ok ? stats.prayerCount : null;
  const bestStreakCount = statsState.ok ? stats.bestStreak : null;
  const perfectQuizCount = statsState.ok ? stats.perfectQuizCount : null;

  const readVersesDisplay = statsState.ok ? readVersesCount : '—';
  const audioVersesDisplay = statsState.ok ? audioVersesCount : '—';
  const prayerCountDisplay = statsState.ok ? prayerCount : '—';
  const streakDisplay = statsState.ok ? statsState.streak : '—';
  const bestStreakDisplay = statsState.ok ? bestStreakCount : '—';

  const badgesComputados = statsState.ok ? [
    { icon: icons.badgeFirst, name: 'Primeira Leitura', unlocked: readVersesCount >= 1 },
    { icon: icons.badgeStreak, name: '7 Dias Seguidos', unlocked: bestStreakCount >= 7 },
    { icon: icons.prayer, name: 'Guerreiro de Oração', unlocked: prayerCount >= 5 },
    { icon: icons.badgeDouble, name: 'Estudioso da Bíblia', unlocked: readVersesCount >= 50 },
    { icon: icons.badgeQuiz, name: 'Mestre do Quiz', unlocked: perfectQuizCount >= 1 },
    { icon: icons.bibleNav, name: 'Bíblia Completa', unlocked: readVersesCount >= 31100 },
  ] : [];

  const badgesHtml = statsState.ok
    ? badgesComputados.map(
        (b) => `
          <div class="badge-item ${b.unlocked ? 'unlocked' : ''}">
            <div class="badge-icon">${b.icon}</div>
            <div class="badge-name">${b.name}</div>
          </div>
        `
      ).join('')
    : '<p style="grid-column:1/-1;text-align:center;">Conquistas temporariamente indisponíveis.</p>';

  const weekActivity = statsState.ok ? statsRepository.getWeekActivity() : [];
  const weekActivityHtml = statsState.ok
    ? weekActivity.map(
        (d) => `
          <div class="week-day ${d.active ? 'active' : ''}">
            <span class="week-day-label">${d.label}</span>
            <span class="week-day-dot"></span>
          </div>
        `
      ).join('')
    : '<p style="text-align:center;">Atividade semanal temporariamente indisponível.</p>';

  return `
    ${accountTemplate(user)}

    <div class="streak-banner">
      <div class="streak-flame">${icons.bibleNav}</div>
      <div class="streak-info">
        <h4>Sequência de leitura de ${streakDisplay} dias</h4>
        <p>Melhor: ${bestStreakDisplay} dias</p>
      </div>
    </div>

    <div class="streak-banner" id="perfilUsoAssistente" role="button" style="cursor:pointer;">
      <div class="streak-flame">${icons.angel}</div>
      <div class="streak-info">
        <h4>Assistente Bíblico</h4>
        <p data-uso-texto>Consultando...</p>
      </div>
    </div>

    <div class="section-title">Sua Semana</div>
    <div class="week-strip">
      ${weekActivityHtml}
    </div>

    <div class="section-title">Insígnias de Fé</div>

    <div class="badge-grid">
      ${badgesHtml}
    </div>

    <div class="section-title">Estatísticas</div>

    <div class="menu-grid">

      <button
        type="button"
        class="menu-item profile-action-item"
        id="btnProfileBible"
      >
        <div class="menu-icon">${icons.bibleNav}</div>
        <div class="menu-title">${readVersesDisplay}</div>
        <div class="menu-desc">Versículos lidos</div>
      </button>

      <button
        type="button"
        class="menu-item profile-action-item"
        id="btnProfilePrayer"
      >
        <div class="menu-icon">${icons.prayer}</div>
        <div class="menu-title">${prayerCountDisplay}</div>
        <div class="menu-desc">Orações feitas</div>
      </button>

      <button
        type="button"
        class="menu-item profile-action-item"
        id="btnProfileMarcadores"
      >
        <div class="menu-icon">${icons.bookmark}</div>
        <div class="menu-title">${favoritesCount}</div>
        <div class="menu-desc">Meus Marcadores</div>
      </button>

      </div>
  `;
}

function showMessage(message) {
  alert(message);
}

function createAuthModal({
  mode = 'login',
  email = ''
} = {}) {
  const old = document.getElementById(
    'bibliaAuthModal'
  );

  if (old) {
    if (authModalOAuthUnsubscribe) {
      authModalOAuthUnsubscribe();
      authModalOAuthUnsubscribe = null;
    }
    old.remove();
  }

  const isCreate = mode === 'create';

  const modal = document.createElement('div');

  modal.id = 'bibliaAuthModal';

  modal.innerHTML = `
    <div
      style="
        position:fixed;
        inset:0;
        z-index:99999;
        background:rgba(0,0,0,.55);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
      "
    >
      <div
        style="
          width:min(440px,100%);
          max-height:90vh;
          overflow:auto;
          background:var(--bg,#fff);
          color:var(--text,#111);
          border-radius:18px;
          padding:22px;
          box-shadow:0 10px 40px rgba(0,0,0,.3);
        "
      >

        <h2 style="margin-top:0;">
          ${isCreate ? 'Criar conta' : 'Entrar'}
        </h2>

        <p style="opacity:.75;">
          ${
            isCreate
              ? 'Crie sua conta para sincronizar seus dados.'
              : 'Entre para acessar seus favoritos e anotações.'
          }
        </p>

        <label
          for="bibliaAuthEmail"
          style="display:block;margin-top:16px;margin-bottom:6px;"
        >
          E-mail
        </label>

        <input
          id="bibliaAuthEmail"
          type="email"
          autocomplete="email"
          value="${escapeHtml(email)}"
          placeholder="seu@email.com"
          style="
            width:100%;
            box-sizing:border-box;
            padding:12px;
            border-radius:10px;
            border:1px solid rgba(127,127,127,.4);
            font-size:16px;
          "
        >

        <label
          for="bibliaAuthPassword"
          style="display:block;margin-top:16px;margin-bottom:6px;"
        >
          Senha
        </label>

        <div
          style="
            display:flex;
            align-items:center;
            border:1px solid rgba(127,127,127,.4);
            border-radius:10px;
            overflow:hidden;
          "
        >
          <input
            id="bibliaAuthPassword"
            type="password"
            autocomplete="${isCreate ? 'new-password' : 'current-password'}"
            placeholder="${isCreate ? 'Mínimo de 6 caracteres' : 'Sua senha'}"
            style="
              flex:1;
              min-width:0;
              padding:12px;
              border:none;
              outline:none;
              font-size:16px;
              background:transparent;
              color:inherit;
            "
          >

          <button
            type="button"
            id="btnTogglePassword"
            aria-label="Mostrar senha"
            style="
              border:none;
              background:transparent;
              padding:10px 12px;
              cursor:pointer;
              font-size:20px;
            "
          >
            👁️
          </button>
        </div>

        <div
          id="bibliaAuthError"
          style="
            display:none;
            margin-top:12px;
            padding:10px;
            border-radius:8px;
            background:rgba(220,0,0,.1);
          "
        ></div>

        <div
          style="
            display:flex;
            flex-direction:column;
            gap:14px;
            margin-top:20px;
          "
        >
          <div
            style="
              padding-top:16px;
              border-top:1px solid rgba(127,127,127,.2);
            "
          >
            <div
              style="
                margin-bottom:12px;
                text-align:center;
                font-size:14px;
                opacity:.8;
              "
            >
              ${
                isCreate
                  ? 'Já tem uma conta?'
                  : 'Ainda não tem uma conta?'
              }
              <button
                type="button"
                id="btnAuthSwitchMode"
                style="
                  border:none;
                  background:transparent;
                  padding:4px;
                  cursor:pointer;
                  font-weight:700;
                  color:inherit;
                "
              >
                ${isCreate ? 'Entrar' : 'Criar conta'}
              </button>
            </div>

            <button
              type="button"
              id="btnGoogleLogin"
              style="
                width:100%;
                box-sizing:border-box;
                padding:12px;
                border:1px solid rgba(127,127,127,.4);
                border-radius:10px;
                cursor:pointer;
                font-weight:600;
                background:var(--bg,#fff);
                color:inherit;
                display:flex;
                align-items:center;
                justify-content:center;
                gap:10px;
              "
            >
              <img src="./assets/icons/google.svg" width="18" height="18" alt="Google">
              Continuar com Google
            </button>
          </div>

          <div
            style="
              display:flex;
              gap:10px;
              width:100%;
            "
          >
            <button
              type="button"
              id="btnAuthCancel"
              style="
                flex:1;
                min-width:0;
                padding:12px;
                border:none;
                border-radius:10px;
                cursor:pointer;
              "
            >
              Cancelar
            </button>

            <button
              type="button"
              id="btnAuthSubmit"
              style="
                flex:1;
                min-width:0;
                padding:12px;
                border:none;
                border-radius:10px;
                cursor:pointer;
                font-weight:600;
              "
            >
              ${isCreate ? 'Criar conta' : 'Entrar'}
            </button>
          </div>
        </div>

      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const closeAuthModal = () => {
    if (authModalOAuthUnsubscribe) {
      authModalOAuthUnsubscribe();
      authModalOAuthUnsubscribe = null;
    }
    modal.remove();
  };

  const emailInput =
    modal.querySelector('#bibliaAuthEmail');

  const passwordInput =
    modal.querySelector('#bibliaAuthPassword');

  const togglePassword =
    modal.querySelector('#btnTogglePassword');

  const switchMode =
    modal.querySelector('#btnAuthSwitchMode');
  const submit =
    modal.querySelector('#btnAuthSubmit');

  const cancel =
    modal.querySelector('#btnAuthCancel');

  if (switchMode) {
    switchMode.addEventListener(
      'click',
      () => {
        const nextMode = isCreate
          ? 'login'
          : 'create';

        const currentEmail =
          emailInput.value.trim();

        closeAuthModal();

        createAuthModal({
          mode: nextMode,
          email: currentEmail
        });
      }
    );
  }


  const googleLogin =
    modal.querySelector('#btnGoogleLogin');

  const errorBox =
    modal.querySelector('#bibliaAuthError');

  authModalOAuthUnsubscribe = observarEstadoOAuthGoogle((state) => {
    if (!modal.isConnected) {
      if (authModalOAuthUnsubscribe) {
        authModalOAuthUnsubscribe();
        authModalOAuthUnsubscribe = null;
      }
      return;
    }

    if (state.status === 'processing') {
      googleLogin.disabled = true;
      googleLogin.textContent = 'Finalizando login...';
      return;
    }

    if (state.status === 'authenticated') {
      closeAuthModal();
      renderCurrentUser();
      showMessage('Login com Google realizado com sucesso.');
      return;
    }

    if (state.status === 'cancelled' || state.status === 'error') {
      googleLogin.disabled = false;
      googleLogin.innerHTML =
        '<img src="./assets/icons/google.svg" width="18" height="18" alt="Google" style="vertical-align:middle;margin-right:8px;"> Continuar com Google';

      errorBox.textContent = state.status === 'cancelled'
        ? 'Login com Google cancelado. Você pode tentar novamente.'
        : 'Não foi possível concluir o login com Google. Tente novamente.';
      errorBox.style.display = 'block';
    }
  });

  togglePassword.addEventListener(
    'click',
    () => {
      const visible =
        passwordInput.type === 'text';

      passwordInput.type =
        visible ? 'password' : 'text';

      togglePassword.textContent =
        visible ? '👁️' : '🙈';

      togglePassword.setAttribute(
        'aria-label',
        visible
          ? 'Mostrar senha'
          : 'Ocultar senha'
      );
    }
  );

  googleLogin.addEventListener(
    'click',
    async () => {
      googleLogin.disabled = true;
      googleLogin.textContent = 'Abrindo Google...';
      errorBox.style.display = 'none';

      try {
        const usuario = await entrarComGoogle();

        // No navegador, null significa que o redirecionamento OAuth foi iniciado.
        // Não anunciar sucesso nem fechar o modal antes do retorno do Google.
        if (!usuario) return;

        closeAuthModal();
        renderCurrentUser();

        showMessage(
          'Login com Google realizado com sucesso.'
        );
      } catch (error) {
        console.error(
          '[Supabase Auth Google]',
          error
        );

        googleLogin.disabled = false;
        googleLogin.innerHTML =
          '<img src="./assets/icons/google.svg" width="18" height="18" alt="Google" style="vertical-align:middle;margin-right:8px;"> Continuar com Google';

        let message =
          'Google: ' +
          (error?.code || 'sem código') +
          '\n' +
          (error?.message || error?.name || 'Erro desconhecido');

        if (error.code === 'auth/popup-closed-by-user') {
          message =
            'A janela do Google foi fechada antes do login.';
        } else if (error.code === 'auth/popup-blocked') {
          message =
            'O navegador bloqueou a janela do Google.';
        } else if (
          error.code === 'auth/cancelled-popup-request'
        ) {
          message =
            'A tentativa de login com Google foi cancelada.';
        } else if (
          error.code === 'auth/account-exists-with-different-credential'
        ) {
          message =
            'Este e-mail já possui uma conta usando outro método de login.';
        }

        errorBox.textContent = message;
        errorBox.style.display = 'block';
      }
    }
  );

  cancel.addEventListener(
    'click',
    () => closeAuthModal()
  );

  submit.addEventListener(
    'click',
    async () => {
      const enteredEmail =
        emailInput.value.trim();

      const password =
        passwordInput.value;

      if (!enteredEmail) {
        errorBox.textContent =
          'Digite seu e-mail.';

        errorBox.style.display =
          'block';

        return;
      }

      if (!password) {
        errorBox.textContent =
          'Digite sua senha.';

        errorBox.style.display =
          'block';

        return;
      }

      submit.disabled = true;
      submit.textContent = 'Aguarde...';
      errorBox.style.display = 'none';

      try {
        if (isCreate) {
          await criarConta(
            enteredEmail,
            password
          );
        } else {
          await entrar(
            enteredEmail,
            password
          );
        }

        closeAuthModal();

        renderCurrentUser();

        showMessage(
          isCreate
            ? 'Conta criada com sucesso.'
            : 'Login realizado com sucesso.'
        );

      } catch (error) {
        console.error(
          '[Supabase Auth]',
          error
        );

        submit.disabled = false;
        submit.textContent =
          isCreate
            ? 'Criar conta'
            : 'Entrar';

        const errorCode =
          String(error?.code || '').toLowerCase();

        const errorMessage =
          String(error?.message || '').trim();

        const errorText =
          errorMessage.toLowerCase();

        let message =
          'Não foi possível concluir a operação.';

        if (
          errorCode === 'invalid_credentials' ||
          errorText.includes('invalid login credentials')
        ) {
          message =
            'E-mail ou senha incorretos.';
        } else if (
          errorCode === 'invalid_email' ||
          errorText.includes('invalid email')
        ) {
          message =
            'Digite um e-mail válido.';
        } else if (
          errorCode === 'weak_password' ||
          errorText.includes('password should be at least')
        ) {
          message =
            'A senha precisa ter pelo menos 6 caracteres.';
        } else if (
          errorCode === 'user_already_exists' ||
          errorText.includes('already registered')
        ) {
          message =
            'Este e-mail já possui uma conta.';
        } else if (errorMessage) {
          message = errorMessage;
        }

        console.error(
          '[Supabase Auth] Detalhes do erro:',
          {
            code: error?.code || null,
            status: error?.status || null,
            message: error?.message || null
          }
        );

        errorBox.textContent = message;
        errorBox.style.display = 'block';
      }
    }
  );

  emailInput.focus();
}

function bindAccountEvents(container) {

  const loginBtn =
    container.querySelector(
      '#btnProfileLogin'
    );

  if (loginBtn) {
    loginBtn.addEventListener(
      'click',
      () => {
        createAuthModal({
          mode: 'login'
        });
      }
    );
  }

  const createBtn =
    container.querySelector(
      '#btnProfileCreate'
    );

  if (createBtn) {
    createBtn.addEventListener(
      'click',
      () => {
        createAuthModal({
          mode: 'create'
        });
      }
    );
  }

  const addAccountBtn =
    container.querySelector(
      '#btnProfileAddAccount'
    );

  if (addAccountBtn) {
    addAccountBtn.addEventListener(
      'click',
      () => {
        createAuthModal({
          mode: 'login'
        });
      }
    );
  }

  const switchBtn =
    container.querySelector(
      '#btnProfileSwitch'
    );

  if (switchBtn) {
    switchBtn.addEventListener(
      'click',
      () => {
        const accounts =
          contasLembradas();

        const currentEmail =
          usuarioAtual()?.email
            ?.trim()
            .toLowerCase();

        const otherAccounts =
          accounts.filter(
            email =>
              email !== currentEmail
          );

        if (!otherAccounts.length) {
          createAuthModal({
            mode: 'login'
          });

          return;
        }

        const modal =
          document.createElement('div');

        modal.id =
          'bibliaAccountSwitchModal';

        modal.innerHTML = `
          <div
            style="
              position:fixed;
              inset:0;
              z-index:99999;
              display:flex;
              align-items:center;
              justify-content:center;
              padding:20px;
              background:rgba(0,0,0,.65);
            "
          >
            <div
              style="
                width:min(420px,100%);
                max-height:80vh;
                overflow:auto;
                background:var(--card-bg,#fff);
                color:var(--text-color,#222);
                border-radius:18px;
                padding:20px;
                box-shadow:0 10px 40px rgba(0,0,0,.35);
              "
            >
              <div
                style="
                  font-size:20px;
                  font-weight:700;
                  margin-bottom:6px;
                "
              >
                Alternar conta
              </div>

              <div
                style="
                  font-size:14px;
                  opacity:.75;
                  margin-bottom:16px;
                "
              >
                Toque na conta que deseja usar:
              </div>

              <div
                id="bibliaAccountList"
                style="
                  display:flex;
                  flex-direction:column;
                  gap:8px;
                "
              >
                ${otherAccounts.map(email => `
                  <button
                    type="button"
                    class="biblia-account-choice"
                    data-account-email="${escapeHtml(email)}"
                    style="
                      width:100%;
                      padding:14px;
                      border:none;
                      border-radius:12px;
                      cursor:pointer;
                      text-align:left;
                      font-size:15px;
                      background:var(--button-bg,rgba(127,127,127,.12));
                      color:inherit;
                    "
                  >
                    👤 ${escapeHtml(email)}
                  </button>
                `).join('')}
              </div>

              <button
                type="button"
                id="btnCloseAccountSwitch"
                style="
                  width:100%;
                  margin-top:14px;
                  padding:12px;
                  border:none;
                  border-radius:12px;
                  cursor:pointer;
                  background:transparent;
                  color:inherit;
                "
              >
                Cancelar
              </button>
            </div>
          </div>
        `;

        document.body.appendChild(modal);

        const closeModal = () => {
          modal.remove();
        };

        modal.querySelector(
          '#btnCloseAccountSwitch'
        ).addEventListener(
          'click',
          closeModal
        );

        modal.querySelectorAll(
          '.biblia-account-choice'
        ).forEach(button => {
          button.addEventListener(
            'click',
            () => {
              const email =
                button.dataset.accountEmail;

              closeModal();

              createAuthModal({
                mode: 'login',
                email
              });
            }
          );
        });
      }
    );
  }

  const rememberedButtons =
    container.querySelectorAll(
      '.remembered-account-btn'
    );

  rememberedButtons.forEach(
    button => {
      button.addEventListener(
        'click',
        () => {
          createAuthModal({
            mode: 'login',
            email:
              button.dataset.accountEmail || ''
          });
        }
      );
    }
  );

  const logoutBtn =
    container.querySelector(
      '#btnProfileLogout'
    );

  if (logoutBtn) {
    logoutBtn.addEventListener(
      'click',
      async () => {
        try {
          await sair();

          renderCurrentUser();

          showMessage(
            'Sessão encerrada.'
          );

        } catch (error) {
          console.error(
            '[Supabase Auth] Erro ao sair:',
            error
          );

          showMessage(
            'Não foi possível encerrar a sessão.'
          );
        }
      }
    );
  }
}

async function carregarUsoAssistente(container) {
  const card = container.querySelector('#perfilUsoAssistente');
  if (!card) return;
  const texto = card.querySelector('[data-uso-texto]');
  card.addEventListener('click', () => navigateTo('/assistente'));
  const ativo = () => container.isConnected && currentContainer === container;
  try {
    const { data: sess } = await supabase.auth.getSession();
    if (!ativo()) return;
    if (!sess?.session) {
      texto.textContent = 'Entre na sua conta para usar o Assistente.';
      return;
    }
    const { data, error } = await supabase.functions.invoke('assistente-biblico', {
      body: { consultarUso: true },
    });
    if (!ativo()) return;
    if (error || !data?.sucesso) {
      texto.textContent = 'Toque para abrir o Assistente.';
      return;
    }
    texto.textContent =
      data.restantes > 0
        ? `Restam ${data.restantes} de ${data.limite} perguntas hoje`
        : `Você usou as ${data.limite} perguntas de hoje. Volta à meia-noite.`;
  } catch (_e) {
    texto.textContent = 'Toque para abrir o Assistente.';
  }
}

function renderCurrentUser() {
  if (!currentContainer) return;

  currentContainer.innerHTML =
    template(usuarioAtual());

  bindAccountEvents(
    currentContainer
  );

  bindNavigationEvents(
    currentContainer
  );
}

function montarExclusaoDeConta(container) {
  if (!usuarioAtual() || container.querySelector('#btnExcluirConta')) return;

  const bloco = document.createElement('div');
  bloco.style.cssText = 'margin:28px 0 110px;text-align:center;';

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.id = 'btnExcluirConta';
  botao.textContent = 'Excluir minha conta';
  botao.style.cssText = 'background:transparent;border:0;color:var(--danger);font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;padding:8px;';

  const aviso = document.createElement('p');
  aviso.style.cssText = 'margin:8px 0 0;font-size:13px;opacity:.8;';

  botao.addEventListener('click', async () => {
    const pergunta = 'Excluir sua conta apaga para sempre seus favoritos, anotações, grifos, planos de leitura, progresso e o contador do Assistente. Não dá para desfazer.\n\nA sequência de leitura e as configurações deste aparelho continuam.\n\nPara confirmar, digite EXCLUIR:';
    const resposta = window.prompt(pergunta);
    if (resposta === null) return;
    if (resposta.trim() !== 'EXCLUIR') {
      aviso.textContent = 'O texto digitado não foi EXCLUIR. Nada foi apagado.';
      return;
    }
    botao.disabled = true;
    aviso.textContent = 'Excluindo...';
    try {
      await excluirContaAtual();
      renderCurrentUser();
      window.alert('Sua conta foi excluída.');
    } catch (err) {
      console.error('[Excluir conta] Erro:', err);
      aviso.textContent = err && err.message ? err.message : 'Não foi possível excluir a conta.';
      botao.disabled = false;
    }
  });

  bloco.appendChild(botao);
  bloco.appendChild(aviso);
  container.appendChild(bloco);
}

function bindNavigationEvents(container) {
  carregarUsoAssistente(container);
  montarExclusaoDeConta(container);

  const bibleBtn =
    container.querySelector(
      '#btnProfileBible'
    );

  if (bibleBtn) {
    bibleBtn.addEventListener(
      'click',
      () => navigateTo('/versiculos-lidos')
    );
  }

const prayerBtn =
    container.querySelector(
      '#btnProfilePrayer'
    );

  if (prayerBtn) {
    prayerBtn.addEventListener(
      'click',
      () => navigateTo('/oracao')
    );
  }

  const marcadoresBtn =
    container.querySelector(
      '#btnProfileMarcadores'
    );

  if (marcadoresBtn) {
    marcadoresBtn.addEventListener(
      'click',
      () => navigateTo('/favoritos')
    );
  }

}

export const profilePage = {

  render(container) {
    currentContainer = container;

    container.innerHTML =
      template(usuarioAtual());

    bindAccountEvents(container);
    bindNavigationEvents(container);

    // Ao sair do Perfil, solta o container para que redesenhos tardios
    // (sincronização após login) não escrevam por cima de outra tela.
    return () => {
      currentContainer = null;
    };

  }
};

const sincronizacoesEmAndamento = new Set();

async function sincronizarDadosDaConta(user) {
  if (!user?.id || sincronizacoesEmAndamento.has(user.id)) return;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    console.info('[Cloud Sync] Sem internet; alterações locais aguardam reconexão.');
    return;
  }

  const userId = user.id;
  sincronizacoesEmAndamento.add(userId);

  try {
    try {
      const result = await favoritesRepository.syncWithCloud(user, true);
      if (result?.synchronized !== true) {
        if (result?.reason === 'offline') {
          console.info('[Cloud Sync] Favoritos aguardam reconexão.');
        } else {
          console.warn('[Cloud Sync] Favoritos não sincronizados:', result?.reason || 'resultado inválido');
          toast.error('Não foi possível sincronizar favoritos; os dados locais foram preservados.');
        }
      }
    } catch (error) {
      console.error('[Cloud Sync] Falha nos favoritos:', error);
      toast.error('Não foi possível sincronizar favoritos; os dados locais foram preservados.');
    }

    try {
      const result = await progressRepository.syncWithCloud(user, true);
      if (result?.synchronized !== true) {
        const reason = result?.reason;
        if (reason === 'offline') {
          console.info('[Cloud Sync] Progresso aguarda reconexão.');
        } else if (reason === 'conflito_sem_data_local') {
          toast.info('Há um conflito no progresso. Seu progresso local foi preservado.');
        } else {
          console.warn('[Cloud Sync] Progresso não sincronizado:', reason || 'resultado inválido');
          toast.error('Não foi possível sincronizar o progresso; o valor local foi preservado.');
        }
      }
    } catch (error) {
      console.error('[Cloud Sync] Falha no progresso:', error);
      toast.error('Não foi possível sincronizar o progresso; o valor local foi preservado.');
    }

    try {
      await highlightRepository.syncWithCloud(user);
      console.info('[Cloud Sync] Rotina de grifos executada; resultado remoto não informado pelo repositório.');
    } catch (error) {
      console.error('[Cloud Sync] Falha nos grifos:', error);
      toast.error('Não foi possível processar os grifos.');
    }

    try {
      await planProgressRepository.syncWithCloud(user);
      console.info('[Cloud Sync] Rotina de planos executada; resultado remoto não informado pelo repositório.');
    } catch (error) {
      console.error('[Cloud Sync] Falha nos planos:', error);
      toast.error('Não foi possível processar os planos.');
    }
  } finally {
    sincronizacoesEmAndamento.delete(userId);
  }
}

observarUsuario(async (user) => {
  if (user) {
    void sincronizarDadosDaConta(user);
  }

  if (currentContainer) {
    currentContainer.innerHTML = template(user);
    bindAccountEvents(currentContainer);
    bindNavigationEvents(currentContainer);
  }
});

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    const user = usuarioAtual();

    if (user) {
      void sincronizarDadosDaConta(user);
    }
  });
}
