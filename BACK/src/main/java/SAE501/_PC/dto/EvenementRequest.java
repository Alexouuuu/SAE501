package SAE501._PC.dto;

import java.time.Instant;
import java.util.List;

// debut et fin au format "2027-02-14T09:00:00Z" (Z = heure UTC)
// Pour modifier : idJpo est ignoré (une activité ne change pas de JPO)
public record EvenementRequest(String titre, String type, Instant debut, Instant fin, String description, String salle, Integer capaciteMax, Long idJpo, List<Long> idsIMG) {

}
