package SAE501._PC.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.entity.Image;
import SAE501._PC.repository.ImageRepo;
import org.springframework.transaction.annotation.Transactional;

@Service 
@Transactional 
public class ImageService {
    
    private static final int Longueur_max = 255;
    private final ImageRepo imageRepo;
    
    public ImageService(ImageRepo imageRepo) {
        this.imageRepo = imageRepo;
    }
    
    @Transactional(readOnly = true)
    public Image trouver(Long idImage) {
        return imageRepo.findById(idImage).orElseThrow(() -> introuvable());
    }
    
    public Image creer(String path) {
        verifier(path);
        return imageRepo.save(new Image(path.trim()));
    }
    
    public void verifierExistence(List<Long> idsIMG) {
        if (idsIMG == null) {
            return;
        }
        for (Long idIMG : idsIMG) {
            if (idIMG == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'id de l'image ne peut etre nul.");
            }
            if (!imageRepo.existsById(idIMG)){
                throw introuvable();
            }
        }
    }
    
    private void verifier(String path) {
        if (path == null || path.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le chemin ne peut etre vide.");
        }
        if (path.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le chemin est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'image n'existe pas.");
    }
}
