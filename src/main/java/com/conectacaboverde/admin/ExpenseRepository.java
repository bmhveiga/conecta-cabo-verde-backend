package com.conectacaboverde.admin;
import org.springframework.data.jpa.repository.JpaRepository;
interface ExpenseRepository extends JpaRepository<Expense,Long>{}
