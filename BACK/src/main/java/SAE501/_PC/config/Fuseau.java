package SAE501._PC.config;

import java.time.ZoneId;

// Les JPO ont lieu à Meaux : toutes les heures sont lues et écrites en heure de Paris.
public final class Fuseau {

    public static final ZoneId PARIS = ZoneId.of("Europe/Paris");

    private Fuseau() {}
}
