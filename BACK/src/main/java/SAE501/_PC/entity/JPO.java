package SAE501._PC.entity;

import java.time.LocalDate;
import java.time.LocalTime;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
public class JPO {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idJpo;
    @Column(nullable = false)
    private String titre;
    // "date" est un mot réservé en SQL : on renomme la colonne
    @Column(name = "date_jpo", nullable = false)
    private LocalDate date;
    @Column(nullable = false)
    private Boolean inscriptionPossible = false;
    @Column(nullable = false)
    private Boolean sondageEnvoye = false;
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private String lieu;

    public JPO() {}

    // Une nouvelle JPO est créée avec les inscriptions fermées
    public JPO(String titre, LocalDate date) {
        this.titre = titre;
        this.date = date;
    }

    public JPO(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        // Une JPO garde les infos utiles pour l'affichage et les inscriptions.
        this.titre = titre;
        this.date = date;
        this.heureDebut = heureDebut;
        this.heureFin = heureFin;
        this.lieu = lieu;
    }

    public Long getIdJpo() { return this.idJpo; }
    public String getTitre() { return this.titre; }
    public LocalDate getDate() { return this.date; }
    public LocalTime getHeureDebut() { return this.heureDebut; }
    public LocalTime getHeureFin() { return this.heureFin; }
    public String getLieu() { return this.lieu; }

    @JsonProperty("inscriptionPossible")
    public Boolean isInscriptionPossible() { return this.inscriptionPossible; }

    public void modifierJpo(String titre, LocalDate date) {
        this.titre = titre;
        this.date = date;
    }

    public void modifierJpo(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        this.titre = titre;
        this.date = date;
        this.heureDebut = heureDebut;
        this.heureFin = heureFin;
        this.lieu = lieu;
    }

    public void ouvrirInscriptions() { this.inscriptionPossible = true; }
    public void fermerInscriptions() { this.inscriptionPossible = false; }
    public void marquerSondageEnvoye() { this.sondageEnvoye = true; }
}
