// Tela: lista de todos os planos de leitura disponíveis, com progresso.
import { icons } from '../../components/icons.js';
import { navigateTo } from '../../router.js';
import { setHeaderTitle } from '../../state/header.js';
import { READING_PLANS } from '../../../data/readingPlans.js';
import { planProgressRepository } from '../../data-access/planProgressRepository.js';
import { escapeHtml } from '../../utils/dom.js';

export const plansListPage = {
  render(container) {
    setHeaderTitle('Planos de Leitura');

    container.innerHTML = READING_PLANS.map((plan) => {
      const total = plan.dias.length;
      const estado = planProgressRepository.getDoneDaysState(plan.id);
      const feitos = estado.ok ? estado.dias.length : null;
      const percent = estado.ok && total
        ? Math.round((feitos / total) * 100)
        : null;
      const id = escapeHtml(plan.id);
      const titulo = escapeHtml(plan.titulo);
      const descricao = escapeHtml(plan.descricao);
      return `
        <button class="plan-card" data-plan-id="${id}">
          <div class="plan-icon-box">${icons.planBook}</div>
          <div class="plan-info">
            <h4>${titulo}</h4>
            <p>${descricao}</p>
          </div>
          <div class="plan-progress" title="${estado.ok ? 'Progresso do plano' : 'Progresso indisponível'}">${estado.ok ? `${percent}%` : '—'}</div>
        </button>
      `;
    }).join('');

    container.querySelectorAll('[data-plan-id]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(`/planos/${btn.dataset.planId}`));
    });
  },
};
