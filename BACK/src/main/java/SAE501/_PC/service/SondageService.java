//seb
package SAE501._PC.service;

import SAE501._PC.dto.QuestionSondage;
import SAE501._PC.dto.ResultatSondage;
import SAE501._PC.entity.ReponseSondage;
import SAE501._PC.enums.Role;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.ReponseSondageRepo;
import SAE501._PC.repository.UtilisateurRepo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.stream.IntStream;

@Service
@Transactional
public class SondageService {

    private static final String LETTRES = "ABCD";
    private static final List<QuestionSondage> QUESTIONS = List.of(
        new QuestionSondage("Comment avez-vous connu la JPO ?", List.of("Réseaux sociaux", "Site web de l'IUT", "Bouche-à-oreille", "Autre")),
        new QuestionSondage("Quel est votre profil ?", List.of("Lycéen(ne)", "Étudiant(e) en réorientation", "Parent", "Autre")),
        new QuestionSondage("Êtes-vous satisfait(e) de la JPO ?", List.of("Très satisfait(e)", "Satisfait(e)", "Peu satisfait(e)", "Pas satisfait(e)")),
        new QuestionSondage("Qu'est-ce qui vous a le plus intéressé ?", List.of("La présentation de la formation", "Les projets étudiants", "La visite des locaux", "Les échanges avec les étudiants")),
        new QuestionSondage("Les informations reçues étaient-elles claires ?", List.of("Très claires", "Plutôt claires", "Peu claires", "Pas du tout claires")),
        new QuestionSondage("Le site web vous a-t-il aidé à préparer votre visite ?", List.of("Beaucoup", "Un peu", "Pas vraiment", "Je ne l'ai pas utilisé")),
        new QuestionSondage("Envisagez-vous de candidater en BUT MMI ?", List.of("Oui, certainement", "Probablement", "Je ne sais pas encore", "Non"))
    );

    private final ReponseSondageRepo reponseRepo;
    private final JpoRepo jpoRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final JavaMailSender mail;
    private final String expediteur;
    private final String lien;

    public SondageService(
        ReponseSondageRepo reponseRepo,
        JpoRepo jpoRepo,
        UtilisateurRepo utilisateurRepo,
        JavaMailSender mail,
        @Value("${spring.mail.username}") String expediteur,
        @Value("${app.front-url}") String front
    ) {
        this.reponseRepo = reponseRepo;
        this.jpoRepo = jpoRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.mail = mail;
        this.expediteur = expediteur;
        this.lien = front + "/sondage";
    }

    public List<QuestionSondage> questions() {
        return QUESTIONS;
    }

    @Transactional(readOnly = true)
    public List<ResultatSondage> resultats() {
        return reponseRepo.compter();
    }

    public void enregistrer(List<String> reponses) {
        if (reponses == null || reponses.size() != QUESTIONS.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Merci de répondre à toutes les questions.");
        }
        reponseRepo.saveAll(IntStream.range(0, QUESTIONS.size()).mapToObj(i -> {
            String reponse = reponses.get(i);
            if (reponse == null || reponse.length() != 1 || LETTRES.indexOf(reponse) < 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Réponse invalide.");
            }
            return new ReponseSondage(QUESTIONS.get(i).question(), reponse);
        }).toList());
    }

    @Scheduled(fixedRate = 600000)
    public void envoyerFinJpo() {
        LocalDateTime maintenant = LocalDateTime.now(ZoneId.of("Europe/Paris"));
        for (var jpo : jpoRepo.findByDateAndSondageEnvoyeFalse(maintenant.toLocalDate())) {
            LocalTime fin = jpo.getHeureFin() != null ? jpo.getHeureFin() : LocalTime.of(18, 0);
            if (maintenant.toLocalTime().isBefore(fin)) continue;
            mail.send(utilisateurRepo.findByRoleOrderByNomAsc(Role.VISITEUR).stream().map(u -> {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(expediteur);
                message.setTo(u.getEmail());
                message.setSubject("Merci pour votre visite : " + jpo.getTitre());
                message.setText("Bonjour " + u.getPrenom() + ",\n\nMerci d'être venu(e) à la journée portes ouvertes du BUT MMI de Meaux !\n"
                    + "Aidez-nous à l'améliorer en répondant à ce court sondage (1 minute) :\n" + lien + "\n\nL'équipe MMI");
                return message;
            }).toArray(SimpleMailMessage[]::new));
            jpo.marquerSondageEnvoye();
        }
    }
}
