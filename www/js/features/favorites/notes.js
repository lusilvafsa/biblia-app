import { navigateTo } from '../../router.js';
import { favoritesRepository } from '../../data-access/favoritesRepository.js';
import { toast } from '../../utils/toast.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export const notesPage = {
  render(container) {
    const estado = favoritesRepository.getNotesState();
    const notes = estado.ok ? estado.items : [];

    container.innerHTML = `
      <section class="favorites-page">

        <div class="favorites-header">
          <div>
            <h2>📝 Anotações</h2>
            <p>Suas anotações bíblicas</p>
          </div>
        </div>

        ${
          !estado.ok
            ? `
              <div class="favorites-empty">
                <h3>Anotações temporariamente indisponíveis</h3>
                <p>${escapeHtml(estado.motivo)}</p>
              </div>
            `
            : notes.length === 0
            ? `
              <div class="favorites-empty">
                <div class="favorites-empty-icon">📝</div>
                <h3>Nenhuma anotação ainda</h3>
                <p>
                  Abra um versículo, toque nele e use
                  <strong>Editar anotação</strong> para criar uma anotação.
                </p>
              </div>
            `
            : `
              <div class="favorites-section">
                <h3>📝 Minhas anotações</h3>

                <div class="favorites-list">
                  ${notes.map(item => `
                    <article class="favorite-card note-card">

                      <button
                        type="button"
                        class="favorite-verse"
                        data-open-book="${item.bookIndex}"
                        data-open-chapter="${item.chapterIndex}"
                        data-open-verse="${item.verseIndex}"
                      >
                        <strong>${escapeHtml(item.reference)}</strong>
                        <span>${escapeHtml(item.text)}</span>
                      </button>

                      <div class="favorite-note">
                        <strong>📝 Anotação</strong>
                        <p>${escapeHtml(item.note)}</p>
                      </div>

                      <div class="favorite-card-actions">

                        <button
                          type="button"
                          class="favorite-note-btn"
                          data-note-id="${escapeHtml(item.id)}"
                        >
                          ✏️ Editar
                        </button>

                        <button
                          type="button"
                          class="favorite-remove-note-btn"
                          data-remove-note-id="${escapeHtml(item.id)}"
                        >
                          🗑️ Apagar anotação
                        </button>

                      </div>

                    </article>
                  `).join('')}
                </div>
              </div>
            `
        }

      </section>
    `;

    function getItemById(id) {
      const estado = favoritesRepository.getAllState();
      if (!estado.ok) {
        toast.error(estado.motivo);
        return null;
      }
      return estado.items.find(item => item.id === id);
    }

    function openNoteEditor(item) {
      if (!item) return;

      const note = window.prompt(
        `Anotação para ${item.reference}:`,
        item.note || ''
      );

      if (note === null) return;

      const resultado = favoritesRepository.saveNote(
        {
          bookIndex: item.bookIndex,
          bookName: item.bookName,
          chapterIndex: item.chapterIndex,
          verseIndex: item.verseIndex,
          verseText: item.text
        },
        note
      );

      if (resultado === null) {
        toast.error('Não foi possível salvar a anotação.');
        return;
      }

      toast.success('Anotação salva!');
      notesPage.render(container);
    }

    container.querySelectorAll('.favorite-verse').forEach(button => {
      button.addEventListener('click', () => {
        const book = Number(button.dataset.openBook);
        const chapter = Number(button.dataset.openChapter);
        const verse = Number(button.dataset.openVerse);

        navigateTo(`/biblia/${book}/${chapter}`);

        setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent('open-verse', {
              detail: { verseIndex: verse }
            })
          );
        }, 150);
      });
    });

    container.querySelectorAll('.favorite-note-btn').forEach(button => {
      button.addEventListener('click', () => {
        openNoteEditor(getItemById(button.dataset.noteId));
      });
    });

    container.querySelectorAll('.favorite-remove-note-btn').forEach(button => {
      button.addEventListener('click', () => {
        const item = getItemById(button.dataset.removeNoteId);
        if (!item) return;

        const resultado = favoritesRepository.removeNote(
          item.bookIndex,
          item.chapterIndex,
          item.verseIndex
        );

        if (resultado === null) {
          toast.error('Não foi possível apagar a anotação.');
          return;
        }

        if (resultado) toast.success('Anotação apagada.');
        notesPage.render(container);
      });
    });
  }
};
