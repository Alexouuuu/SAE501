package SAE501._PC.repository;

import SAE501._PC.entity.Evenement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EvenementRepo extends JpaRepository<Evenement, Long> {
    List<Evenement> findByIdJpoOrderByDebutAsc(Long idJpo);
}
