package SAE501._PC.repository;

import SAE501._PC.entity.Evenement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EvenementRepo extends JpaRepository<Evenement, Long> {}
