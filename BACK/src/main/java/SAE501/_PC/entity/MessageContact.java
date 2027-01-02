package SAE501._PC.entity;

import java.time.Instant;

import jakarta.persistence.*;

@Entity
public class MessageContact {

    public static final int LONGUEUR_MESSAGE = 5000;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idMessage;
    private String nom;
    private String prenom;
    @Column(nullable = false)
    private String email;
    @Column(nullable = false)
    private String sujet;
    // La longueur est obligatoire : sans elle, MySQL crée un TINYTEXT limité à 255 octets
    @Lob
    @Column(nullable = false, length = LONGUEUR_MESSAGE)
    private String message;
    private Instant dateEnvoi;
    private boolean lu;
    // Un message provient d'un utilisateur au plus (0..1), null si le visiteur n'était pas connecté ;
    // un utilisateur peut envoyer plusieurs messages (0..*)
    private Long idUtilisateur;
    // Réponse de l'admin et sa date : null tant que personne n'a répondu
    @Lob
    @Column(length = LONGUEUR_MESSAGE)
    private String reponse;
    private Instant dateReponse;

    public MessageContact() {}

    // Un nouveau message est non lu et daté du moment de l'envoi
    public MessageContact(
        String nom,
        String prenom,
        String email,
        String sujet,
        String message,
        Long idUtilisateur
    ) {
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.sujet = sujet;
        this.message = message;
        this.idUtilisateur = idUtilisateur;
        this.dateEnvoi = Instant.now();
    }

    public Long getIdMessage() { return this.idMessage; }
    public String getNom() { return this.nom; }
    public String getPrenom() { return this.prenom; }
    public String getEmail() { return this.email; }
    public String getSujet() { return this.sujet; }
    public String getMessage() { return this.message; }
    public Instant getDateEnvoi() { return this.dateEnvoi; }
    public boolean isLu() { return this.lu; }
    public Long getIdUtilisateur() { return this.idUtilisateur; }
    public String getReponse() { return this.reponse; }
    public Instant getDateReponse() { return this.dateReponse; }

    public void marquerLu() { this.lu = true; }
    public void marquerNonLu() { this.lu = false; }

    // Ajoute la réponse ou remplace la précédente ; le message est forcément lu
    public void repondre(String reponse) {
        this.reponse = reponse;
        this.dateReponse = Instant.now();
        this.lu = true;
    }
}
