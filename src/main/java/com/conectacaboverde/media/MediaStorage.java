package com.conectacaboverde.media;

import java.io.IOException;

public interface MediaStorage {
    void put(String key, byte[] content) throws IOException;
    byte[] read(String key) throws IOException;
    void delete(String key) throws IOException;
}
