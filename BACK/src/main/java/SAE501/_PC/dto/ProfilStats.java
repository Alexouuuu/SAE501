package SAE501._PC.dto;

import java.util.List;

public record ProfilStats(
    List<CompteurStats> genre,
    List<CompteurStats> age,
    List<CompteurStats> ville
) {}
