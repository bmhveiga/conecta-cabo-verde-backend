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
                user.setFullName("Proprietário de demonstração");
                user.setEmail("demo.owner@example.test");
                user.setPassword(encoder.encode("DemoOwner123!"));
                user.setRole(Role.BUSINESS_OWNER);
                return users.save(user);
            });
            User adminAccount = users.findByEmail("demo.admin@example.test").orElseGet(() -> {
                User admin = new User();
                admin.setFullName("Administrador de demonstração");
                admin.setEmail("demo.admin@example.test");
                admin.setPassword(encoder.encode("DemoAdmin123!"));
                admin.setRole(Role.ADMIN);
                return users.save(admin);
            });
            if ("Demo Business Owner".equals(owner.getFullName())) {
                owner.setFullName("Proprietário de demonstração");
                users.save(owner);
            }
            if ("Demo Administrator".equals(adminAccount.getFullName())) {
                adminAccount.setFullName("Administrador de demonstração");
                users.save(adminAccount);
            }
            if (businesses.count() == 0) {
                add(businesses, owner, "Ilha Café", "Café, convívio e sabores locais na Praia.", "+238 260 0001", "hello@ilha.example.test", "Plateau, Praia", BusinessStatus.APPROVED);
                add(businesses, owner, "Morabeza Studio", "Serviços criativos inspirados na cultura cabo-verdiana.", "+238 260 0002", "contact@morabeza.example.test", "Mindelo, São Vicente", BusinessStatus.APPROVED);
                add(businesses, owner, "Terra Verde Market", "Produtos locais frescos e artigos essenciais do dia a dia.", "+238 260 0003", "market@terra.example.test", "Assomada, Santiago", BusinessStatus.APPROVED);
                add(businesses, owner, "Novo negócio local", "Um negócio a aguardar análise.", "+238 260 0004", "new@example.test", "Praia, Santiago", BusinessStatus.PENDING);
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
                } else if (("New Local Business".equals(business.getName()) || "Novo negócio local".equals(business.getName())) && "Praia, Santiago".equals(business.getAddress())
                        && "new@example.test".equals(business.getEmail())) {
                    subcategory = "other-business"; municipality = "praia";
                }
                if (subcategory == null) continue;
                boolean changed = false;
                String original = business.getDescription();
                String translated = switch (business.getEmail()) {
                    case "hello@ilha.example.test" -> "Coffee, conversation and local flavors in Praia.".equals(original) ? "Café, convívio e sabores locais na Praia." : original;
                    case "contact@morabeza.example.test" -> "Creative services rooted in Cabo Verdean culture.".equals(original) ? "Serviços criativos inspirados na cultura cabo-verdiana." : original;
                    case "market@terra.example.test" -> "Fresh local produce and everyday essentials.".equals(original) ? "Produtos locais frescos e artigos essenciais do dia a dia." : original;
                    case "new@example.test" -> "A submission waiting for review.".equals(original) ? "Um negócio a aguardar análise." : original;
                    default -> original;
                };
                if (!java.util.Objects.equals(original, translated)) {
                    business.setDescription(translated); changed = true;
                }
                if ("new@example.test".equals(business.getEmail()) && "New Local Business".equals(business.getName())) {
                    business.setName("Novo negócio local"); changed = true;
                }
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

