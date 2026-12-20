package SAE501._PC.entity;

import SAE501._PC.enums.StatutInscription;
import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
public class InscriptionJPO {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idInscriptionJpo;
    private Instant dateInscription;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutInscription statutInscription = StatutInscription.EN_ATTENTE;
    // Permet à l'admin de faire l'appel pour cette JPO.
    @Column(nullable = false)
    private Boolean present = false;
    // Une inscription concerne un seul utilisateur (1..1) ; un utilisateur peut avoir plusieurs inscriptions (1..*)
    @Column(nullable = false)
    private Long idUtilisateur;
    // Une inscription concerne une seule JPO (1..1) ; une JPO peut recevoir plusieurs inscriptions (1..*)
    @Column(nullable = false)
    private Long idJpo;

    // Code secret mis dans le lien du mail de sondage : il prouve que la personne était inscrite,
    // sans enregistrer qui a répondu quoi (les réponses restent anonymes).
    @JsonIgnore
    @Column(unique = true)
    private String jetonSondage;
    @JsonIgnore
    @Column(nullable = false)
    private Boolean sondageRepondu = false;

    public InscriptionJPO() {}

    public InscriptionJPO(Long idUtilisateur, Long idJpo) {
        this.idUtilisateur = idUtilisateur;
        this.idJpo = idJpo;
        this.dateInscription = Instant.now();
        this.jetonSondage = UUID.randomUUID().toString();
    }

    public Long getIdInscriptionJpo() { return this.idInscriptionJpo; }
    public Instant getDateInscription() { return this.dateInscription; }
    public StatutInscription getStatutInscription() { return this.statutInscription; }
    @JsonProperty("present")
    public Boolean isPresent() { return this.present; }
    public Long getIdUtilisateur() { return this.idUtilisateur; }
    public Long getIdJpo() { return this.idJpo; }
    public String getJetonSondage() { return this.jetonSondage; }
    public boolean isSondageRepondu() { return Boolean.TRUE.equals(this.sondageRepondu); }

    public void confirmer() { this.statutInscription = StatutInscription.CONFIRMEE; }
    public void annuler() { this.statutInscription = StatutInscription.ANNULEE; }
    public void modifierPresence(Boolean present) { this.present = Boolean.TRUE.equals(present); }
    public void marquerSondageRepondu() { this.sondageRepondu = true; }

    // Les inscriptions créées avant l'ajout du sondage n'ont pas encore de jeton.
    public String jetonSondage() {
        if (this.jetonSondage == null) {
            this.jetonSondage = UUID.randomUUID().toString();
        }
        return this.jetonSondage;
    }
}
