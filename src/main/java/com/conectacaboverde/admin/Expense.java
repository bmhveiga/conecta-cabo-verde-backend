package com.conectacaboverde.admin;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.math.BigDecimal;
@Entity @Table(name="admin_expenses")
class Expense {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 String description,category,currency,recurrence;
 @Column(precision=16,scale=2) BigDecimal amount;
 LocalDate expenseDate;
 @Column(length=1000) String notes;
 boolean example;
}
