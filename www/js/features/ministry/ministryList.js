// Tela: Guia de Ministração — lista de temas com esboço pronto para
// estudo, devocional ou pregação curta, com busca/filtro por tema. Para
// temas fora da lista curada, o Assistente Bíblico gera um esboço na hora
// — e o resultado passa a aparecer na lista, marcado como gerado por IA.
import { qs, el } from '../../utils/dom.js';
import { icons } from '../../components/icons.js';
import { navigateTo } from '../../router.js';
import { openExternalExplanation } from '../../utils/externalExplain.js';
import { MINISTRY_OUTLINES } from '../../../data/ministryOutlines.js';
import { generatedOutlinesRepository } from '../../data-access/generatedOutlinesRepository.js';
import { supabase } from '../../supabaseClient.js';
import { aguardarAuthInicial } from '../../supabaseAuth.js';
import { generateMinistryOutline } from './ministryOutlineGeneration.mjs';

function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // remove acentos p/ busca mais tolerante
}

function logAuthDiagnostic(stage, error) {
  const status = Number(error?.status);
  const code = typeof error?.code === 'string' && /^[A-Za-z0-9_-]{1,48}$/.test(error.code)
    ? error.code
    : undefined;
  console.warn('[Ministry Outline] Falha de autenticação:', {
    stage,
    status: Number.isInteger(status) ? status : undefined,
    code,
  });
}

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatarResposta(texto) {
  return String(texto || '')
    .split(/\r?\n/)
    .filter((linha) => linha.trim().length > 0)
    .map((linha) => {
      const escapada = escaparHtml(linha.trim()).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      return `<p>${escapada}</p>`;
    })
    .join('');
}

function template() {
  return `
    <p class="ministry-intro">Escolha um tema para ver uma passagem principal e um esboço pronto para conduzir um estudo, devocional ou pregação curta.</p>
    <div class="search-box">
      <label class="visually-hidden" for="ministrySearchInput">Buscar tema</label>
      <input type="text" class="search-input" id="ministrySearchInput" placeholder="Buscar ou digitar um tema (ex.: gratidão, ansiedade...)" autocomplete="off">
    </div>
    <div id="ministryResults"></div>
  `;
}

function renderThemeCard(item) {
  return el(
    'button',
    { className: 'plan-card', onClick: () => navigateTo(`/ministracao/${item.id}`) },
    [
      el('div', { className: 'plan-icon-box', html: icons.explain }),
      el('div', { className: 'plan-info' }, [
        el('h4', {}, item.tema),
        el('p', {}, item.versiculoPrincipal.ref),
      ]),
    ]
  );
}

export const ministryListPage = {
  render(container) {
    container.innerHTML = template();
    const input = qs('#ministrySearchInput', container);
    const results = qs('#ministryResults', container);

    function renderGeneratedCard(chave, item) {
      return el(
        'button',
        { className: 'plan-card', onClick: () => showGeneratedOutline(chave, item) },
        [
          el('div', { className: 'plan-icon-box', html: icons.angel }),
          el('div', { className: 'plan-info' }, [
            el('h4', {}, item.tema),
            el('p', {}, 'Gerado pelo Assistente'),
          ]),
        ]
      );
    }

    function showGeneratedOutline(chave, item) {
      results.innerHTML = '';

      const voltarBtn = el('button', { className: 'read-btn', style: 'margin-bottom:16px;' }, '◀ Voltar aos temas');
      voltarBtn.addEventListener('click', () => renderList(input.value));

      const painel = el('div', { className: 'verse-explain-fallback', style: 'text-align:left; padding:8px 4px;' });
      painel.innerHTML = `<h3 class="ministry-generated-title" style="color:var(--gold); margin-bottom:12px;"><span class="ministry-ai-icon">${icons.angel}</span> ${escaparHtml(item.tema)}</h3>` + formatarResposta(item.mensagem);

      results.appendChild(voltarBtn);
      results.appendChild(painel);
    }

    function renderAiGenerateButton(query) {
      const chave = normalize(query);
      const wrapper = el('div', { className: 'verse-explain-fallback', style: 'padding:24px 8px;' }, [
        el('p', {}, `Ainda não temos um esboço curado para "${query}".`),
      ]);

      const aiBtn = el('button', {
        className: 'btn-primary',
        html: `<span class="ministry-ai-icon">${icons.angel}</span> Gerar esboço com o Assistente`,
      });

      const resultEl = el('div', { style: 'text-align:left;' });
      resultEl.hidden = true;

      const searchBtn = el('button', {
        onClick: () => openExternalExplanation(`esboço de estudo bíblico sobre ${query}`),
        html: `${icons.explain} Buscar sobre "${query}"`,
      });

      wrapper.appendChild(aiBtn);
      wrapper.appendChild(resultEl);
      wrapper.appendChild(searchBtn);

      aiBtn.addEventListener('click', async () => {
        aiBtn.disabled = true;
        aiBtn.textContent = 'Gerando...';
        resultEl.hidden = false;
        resultEl.innerHTML = '<p>Consultando o Assistente Bíblico...</p>';

        try {
          await aguardarAuthInicial();
          const { data: authData, error: authError } = await supabase.auth.getSession();
          if (authError) {
            logAuthDiagnostic('session-read', authError);
            throw new Error('Não foi possível validar sua sessão. Entre novamente e tente gerar.');
          }
          if (!authData?.session?.user?.id) {
            throw new Error('Entre na sua conta para gerar um esboço com o Assistente Bíblico.');
          }

          const { data: verifiedAuth, error: verifyError } = await supabase.auth.getUser();
          if (verifyError || !verifiedAuth?.user?.id ||
              verifiedAuth.user.id !== authData.session.user.id) {
            if (verifyError) logAuthDiagnostic('user-verify', verifyError);
            throw new Error('Sua sessão expirou ou não está válida. Entre novamente e tente gerar o esboço.');
          }

          let mensagem;
          try {
            mensagem = await generateMinistryOutline(supabase, {
              tema: query,
              usuario: verifiedAuth.user,
            });
          } catch (error) {
            resultEl.replaceChildren(el('p', {}, error.message));
            return;
          }

          const outline = { tema: query, mensagem };
          generatedOutlinesRepository.save(chave, query, mensagem);
          input.value = '';
          showGeneratedOutline(chave, outline);
        } catch (error) {
          resultEl.replaceChildren(el('p', {}, error.message || 'Não foi possível preparar a geração do esboço.'));
        } finally {
          aiBtn.disabled = false;
          aiBtn.innerHTML = `<span class="ministry-ai-icon">${icons.angel}</span> Gerar esboço com o Assistente`;
        }
      });

      return wrapper;
    }

    function renderList(query) {
      const q = normalize(query.trim());
      results.innerHTML = '';

      const curados = q
        ? MINISTRY_OUTLINES.filter((item) => normalize(item.tema).includes(q))
        : MINISTRY_OUTLINES;

      const geradosMap = generatedOutlinesRepository.getAll();
      const gerados = Object.entries(geradosMap).filter(([chave, item]) =>
        q ? normalize(item.tema).includes(q) : true
      );

      if (curados.length === 0 && gerados.length === 0) {
        results.appendChild(renderAiGenerateButton(query.trim()));
        return;
      }

      curados.forEach((item) => results.appendChild(renderThemeCard(item)));
      gerados.forEach(([chave, item]) => results.appendChild(renderGeneratedCard(chave, item)));
    }

    input.addEventListener('input', () => renderList(input.value));
    renderList('');
  },
};
