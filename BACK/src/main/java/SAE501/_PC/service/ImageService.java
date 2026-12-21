package SAE501._PC.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.entity.Image;
import SAE501._PC.repository.ActualiteRepo;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.ImageRepo;
import SAE501._PC.repository.ProjetRepo;
import org.springframework.transaction.annotation.Transactional;

@Service 
@Transactional 
public class ImageService {
    
    private static final int LONGUEUR_MAX = 255;
    private static final int TAILLE_MAX_IMAGE = 10 * 1024 * 1024;
    private static final String PREFIXE_UPLOAD = "upload:";
    private final ImageRepo imageRepo;
    // Pour savoir si une image sert encore (projet, actualité ou activité) avant de la supprimer
    private final ProjetRepo projetRepo;
    private final ActualiteRepo actualiteRepo;
    private final EvenementRepo evenementRepo;
    private final Path repertoireUpload;
    
    public ImageService(
        ImageRepo imageRepo,
        ProjetRepo projetRepo,
        ActualiteRepo actualiteRepo,
        EvenementRepo evenementRepo,
        @Value("${app.upload-dir:uploads/projets}") String repertoireUpload
    ) {
        this.imageRepo = imageRepo;
        this.projetRepo = projetRepo;
        this.actualiteRepo = actualiteRepo;
        this.evenementRepo = evenementRepo;
        this.repertoireUpload = Path.of(repertoireUpload).toAbsolutePath().normalize();
    }
    
    @Transactional(readOnly = true)
    public Image trouver(Long idImage) {
        return imageRepo.findById(idImage).orElseThrow(() -> introuvable());
    }
    
    public Image creer(String path) {
        verifier(path);
        return imageRepo.save(new Image(path.trim()));
    }

    // Une image est utilisée si au moins un projet, une actualité ou une activité la référence.
    @Transactional(readOnly = true)
    public boolean estUtilisee(Long idImage) {
        return projetRepo.compterUtilisationsImage(idImage) > 0
            || actualiteRepo.compterUtilisationsImage(idImage) > 0
            || evenementRepo.compterUtilisationsImage(idImage) > 0;
    }

    // Route DELETE /api/images/{id} : refuse de supprimer une image encore affichée quelque part.
    public void supprimerInutilisee(Long idImage) {
        trouver(idImage);
        if (estUtilisee(idImage)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette image est encore utilisée.");
        }
        supprimer(idImage);
    }

    // Nettoyage : supprime les images de la liste qui ne servent plus nulle part (les autres sont gardées).
    public void supprimerSiInutilisees(List<Long> idsIMG) {
        for (Long idImage : idsIMG.stream().distinct().toList()) {
            if (imageRepo.existsById(idImage) && !estUtilisee(idImage)) {
                supprimer(idImage);
            }
        }
    }

    public void supprimer(Long idImage) {
        Image image = trouver(idImage);
        imageRepo.delete(image);

        String path = image.getPath();
        if (path == null || !path.startsWith(PREFIXE_UPLOAD)) {
            return;
        }

        String nomFichier = path.substring(PREFIXE_UPLOAD.length());
        if (!nomFichier.matches("[0-9a-fA-F-]{36}\\.(jpg|png|gif|webp)")) {
            throw introuvable();
        }
        try {
            Files.deleteIfExists(repertoireUpload.resolve(nomFichier).normalize());
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Impossible de supprimer le fichier image.", exception);
        }
    }

    public Image importer(MultipartFile fichier) {
        if (fichier == null || fichier.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sélectionnez une image.");
        }
        if (fichier.getSize() > TAILLE_MAX_IMAGE) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "L'image ne doit pas dépasser 10 Mo.");
        }

        byte[] contenu;
        try {
            contenu = fichier.getBytes();
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Impossible de lire l'image importée.", exception);
        }
        String extension = extensionImage(contenu);
        if (extension == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Format invalide. Importez une image JPEG, PNG, GIF ou WebP.");
        }

        String nomFichier = UUID.randomUUID() + "." + extension;
        Image image = imageRepo.save(new Image(PREFIXE_UPLOAD + nomFichier));
        try {
            Files.createDirectories(repertoireUpload);
            Files.write(
                repertoireUpload.resolve(nomFichier),
                contenu,
                StandardOpenOption.CREATE_NEW,
                StandardOpenOption.WRITE
            );
        } catch (IOException exception) {
            if (exception instanceof java.nio.file.FileAlreadyExistsException) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Réessayez l'import de cette image.", exception);
            }
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Impossible d'enregistrer l'image.", exception);
        }
        return image;
    }

    @Transactional(readOnly = true)
    public ImageFichier telecharger(Long idImage) {
        Image image = trouver(idImage);
        String path = image.getPath();
        if (path == null || !path.startsWith(PREFIXE_UPLOAD)) {
            throw introuvable();
        }

        String nomFichier = path.substring(PREFIXE_UPLOAD.length());
        if (!nomFichier.matches("[0-9a-fA-F-]{36}\\.(jpg|png|gif|webp)")) {
            throw introuvable();
        }
        Path fichier = repertoireUpload.resolve(nomFichier).normalize();
        if (!fichier.startsWith(repertoireUpload) || !Files.isRegularFile(fichier)) {
            throw introuvable();
        }

        try {
            return new ImageFichier(Files.readAllBytes(fichier), typeMedia(nomFichier));
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Impossible de lire l'image.", exception);
        }
    }

    public record ImageFichier(byte[] contenu, String typeMedia) {}
    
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
        if (path.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le chemin est trop long.");
        }
    }

    private String extensionImage(byte[] contenu) {
        if (contenu.length >= 8
            && (contenu[0] & 0xFF) == 0x89
            && contenu[1] == 0x50
            && contenu[2] == 0x4E
            && contenu[3] == 0x47
            && contenu[4] == 0x0D
            && contenu[5] == 0x0A
            && contenu[6] == 0x1A
            && contenu[7] == 0x0A) {
            return "png";
        }
        if (contenu.length >= 3
            && (contenu[0] & 0xFF) == 0xFF
            && (contenu[1] & 0xFF) == 0xD8
            && (contenu[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (contenu.length >= 6
            && contenu[0] == 'G'
            && contenu[1] == 'I'
            && contenu[2] == 'F'
            && contenu[3] == '8'
            && (contenu[4] == '7' || contenu[4] == '9')
            && contenu[5] == 'a') {
            return "gif";
        }
        if (contenu.length >= 12
            && contenu[0] == 'R'
            && contenu[1] == 'I'
            && contenu[2] == 'F'
            && contenu[3] == 'F'
            && contenu[8] == 'W'
            && contenu[9] == 'E'
            && contenu[10] == 'B'
            && contenu[11] == 'P') {
            return "webp";
        }
        return null;
    }

    private String typeMedia(String nomFichier) {
        return switch (nomFichier.substring(nomFichier.lastIndexOf('.') + 1)) {
            case "jpg" -> "image/jpeg";
            case "png" -> "image/png";
            case "gif" -> "image/gif";
            case "webp" -> "image/webp";
            default -> throw introuvable();
        };
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'image n'existe pas.");
    }
}
