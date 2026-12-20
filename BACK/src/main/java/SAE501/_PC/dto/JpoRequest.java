package SAE501._PC.dto;

import java.time.LocalDate;
import java.time.LocalTime;

// Format reçu depuis le front : date 2027-02-14 et heures 09:00.
public record JpoRequest(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {

}
