package com.conectacaboverde;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.jdbc.core.JdbcTemplate;
import static org.junit.jupiter.api.Assertions.*;

class PersonalRoleMigrationTests {
    @Test void upgradesOldDemoWithoutChangingUsers() {
        var source = new DriverManagerDataSource("jdbc:h2:mem:role-upgrade;MODE=PostgreSQL;DB_CLOSE_DELAY=-1","sa","");
        var jdbc = new JdbcTemplate(source);
        jdbc.execute("CREATE TABLE users (id bigint primary key, role ENUM('ADMIN','BUSINESS_OWNER'))");
        jdbc.update("INSERT INTO users(id,role) VALUES (1,'ADMIN'),(2,'BUSINESS_OWNER')");
        var script = new ResourceDatabasePopulator(new ClassPathResource("demo-role-upgrade.sql"));
        script.execute(source);
        script.execute(source);
        jdbc.update("INSERT INTO users(id,role) VALUES (3,'USER')");
        assertEquals("ADMIN",jdbc.queryForObject("SELECT role FROM users WHERE id=1",String.class));
        assertEquals("BUSINESS_OWNER",jdbc.queryForObject("SELECT role FROM users WHERE id=2",String.class));
        assertEquals("USER",jdbc.queryForObject("SELECT role FROM users WHERE id=3",String.class));
    }
}
