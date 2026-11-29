// Tela: detalhe de um tema do Guia de Ministração — passagem principal,
// esboço estruturado, aplicação prática e sugestão de oração final.
import { icons } from '../../components/icons.js';
import { escapeHtml } from '../../utils/dom.js';
import { toast } from '../../utils/toast.js';
import { carregarHtml2Canvas } from '../../utils/html2canvasLoader.js';
import { navigateTo } from '../../router.js';
import { setHeaderTitle } from '../../state/header.js';
import { getMinistryOutline } from '../../../data/ministryOutlines.js';
import { getAllBooks } from '../../data-access/bibleRepository.js';

function parseRef(ref) {
  const match = ref.match(/^(.+?)\s+(\d+):(\d+)/);
  if (!match) return null;
  return { bookName: match[1].trim(), chapter: Number(match[2]), verse: Number(match[3]) };
}

function montarTextoCompartilhavel(item) {
  const pontosTexto = item.esboco.pontos.map((p) => `${p.titulo}\n${p.texto}`).join('\n\n');
  return [
    `📖 ${item.tema}`,
    '',
    `Passagem principal: ${item.versiculoPrincipal.ref}`,
    `"${item.versiculoPrincipal.texto}"`,
    '',
    item.esboco.introducao,
    '',
    pontosTexto,
    '',
    `Aplicação: ${item.esboco.aplicacao}`,
    '',
    `Oração final: ${item.esboco.oracaoFinal}`,
  ].join('\n');
}

export const ministryDetailPage = {
  async render(container, params, isCurrent = () => true) {
    if (!isCurrent()) return;
    const item = getMinistryOutline(params.id);
    if (!item) {
      container.innerHTML = `<div class="state-message error">Tema não encontrado.</div>`;
      return;
    }

    setHeaderTitle(item.tema);

    const pontosHtml = item.esboco.pontos
      .map((p) => `<div class="ministry-point"><h4>${escapeHtml(p.titulo)}</h4><p>${escapeHtml(p.texto)}</p></div>`)
      .join('');

    const apoioHtml = item.versiculosApoio.map((ref) => `<span class="ministry-ref-chip">${escapeHtml(ref)}</span>`).join('');

    container.innerHTML = `
      <div class="ministry-share-actions no-print">
        <button class="read-btn" id="btnShareOutline">🔗 Compartilhar</button>
        <button class="read-btn" id="btnPrintOutline">🖨️ Imprimir / PDF</button>
        <button class="read-btn" id="btnImageOutline">📷 Imagem</button>
      </div>

      <div id="ministryCaptureArea">
      <div class="ministry-header-card">
        <div class="ministry-theme-label">${icons.explain} TEMA</div>
        <h2>${escapeHtml(item.tema)}</h2>
      </div>

      <div class="verse-card" style="margin-top:16px;">
        <div class="verse-label">📖 Passagem Principal</div>
        <div class="verse-text">"${escapeHtml(item.versiculoPrincipal.texto)}"</div>
        <div class="verse-ref">${escapeHtml(item.versiculoPrincipal.ref)}</div>
        <div class="verse-actions no-print">
          <button class="icon-btn" id="btnOpenPassage" title="Abrir no leitor">${icons.bibleNav}</button>
        </div>
      </div>

      <div class="settings-section-title" style="margin-top:20px;">Esboço</div>
      <div class="ministry-outline-card">
        <p class="ministry-intro-text">${escapeHtml(item.esboco.introducao)}</p>
        ${pontosHtml}
      </div>

      <div class="settings-section-title" style="margin-top:20px;">Aplicação</div>
      <div class="settings-card"><p class="ministry-plain-text">${escapeHtml(item.esboco.aplicacao)}</p></div>

      <div class="settings-section-title" style="margin-top:20px;">Sugestão de Oração Final</div>
      <div class="settings-card"><p class="ministry-plain-text">🙏 ${escapeHtml(item.esboco.oracaoFinal)}</p></div>

      ${item.versiculosApoio.length ? `
        <div class="settings-section-title" style="margin-top:20px;">Versículos de Apoio</div>
        <div class="ministry-ref-chips">${apoioHtml}</div>
      ` : ''}
      </div>
    `;

    const openBtn = container.querySelector('#btnOpenPassage');
    if (openBtn) {
      openBtn.addEventListener('click', async () => {
        if (!isCurrent()) return;
        const parsed = parseRef(item.versiculoPrincipal.ref);
        if (!parsed) {
          toast.info('Não foi possível localizar essa referência automaticamente.');
          return;
        }
        try {
          const books = await getAllBooks();
          if (!isCurrent()) return;
          const book = books.find((b) => b.name === parsed.bookName);
          if (!book) {
            toast.info('Não foi possível localizar esse livro automaticamente.');
            return;
          }
          navigateTo(`/biblia/${book.index}/${parsed.chapter - 1}`);
        } catch (_e) {
          if (!isCurrent()) return;
          toast.error('Não foi possível abrir a passagem agora.');
        }
      });
    }

    container.querySelector('#btnShareOutline').addEventListener('click', async () => {
      if (!isCurrent()) return;
      const texto = montarTextoCompartilhavel(item);
      if (navigator.share) {
        try {
          await navigator.share({ title: item.tema, text: texto });
        } catch (_e) {
          /* usuário cancelou — sem erro */
        }
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(texto);
        if (!isCurrent()) return;
        toast.success('Esboço copiado! Cole onde quiser compartilhar.');
      } else {
        toast.info('Compartilhamento não suportado neste navegador.');
      }
    });

    container.querySelector('#btnPrintOutline').addEventListener('click', () => {
      window.print();
    });

    container.querySelector('#btnImageOutline').addEventListener('click', async () => {
      if (!isCurrent()) return;
      const area = container.querySelector('#ministryCaptureArea');
      const btn = container.querySelector('#btnImageOutline');

      btn.disabled = true;
      const textoOriginal = btn.textContent;
      btn.textContent = 'Gerando...';

      try {
        const html2canvas = await carregarHtml2Canvas();
        const canvas = await html2canvas(area, { backgroundColor: '#0f1729', scale: 2 });
        if (!isCurrent()) return;

        canvas.toBlob(async (blob) => {
          if (!isCurrent()) return;
          const arquivo = new File([blob], `${item.tema}.png`, { type: 'image/png' });

          if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
            try {
              await navigator.share({ files: [arquivo], title: item.tema });
            } catch (_e) {
              /* usuário cancelou — sem erro */
            }
          } else {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${item.tema}.png`;
            a.click();
            URL.revokeObjectURL(url);
          }

          if (!isCurrent()) return;
          btn.disabled = false;
          btn.textContent = textoOriginal;
        }, 'image/png');
      } catch (_e) {
        if (!isCurrent()) return;
        toast.error('Não foi possível gerar a imagem agora.');
        btn.disabled = false;
        btn.textContent = textoOriginal;
      }
    });
  },
};
