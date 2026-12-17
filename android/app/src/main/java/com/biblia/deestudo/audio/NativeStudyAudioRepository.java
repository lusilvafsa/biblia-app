package com.biblia.deestudo.audio;
import java.io.*;import java.util.*;
/** Orquestra consulta pontual, leitura do capítulo e construção de um estudo, sem fila residente. */
public final class NativeStudyAudioRepository implements AutoCloseable {
 private final StudyCatalogRepository catalog;private final BibleAssetRepository bible;private final StudyAudioSegmentBuilder builder=new StudyAudioSegmentBuilder();
 public NativeStudyAudioRepository(StudyCatalogRepository catalog,BibleAssetRepository bible){this.catalog=Objects.requireNonNull(catalog);this.bible=Objects.requireNonNull(bible);}
 public NativeStudyAudioItem loadByOrdinal(String version,int ordinal)throws IOException{StudyCatalogRecord study=catalog.findByOrdinal(ordinal);if(study==null)return null;return create(version,study,catalog.findNext(ordinal));}
 public NativeStudyAudioItem loadByStudyKey(String version,String key)throws IOException{StudyCatalogRecord study=catalog.findByStudyKey(key);if(study==null)return null;return create(version,study,catalog.findNext(study.getOrdinal()));}
 private NativeStudyAudioItem create(String version,StudyCatalogRecord study,StudyCatalogRecord next)throws IOException{List<String> verses=bible.readChapter(version,study);try{return new NativeStudyAudioItem(version,study,next,builder.build(study,verses,next));}finally{bible.releaseChapter();}}
 @Override public void close()throws IOException{IOException failure=null;try{catalog.close();}catch(IOException e){failure=e;}bible.close();if(failure!=null)throw failure;}
}
