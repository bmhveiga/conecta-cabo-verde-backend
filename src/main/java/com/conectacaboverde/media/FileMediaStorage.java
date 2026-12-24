package com.conectacaboverde.media;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.*;

@Component
public class FileMediaStorage implements MediaStorage {
    private final Path root;

    public FileMediaStorage(@Value("${conecta.media.directory:./media-data}") String directory) {
        this.root = Path.of(directory).toAbsolutePath().normalize();
    }

    private Path path(String key) {
        if (!key.matches("[0-9a-f-]{36}-(full|thumb)\\.(jpg|png)"))
            throw new IllegalArgumentException("Invalid media storage key");
        return root.resolve(key);
    }

    @Override
    public void put(String key, byte[] content) throws IOException {
        Files.createDirectories(root);
        Path temporary = Files.createTempFile(root, ".upload-", ".tmp");
        try {
            Files.write(temporary, content);
            try { Files.move(temporary, path(key), StandardCopyOption.ATOMIC_MOVE); }
            catch (AtomicMoveNotSupportedException ex) { Files.move(temporary, path(key)); }
        } finally {
            Files.deleteIfExists(temporary);
        }
    }

    @Override
    public byte[] read(String key) throws IOException {
        return Files.readAllBytes(path(key));
    }

    @Override
    public void delete(String key) throws IOException {
        Files.deleteIfExists(path(key));
    }
}
