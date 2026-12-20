package SAE501._PC.repository;

import SAE501._PC.entity.JPO;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface JpoRepo extends JpaRepository<JPO, Long> {
    List<JPO> findByDateAndSondageEnvoyeFalse(LocalDate date);
}
