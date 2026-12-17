package com.biblia.deestudo.audio;

import java.util.*;
import java.util.regex.*;

/** Port das regras de titleStudyAudioSource.mjs; não transforma nem resume conteúdo editorial. */
public final class StudyAudioSegmentBuilder {
    private static final String[] BOOKS = {"Lamentações de Jeremias","1 Tessalonicenses","2 Tessalonicenses","1 Coríntios","2 Coríntios","1 Crônicas","2 Crônicas","1 Samuel","2 Samuel","1 Reis","2 Reis","1 Timóteo","2 Timóteo","1 Pedro","2 Pedro","1 João","2 João","3 João","Gênesis","Êxodo","Levítico","Números","Deuteronômio","Josué","Juízes","Rute","Esdras","Neemias","Ester","Jó","Salmos","Salmo","Provérbios","Eclesiastes","Cânticos","Isaías","Jeremias","Ezequiel","Daniel","Oséias","Joel","Amós","Obadias","Jonas","Miquéias","Naum","Habacuque","Sofonias","Ageu","Zacarias","Malaquias","Mateus","Marcos","Lucas","João","Atos","Romanos","Gálatas","Efésios","Filipenses","Colossenses","Tito","Filemom","Hebreus","Tiago","Judas","Apocalipse"};
    private static final String JS_WS="\\x{0009}-\\x{000D}\\x{0020}\\x{00A0}\\x{1680}\\x{2000}-\\x{200A}\\x{2028}\\x{2029}\\x{202F}\\x{205F}\\x{3000}\\x{FEFF}";
    private static String trimJs(String s) { return s.replaceAll("^["+JS_WS+"]+|["+JS_WS+"]+$", ""); }
    private static String clean(String s) { return s == null ? "" : trimJs(s.replaceAll("["+JS_WS+"]+", " ")); }
    public static String referenceSpeech(String value) {
        String r = value == null ? "" : value.trim().replaceAll("(?i)\\s*\\((ACF|ARC|ARA|NVI|NVT|NTLH)\\)\\s*$", "").replace('–','-').replace('—','-');
        if (r.isEmpty()) return "";
        Matcher ps = Pattern.compile("(?i)^Salmos?\\s+(\\d+)(?:\\s*:\\s*(\\d+)(?:\\s*-\\s*(\\d+))?)?$").matcher(r);
        if (ps.matches()) { if (ps.group(2)==null) return "Salmos, capítulo "+ps.group(1); if(ps.group(3)!=null)return "Salmos "+ps.group(1)+", versículos "+ps.group(2)+" a "+ps.group(3); return "Salmos "+ps.group(1)+", versículo "+ps.group(2); }
        String[][] numbered={{"1 Samuel","Primeiro Samuel"},{"2 Samuel","Segundo Samuel"},{"1 Reis","Primeiro Reis"},{"2 Reis","Segundo Reis"},{"1 Crônicas","Primeiras Crônicas"},{"2 Crônicas","Segundas Crônicas"},{"1 Coríntios","Primeira aos Coríntios"},{"2 Coríntios","Segunda aos Coríntios"},{"1 Tessalonicenses","Primeira aos Tessalonicenses"},{"2 Tessalonicenses","Segunda aos Tessalonicenses"},{"1 Timóteo","Primeira a Timóteo"},{"2 Timóteo","Segunda a Timóteo"},{"1 Pedro","Primeira Carta de Pedro"},{"2 Pedro","Segunda Carta de Pedro"},{"1 João","Primeira Carta de João"},{"2 João","Segunda Carta de João"},{"3 João","Terceira Carta de João"}};
        for(String[] n:numbered) if(r.matches("(?i)^"+Pattern.quote(n[0])+"\\b.*")){r=r.replaceFirst("(?i)^"+Pattern.quote(n[0]),n[1]);break;}
        Matcher m=Pattern.compile("^(.+?)\\s+(\\d+):(\\d+)\\s*-\\s*(\\d+)$").matcher(r); if(m.matches())return m.group(1)+", capítulo "+m.group(2)+", versículos "+m.group(3)+" a "+m.group(4);
        m=Pattern.compile("^(.+?)\\s+(\\d+):(\\d+)$").matcher(r); if(m.matches())return m.group(1)+", capítulo "+m.group(2)+", versículo "+m.group(3);
        m=Pattern.compile("^(.+?)\\s+(\\d+)\\s*-\\s*(\\d+)$").matcher(r); if(m.matches())return m.group(1)+", capítulos "+m.group(2)+" a "+m.group(3);
        m=Pattern.compile("^([^,]+?)\\s+(\\d+)$").matcher(r); if(m.matches())return m.group(1)+", capítulo "+m.group(2); return r;
    }
    public static String normalizeReferences(String input) { return normalizeReferences(input, null); }
    public static String normalizeReferences(String input, String contextualBook) {
        if(input==null||input.isEmpty())return "";
        String[] books=BOOKS.clone(); Arrays.sort(books,(a,b)->Integer.compare(b.length(),a.length()));
        StringJoiner alternatives=new StringJoiner("|"); for(String b:books) alternatives.add(Pattern.quote(b));
        Pattern p=Pattern.compile("(^|[^\\p{L}\\p{N}])("+alternatives+")\\s+(\\d+)(?:\\s*:\\s*(\\d+)(?:\\s*[–—-]\\s*(\\d+))?|\\s*[–—-]\\s*(\\d+))?(?:\\s*\\((?:ACF|ARC|ARA|NVI|NVT|NTLH)\\))?(?=$|[^\\p{L}\\p{N}])",Pattern.CASE_INSENSITIVE|Pattern.UNICODE_CASE);
        Matcher m=p.matcher(input); StringBuffer out=new StringBuffer(); while(m.find()){String ref=m.group(2)+" "+m.group(3)+(m.group(4)!=null?":"+m.group(4)+(m.group(5)!=null?"-"+m.group(5):""):"")+(m.group(6)!=null?"-"+m.group(6):""); m.appendReplacement(out,Matcher.quoteReplacement(m.group(1)+referenceSpeech(ref)));} m.appendTail(out);
        String normalized=out.toString(); if(contextualBook==null||contextualBook.trim().isEmpty())return normalized;
        Pattern bare=Pattern.compile("(?<![\\p{L}\\p{N}])([1-9]\\d{0,2})\\s*:\\s*([1-9]\\d{0,2})(?:\\s*[–—-]\\s*([1-9]\\d{0,2}))?(?![\\p{L}\\p{N}])");
        Matcher b=bare.matcher(normalized);StringBuffer contextual=new StringBuffer();while(b.find()){int start=b.start(),end=b.end();String before=normalized.substring(Math.max(0,start-32),start),after=normalized.substring(end,Math.min(normalized.length(),end+28)),around=before+b.group()+after;boolean nonBiblical=Pattern.compile("(?iu)(?:às?|horário|horas?|data|proporção|razão|relação|taxa|placar|resultado)\\s*(?:(?:de|é|foi|era|marcou)\\s*)?$").matcher(before).find()||Pattern.compile("(?iu)^\\s*(?:h\\b|horas?\\b|em\\s+ponto\\b|do\\s+dia\\b)").matcher(after).find()||Pattern.compile("\\b\\d{1,2}/\\d{1,2}/\\d{2,4}\\b").matcher(around).find()||Pattern.compile("\\b\\d{4}-\\d{2}-\\d{2}[T ]\\d{1,2}:\\d{2}\\b").matcher(around).find();String replacement=nonBiblical?b.group():(b.group(3)!=null?"capítulo "+b.group(1)+", versículos "+b.group(2)+" a "+b.group(3):"capítulo "+b.group(1)+", versículo "+b.group(2));b.appendReplacement(contextual,Matcher.quoteReplacement(replacement));}b.appendTail(contextual);return contextual.toString();
    }
    private static void add(List<StudyAudioSegment> out,String text,String target){add(out,text,target,null);}
    private static void add(List<StudyAudioSegment> out,String text,String target,String context){String t=normalizeReferences(clean(text),context);if(!t.isEmpty())out.add(new StudyAudioSegment(t,target));}
    private static void paragraphs(List<StudyAudioSegment> out,String text,String label,String target,String context){if(text==null||trimJs(text).isEmpty())return; String[] ps=text.replace("\r\n","\n").replace('\r','\n').split("\n[\\t ]*\n+"); ArrayList<String> kept=new ArrayList<>();for(String p:ps)if(!trimJs(p).isEmpty())kept.add(trimJs(p)); for(int i=0;i<kept.size();i++)add(out,(i==0?label+". ":"")+kept.get(i),kept.size()>1?target+"-"+(i+1):target,context);}
    public List<StudyAudioSegment> build(StudyCatalogRecord e,List<String> verses,StudyCatalogRecord next){
        int end=verses==null||verses.isEmpty()?e.getEndVerse():Math.min(e.getEndVerse(),verses.size());
        String ref=e.getBookName()+" "+e.getChapterNumber()+":"+e.getStartVerse()+(e.getStartVerse()==end?"":"–"+end);
        ArrayList<StudyAudioSegment> out=new ArrayList<>();out.add(new StudyAudioSegment("Vamos iniciar o estudo de "+referenceSpeech(ref)+".",null));
        add(out,e.getTitle(),"study-title",e.getBookName()); String interval=e.getStartVerse()==end?"versículo "+e.getStartVerse():"versículos "+e.getStartVerse()+" a "+end;
        add(out,"Passagem bíblica: "+e.getBookName()+", capítulo "+e.getChapterNumber()+", "+interval+".",null);
        if(verses!=null)for(int i=e.getStartVerseIndex();i<end;i++)add(out,"Versículo "+(i+1)+". "+verses.get(i),"verse-"+(i+1));
        paragraphs(out,e.getExplanation(),"Explicação","study-explicacao",e.getBookName()); paragraphs(out,e.getContext(),"Contexto bíblico","study-contexto",e.getBookName()); paragraphs(out,e.getApplication(),"Aplicação","study-aplicacao",e.getBookName()); paragraphs(out,e.getConcepts(),"Conceitos importantes","study-conceitos",e.getBookName());
        List<RelatedReference> refs=e.getRelatedReferences();for(int i=0;i<refs.size();i++){RelatedReference x=refs.get(i);String tail=normalizeReferences(clean(x.getExplanation()),e.getBookName());add(out,(i==0?"Referências bíblicas relacionadas. ":"")+referenceSpeech(x.getReference())+(tail.isEmpty()?"":". "+tail),i==0?"references":"references-"+(i+1));}
        String done=next==null?"Você concluiu todos os estudos bíblicos da fila.":"Você concluiu o estudo de "+referenceSpeech(ref)+". Agora vamos continuar com "+referenceSpeech(next.getBookName()+" "+next.getChapterNumber()+":"+next.getStartVerse()+(next.getStartVerse()==next.getEndVerse()?"":"–"+next.getEndVerse()))+".";
        out.add(new StudyAudioSegment(done,null));return Collections.unmodifiableList(out);
    }
}
