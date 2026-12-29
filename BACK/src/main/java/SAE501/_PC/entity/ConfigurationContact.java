package SAE501._PC.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class ConfigurationContact {

    // Une seule ligne : elle garde le mail de réception actuel.
    @Id
    private Long id = 1L;

    @Column(nullable = false)
    private String emailReception;

    public ConfigurationContact() {}

    public ConfigurationContact(String emailReception) {
        this.emailReception = emailReception;
    }

    public Long getId() { return this.id; }
    public String getEmailReception() { return this.emailReception; }

    public void modifierEmailReception(String emailReception) {
        this.emailReception = emailReception;
    }
}
