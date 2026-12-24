package com.conectacaboverde.admin;
import org.springframework.data.jpa.repository.JpaRepository;
interface AuditRepository extends JpaRepository<AuditEvent,Long>{}
