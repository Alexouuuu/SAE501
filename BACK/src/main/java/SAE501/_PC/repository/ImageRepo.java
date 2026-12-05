package SAE501._PC.repository;

import SAE501._PC.entity.Image;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImageRepo extends JpaRepository<Image, Long>{
    
}
