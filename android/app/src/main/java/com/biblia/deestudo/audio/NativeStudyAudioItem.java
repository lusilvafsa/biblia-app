package com.biblia.deestudo.audio;
import java.util.*;
/** Resultado pontual de um estudo já preparado para narração. */
public final class NativeStudyAudioItem {
 public final String versionId;public final StudyCatalogRecord study,nextStudy;public final List<StudyAudioSegment> segments;
 NativeStudyAudioItem(String version,StudyCatalogRecord study,StudyCatalogRecord next,List<StudyAudioSegment> segments){this.versionId=version;this.study=study;this.nextStudy=next;this.segments=Collections.unmodifiableList(new ArrayList<>(segments));}
}
