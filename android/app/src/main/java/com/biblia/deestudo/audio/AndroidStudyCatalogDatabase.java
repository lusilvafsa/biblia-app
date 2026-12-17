package com.biblia.deestudo.audio;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import java.io.IOException;
import java.util.*;

/** Adaptador Android com consultas pontuais e cursores sempre fechados. */
public final class AndroidStudyCatalogDatabase implements StudyCatalogDatabase {
    private final SQLiteDatabase db;
    public AndroidStudyCatalogDatabase(String path) throws IOException {
        try { db=SQLiteDatabase.openDatabase(path,null,SQLiteDatabase.OPEN_READONLY|SQLiteDatabase.NO_LOCALIZED_COLLATORS); }
        catch (RuntimeException e) { throw new IOException("Não foi possível abrir catálogo somente leitura.",e); }
    }
    public boolean isReadOnly(){return db.isReadOnly();}
    public Map<String,String> readMetadata() throws IOException { HashMap<String,String> m=new HashMap<>();try(Cursor c=db.rawQuery("SELECT name,value FROM catalog_metadata",null)){while(c.moveToNext())m.put(c.getString(0),c.getString(1));}catch(RuntimeException e){throw new IOException("Metadados inválidos.",e);}return m; }
    public int countStudies() throws IOException {try(Cursor c=db.rawQuery("SELECT COUNT(*) FROM studies",null)){if(!c.moveToFirst())throw new IOException("Contagem ausente.");return c.getInt(0);}catch(RuntimeException e){throw new IOException("Falha na contagem.",e);}}
    private StudyCatalogRecord one(String where,String arg) throws IOException {String sql="SELECT ordinal,study_key,title,reference,book_index,book_name,book_abbrev,chapter_index,chapter_number,start_verse_index,start_verse,end_verse,editorial_status,identification,explanation,context,application,concepts FROM studies WHERE "+where+" LIMIT 1";try(Cursor c=db.rawQuery(sql,new String[]{arg})){return c.moveToFirst()?new StudyCatalogRecord(c.getInt(0),c.getString(1),c.getString(2),c.getString(3),c.getInt(4),c.getString(5),c.getString(6),c.getInt(7),c.getInt(8),c.getInt(9),c.getInt(10),c.getInt(11),c.getString(12),c.getString(13),c.getString(14),c.getString(15),c.getString(16),c.getString(17),Collections.<RelatedReference>emptyList()):null;}catch(RuntimeException e){throw new IOException("Falha consultando estudo.",e);}}
    public StudyCatalogRecord findByStudyKey(String key)throws IOException{return one("study_key = ?",key);}
    public StudyCatalogRecord findByOrdinal(int ordinal)throws IOException{return one("ordinal = ?",String.valueOf(ordinal));}
    public List<RelatedReference> readRelatedReferences(int ordinal)throws IOException{ArrayList<RelatedReference> out=new ArrayList<>();try(Cursor c=db.rawQuery("SELECT reference_ordinal,reference_text,explanation FROM related_references WHERE study_ordinal = ? ORDER BY reference_ordinal",new String[]{String.valueOf(ordinal)})){while(c.moveToNext())out.add(new RelatedReference(c.getInt(0),c.getString(1),c.getString(2)));}catch(RuntimeException e){throw new IOException("Falha lendo referências relacionadas.",e);}return out;}
    public void close(){db.close();}
}
