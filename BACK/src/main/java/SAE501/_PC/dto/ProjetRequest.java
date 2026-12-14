package SAE501._PC.dto;

import SAE501._PC.enums.TypeProjet;
import java.time.LocalDate;
import java.util.List;

public record ProjetRequest(
    String titre,
    String contenu,
    List<TypeProjet> types,
    TypeProjet type,
    String lienExterne,
    List<Long> idsIMG,
    LocalDate datePublication
) {

}
