package com.conectacaboverde.media;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import java.io.IOException;

@Service
public class MediaCleanup {
    private static final Logger log = LoggerFactory.getLogger(MediaCleanup.class);
    private final MediaStorage storage;
    private final MediaDeletionRepository deletions;

    public MediaCleanup(MediaStorage storage, MediaDeletionRepository deletions) {
        this.storage = storage;
        this.deletions = deletions;
    }

    // Queue committed removals in the same transaction as the metadata change.
    public void removeAfterCommit(String... keys) {
        for (String key : keys) deletions.save(new MediaDeletion(key));
    }

    // Remove newly written objects if the database transaction fails.
    public void removeOnRollback(String... keys) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) for (String key : keys) {
                    try { storage.delete(key); }
                    catch (IOException ex) { log.error("Could not remove rolled-back media {}", key, ex); }
                }
            }
        });
    }

    @Scheduled(fixedDelayString = "${conecta.media.cleanup-delay-ms:60000}")
    public void drain() {
        for (MediaDeletion deletion : deletions.findAll()) {
            try {
                storage.delete(deletion.getStorageKey());
                deletions.deleteById(deletion.getStorageKey());
            } catch (IOException ex) {
                log.warn("Will retry media deletion {}", deletion.getStorageKey(), ex);
            }
        }
    }
}
