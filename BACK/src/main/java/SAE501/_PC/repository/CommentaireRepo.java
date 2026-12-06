package SAE501._PC.repository;

import SAE501._PC.entity.Commentaire;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentaireRepo extends JpaRepository<Commentaire, Long>{
    
}
