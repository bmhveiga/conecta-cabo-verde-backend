package com.conectacaboverde.admin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
interface SupportMessageRepository extends JpaRepository<SupportMessage,Long>{List<SupportMessage> findByTicketIdOrderByIdAsc(Long id);}
