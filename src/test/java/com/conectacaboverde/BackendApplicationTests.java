package com.conectacaboverde;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:conecta-test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1", "conecta.demo.provider-examples=false"})
@ActiveProfiles("demo")
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

}

