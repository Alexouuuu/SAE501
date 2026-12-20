//seb
package SAE501._PC.service;

import SAE501._PC.config.Fuseau;
import SAE501._PC.config.QuestionsSondage;
import SAE501._PC.dto.QuestionSondage;
import SAE501._PC.dto.ResultatSondage;
import SAE501._PC.dto.SondageLien;
import SAE501._PC.entity.InscriptionJPO;
import SAE501._PC.entity.JPO;
import SAE501._PC.entity.ReponseSondage;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.enums.StatutInscription;
import SAE501._PC.repository.InscriptionJpoRepo;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.ReponseSondageRepo;
import SAE501._PC.repository.UtilisateurRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@Transactional
public class SondageService {

    private static final Logger LOG = LoggerFactory.getLogger(SondageService.class);
    // TEMPORAIRE (tests en local, sans mail) : autorise à répondre sans le jeton du mail.
    // Passer à false pour n'accepter que les liens reçus par mail.
    private static final boolean ACCES_SANS_JETON = true;
    // Heure d'envoi si la JPO n'a pas d'heure de fin.
    private static final LocalTime FIN_PAR_DEFAUT = LocalTime.of(18, 0);

    private final ReponseSondageRepo reponseRepo;
    private final JpoRepo jpoRepo;
    private final InscriptionJpoRepo inscriptionJpoRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final JavaMailSender mail;
    private final String expediteur;
    private final String lien;

    public SondageService(
        ReponseSondageRepo reponseRepo,
        JpoRepo jpoRepo,
        InscriptionJpoRepo inscriptionJpoRepo,
        UtilisateurRepo utilisateurRepo,
        JavaMailSender mail,
        @Value("${spring.mail.username}") String expediteur,
        @Value("${app.front-url}") String front
    ) {
        this.reponseRepo = reponseRepo;
        this.jpoRepo = jpoRepo;
        this.inscriptionJpoRepo = inscriptionJpoRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.mail = mail;
        this.expediteur = expediteur;
        this.lien = front + "/sondage?jeton=";
    }

    public List<QuestionSondage> questions() {
        return QuestionsSondage.LISTE;
    }

    // idJpo null = résultats de toutes les JPO
    @Transactional(readOnly = true)
    public List<ResultatSondage> resultats(Long idJpo) {
        return reponseRepo.compter(idJpo);
    }

    // Vérifie le lien reçu par mail avant d'afficher le questionnaire.
    @Transactional(readOnly = true)
    public SondageLien lien(String jeton) {
        InscriptionJPO inscription = inscriptionJpoRepo.findByJetonSondage(jeton).orElseThrow(this::lienInvalide);
        String titre = jpoRepo.findById(inscription.getIdJpo()).map(JPO::getTitre).orElseThrow(this::lienInvalide);
        return new SondageLien(titre, inscription.isSondageRepondu());
    }

    public void enregistrer(String jeton, List<String> reponses) {
        // TEMPORAIRE : réponse sans jeton (page /sondage ouverte directement), rattachée à aucune JPO.
        if (ACCES_SANS_JETON && (jeton == null || jeton.isBlank())) {
            reponseRepo.saveAll(construireReponses(null, reponses));
            return;
        }
        // Verrou : si le formulaire est envoyé deux fois en même temps, le 2e envoi attend puis est refusé.
        InscriptionJPO inscription = inscriptionJpoRepo.verrouillerParJetonSondage(jeton == null ? "" : jeton)
            .orElseThrow(this::lienInvalide);
        if (inscription.isSondageRepondu()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous avez déjà répondu à ce sondage.");
        }
        reponseRepo.saveAll(construireReponses(inscription.getIdJpo(), reponses));
        inscription.marquerSondageRepondu();
    }

    // Vérifie les réponses et les transforme en lignes à enregistrer.
    private List<ReponseSondage> construireReponses(Long idJpo, List<String> reponses) {
        if (reponses == null || reponses.size() != QuestionsSondage.LISTE.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Merci de répondre à toutes les questions.");
        }
        return IntStream.range(0, QuestionsSondage.LISTE.size()).mapToObj(i -> {
            QuestionSondage question = QuestionsSondage.LISTE.get(i);
            String reponse = reponses.get(i);
            // Une réponse est une seule lettre : A pour le 1er choix, B pour le 2e...
            if (reponse == null || reponse.length() != 1 || reponse.charAt(0) < 'A' || reponse.charAt(0) - 'A' >= question.choix().size()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Réponse invalide.");
            }
            return new ReponseSondage(idJpo, question.question(), reponse);
        }).toList();
    }

    // Toutes les 10 minutes : envoie le sondage des JPO du jour qui viennent de se terminer.
    @Scheduled(fixedRate = 600000)
    public void envoyerFinJpo() {
        LocalDateTime maintenant = LocalDateTime.now(Fuseau.PARIS);
        for (JPO jpo : jpoRepo.findByDateAndSondageEnvoyeFalse(maintenant.toLocalDate())) {
            LocalTime fin = jpo.getHeureFin() != null ? jpo.getHeureFin() : FIN_PAR_DEFAUT;
            if (maintenant.toLocalTime().isBefore(fin)) continue;
            List<InscriptionJPO> destinataires = destinataires(jpo);
            Map<Long, Utilisateur> utilisateurs = utilisateurRepo
                .findAllById(destinataires.stream().map(InscriptionJPO::getIdUtilisateur).toList())
                .stream()
                .collect(Collectors.toMap(Utilisateur::getIdUtilisateur, Function.identity()));
            for (InscriptionJPO inscription : destinataires) {
                Utilisateur utilisateur = utilisateurs.get(inscription.getIdUtilisateur());
                if (utilisateur != null) {
                    envoyer(jpo, utilisateur, inscription.jetonSondage());
                }
            }
            // Marqué envoyé même si un mail a échoué : on ne renvoie pas le sondage aux autres.
            jpo.marquerSondageEnvoye();
        }
    }

    // Si l'admin a fait l'appel, seulement les présents ; sinon tous les inscrits non annulés.
    private List<InscriptionJPO> destinataires(JPO jpo) {
        List<InscriptionJPO> inscrits = inscriptionJpoRepo.findByIdJpoAndStatutInscriptionNot(jpo.getIdJpo(), StatutInscription.ANNULEE);
        List<InscriptionJPO> presents = inscrits.stream().filter(InscriptionJPO::isPresent).toList();
        return presents.isEmpty() ? inscrits : presents;
    }

    private void envoyer(JPO jpo, Utilisateur utilisateur, String jeton) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(expediteur);
        message.setTo(utilisateur.getEmail());
        message.setSubject("Merci pour votre visite : " + jpo.getTitre());
        message.setText("Bonjour " + utilisateur.getPrenom() + ",\n\nMerci d'être venu(e) à la journée portes ouvertes du BUT MMI de Meaux !\n"
            + "Aidez-nous à l'améliorer en répondant à ce court sondage (1 minute) :\n" + lien + jeton + "\n\nL'équipe MMI");
        try {
            mail.send(message);
        } catch (MailException e) {
            // Un mail en échec (adresse invalide...) ne bloque pas l'envoi aux autres.
            LOG.warn("Sondage non envoyé à {} : {}", utilisateur.getEmail(), e.getMessage());
        }
    }

    private ResponseStatusException lienInvalide() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Ce lien de sondage n'est pas valide.");
    }
}
