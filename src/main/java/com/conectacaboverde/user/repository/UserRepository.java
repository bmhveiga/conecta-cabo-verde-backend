package com.conectacaboverde.user.repository;

import com.conectacaboverde.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long>, org.springframework.data.jpa.repository.JpaSpecificationExecutor<User> {
    // Exact match: used for the stored address carried by a signed token.
    Optional<User> findByEmail(String email);
    // What a person types: accounts created before e-mails were normalised may keep capitals, or even be duplicated.
    java.util.List<User> findAllByEmailIgnoreCaseOrderById(String email);
    @org.springframework.data.jpa.repository.Query("""
        select u from User u where lower(u.email) in
          (select lower(v.email) from User v group by lower(v.email) having count(v.id) > 1)
        order by lower(u.email), u.id
        """)
    java.util.List<User> findDuplicateEmails();
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select u from User u where u.email = :email")
    Optional<User> lockByEmail(@org.springframework.data.repository.query.Param("email") String email);

}

