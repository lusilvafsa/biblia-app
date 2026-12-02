import { statsRepository } from '../../data-access/statsRepository.js';
import { getBook } from '../../data-access/bibleRepository.js';
import { navigateTo } from '../../router.js';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[char]);
}

function agruparVersiculos(registros) {
  const grupos = new Map();

  for (const registro of registros) {
    if (typeof registro !== 'string') continue;

    const partes = registro.split('-').map(Number);
    if (
      partes.length !== 3 ||
      !partes.every(Number.isInteger) ||
      partes[0] < 0 || partes[0] > 65 ||
      partes[1] < 0 || partes[1] > 149 ||
      partes[2] < 0 || partes[2] > 999
    ) continue;

    const [book, chapter, verse] = partes;
    const chave = `${book}-${chapter}`;

    if (!grupos.has(chave)) {
      grupos.set(chave, {
        book,
        chapter,
        verses: new Set(),
      });
    }

    grupos.get(chave).verses.add(verse);
  }

  return [...grupos.values()]
    .map(grupo => ({
      ...grupo,
      verses: [...grupo.verses].sort((a, b) => a - b),
    }))
    .sort((a, b) => a.book - b.book || a.chapter - b.chapter);
}

function montarIntervalos(verses) {
  if (!verses.length) return '';

  const partes = [];
  let inicio = verses[0];
  let anterior = verses[0];

  for (let i = 1; i <= verses.length; i++) {
    const atual = verses[i];

    if (atual === anterior + 1) {
      anterior = atual;
      continue;
    }

    partes.push(
      inicio === anterior
        ? String(inicio + 1)
        : `${inicio + 1}–${anterior + 1}`
    );

    inicio = atual;
    anterior = atual;
  }

  return partes.join(', ');
}

export const readHistoryPage = {
  async render(container, params, isCurrent = () => true) {
    if (!isCurrent()) return;

    const estado = statsRepository.getStatsState();

    if (!estado.ok) {
      container.innerHTML = `
        <section class="page-section">
          <div class="empty-state">
            <h3>Histórico temporariamente indisponível</h3>
            <p>Os dados de leitura estão protegidos porque o armazenamento não pôde ser validado. Nenhum registro foi apagado ou substituído.</p>
            <p>Tente novamente mais tarde. Se o problema continuar, faça uma cópia de segurança antes de qualquer procedimento de recuperação.</p>
          </div>
        </section>
      `;
      return;
    }

    const registros = estado.stats.readVerses;
    const grupos = agruparVersiculos(registros);

    const totaisPorLivro = new Map();

    for (const grupo of grupos) {
      const total = totaisPorLivro.get(grupo.book) || 0;
      totaisPorLivro.set(grupo.book, total + grupo.verses.length);
    }

    const totalGeral = [...totaisPorLivro.values()]
      .reduce((soma, total) => soma + total, 0);

    if (!grupos.length) {
      container.innerHTML = `
        <section class="page-section">
          <div class="empty-state">
            <h3>Nenhum versículo registrado</h3>
            <p>Os versículos marcados como lidos aparecerão aqui, organizados por livro e capítulo.</p>
          </div>
        </section>
      `;
      return;
    }

    container.innerHTML = `
      <section class="page-section read-history-page">
        <div class="section-heading">
          <h2>Meu Histórico de Leitura</h2>
          <p>${totalGeral} versículo(s) registrado(s)</p>
        </div>
        <div class="read-history-list">
          <p>Carregando livros...</p>
        </div>
      </section>
    `;

    const nomesLivros = new Map();

    for (const grupo of grupos) {
      if (!isCurrent()) return;

      if (!nomesLivros.has(grupo.book)) {
        try {
          const livro = await getBook(grupo.book);
          nomesLivros.set(
            grupo.book,
            livro?.name || `Livro ${grupo.book + 1}`
          );
        } catch (erro) {
          console.warn('[readHistory] Não foi possível carregar o livro', erro);
          nomesLivros.set(grupo.book, `Livro ${grupo.book + 1}`);
        }
      }
    }

    if (!isCurrent()) return;

    const lista = container.querySelector('.read-history-list');
    if (!lista) return;

    const gruposPorLivro = new Map();

    for (const grupo of grupos) {
      if (!gruposPorLivro.has(grupo.book)) {
        gruposPorLivro.set(grupo.book, []);
      }
      gruposPorLivro.get(grupo.book).push(grupo);
    }

    lista.innerHTML = [...gruposPorLivro.entries()].map(([book, capitulos]) => {
      const nome = nomesLivros.get(book);
      const totalLivro = totaisPorLivro.get(book) || 0;

      return `
        <section class="read-history-book">
          <div class="read-history-book-heading">
            <h3>${escapeHtml(nome)}</h3>
            <span class="tag-chip read-history-book-total">${totalLivro} versículo(s)</span>
          </div>
          ${capitulos.map(grupo => {
            const capitulo = grupo.chapter + 1;
            const resumo = montarIntervalos(grupo.verses);

            return `
              <article class="favorite-card read-history-card">
                <h3>${escapeHtml(nome)} ${capitulo}:${escapeHtml(resumo)}</h3>
                <div class="read-history-verses">
                  ${grupo.verses.map(verse => `
                    <button
                      type="button"
                      class="tag-chip read-history-verse"
                      data-book="${grupo.book}"
                      data-chapter="${grupo.chapter}"
                      data-verse="${verse}"
                      aria-label="Abrir ${escapeHtml(nome)} ${capitulo}:${verse + 1}"
                    >${verse + 1}</button>
                  `).join('')}
                </div>
              </article>
            `;
          }).join('')}
        </section>
      `;
    }).join('');

    lista.addEventListener('click', event => {
      const botao = event.target.closest(
        '[data-book][data-chapter][data-verse]'
      );
      if (!botao) return;

      const book = Number(botao.dataset.book);
      const chapter = Number(botao.dataset.chapter);
      const verse = Number(botao.dataset.verse);

      if (![book, chapter, verse].every(Number.isInteger)) return;

      navigateTo(`/biblia/${book}/${chapter}/versiculo/${verse}`);
    });
  },
};
