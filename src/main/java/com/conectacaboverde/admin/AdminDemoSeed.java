package com.conectacaboverde.admin;
import org.springframework.stereotype.Component;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.boot.CommandLineRunner;
import org.springframework.transaction.annotation.Transactional;
import com.conectacaboverde.user.repository.UserRepository;
@Component @Profile("demo") @Order(100)
class AdminDemoSeed implements CommandLineRunner {
 private final ExpenseRepository expenses;private final SupportRepository support;private final UserRepository users;
 AdminDemoSeed(ExpenseRepository expenses,SupportRepository support,UserRepository users){this.expenses=expenses;this.support=support;this.users=users;}
 @Override @Transactional public void run(String...args){if(expenses.count()==0){var e=new Expense();e.description="Alojamento (exemplo fictício)";e.category="Hosting";e.currency="USD";e.amount=new java.math.BigDecimal("20.00");e.expenseDate=java.time.LocalDate.now();e.recurrence="MONTHLY";e.notes="Apenas dados de demonstração";e.example=true;expenses.save(e);}if(support.count()==0){var t=new SupportTicket();t.ownerId=users.findByEmail("demo.owner@example.test").orElseThrow().getId();t.subject="Pedido de demonstração";t.category="Negócios";t.description="Exemplo fictício: como atualizar a fotografia do negócio?";t.example=true;support.save(t);}}
}
