package com.biblia.deestudo.audio;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import android.util.JsonReader;
import android.util.JsonToken;
import org.json.*;

/** Leitor de capítulos; mantém apenas o último capítulo solicitado. */
public final class BibleAssetRepository implements AutoCloseable {
    public interface AssetOpener { InputStream open(String path) throws IOException; }
    private static final Set<String> VERSIONS = new HashSet<>(Arrays.asList("acf", "alm1911", "blivre", "onbv"));
    private final AssetOpener opener;
    private String cachedVersion; private int cachedBook = -1, cachedChapter = -1;
    private List<String> cachedVerses; private JSONArray index; private String indexVersion;
    public BibleAssetRepository(AssetOpener opener) { this.opener = Objects.requireNonNull(opener); }
    public synchronized List<String> readChapter(String version, int bookIndex, int chapterIndex) throws IOException {
        if (!VERSIONS.contains(version)) throw new IOException("Versão bíblica inválida: " + version);
        if (bookIndex < 0 || chapterIndex < 0) throw new IOException("Posição bíblica negativa.");
        if (version.equals(cachedVersion) && bookIndex == cachedBook && chapterIndex == cachedChapter) return cachedVerses;
        try {
            if (!version.equals(indexVersion) || index == null) { index = new JSONArray(readText("public/data/bible/" + version + "/index.json")); indexVersion=version; }
            if (bookIndex >= index.length()) throw new IOException("Livro bíblico fora do índice.");
            index.getJSONObject(bookIndex); // valida que a posição existe no índice da versão
            ArrayList<String> verses = readChapterStream(version, bookIndex, chapterIndex);
            cachedVersion = version; cachedBook = bookIndex; cachedChapter = chapterIndex;
            cachedVerses = Collections.unmodifiableList(verses);
            return cachedVerses;
        } catch (JSONException e) { throw new IOException("JSON bíblico inválido.", e); }
    }
    public synchronized List<String> readChapter(String version,StudyCatalogRecord study)throws IOException {
        if(study==null)throw new IOException("Estudo ausente para leitura bíblica.");
        try {
            if(!VERSIONS.contains(version))throw new IOException("Versão bíblica inválida: "+version);
            if(!version.equals(indexVersion)||index==null){index=new JSONArray(readText("public/data/bible/"+version+"/index.json"));indexVersion=version;}
            ArrayList<String> versionBookNames=new ArrayList<>(index.length());
            for(int i=0;i<index.length();i++)versionBookNames.add(index.getJSONObject(i).getString("name"));
            int versionBookIndex=BibleBookIndexResolver.resolve(study.getBookName(),versionBookNames);
            JSONObject book=index.getJSONObject(versionBookIndex);
            int chapterIndex=study.getChapterIndex();
            if(chapterIndex<0||chapterIndex>=book.getInt("chapterCount"))throw new IOException("Capítulo do catálogo fora dos limites do livro na versão selecionada.");
            // Book abbreviations are editorial identifiers, not stable keys:
            // for example, the index uses "Êx"/"At" while the catalog has
            // "ex"/"atos". Exact book name resolution preserves the version's
            // own numeric asset order without weakening identity validation.
            return readChapter(version,versionBookIndex,chapterIndex);
        }catch(JSONException e){throw new IOException("Índice bíblico inválido.",e);}
    }
    private ArrayList<String> readChapterStream(String version,int bookIndex,int chapterIndex)throws IOException {
        String path="public/data/bible/"+version+"/"+bookIndex+".json"; int chapterNumber=0; ArrayList<String> found=null;
        try(InputStream in=opener.open(path);InputStreamReader chars=new InputStreamReader(in,StandardCharsets.UTF_8);JsonReader json=new JsonReader(chars)) {
            json.beginObject();
            while(json.hasNext()) {
                String name=json.nextName();
                if(!"chapters".equals(name)){json.skipValue();continue;}
                json.beginArray();
                while(json.hasNext()) {
                    if(chapterNumber++!=chapterIndex){json.skipValue();continue;}
                    ArrayList<String> verses=new ArrayList<>();json.beginArray();
                    while(json.hasNext()){if(json.peek()!=JsonToken.STRING)throw new IOException("Versículo não textual.");verses.add(json.nextString());}
                    json.endArray();found=verses;
                }
                json.endArray();
            }
            json.endObject();
        } catch(IOException e){throw e;} catch(RuntimeException e){throw new IOException("JSON bíblico inválido em "+path+".",e);}
        if(found==null)throw new IOException("Capítulo bíblico ausente.");return found;
    }
    private String readText(String path) throws IOException {
        try (InputStream in = opener.open(path); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192]; int n; while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }
    public synchronized void releaseChapter() { cachedVersion = null; cachedBook = cachedChapter = -1; cachedVerses = null; }
    @Override public synchronized void close() { releaseChapter(); index = null; indexVersion=null; }
}
