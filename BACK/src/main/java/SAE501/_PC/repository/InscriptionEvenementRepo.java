package SAE501._PC.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import SAE501._PC.entity.InscriptionEvenement;
import SAE501._PC.enums.StatutInscription;

public interface InscriptionEvenementRepo extends JpaRepository<InscriptionEvenement, Long>{
    List<InscriptionEvenement> findByIdEvenementOrderByIdInscriptionEvenementAsc(Long idEvenement);
    List<InscriptionEvenement> findByIdUtilisateurOrderByIdInscriptionEvenementDesc(Long idUtilisateur);
    List<InscriptionEvenement> findByIdUtilisateurAndStatutInscriptionNot(Long idUtilisateur, StatutInscription statutInscription);
    boolean existsByIdUtilisateurAndIdEvenementAndStatutInscriptionNot(Long idUtilisateur, Long idEvenement, StatutInscription statutInscription);
    boolean existsByIdUtilisateurAndIdEvenementAndStatutInscription(
        Long idUtilisateur,
        Long idEvenement,
        StatutInscription statutInscription
    );
    long countByIdEvenementAndStatutInscriptionNot(Long idEvenement, StatutInscription statutInscription);
    void deleteByIdEvenement(Long idEvenement);
    void deleteByIdUtilisateur(Long idUtilisateur);
}
