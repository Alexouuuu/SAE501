//seb
package SAE501._PC.entity;

import jakarta.persistence.*;

@Entity
public class ReponseSondage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String question;
    @Column(nullable = false, length = 1)
    private String reponse;

    public ReponseSondage() {}

    public ReponseSondage(String question, String reponse) {
        this.question = question;
        this.reponse = reponse;
    }

    public String getQuestion() { return this.question; }
    public String getReponse() { return this.reponse; }
}
