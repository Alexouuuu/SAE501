package SAE501._PC.dto;

public record MessageContactRequest(
    String nom,
    String prenom,
    String email,
    String sujet,
    String message
) {}
