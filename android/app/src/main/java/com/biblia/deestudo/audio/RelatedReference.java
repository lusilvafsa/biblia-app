package com.biblia.deestudo.audio;

/** Uma referência relacionada, preservando a ordem editorial do catálogo. */
public final class RelatedReference {
    private final int ordinal;
    private final String reference;
    private final String explanation;

    public RelatedReference(int ordinal, String reference, String explanation) {
        this.ordinal = ordinal;
        this.reference = reference;
        this.explanation = explanation;
    }

    public int getOrdinal() { return ordinal; }
    public String getReference() { return reference; }
    public String getExplanation() { return explanation; }
}
