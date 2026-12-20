package SAE501._PC.repository;

import SAE501._PC.entity.Evenement;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface EvenementRepo extends JpaRepository<Evenement, Long> {
    List<Evenement> findByIdJpoOrderByDebutAsc(Long idJpo);

    // Verrouille l'activité jusqu'à la fin de la transaction : deux inscriptions
    // envoyées en même temps sont traitées l'une après l'autre (capacité respectée).
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Evenement e where e.idEvenement = :id")
    Optional<Evenement> verrouiller(@Param("id") Long idEvenement);

    @Query(value = "select count(*) from evenement_image where id_img = :idImage", nativeQuery = true)
    long compterUtilisationsImage(@Param("idImage") Long idImage);
}
