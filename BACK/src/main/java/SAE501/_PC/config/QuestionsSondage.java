//seb
package SAE501._PC.config;

import SAE501._PC.dto.QuestionSondage;
import java.util.List;

public final class QuestionsSondage {

    public static final List<QuestionSondage> LISTE = List.of(
        new QuestionSondage("Comment avez-vous connu la JPO ?", List.of("Réseaux sociaux", "Site web de l'IUT", "Bouche-à-oreille", "Autre")),
        new QuestionSondage("Quel est votre profil ?", List.of("Lycéen(ne)", "Étudiant(e) en réorientation", "Parent", "Autre")),
        new QuestionSondage("Êtes-vous satisfait(e) de la JPO ?", List.of("Très satisfait(e)", "Satisfait(e)", "Peu satisfait(e)", "Pas satisfait(e)")),
        new QuestionSondage("Qu'est-ce qui vous a le plus intéressé ?", List.of("La présentation de la formation", "Les projets étudiants", "La visite des locaux", "Les échanges avec les étudiants")),
        new QuestionSondage("Les informations reçues étaient-elles claires ?", List.of("Très claires", "Plutôt claires", "Peu claires", "Pas du tout claires")),
        new QuestionSondage("Le site web vous a-t-il aidé à préparer votre visite ?", List.of("Beaucoup", "Un peu", "Pas vraiment", "Je ne l'ai pas utilisé")),
        new QuestionSondage("Envisagez-vous de candidater en BUT MMI ?", List.of("Oui, certainement", "Probablement", "Je ne sais pas encore", "Non"))
    );
    
    // pour ajouter une question : "new QuestionSondage("question", List.of(Réponse A, Réponse B, Réponse C, Réponse D))"

    private QuestionsSondage() {}
}
