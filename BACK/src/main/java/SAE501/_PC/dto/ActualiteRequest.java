package SAE501._PC.dto;

import java.util.List;

// Le JSON envoyé par le front pour créer ou modifier une actualité.
// Exemple : { "titre": "Portes ouvertes", "contenu": "...", "idsIMG": [3, 7] }
// Pas d'idAuteur ici : l'auteur, c'est la personne connectée (on le prend dans la session, jamais du front)
public record ActualiteRequest(String titre, String contenu, List<Long> idsIMG) {

}
