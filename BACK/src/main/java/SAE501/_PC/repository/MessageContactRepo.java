package SAE501._PC.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import SAE501._PC.entity.MessageContact;

public interface MessageContactRepo extends JpaRepository<MessageContact, Long> {
    List<MessageContact> findAllByOrderByDateEnvoiDesc();
    List<MessageContact> findByIdUtilisateurOrderByDateEnvoiDesc(Long idUtilisateur);
    void deleteByIdUtilisateur(Long idUtilisateur);
}
