package com.conectacaboverde.admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.*;
interface SupportRepository extends JpaRepository<SupportTicket,Long>{
 Page<SupportTicket> findByOwnerId(Long id,Pageable page);
 Page<SupportTicket> findByAssignedIdOrAssignedIdIsNull(Long id,Pageable page);
 long countByStatusIn(java.util.Collection<String> statuses);
}
