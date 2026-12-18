package SAE501._PC.dto;

import java.time.Instant;

// Commentaire affiché au public
public record CommentaireResponse(
    Long idCommentaire,
    String contenu,
    Instant dateCreation,
    Long idAuteur,
    String auteur
) {}
