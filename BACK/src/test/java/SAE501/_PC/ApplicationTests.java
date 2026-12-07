package SAE501._PC;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

// Les tests tournent sur H2 (profil local) : pas besoin que MySQL soit lancé
@SpringBootTest
@ActiveProfiles("local")
class ApplicationTests {

	@Test
	void contextLoads() {
	}

}
