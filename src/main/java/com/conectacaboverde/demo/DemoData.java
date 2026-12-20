package com.conectacaboverde.demo;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.user.entity.Role;
import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Profile("demo")
public class DemoData {
    @Bean
    CommandLineRunner seedDemo(UserRepository users, BusinessRepository businesses, PasswordEncoder encoder) {
        return args -> {
            User owner = users.findByEmail("demo.owner@example.test").orElseGet(() -> {
                User user = new User();
                user.setFullName("Demo Business Owner");
                user.setEmail("demo.owner@example.test");
                user.setPassword(encoder.encode("DemoOwner123!"));
                user.setRole(Role.BUSINESS_OWNER);
                return users.save(user);
            });
            users.findByEmail("demo.admin@example.test").orElseGet(() -> {
                User admin = new User();
                admin.setFullName("Demo Administrator");
                admin.setEmail("demo.admin@example.test");
                admin.setPassword(encoder.encode("DemoAdmin123!"));
                admin.setRole(Role.ADMIN);
                return users.save(admin);
            });
            if (businesses.count() == 0) {
                add(businesses, owner, "Ilha Café", "Coffee, conversation and local flavors in Praia.", "+238 260 0001", "hello@ilha.example.test", "Plateau, Praia", BusinessStatus.APPROVED);
                add(businesses, owner, "Morabeza Studio", "Creative services rooted in Cabo Verdean culture.", "+238 260 0002", "contact@morabeza.example.test", "Mindelo, São Vicente", BusinessStatus.APPROVED);
                add(businesses, owner, "Terra Verde Market", "Fresh local produce and everyday essentials.", "+238 260 0003", "market@terra.example.test", "Assomada, Santiago", BusinessStatus.APPROVED);
                add(businesses, owner, "New Local Business", "A submission waiting for review.", "+238 260 0004", "new@example.test", "Praia, Santiago", BusinessStatus.PENDING);
            }
        };
    }

    private static void add(BusinessRepository businesses, User owner, String name, String description,
                            String phone, String email, String address, BusinessStatus status) {
        Business business = new Business();
        business.setOwner(owner);
        business.setName(name);
        business.setDescription(description);
        business.setPhone(phone);
        business.setEmail(email);
        business.setAddress(address);
        business.setStatus(status);
        businesses.save(business);
    }
}
