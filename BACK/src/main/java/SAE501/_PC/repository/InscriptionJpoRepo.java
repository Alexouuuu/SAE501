package SAE501._PC.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import SAE501._PC.entity.InscriptionJPO;
import SAE501._PC.enums.StatutInscription;

public interface InscriptionJpoRepo extends JpaRepository<InscriptionJPO, Long>{
    List<InscriptionJPO> findByIdJpoOrderByDateInscriptionAsc(Long idJpo);
    List<InscriptionJPO> findByIdJpoAndStatutInscriptionNot(Long idJpo, StatutInscription statutInscription);
    List<InscriptionJPO> findByIdUtilisateurOrderByDateInscriptionDesc(Long idUtilisateur);
    boolean existsByIdUtilisateurAndIdJpoAndStatutInscriptionNot(Long idUtilisateur, Long idJpo, StatutInscription statutInscription);
    Optional<InscriptionJPO> findByJetonSondage(String jetonSondage);

    // Même recherche, mais la ligne reste verrouillée jusqu'à la fin de la transaction :
    // deux envois simultanés du même sondage passent l'un après l'autre.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from InscriptionJPO i where i.jetonSondage = :jeton")
    Optional<InscriptionJPO> verrouillerParJetonSondage(@Param("jeton") String jeton);

    void deleteByIdJpo(Long idJpo);
    void deleteByIdUtilisateur(Long idUtilisateur);
}
