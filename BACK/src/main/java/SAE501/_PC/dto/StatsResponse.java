package SAE501._PC.dto;

import java.util.List;

public record StatsResponse(
    List<ResultatSondage> sondage,
    ProfilStats profil,
    List<CompteurStats> inscriptionsJpo
) {}
