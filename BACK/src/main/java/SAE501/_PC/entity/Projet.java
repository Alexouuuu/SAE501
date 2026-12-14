package SAE501._PC.entity;

import SAE501._PC.enums.StatutProjet;
import SAE501._PC.enums.TypeProjet;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
public class Projet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idProjet;
    @Column(nullable = false)
    private String titre;
    @Lob
    private String contenu;
    private Instant datePublication;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(20)")
    private StatutProjet statutProjet = StatutProjet.BROUILLON;
    @Enumerated(EnumType.STRING)
    private TypeProjet type;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "projet_type", joinColumns = @JoinColumn(name = "id_projet"))
    @Column(name = "type_projet", nullable = false)
    @Enumerated(EnumType.STRING)
    @OrderColumn(name = "position")
    private List<TypeProjet> types = new ArrayList<>();
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "projet_image" , joinColumns = @JoinColumn(name= "id_projet"))
    @Column(name = "id_img")
    @OrderColumn(name ="position")
    private List<Long> idsIMG = new ArrayList<>();
    
    private String lienExterne;
    // Un projet a un seul auteur (1..1) ; un utilisateur peut publier plusieurs projets (0..*)
    @Column(nullable = false)
    private Long idAuteur;
    @Column(unique = true)
    private String cleDefaut;

    public Projet() {}

    // Un nouveau projet est créé en brouillon, sans date de publication
    public Projet(String titre, String contenu, TypeProjet type, String lienExterne, Long idAuteur, List<Long> idsIMG) {
        this(titre, contenu, type == null ? List.of() : List.of(type), lienExterne, idAuteur, idsIMG);
    }

    public Projet(String titre, String contenu, List<TypeProjet> types, String lienExterne, Long idAuteur, List<Long> idsIMG) {
        this.titre = titre;
        this.contenu = contenu;
        this.types = types == null ? new ArrayList<>() : new ArrayList<>(types);
        this.type = this.types.isEmpty() ? null : this.types.get(0);
        this.lienExterne = lienExterne;
        this.idAuteur = idAuteur;
        this.idsIMG = (idsIMG == null) ? new ArrayList<>() : new ArrayList<>(idsIMG);
    }

    public Long getIdProjet() { return this.idProjet; }
    public String getTitre() { return this.titre; }
    public String getContenu() { return this.contenu; }
    public Instant getDatePublication() { return this.datePublication; }
    public StatutProjet getStatutProjet() { return this.statutProjet; }
    public TypeProjet getType() { return this.types.isEmpty() ? this.type : this.types.get(0); }
    public List<TypeProjet> getTypes() { return this.types; }
    public String getLienExterne() { return this.lienExterne; }
    public Long getIdAuteur() { return this.idAuteur; }
    public List<Long> getIdsIMG() { return this.idsIMG;}
    @JsonIgnore
    public String getCleDefaut() { return this.cleDefaut; }

    public void modifierProjet(String titre, String contenu, List<TypeProjet> types, String lienExterne, List<Long> idsIMG) {
        this.titre = titre;
        this.contenu = contenu;
        this.types = types == null ? new ArrayList<>() : new ArrayList<>(types);
        this.type = this.types.isEmpty() ? null : this.types.get(0);
        this.lienExterne = lienExterne;
        this.idsIMG = (idsIMG == null) ? new ArrayList<>() : new ArrayList<>(idsIMG);
    }

    public void modifierDatePublication(LocalDate datePublication) {
        this.datePublication = datePublication == null
            ? null
            : datePublication.atStartOfDay().toInstant(ZoneOffset.UTC);
    }

    // Passe le projet en PUBLIE et enregistre la date de publication
    public void publierProjet() {
        this.statutProjet = StatutProjet.PUBLIE;
        if (this.datePublication == null) {
            this.datePublication = Instant.now();
        }
    }

    public void archiverProjet() {
        this.statutProjet = StatutProjet.ARCHIVE;
    }

    public List<Long> supprimerProjet() {
        List<Long> images = List.copyOf(this.idsIMG);
        this.idsIMG.clear();
        this.statutProjet = StatutProjet.SUPPRIME;
        return images;
    }

    public void definirCleDefaut(String cleDefaut) {
        this.cleDefaut = cleDefaut;
    }

    @PostLoad
    private void chargerTypeHistorique() {
        if (this.types.isEmpty() && this.type != null) {
            this.types.add(this.type);
        }
    }

    @PrePersist
    @PreUpdate
    private void synchroniserTypeHistorique() {
        this.type = this.types.isEmpty() ? null : this.types.get(0);
    }
}
