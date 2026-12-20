//seb
package SAE501._PC.repository;

import SAE501._PC.dto.ResultatSondage;
import SAE501._PC.entity.ReponseSondage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ReponseSondageRepo extends JpaRepository<ReponseSondage, Long> {
    @Query("select new SAE501._PC.dto.ResultatSondage(response.question, response.reponse, count(response)) from ReponseSondage response group by response.question, response.reponse")
    List<ResultatSondage> compter();
}
