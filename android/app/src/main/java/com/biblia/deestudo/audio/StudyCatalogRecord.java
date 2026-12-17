package com.biblia.deestudo.audio;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Registro de um único estudo narrável do catálogo imutável. */
public final class StudyCatalogRecord {
    private final int ordinal;
    private final String studyKey;
    private final String title;
    private final String reference;
    private final int bookIndex;
    private final String bookName;
    private final String bookAbbrev;
    private final int chapterIndex;
    private final int chapterNumber;
    private final int startVerseIndex;
    private final int startVerse;
    private final int endVerse;
    private final String editorialStatus;
    private final String identification;
    private final String explanation;
    private final String context;
    private final String application;
    private final String concepts;
    private final List<RelatedReference> relatedReferences;

    public StudyCatalogRecord(
            int ordinal,
            String studyKey,
            String title,
            String reference,
            int bookIndex,
            String bookName,
            String bookAbbrev,
            int chapterIndex,
            int chapterNumber,
            int startVerseIndex,
            int startVerse,
            int endVerse,
            String editorialStatus,
            String identification,
            String explanation,
            String context,
            String application,
            String concepts,
            List<RelatedReference> relatedReferences) {
        this.ordinal = ordinal;
        this.studyKey = studyKey;
        this.title = title;
        this.reference = reference;
        this.bookIndex = bookIndex;
        this.bookName = bookName;
        this.bookAbbrev = bookAbbrev;
        this.chapterIndex = chapterIndex;
        this.chapterNumber = chapterNumber;
        this.startVerseIndex = startVerseIndex;
        this.startVerse = startVerse;
        this.endVerse = endVerse;
        this.editorialStatus = editorialStatus;
        this.identification = identification;
        this.explanation = explanation;
        this.context = context;
        this.application = application;
        this.concepts = concepts;
        List<RelatedReference> refs = relatedReferences == null
                ? Collections.<RelatedReference>emptyList()
                : new ArrayList<>(relatedReferences);
        this.relatedReferences = Collections.unmodifiableList(refs);
    }

    public StudyCatalogRecord withRelatedReferences(List<RelatedReference> references) {
        return new StudyCatalogRecord(ordinal, studyKey, title, reference, bookIndex,
                bookName, bookAbbrev, chapterIndex, chapterNumber, startVerseIndex,
                startVerse, endVerse, editorialStatus, identification, explanation,
                context, application, concepts, references);
    }

    public int getOrdinal() { return ordinal; }
    public String getStudyKey() { return studyKey; }
    public String getTitle() { return title; }
    public String getReference() { return reference; }
    public int getBookIndex() { return bookIndex; }
    public String getBookName() { return bookName; }
    public String getBookAbbrev() { return bookAbbrev; }
    public int getChapterIndex() { return chapterIndex; }
    public int getChapterNumber() { return chapterNumber; }
    public int getStartVerseIndex() { return startVerseIndex; }
    public int getStartVerse() { return startVerse; }
    public int getEndVerse() { return endVerse; }
    public String getEditorialStatus() { return editorialStatus; }
    public String getIdentification() { return identification; }
    public String getExplanation() { return explanation; }
    public String getContext() { return context; }
    public String getApplication() { return application; }
    public String getConcepts() { return concepts; }
    public List<RelatedReference> getRelatedReferences() { return relatedReferences; }
}
