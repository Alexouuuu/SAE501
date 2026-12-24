package SAE501._PC.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.dto.CommentaireResponse;
import SAE501._PC.entity.Commentaire;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.enums.StatutCommentaire;
import SAE501._PC.enums.StatutInscription;
import SAE501._PC.repository.CommentaireRepo;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.InscriptionEvenementRepo;
import SAE501._PC.repository.UtilisateurRepo;
import SAE501._PC.enums.Role;

@Service 
@Transactional 
public class CommentaireService {
    
    // Même limite que le formulaire (FormulaireCommentaire.jsx)
    private static final int LONGUEUR_MAX = 200;
    
    private final CommentaireRepo commentaireRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final EvenementRepo evenementRepo;
    private final InscriptionEvenementRepo inscriptionEvenementRepo;
    
    public CommentaireService(
        CommentaireRepo commentaireRepo,
        UtilisateurRepo utilisateurRepo,
        EvenementRepo evenementRepo,
        InscriptionEvenementRepo inscriptionEvenementRepo
    ) {
        this.commentaireRepo = commentaireRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.evenementRepo = evenementRepo;
        this.inscriptionEvenementRepo = inscriptionEvenementRepo;
    }
    
    @Transactional(readOnly = true)
    public List<Commentaire> listerTous() {
        return commentaireRepo.findAll();
    }
    
    @Transactional(readOnly = true)
    public Commentaire trouver(Long idCommentaire) {
        return commentaireRepo.findById(idCommentaire).orElseThrow(() -> introuvable());
    }
    
    @Transactional(readOnly = true)
    public List<CommentaireResponse> listerParEvenement(
        Long idEvenement,
        Long idAuteurConnecte,
        boolean estAdmin
    ) {
        if(idEvenement == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'identifiant ne peut etre nul.");
        }
        if(!evenementRepo.existsById(idEvenement)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'evenement avec cet identifiant n'existe pas.");
        }
        List<Commentaire> commentaires = new java.util.ArrayList<>(
            commentaireRepo.findByIdEvenementAndStatutCommentaireOrderByDateCreationDesc(
                idEvenement,
                StatutCommentaire.PUBLIE
            )
        );
        if (estAdmin) {
            commentaires.addAll(
                commentaireRepo.findByIdEvenementAndStatutCommentaireOrderByDateCreationDesc(
                    idEvenement,
                    StatutCommentaire.EN_ATTENTE
                )
            );
        } else if (idAuteurConnecte != null) {
            commentaires.addAll(
                commentaireRepo.findByIdEvenementAndIdAuteurAndStatutCommentaireOrderByDateCreationDesc(
                    idEvenement,
                    idAuteurConnecte,
                    StatutCommentaire.EN_ATTENTE
                )
            );
            commentaires.sort((a, b) -> b.getDateCreation().compareTo(a.getDateCreation()));
        }
        // Tous les auteurs en une seule requête
        List<Long> idsAuteur = commentaires.stream().map(Commentaire::getIdAuteur).distinct().toList();
        Map<Long, Utilisateur> auteurs = utilisateurRepo.findAllById(idsAuteur).stream()
            .collect(Collectors.toMap(Utilisateur::getIdUtilisateur, auteur -> auteur));

        return commentaires.stream()
            .map(commentaire -> new CommentaireResponse(
                commentaire.getIdCommentaire(),
                commentaire.getContenu(),
                commentaire.getDateCreation(),
                commentaire.getIdAuteur(),
                nomPublic(auteurs.get(commentaire.getIdAuteur())),
                commentaire.getStatutCommentaire()
            ))
            .toList();
    }
    
    private String nomPublic(Utilisateur auteur) {
        if (auteur == null || auteur.getPrenom() == null) {
            return "Utilisateur";
        }
        String nom = auteur.getNom();
        return nom == null || nom.isBlank()
            ? auteur.getPrenom()
            : auteur.getPrenom() + " " + nom.trim().substring(0, 1).toUpperCase() + ".";
    }
    
    public Commentaire creer(String contenu, Long idAuteur, Long idEvenement) {
        verifier(contenu);
        if(!utilisateurRepo.existsById(idAuteur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'auteur n'existe pas.");
        }
        if(idEvenement == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'evenement est obligatoire.");
        }
        if(!evenementRepo.existsById(idEvenement)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'evenement n'existe pas.");
        }
        if (!inscriptionEvenementRepo.existsByIdUtilisateurAndIdEvenementAndStatutInscription(
            idAuteur,
            idEvenement,
            StatutInscription.CONFIRMEE
        )) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Vous devez être inscrit et accepté à cette activité pour commenter."
            );
        }
        return commentaireRepo.save(new Commentaire(contenu, idAuteur, idEvenement));
    }
    
    public Commentaire modifier(Long idCommentaire, String contenu, Long idUtilisateur) { //prend idUtilisateur parce qu'on veut vérifier s'il correspond à idAuteur pour pas modifier le com de qqn d'autre
        verifier(contenu);
        Commentaire commentaire = trouver(idCommentaire);
        if (!commentaire.getIdAuteur().equals(idUtilisateur)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet utilisateur n'a pas publié ce Commenaire.");
        }
        if (commentaire.getStatutCommentaire() == StatutCommentaire.SUPPRIME) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Le commentaire a été supprimé.");
        }
        commentaire.repasserEnAttente(contenu);
        return commentaireRepo.save(commentaire);
    }
    
    public Commentaire publier(Long idCommentaire) {
        Commentaire commentaire = trouver(idCommentaire);
        if (commentaire.getStatutCommentaire() == StatutCommentaire.PUBLIE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce commentaire est déjà publié.");
        }
        commentaire.publierCommentaire();
        return commentaireRepo.save(commentaire);
    }
    
    public Commentaire masquer(Long idCommentaire) {
        Commentaire commentaire = trouver(idCommentaire);
        if (commentaire.getStatutCommentaire() == StatutCommentaire.MASQUE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce commentaire est déjà masqué.");
        }
        commentaire.masquerCommentaire();
        return commentaireRepo.save(commentaire);
    }
    
    // les vérifications ADMIN pour supprimer , archiver etc se font dans Controller , pas dans Service
    // Le service vérifie juste que la demande soit valide (existe etc), les vérifications plus poussées (admin ou pas)se feront dans le controller 
    public Commentaire supprimer(Long idCommentaire, Long idUtilisateur, boolean estAdmin) {
        Commentaire commentaire = trouver(idCommentaire);
        if (!estAdmin && !commentaire.getIdAuteur().equals(idUtilisateur)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'avez pas les permissions de faire ça.");
        }
        if (commentaire.getStatutCommentaire() == StatutCommentaire.SUPPRIME) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce commentaire a déjà été supprimé.");
        }
        commentaire.supprimerCommentaire();
        return commentaireRepo.save(commentaire);
    }
    
    // Efface la ligne en base, sans retour possible. Réservé aux commentaires déjà au statut SUPPRIME
    // (vérification ADMIN dans le controller)
    public void supprimerDefinitivement(Long idCommentaire) {
        Commentaire commentaire = trouver(idCommentaire);
        if (commentaire.getStatutCommentaire() != StatutCommentaire.SUPPRIME) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Le commentaire doit d'abord être supprimé.");
        }
        commentaireRepo.delete(commentaire);
    }
    
    private void verifier(String contenu) {
        if (contenu == null || contenu.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le contenu ne peut etre vide.");
        }
        if (contenu.length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le commentaire est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Le commentaire n'existe pas.");
    }
}
