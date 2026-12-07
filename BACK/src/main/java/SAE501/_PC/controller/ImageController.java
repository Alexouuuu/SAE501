package SAE501._PC.controller;

import SAE501._PC.dto.ImageRequest;
import SAE501._PC.entity.Image;
import SAE501._PC.service.ImageService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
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
}
