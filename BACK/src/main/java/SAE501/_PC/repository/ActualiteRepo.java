package SAE501._PC.repository;

import SAE501._PC.entity.Actualite;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActualiteRepo extends JpaRepository<Actualite, Long> {
    
}
