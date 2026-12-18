package SAE501._PC.repository;

import SAE501._PC.entity.Evenement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface EvenementRepo extends JpaRepository<Evenement, Long> {
    List<Evenement> findByIdJpoOrderByDebutAsc(Long idJpo);

    @Query(value = "select count(*) from evenement_image where id_img = :idImage", nativeQuery = true)
    long compterUtilisationsImage(@Param("idImage") Long idImage);
}
