// Tela: detalhe de um Plano de Leitura — lista de dias com referência
// bíblica, marcação de dia concluído e atalho para abrir no leitor.
import { icons } from '../../components/icons.js';
import { toast } from '../../utils/toast.js';
import { navigateTo } from '../../router.js';
import { setHeaderTitle } from '../../state/header.js';
import { getReadingPlan } from '../../../data/readingPlans.js';
import { planProgressRepository } from '../../data-access/planProgressRepository.js';
import { getAllBooks } from '../../data-access/bibleRepository.js';
import { escapeHtml } from '../../utils/dom.js';

function parseRef(ref) {
  const match = ref.match(/^(.+?)\s+(\d+)(?::(\d+))?/);
  if (!match) return null;
  return { bookName: match[1].trim(), chapter: Number(match[2]), verse: Number(match[3] || 1) };
}

function renderDayCard(dia, progressState) {
  const done = progressState.ok && progressState.dias.includes(dia.dia);
  const indisponivel = !progressState.ok;
  const diaId = escapeHtml(dia.dia);
  const foco = escapeHtml(dia.foco);
  const referencia = escapeHtml(dia.referencia);

  return `
    <div class="plan-day-card ${done ? 'done' : ''}">
      <button type="button" class="plan-day-check" data-action="toggle" data-dia="${diaId}" aria-label="${indisponivel ? 'Progresso indisponível' : (done ? 'Marcar como não concluído' : 'Marcar como concluído')}" ${indisponivel ? 'disabled title="Progresso indisponível"' : ''}>
        ${done ? icons.check : ''}
      </button>
      <div class="plan-day-info">
        <div class="plan-day-title">Dia ${diaId} — ${foco}</div>
        <div class="plan-day-ref">${referencia}</div>
      </div>
      <button type="button" class="icon-btn" data-action="abrir" data-dia="${diaId}" title="Abrir no leitor" aria-label="Abrir no leitor">${icons.bibleNav}</button>
    </div>
  `;
}

function renderProgress(plan, progressState) {
  const descricao = escapeHtml(plan.descricao);

  if (!progressState.ok) {
    return `
      <div class="plan-progress-header">
        <p>${descricao}</p>
        <p class="state-message">Progresso temporariamente indisponível. Tente novamente mais tarde.</p>
      </div>
    `;
  }

  const total = plan.dias.length;
  const feitos = progressState.dias.length;
  const concluidos = new Set(progressState.dias);
  const percent = total ? Math.round((feitos / total) * 100) : 0;
  const proximo = plan.dias.find((dia) => !concluidos.has(dia.dia));
  const proximoDia = proximo ? escapeHtml(proximo.dia) : '';
  const proximaReferencia = proximo ? escapeHtml(proximo.referencia) : '';

  return `
    <div class="plan-progress-header">
      <p>${descricao}</p>
      <div class="plan-progress-bar"><div class="plan-progress-fill" style="width:${percent}%"></div></div>
      <p class="plan-progress-label">${feitos} de ${total} dias concluídos (${percent}%)</p>
      ${proximo ? '<button type="button" class="tool-btn" data-action="abrir" data-dia="' + proximoDia + '" style="margin-top:12px;">Ler o dia ' + proximoDia + ': ' + proximaReferencia + '</button>' : '<p class="plan-progress-label">Plano concluído! 🎉</p>'}
    </div>
  `;
}

export const planDetailPage = {
  async render(container, params) {
    const plan = getReadingPlan(params.id);

    if (!plan) {
      container.innerHTML = `<div class="state-message error">Plano não encontrado.</div>`;
      return;
    }

    setHeaderTitle(plan.titulo);
    if (!planProgressRepository.markStarted(plan.id)) {
      toast.info('Não foi possível registrar o início do plano neste aparelho.');
    }

    function renderAll() {
      const progressState = planProgressRepository.getDoneDaysState(plan.id);

      container.innerHTML = `
        ${renderProgress(plan, progressState)}
        <div id="planDaysList">
          ${plan.dias.map((dia) => renderDayCard(dia, progressState)).join('')}
        </div>
      `;

      container.querySelectorAll('[data-action="toggle"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const dia = Number(btn.dataset.dia);
          const resultado = planProgressRepository.toggleDayDetailed(plan.id, dia);

          if (!resultado.ok) {
            toast.error('Não foi possível atualizar o progresso. Seus dados foram preservados.');
          }

          renderAll();
        });
      });

      container.querySelectorAll('[data-action="abrir"]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const dia = plan.dias.find((d) => d.dia === Number(btn.dataset.dia));
          const parsed = dia && parseRef(dia.referencia);

          if (!parsed) {
            toast.info('Não foi possível abrir essa referência automaticamente.');
            return;
          }

          try {
            const books = await getAllBooks();
            const book = books.find((b) => b.name === parsed.bookName);

            if (!book) {
              toast.info('Não foi possível localizar esse livro automaticamente.');
              return;
            }

            navigateTo(`/biblia/${book.index}/${parsed.chapter - 1}/versiculo/${parsed.verse - 1}`);
          } catch (_e) {
            toast.error('Não foi possível abrir a passagem agora.');
          }
        });
      });
    }

    renderAll();
  },
};
