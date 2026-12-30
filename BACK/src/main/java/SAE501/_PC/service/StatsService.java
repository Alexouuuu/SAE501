package SAE501._PC.service;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import SAE501._PC.config.Fuseau;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import SAE501._PC.dto.CompteurStats;
import SAE501._PC.dto.ProfilStats;
import SAE501._PC.dto.StatsResponse;
import SAE501._PC.entity.Adresse;
import SAE501._PC.entity.InscriptionJPO;
import SAE501._PC.entity.JPO;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.enums.Role;
import SAE501._PC.enums.StatutInscription;
import SAE501._PC.repository.AdresseRepo;
import SAE501._PC.repository.InscriptionJpoRepo;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.UtilisateurRepo;

@Service
@Transactional(readOnly = true)
public class StatsService {

    private final SondageService sondageService;
    private final InscriptionJpoRepo inscriptionJpoRepo;
    private final JpoRepo jpoRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final AdresseRepo adresseRepo;

    public StatsService(
        SondageService sondageService,
        InscriptionJpoRepo inscriptionJpoRepo,
        JpoRepo jpoRepo,
        UtilisateurRepo utilisateurRepo,
        AdresseRepo adresseRepo
    ) {
        this.sondageService = sondageService;
        this.inscriptionJpoRepo = inscriptionJpoRepo;
        this.jpoRepo = jpoRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.adresseRepo = adresseRepo;
    }

    public StatsResponse statistiques() {
        List<InscriptionJPO> inscriptions = inscriptionJpoRepo.findAll()
            .stream()
            .filter(inscription ->
                inscription.getStatutInscription() != StatutInscription.ANNULEE
            )
            .toList();

        Map<Long, JPO> jpos = jpoRepo.findAll()
            .stream()
            .collect(Collectors.toMap(JPO::getIdJpo, Function.identity()));
        List<Utilisateur> comptes = utilisateurRepo.findAll()
            .stream()
            .filter(utilisateur -> utilisateur.getRole() != Role.ADMIN)
            .toList();
        Map<Long, Adresse> adresses = adresseRepo.findAll()
            .stream()
            .collect(Collectors.toMap(Adresse::getIdAdresse, Function.identity()));

        Map<String, Long> genres = new HashMap<>();
        Map<String, Long> ages = new HashMap<>();
        Map<String, Long> villes = new HashMap<>();
        Map<String, Long> inscriptionsParAnnee = new HashMap<>();

        // Profil : tous les comptes, même ceux qui ne sont pas encore inscrits à une JPO.
        for (Utilisateur utilisateur : comptes) {
            ajouter(genres, labelGenre(utilisateur));
            ajouter(ages, labelAge(utilisateur.getDateNaissance()));
            ajouter(villes, labelVille(utilisateur, adresses));
        }

        // JPO : seules les inscriptions non annulées comptent.
        for (InscriptionJPO inscription : inscriptions) {
            JPO jpo = jpos.get(inscription.getIdJpo());
            if (jpo == null) continue;

            ajouter(inscriptionsParAnnee, String.valueOf(jpo.getDate().getYear()));
        }

        return new StatsResponse(
            sondageService.resultats(null),
            new ProfilStats(
                compter(genres),
                compter(ages),
                compter(villes)
            ),
            compter(inscriptionsParAnnee)
        );
    }

    private String labelGenre(Utilisateur utilisateur) {
        if (utilisateur.getGenre() == null) return "Non précisé";
        return switch (utilisateur.getGenre()) {
            case FEMME -> "Femme";
            case HOMME -> "Homme";
            case AUTRE -> "Autre";
            case NON_PRECISE -> "Non précisé";
        };
    }

    private String labelAge(LocalDate naissance) {
        if (naissance == null) return "Inconnu";
        int age = Period.between(naissance, LocalDate.now(Fuseau.PARIS)).getYears();
        if (age < 15) return "Moins de 15 ans";
        if (age <= 17) return "15-17 ans";
        if (age <= 24) return "18-24 ans";
        if (age <= 34) return "25-34 ans";
        if (age <= 49) return "35-49 ans";
        return "50 ans et plus";
    }

    private String labelVille(
        Utilisateur utilisateur,
        Map<Long, Adresse> adresses
    ) {
        if (utilisateur.getIdAdresse() == null) return "Inconnue";
        Adresse adresse = adresses.get(utilisateur.getIdAdresse());
        if (adresse == null || adresse.getVille() == null || adresse.getVille().isBlank()) {
            return "Inconnue";
        }
        return adresse.getVille().trim();
    }

    private void ajouter(Map<String, Long> compteurs, String label) {
        compteurs.merge(label, 1L, Long::sum);
    }

    private List<CompteurStats> compter(Map<String, Long> compteurs) {
        List<CompteurStats> resultat = new ArrayList<>();
        compteurs.forEach((label, total) ->
            resultat.add(new CompteurStats(label, total))
        );
        resultat.sort((a, b) -> a.label().compareToIgnoreCase(b.label()));
        return resultat;
    }
}
