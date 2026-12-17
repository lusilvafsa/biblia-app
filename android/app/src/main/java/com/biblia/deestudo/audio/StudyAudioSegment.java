package com.biblia.deestudo.audio;

/** Segmento imutável compatível com o formato de áudio do cliente web. */
public final class StudyAudioSegment {
    public final String text;
    public final String target;
    public StudyAudioSegment(String text, String target) { this.text = text; this.target = target; }
}
