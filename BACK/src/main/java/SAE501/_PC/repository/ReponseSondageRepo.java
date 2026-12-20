//seb
package SAE501._PC.repository;

import SAE501._PC.dto.ResultatSondage;
import SAE501._PC.entity.ReponseSondage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ReponseSondageRepo extends JpaRepository<ReponseSondage, Long> {
    // idJpo null = toutes les JPO confondues
    @Query("select new SAE501._PC.dto.ResultatSondage(response.question, response.reponse, count(response)) from ReponseSondage response "
        + "where :idJpo is null or response.idJpo = :idJpo group by response.question, response.reponse")
    List<ResultatSondage> compter(@Param("idJpo") Long idJpo);

    void deleteByIdJpo(Long idJpo);
}
