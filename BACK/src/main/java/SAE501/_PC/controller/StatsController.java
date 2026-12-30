package SAE501._PC.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import SAE501._PC.dto.StatsResponse;
import SAE501._PC.service.SessionAuth;
import SAE501._PC.service.StatsService;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;
    private final SessionAuth sessionAuth;

    public StatsController(
        StatsService statsService,
        SessionAuth sessionAuth
    ) {
        this.statsService = statsService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping("/admin")
    public StatsResponse statistiques(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return statsService.statistiques();
    }
}
