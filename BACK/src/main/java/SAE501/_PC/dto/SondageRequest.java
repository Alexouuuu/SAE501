//seb
package SAE501._PC.dto;

import java.util.List;

// jeton = code reçu dans le lien du mail ; reponses = une lettre (A, B, C...) par question
public record SondageRequest(String jeton, List<String> reponses) {}
