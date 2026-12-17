package com.biblia.deestudo.audio;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.nio.channels.FileLock;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Locale;

/** File-system publication logic, separated from Android assets for host testing. */
public final class StudyCatalogFileInstaller {
    public interface AssetSource {
        InputStream open() throws IOException;
    }

    public interface Publisher {
        void publish(File temporary, File destination) throws IOException;
    }

    private StudyCatalogFileInstaller() {}

    public static synchronized File install(File directory, String fileName, String expectedSha256,
            AssetSource assetSource, Publisher publisher) throws IOException {
        if (directory == null || !directory.isDirectory()) {
            throw new IOException("O diretório privado do catálogo não existe.");
        }
        File destination = new File(directory, fileName);
        File lockFile = new File(directory, fileName + ".install.lock");

        // A persistent lock inode serializes independent app processes too.
        // Do not unlink it after release: another process may already hold it.
        try (RandomAccessFile lockHandle = new RandomAccessFile(lockFile, "rw");
             FileLock ignored = lockHandle.getChannel().lock()) {
            if (destination.exists()) {
                if (expectedSha256.equals(sha256(destination))) return destination;
                throw new IOException("Arquivo local existente diverge do hash; preservado sem sobrescrita.");
            }

            File temporary = File.createTempFile("catalog-", ".sqlite.tmp", directory);
            Throwable failure = null;
            try {
                copyAndSync(assetSource, temporary);
                if (!expectedSha256.equals(sha256(temporary))) {
                    throw new IOException("SHA-256 físico do catálogo temporário inválido.");
                }

                try {
                    publisher.publish(temporary, destination);
                } catch (IOException publicationFailure) {
                    // A different publisher may have won a race. Reuse only a
                    // fully validated destination; never replace it.
                    if (destination.isFile() && expectedSha256.equals(sha256(destination))) {
                        return destination;
                    }
                    throw new IOException("Não foi possível publicar o catálogo sem sobrescrever destino.", publicationFailure);
                }

                if (temporary.exists()) {
                    throw new IOException("A publicação não moveu o arquivo temporário.");
                }
                if (!destination.isFile() || !expectedSha256.equals(sha256(destination))) {
                    throw new IOException("SHA-256 físico do catálogo publicado inválido.");
                }
                return destination;
            } catch (IOException | RuntimeException e) {
                failure = e;
                throw e;
            } finally {
                if (temporary.exists() && !temporary.delete()) {
                    IOException cleanupFailure = new IOException("Não foi possível remover o arquivo temporário do catálogo.");
                    if (failure != null) failure.addSuppressed(cleanupFailure);
                    else throw cleanupFailure;
                }
            }
        }
    }

    private static void copyAndSync(AssetSource source, File target) throws IOException {
        try (InputStream input = source.open(); FileOutputStream output = new FileOutputStream(target, false)) {
            byte[] buffer = new byte[32768];
            int count;
            while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            output.getFD().sync();
        }
    }

    private static String sha256(File file) throws IOException {
        final MessageDigest digest;
        try {
            digest = MessageDigest.getInstance("SHA-256");
        } catch (NoSuchAlgorithmException e) {
            throw new IOException("SHA-256 indisponível.", e);
        }
        try (InputStream input = new FileInputStream(file)) {
            byte[] buffer = new byte[32768];
            int count;
            while ((count = input.read(buffer)) != -1) digest.update(buffer, 0, count);
        }
        StringBuilder result = new StringBuilder(64);
        for (byte value : digest.digest()) result.append(String.format(Locale.ROOT, "%02x", value & 0xff));
        return result.toString();
    }
}
