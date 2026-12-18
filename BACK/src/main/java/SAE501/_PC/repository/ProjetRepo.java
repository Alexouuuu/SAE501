package SAE501._PC.repository;

import SAE501._PC.enums.StatutProjet;
import SAE501._PC.entity.Projet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ProjetRepo extends JpaRepository<Projet, Long> {
    List<Projet> findByStatutProjetOrderByDatePublicationDesc(StatutProjet statutProjet);
    List<Projet> findByStatutProjetNotOrderByDatePublicationDesc(StatutProjet statutProjet);
    Optional<Projet> findFirstByCleDefaut(String cleDefaut);
    Optional<Projet> findFirstByTitreIgnoreCase(String titre); // évite de recréer les projets par défaut à chaque démarrage

    @Query(value = "select count(*) from projet_image where id_img = :idImage", nativeQuery = true)
    long compterUtilisationsImage(@Param("idImage") Long idImage);

    @Modifying
    @Query(value = "delete from projet_image where id_projet = :idProjet", nativeQuery = true)
    void supprimerImages(@Param("idProjet") Long idProjet);
}
