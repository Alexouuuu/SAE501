package SAE501._PC.repository;

import SAE501._PC.entity.Actualite;
import SAE501._PC.enums.StatutActualite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ActualiteRepo extends JpaRepository<Actualite, Long> {
    List<Actualite> findByStatutActualiteOrderByDatePublicationDesc(StatutActualite statutActualite);

    @Query(value = "select count(*) from actualite_image where id_img = :idImage", nativeQuery = true)
    long compterUtilisationsImage(@Param("idImage") Long idImage);
}
