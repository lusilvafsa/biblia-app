package com.biblia.deestudo.audio;
import java.io.*;import java.util.*;

/** Smoke tests host-side para o repositório e os casos-limite do construtor. */
public final class NativeLayersSelfTest {
 static final String HASH="a";
 static StudyCatalogRecord row(int ordinal,String key){int verse=ordinal+1;return new StudyCatalogRecord(ordinal,key,"Título","Gênesis 1:"+verse,0,"Gênesis","gn",0,1,ordinal,verse,verse+1,"approved","Gênesis 1:"+verse,"x","x","x","x",Collections.<RelatedReference>emptyList());}
 static final class Fake implements StudyCatalogDatabase {
  boolean readonly=true,closed=false;Map<String,String> meta=new HashMap<>();List<StudyCatalogRecord> rows=Arrays.asList(row(0,"0-0-0"),row(1,"0-0-1"));
  Fake(){meta.put("schema_version","1");meta.put("study_count","2");meta.put("catalog_sha256",HASH);meta.put("order","book_index,chapter_index,start_verse_index");}
  public boolean isReadOnly(){return readonly;}public Map<String,String> readMetadata(){return meta;}public int countStudies(){return rows.size();}public StudyCatalogRecord findByStudyKey(String k){for(StudyCatalogRecord r:rows)if(k.equals(r.getStudyKey()))return r;return null;}public StudyCatalogRecord findByOrdinal(int n){return n<rows.size()?rows.get(n):null;}public List<RelatedReference> readRelatedReferences(int n){return Arrays.asList(new RelatedReference(0,"João 1:1","x"));}public void close(){closed=true;}
 }
 static void check(boolean ok,String message){if(!ok)throw new AssertionError(message);}
 public static void main(String[]x)throws Exception {
  Fake f=new Fake();StudyCatalogRepository r=StudyCatalogRepository.open(f,1,2,HASH);check(r.findByOrdinal(1).getStudyKey().equals("0-0-1"),"ordinal");check(r.findByStudyKey("0-0-0").getOrdinal()==0,"studyKey");check(r.findNext(0).getOrdinal()==1,"next");r.close();check(f.closed,"close");
  Fake bad=new Fake();bad.readonly=false;try{StudyCatalogRepository.open(bad,1,2,HASH);throw new AssertionError("read-write accepted");}catch(IOException expected){check(bad.closed,"failed-open closes");}
  check(StudyAudioSegmentBuilder.referenceSpeech("Salmos 23:1-6").equals("Salmos 23, versículos 1 a 6"),"Psalm interval");check(StudyAudioSegmentBuilder.referenceSpeech("1 Coríntios 15:45").equals("Primeira aos Coríntios, capítulo 15, versículo 45"),"numbered book");
  StudyCatalogRecord current=new StudyCatalogRecord(0,"0-0-0","Título","Gênesis 1:1–3",0,"Gênesis","gn",0,1,0,1,3,"approved","","","","","",Arrays.asList(new RelatedReference(0,"João 1:1","")));
  List<StudyAudioSegment> segs=new StudyAudioSegmentBuilder().build(current,Arrays.asList("Um","Dois"),null);check(segs.get(0).text.equals("Vamos iniciar o estudo de Gênesis, capítulo 1, versículos 1 a 2."),"effective interval");check(segs.stream().noneMatch(s->s.text.startsWith("Explicação.")),"empty editorial text");check(segs.stream().anyMatch(s->"verse-2".equals(s.target)),"verse target");check(segs.get(segs.size()-1).text.equals("Você concluiu todos os estudos bíblicos da fila."),"terminal announcement");
  System.out.println("NativeLayersSelfTest: ok");
 }
}
