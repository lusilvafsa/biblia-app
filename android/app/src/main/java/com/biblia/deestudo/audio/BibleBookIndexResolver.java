package com.biblia.deestudo.audio;

import java.io.IOException;
import java.util.List;

/** Maps a catalog book to a version-specific numeric asset index by exact name. */
public final class BibleBookIndexResolver {
    private BibleBookIndexResolver() {}

    public static int resolve(String catalogBookName, List<String> indexBookNames) throws IOException {
        if (catalogBookName == null || catalogBookName.trim().isEmpty() || indexBookNames == null) {
            throw new IOException("Identificação do livro bíblico ausente.");
        }
        int match = -1;
        for (int i = 0; i < indexBookNames.size(); i++) {
            if (catalogBookName.equals(indexBookNames.get(i))) {
                if (match >= 0) throw new IOException("Nome do livro ambíguo no índice bíblico selecionado.");
                match = i;
            }
        }
        if (match < 0) throw new IOException("Livro do catálogo ausente do índice bíblico selecionado.");
        return match;
    }
}
