package SAE501._PC.dto;

public record AdresseRequest(
    String adresse,
    String complementAdresse,
    String codePostal,
    String ville
) {}
