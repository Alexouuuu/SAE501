package SAE501._PC.repository;

import SAE501._PC.enums.StatutProjet;
import SAE501._PC.entity.Projet;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjetRepo extends JpaRepository<Projet, Long> {
    List<Projet> findByStatutProjetOrderByDatePublicationDesc(StatutProjet statutProjet);
}
