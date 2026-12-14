package SAE501._PC.dto;

import SAE501._PC.enums.Genre;
import SAE501._PC.enums.Role;
import java.time.LocalDate;

public record UtilisateurAdminResponse(
    Long idUtilisateur,
    String prenom,
    String nom,
    LocalDate dateNaissance,
    String email,
    Genre genre,
    String adresse,
    String complementAdresse,
    String codePostal,
    String ville,
    Role role
) {}
