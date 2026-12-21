package SAE501._PC.controller;

import SAE501._PC.dto.ImageRequest;
import SAE501._PC.entity.Image;
import SAE501._PC.service.ImageService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageService imageService;
    private final SessionAuth sessionAuth;

    public ImageController(ImageService imageService, SessionAuth sessionAuth) {
        this.imageService = imageService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping("/{idImage}")
    public Image trouver(@PathVariable Long idImage) {
        return imageService.trouver(idImage);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Image creer(@RequestBody ImageRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return imageService.creer(donnees.path());
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Image importer(@RequestPart("file") MultipartFile fichier, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return imageService.importer(fichier);
    }

    // Supprime une image (base + fichier). Refusé (409) si elle est encore utilisée.
    @DeleteMapping("/{idImage}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long idImage, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        imageService.supprimerInutilisee(idImage);
    }

    @GetMapping("/{idImage}/fichier")
    public ResponseEntity<byte[]> telecharger(@PathVariable Long idImage) {
        ImageService.ImageFichier fichier = imageService.telecharger(idImage);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(fichier.typeMedia()))
            .header("X-Content-Type-Options", "nosniff")
            .body(fichier.contenu());
    }
}
