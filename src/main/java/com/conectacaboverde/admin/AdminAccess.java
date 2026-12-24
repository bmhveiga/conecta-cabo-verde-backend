package com.conectacaboverde.admin;
import com.conectacaboverde.user.entity.*;
import com.conectacaboverde.user.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Component
public class AdminAccess {
 private final UserRepository users;
 public AdminAccess(UserRepository users){this.users=users;}
 public User staff(){var a=SecurityContextHolder.getContext().getAuthentication();if(a==null)throw forbidden();return users.findByEmail(a.getName()).filter(u->!u.isSuspended()&&u.getRole().canModerate()).orElseThrow(AdminAccess::forbidden);}
 public User admin(){var u=staff();if(!u.getRole().isAdmin())throw forbidden();return u;}
 public User superAdmin(){var u=staff();if(u.getRole()!=Role.SUPER_ADMIN)throw forbidden();return u;}
 public static ResponseStatusException forbidden(){return new ResponseStatusException(HttpStatus.FORBIDDEN,"Não tem permissão para esta operação.");}
 public static ResponseStatusException bad(String s){return new ResponseStatusException(HttpStatus.BAD_REQUEST,s);}
 public static ResponseStatusException missing(){return new ResponseStatusException(HttpStatus.NOT_FOUND,"Registo não encontrado.");}
 public static String required(String s,int max){if(s==null||s.isBlank()||s.length()>max)throw bad("Preencha um valor válido (máximo "+max+" caracteres).");return s.trim();}
 public static String optional(String s,int max){if(s==null||s.isBlank())return "";return required(s,max);}
}
