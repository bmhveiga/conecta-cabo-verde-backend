package com.conectacaboverde.demo;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.user.entity.Role;
import com.conectacaboverde.catalog.repository.BusinessSubcategoryRepository;
import com.conectacaboverde.catalog.repository.MunicipalityRepository;
import org.springframework.core.annotation.Order;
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
    @Order(10)
    CommandLineRunner seedDemo(UserRepository users, BusinessRepository businesses, PasswordEncoder encoder,
                               BusinessSubcategoryRepository subcategories, MunicipalityRepository municipalities) {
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
            // Backfill only our original sample rows, never guess at user-created listings.
            for (Business business : businesses.findByOwnerId(owner.getId())) {
                String subcategory = null, municipality = null;
                if ("Ilha Café".equals(business.getName()) && "Plateau, Praia".equals(business.getAddress())
                        && "hello@ilha.example.test".equals(business.getEmail())) {
                    subcategory = "cafes-bakeries"; municipality = "praia";
                } else if ("Morabeza Studio".equals(business.getName()) && "Mindelo, São Vicente".equals(business.getAddress())
                        && "contact@morabeza.example.test".equals(business.getEmail())) {
                    subcategory = "creative-studios"; municipality = "sao-vicente";
                } else if ("Terra Verde Market".equals(business.getName()) && "Assomada, Santiago".equals(business.getAddress())
                        && "market@terra.example.test".equals(business.getEmail())) {
                    subcategory = "groceries"; municipality = "santa-catarina";
                } else if ("New Local Business".equals(business.getName()) && "Praia, Santiago".equals(business.getAddress())
                        && "new@example.test".equals(business.getEmail())) {
                    subcategory = "other-business"; municipality = "praia";
                }
                if (subcategory == null) continue;
                boolean changed = false;
                if (business.getSubcategory() == null) {
                    business.setSubcategory(subcategories.findById(subcategory).orElseThrow()); changed = true;
                }
                if (business.getMunicipality() == null) {
                    business.setMunicipality(municipalities.findById(municipality).orElseThrow()); changed = true;
                }
                if (changed) businesses.save(business);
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

