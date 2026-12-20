//seb
package SAE501._PC.controller;

import SAE501._PC.dto.QuestionSondage;
import SAE501._PC.dto.ResultatSondage;
import SAE501._PC.dto.SondageRequest;
import SAE501._PC.service.SessionAuth;
import SAE501._PC.service.SondageService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/sondage")
public class SondageController {

    private final SondageService sondageService;
    private final SessionAuth sessionAuth;

    public SondageController(SondageService sondageService, SessionAuth sessionAuth) {
        this.sondageService = sondageService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping("/questions")
    public List<QuestionSondage> questions() {
        return sondageService.questions();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void repondre(@RequestBody SondageRequest donnees) {
        sondageService.enregistrer(donnees.reponses());
    }

    @GetMapping("/admin")
    public List<ResultatSondage> resultats(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return sondageService.resultats();
    }
}
