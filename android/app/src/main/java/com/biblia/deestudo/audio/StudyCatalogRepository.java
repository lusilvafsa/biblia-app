package com.biblia.deestudo.audio;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Valida a identidade do catálogo e consulta um registro por vez. */
public final class StudyCatalogRepository implements AutoCloseable {
    public static final int EXPECTED_SCHEMA_VERSION = 1;
    public static final int EXPECTED_STUDY_COUNT = 2103;
    public static final String EXPECTED_CATALOG_SHA256 =
            "99db45de2da59c7b95f0b6beb2077e51b429fab9f788c38f8017b5c3bfc83db8";

    private static final Pattern STUDY_KEY = Pattern.compile(
            "^(0|[1-9][0-9]*)-(0|[1-9][0-9]*)-(0|[1-9][0-9]*)$"
    );

    private final StudyCatalogDatabase database;
    private final int studyCount;
    private boolean closed;

    private StudyCatalogRepository(StudyCatalogDatabase database, int studyCount) {
        this.database = database;
        this.studyCount = studyCount;
    }

    public static StudyCatalogRepository open(StudyCatalogDatabase database)
            throws IOException {
        return open(database, EXPECTED_SCHEMA_VERSION, EXPECTED_STUDY_COUNT,
                EXPECTED_CATALOG_SHA256);
    }

    /** Variante parametrizada para testes de schema e dados inválidos. */
    public static StudyCatalogRepository open(
            StudyCatalogDatabase database,
            int expectedSchemaVersion,
            int expectedStudyCount,
            String expectedCatalogSha256) throws IOException {
        if (database == null) throw new IOException("Banco de catálogo ausente.");
        try {
            if (!database.isReadOnly()) {
                throw new IOException("O catálogo precisa ser aberto somente para leitura.");
            }
            Map<String, String> metadata = database.readMetadata();
            requireMetadata(metadata, "schema_version", String.valueOf(expectedSchemaVersion));
            requireMetadata(metadata, "study_count", String.valueOf(expectedStudyCount));
            requireMetadata(metadata, "catalog_sha256", expectedCatalogSha256);
            requireMetadata(metadata, "order", "book_index,chapter_index,start_verse_index");

            int actualCount = database.countStudies();
            if (actualCount != expectedStudyCount) {
                throw new IOException("Contagem SQLite divergente: " + actualCount
                        + "; esperado " + expectedStudyCount + ".");
            }
            return new StudyCatalogRepository(database, actualCount);
        } catch (IOException | RuntimeException error) {
            try {
                database.close();
            } catch (IOException closeError) {
                error.addSuppressed(closeError);
            }
            if (error instanceof IOException) throw (IOException) error;
            throw new IOException("Falha ao validar o catálogo SQLite.", error);
        }
    }

    private static void requireMetadata(Map<String, String> metadata, String key, String expected)
            throws IOException {
        String actual = metadata == null ? null : metadata.get(key);
        if (actual == null || !actual.equals(expected)) {
            throw new IOException("Metadado " + key + " inválido; esperado " + expected + ".");
        }
    }

    public int getStudyCount() throws IOException {
        ensureOpen();
        return studyCount;
    }

    public String getCatalogSha256() throws IOException {
        ensureOpen();
        return EXPECTED_CATALOG_SHA256;
    }

    public StudyCatalogRecord findByStudyKey(String studyKey) throws IOException {
        ensureOpen();
        if (studyKey == null || studyKey.trim().isEmpty()) return null;
        return completeAndValidate(database.findByStudyKey(studyKey), studyKey, null);
    }

    public StudyCatalogRecord findByOrdinal(int ordinal) throws IOException {
        ensureOpen();
        if (ordinal < 0 || ordinal >= studyCount) return null;
        return completeAndValidate(database.findByOrdinal(ordinal), null, ordinal);
    }

    public StudyCatalogRecord findByStudyKeyAndOrdinal(String studyKey, int ordinal)
            throws IOException {
        StudyCatalogRecord record = findByStudyKey(studyKey);
        if (record == null) return null;
        if (record.getOrdinal() != ordinal) {
            throw new IOException("studyKey e ordinal não apontam para o mesmo estudo.");
        }
        return record;
    }

    public StudyCatalogRecord findNext(int ordinal) throws IOException {
        if (ordinal < 0 || ordinal >= studyCount - 1) return null;
        return findByOrdinal(ordinal + 1);
    }

    private StudyCatalogRecord completeAndValidate(
            StudyCatalogRecord row, String requestedKey, Integer requestedOrdinal)
            throws IOException {
        if (row == null) return null;
        validateRow(row, requestedKey, requestedOrdinal);
        List<RelatedReference> refs = database.readRelatedReferences(row.getOrdinal());
        if (refs == null || refs.isEmpty()) {
            throw new IOException("Referências relacionadas ausentes em " + row.getStudyKey() + ".");
        }
        for (int i = 0; i < refs.size(); i++) {
            RelatedReference ref = refs.get(i);
            if (ref == null || ref.getOrdinal() != i || isBlank(ref.getReference()) ||
                    isBlank(ref.getExplanation())) {
                throw new IOException("Referência relacionada inválida em " + row.getStudyKey()
                        + " na posição " + i + ".");
            }
        }
        return row.withRelatedReferences(refs);
    }

    private static void validateRow(
            StudyCatalogRecord row, String requestedKey, Integer requestedOrdinal)
            throws IOException {
        if (row.getOrdinal() < 0 || isBlank(row.getStudyKey()) || isBlank(row.getTitle()) ||
                isBlank(row.getReference()) || row.getBookIndex() < 0 ||
                isBlank(row.getBookName()) || row.getChapterIndex() < 0 ||
                row.getChapterNumber() != row.getChapterIndex() + 1 ||
                row.getStartVerseIndex() < 0 || row.getStartVerse() != row.getStartVerseIndex() + 1 ||
                row.getEndVerse() < row.getStartVerse() || isBlank(row.getEditorialStatus()) ||
                isBlank(row.getIdentification()) || isBlank(row.getExplanation()) ||
                isBlank(row.getContext()) || isBlank(row.getApplication()) ||
                isBlank(row.getConcepts())) {
            throw new IOException("Registro de estudo incompleto ou inconsistente.");
        }

        Matcher key = STUDY_KEY.matcher(row.getStudyKey());
        if (!key.matches() || Integer.parseInt(key.group(1)) != row.getBookIndex() ||
                Integer.parseInt(key.group(2)) != row.getChapterIndex() ||
                Integer.parseInt(key.group(3)) != row.getStartVerseIndex()) {
            throw new IOException("studyKey inconsistente com a posição de " + row.getStudyKey() + ".");
        }
        if (requestedKey != null && !requestedKey.equals(row.getStudyKey())) {
            throw new IOException("A consulta por studyKey retornou uma chave diferente.");
        }
        if (requestedOrdinal != null && requestedOrdinal.intValue() != row.getOrdinal()) {
            throw new IOException("A consulta por ordinal retornou outra posição.");
        }
    }

    private static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private void ensureOpen() throws IOException {
        if (closed) throw new IOException("Repositório do catálogo já foi fechado.");
    }

    @Override
    public void close() throws IOException {
        if (closed) return;
        closed = true;
        database.close();
    }
}
