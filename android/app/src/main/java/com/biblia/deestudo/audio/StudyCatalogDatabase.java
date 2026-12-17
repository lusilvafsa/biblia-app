package com.biblia.deestudo.audio;

import java.io.Closeable;
import java.io.IOException;
import java.util.List;
import java.util.Map;

/** Pequena porta de consulta; não expõe uma operação para carregar o catálogo inteiro. */
public interface StudyCatalogDatabase extends Closeable {
    boolean isReadOnly();
    Map<String, String> readMetadata() throws IOException;
    int countStudies() throws IOException;
    StudyCatalogRecord findByStudyKey(String studyKey) throws IOException;
    StudyCatalogRecord findByOrdinal(int ordinal) throws IOException;
    List<RelatedReference> readRelatedReferences(int studyOrdinal) throws IOException;
}
