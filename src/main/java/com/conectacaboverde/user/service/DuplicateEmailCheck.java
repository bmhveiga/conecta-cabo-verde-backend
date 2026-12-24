package com.conectacaboverde.user.service;

import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

/** Reports accounts whose e-mail differs only in capital letters. It never changes or deletes an account. */
@Component
@Order(100)
public class DuplicateEmailCheck implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DuplicateEmailCheck.class);
    private final UserRepository users;

    public DuplicateEmailCheck(UserRepository users) { this.users = users; }

    /** Account IDs grouped by address. */
    public Collection<List<Long>> duplicates() {
        return users.findDuplicateEmails().stream().collect(Collectors.groupingBy(
                user -> UserService.normalizeEmail(user.getEmail()), java.util.LinkedHashMap::new,
                Collectors.mapping(User::getId, Collectors.toList()))).values();
    }

    @Override
    public void run(String... args) {
        var groups = duplicates();
        // IDs only: addresses are personal data and do not belong in logs.
        if (groups.isEmpty()) log.info("E-mail check: no duplicate accounts.");
        else log.warn("E-mail check: {} address(es) used by more than one account. Account IDs: {}. Nothing was changed.",
                groups.size(), groups);
    }
}
