//seb
package SAE501._PC.entity;

import jakarta.persistence.*;

@Entity
public class ReponseSondage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    // JPO concernée, pour afficher les résultats JPO par JPO (pas de lien vers la personne : réponses anonymes).
    private Long idJpo;
    @Column(nullable = false)
    private String question;
    @Column(nullable = false, length = 1)
    private String reponse;

    public ReponseSondage() {}

    public ReponseSondage(Long idJpo, String question, String reponse) {
        this.idJpo = idJpo;
        this.question = question;
        this.reponse = reponse;
    }

    public Long getIdJpo() { return this.idJpo; }
    public String getQuestion() { return this.question; }
    public String getReponse() { return this.reponse; }
}
