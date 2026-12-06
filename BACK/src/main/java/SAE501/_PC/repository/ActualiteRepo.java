package SAE501._PC.repository;

import SAE501._PC.entity.Actualite;
import SAE501._PC.enums.StatutActualite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActualiteRepo extends JpaRepository<Actualite, Long> {
    List<Actualite> findByStatutActualiteOrderByDatePublicationDesc(StatutActualite statutActualite);
}
