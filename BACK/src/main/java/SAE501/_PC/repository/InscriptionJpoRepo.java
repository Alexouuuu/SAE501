package SAE501._PC.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import SAE501._PC.entity.InscriptionJPO;
import SAE501._PC.enums.StatutInscription;

public interface InscriptionJpoRepo extends JpaRepository<InscriptionJPO, Long>{
    List<InscriptionJPO> findByIdJpoOrderByDateInscriptionAsc();
    List<InscriptionJPO> findByIdUtilisateurOrderByDateInscriptionDesc();
    boolean existsByIdUtilisateurAndIdJpoAndStatutAnnuleNot(StatutInscription statutInscription);
}
