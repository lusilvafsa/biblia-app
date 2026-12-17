package com.biblia.deestudo.audio;

import android.content.Context;
import android.os.Build;
import android.annotation.TargetApi;
import java.io.*;
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;

/** Extrai o asset para arquivo privado versionado; publica somente após SHA-256 válido. */
public final class StudyCatalogAssetInstaller {
    public static final String ASSET = "public/data/title-study-narration-catalog.sqlite";
    public static final String FILE_NAME = "title-study-catalog-99db45de.sqlite";
    public static final String EXPECTED_FILE_SHA256 = "7ecf3924cb81d5a53916a98ba331952858abede7e663fc9ca385d72d4801870b";
    private StudyCatalogAssetInstaller() {}
    public static synchronized File install(Context context) throws IOException {
        return StudyCatalogFileInstaller.install(
                context.getFilesDir(), FILE_NAME, EXPECTED_FILE_SHA256,
                () -> context.getAssets().open(ASSET),
                StudyCatalogAssetInstaller::moveWithoutReplace);
    }

    private static void moveWithoutReplace(File source, File target) throws IOException {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            moveWithFilesApi(source, target);
            return;
        }
        // API 24–25 lack java.nio.file.Files.move(). The caller holds the
        // cross-process installer lock and has verified the target is absent.
        if (target.exists()) throw new FileAlreadyExistsException(target.getAbsolutePath());
        if (!source.renameTo(target)) {
            if (target.exists()) throw new FileAlreadyExistsException(target.getAbsolutePath());
            throw new IOException("Não foi possível mover o catálogo temporário para o destino.");
        }
    }

    @TargetApi(Build.VERSION_CODES.O)
    private static void moveWithFilesApi(File source, File target) throws IOException {
        // No REPLACE_EXISTING and no ATOMIC_MOVE: the default contract refuses
        // an existing destination. Both files live in the same private dir.
        Files.move(source.toPath(), target.toPath());
    }
}
