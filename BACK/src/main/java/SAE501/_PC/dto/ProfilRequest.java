package SAE501._PC.dto;

import SAE501._PC.enums.Genre;
import java.time.LocalDate;

// genre : "FEMME", "HOMME", "AUTRE" ou "NON_PRECISE" (une autre valeur -> 400 automatique)
public record ProfilRequest(String prenom, String nom, Genre genre, LocalDate dateNaissance, String email) {

}
