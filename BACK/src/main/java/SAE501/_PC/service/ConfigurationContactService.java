package SAE501._PC.service;

import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.dto.ConfigurationContactResponse;
import SAE501._PC.entity.ConfigurationContact;
import SAE501._PC.repository.ConfigurationContactRepo;

@Service
@Transactional
public class ConfigurationContactService {

    private static final Long ID_CONFIGURATION = 1L;
    private final ConfigurationContactRepo repository;
    private final String emailParDefaut;

    public ConfigurationContactService(
        ConfigurationContactRepo repository,
        @Value("${app.contact.email}") String emailParDefaut
    ) {
        this.repository = repository;
        this.emailParDefaut = emailParDefaut;
    }

    @Transactional(readOnly = true)
    public ConfigurationContactResponse lire() {
        return new ConfigurationContactResponse(configuration().getEmailReception());
    }

    public String emailReception() {
        return configuration().getEmailReception();
    }

    public ConfigurationContactResponse modifier(String emailReception) {
        String email = valider(emailReception);
        ConfigurationContact configuration = configuration();
        configuration.modifierEmailReception(email);
        repository.save(configuration);
        return new ConfigurationContactResponse(email);
    }

    private ConfigurationContact configuration() {
        return repository.findById(ID_CONFIGURATION)
            .orElseGet(() -> repository.save(
                new ConfigurationContact(valider(emailParDefaut))
            ));
    }

    private String valider(String emailReception) {
        if (emailReception == null || emailReception.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Un email de réception est obligatoire."
            );
        }
        String email = emailReception.trim().toLowerCase(Locale.ROOT);
        if (email.length() > 254 || !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "L'adresse email de réception est invalide."
            );
        }
        return email;
    }
}
