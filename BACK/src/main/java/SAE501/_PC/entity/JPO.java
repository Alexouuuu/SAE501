package SAE501._PC.entity;

import SAE501._PC.config.Fuseau;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZonedDateTime;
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
    // Horaires et lieu facultatifs : le front affiche des valeurs par défaut s'ils sont vides.
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private String lieu;

    public JPO() {}

    // Une nouvelle JPO est créée avec les inscriptions fermées
    public JPO(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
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

    public boolean estPassee() {
        return this.date.isBefore(LocalDate.now(Fuseau.PARIS));
    }

    // Vrai si le créneau [debut, fin] tombe le jour de la JPO et pendant ses horaires (s'ils sont renseignés).
    public boolean couvre(Instant debut, Instant fin) {
        ZonedDateTime debutParis = debut.atZone(Fuseau.PARIS);
        ZonedDateTime finParis = fin.atZone(Fuseau.PARIS);
        if (!this.date.equals(debutParis.toLocalDate()) || !this.date.equals(finParis.toLocalDate())) {
            return false;
        }
        if (this.heureDebut != null && debutParis.toLocalTime().isBefore(this.heureDebut)) {
            return false;
        }
        return this.heureFin == null || !finParis.toLocalTime().isAfter(this.heureFin);
    }

    public void modifierJpo(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        // Nouvelle date : le sondage de fin devra être envoyé ce jour-là.
        if (!date.equals(this.date)) {
            this.sondageEnvoye = false;
        }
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
