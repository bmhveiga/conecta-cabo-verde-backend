package com.conectacaboverde.admin;
import com.conectacaboverde.user.entity.*;
import com.conectacaboverde.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
@Component @Order(90)
public class AdminBootstrap implements CommandLineRunner {
 private final UserRepository users;private final Environment env;private final PasswordEncoder passwords;
 public AdminBootstrap(UserRepository users,Environment env,PasswordEncoder passwords){this.users=users;this.env=env;this.passwords=passwords;}
 @Override @Transactional public void run(String...args){
  if(env.matchesProfiles("demo")){if(users.findByEmail("demo.super@example.test").isEmpty()){var u=new User();u.setFullName("Direção de demonstração");u.setEmail("demo.super@example.test");u.setPassword(passwords.encode("DemoSuper123!"));u.setRole(Role.SUPER_ADMIN);u.setCreatedAt(java.time.LocalDateTime.now());users.save(u);}return;}
  String email=env.getProperty("CONECTA_BOOTSTRAP_SUPER_ADMIN_EMAIL","");if(email.isBlank())return;
  if(users.findAll().stream().anyMatch(u->u.getRole()==Role.SUPER_ADMIN))return;
  var matches=users.findAllByEmailIgnoreCaseOrderById(email.trim()).stream().filter(a->a.getRole()==Role.ADMIN&&!a.isSuspended()).toList();
  if(matches.size()!=1)throw new IllegalStateException("Bootstrap requires exactly one existing active administrative account.");
  matches.getFirst().setRole(Role.SUPER_ADMIN);
 }
}
