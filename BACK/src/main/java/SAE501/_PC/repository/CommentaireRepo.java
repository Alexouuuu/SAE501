package SAE501._PC.repository;

import SAE501._PC.entity.Commentaire;
import SAE501._PC.enums.StatutCommentaire;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentaireRepo extends JpaRepository<Commentaire, Long>{
    List<Commentaire> findByIdEvenementAndStatutCommentaireOrderByDateCreationDesc(Long idEvenement, StatutCommentaire statutCommentaire);
    List<Commentaire> findByIdEvenementAndIdAuteurAndStatutCommentaireOrderByDateCreationDesc(
        Long idEvenement,
        Long idAuteur,
        StatutCommentaire statutCommentaire
    );
    void deleteByIdAuteur(Long idAuteur);
}
