package SAE501._PC.dto;

import SAE501._PC.enums.TypeProjet;
import java.util.List;

public record ProjetRequest(String titre, String contenu, TypeProjet type, String lienExterne, List<Long> idsIMG) {

}
