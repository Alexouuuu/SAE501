package SAE501._PC.entity;

import java.time.Instant;

import jakarta.persistence.*;

@Entity
public class MessageContact {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idMessage;
    
    private String nom;
    private String prenom;
    @Column(nullable = false)
    private String email;
    @Column(nullable = false)
    private String sujet;
    @Lob
    @Column(nullable = false)
    private String message;
    private Instant dateEnvoi;
    private boolean lu;
    
    public MessageContact() {}
    
    public MessageContact(
        String nom,
        String prenom,
        String email,
        String sujet,
        String message
    ) {
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.sujet = sujet;
        this.message = message;
        this.dateEnvoi = Instant.now();
    }
    
    public Long getIdMessage() { return this.idMessage; }
    public String getNom() { return this.nom; }
    public String getPreom() { return this.prenom; }
    public String getEmail() { return this.email; }
    public String getSujet() { return this.sujet; }
    public Instant getDateEnvoi() { return this.dateEnvoi; }
    public boolean isLu() { return this.lu; }
    
    public boolean lire() { return this.lu = true;}
}
