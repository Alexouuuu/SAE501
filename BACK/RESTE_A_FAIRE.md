# Backend : état et mode d'emploi

Le backend est **terminé** : entités, repos, services, controllers, MySQL. Tout a été testé en vraies requêtes HTTP, sur H2 et sur MySQL 8.4 (WAMP).

## Lancer le backend
**Avec MySQL (normal)**
1. Lancer WAMP (le voyant doit être vert).
2. Dans `BACK` :
```powershell
.\mvnw.cmd spring-boot:run
```
La base `sae501` et toutes les tables se créent toutes seules. Par défaut : utilisateur `root`, sans mot de passe (WAMP).
Si votre MySQL a un mot de passe, définissez-le avant de lancer (ne jamais l'écrire dans `application.properties`, il est sur GitHub) :
```powershell
$env:DB_PASSWORD = "votreMotDePasse"
```

**Sans MySQL (base en mémoire, vidée à chaque redémarrage)**
```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

**Tests** (tournent sur H2, pas besoin de WAMP) :
```powershell
.\mvnw.cmd test
```

## Créer le premier admin
Définir ces 2 variables **avant** de lancer le backend, une seule fois suffit (le compte reste en base) :
```powershell
$env:APP_ADMIN_EMAIL = "admin@exemple.fr"
$env:APP_ADMIN_PASSWORD = "unMotDePasseSolide"
```
Puis se connecter avec `POST /api/auth/login`.

## Il reste (hors code)
- **Diagramme de classes** (`SAE501DiagrammeClasse.drawio`) : ajouter la classe `Image` (`idIMG`, `path`) et remplacer `imgURL` par `idsIMG : List<Long>` dans `Evenement`, `Actualite`, `Projet` (relation 0..* vers `Image`).
- **À décider en groupe** : aucune route ne permet de **supprimer** une JPO, un événement ou une image. Si on en veut, il faut décider quoi faire des inscriptions/commentaires liés.
- **Ne pas** ajouter de contrainte `unique` sur les inscriptions : l'ancienne inscription `ANNULEE` reste en base quand quelqu'un se réinscrit. Le doublon est déjà bloqué dans le service (409).

---

## Pour le front
- **Erreurs** : chaque erreur renvoie un JSON avec le code et le message en français, à afficher tel quel :
  `{ "status": 409, "error": "Conflict", "message": "L'evenement est complet.", "path": "/api/inscriptions-evenement/evenement/3" }`
- **Codes** : 400 = donnée manquante/invalide · 401 = pas connecté · 403 = pas le droit · 404 = n'existe pas · 409 = contraire à l'état actuel (déjà publié, complet, déjà inscrit…).
- **Images** : plus de `imgURL`, mais `idsIMG: [3, 7]`. On crée d'abord l'image (`POST /api/images` avec `{ "path": "photo.png" }`), puis on met son id dans la liste. L'ordre de la liste = ordre d'affichage, `idsIMG[0]` = image principale. Pour réordonner : renvoyer la liste dans le nouvel ordre au `PUT`.
- **Dates** : `"2027-02-14"` pour une JPO, `"2027-02-14T09:00:00Z"` pour un événement.
- **Enums** en majuscules (`"JEU_VIDEO"`, `"HOMME"`, `"ADMIN"`…). Une valeur inconnue → 400.
- Le proxy Vite (`/api` → `localhost:8080`) est déjà configuré : pas besoin de CORS. La session passe par un cookie, géré automatiquement par le navigateur.

| Ressource | Public | Connecté | Admin |
|---|---|---|---|
| `/api/auth` | `POST /register`, `POST /login` | `GET /session`, `POST /logout` | |
| `/api/actualites`, `/api/projets` | `GET /`, `GET /{id}` | | `GET /admin`, `GET /admin/{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/publier`, `PATCH /{id}/archiver` |
| `/api/jpos` | `GET /`, `GET /{id}` | | `POST /`, `PUT /{id}`, `PATCH /{id}/ouvrir`, `PATCH /{id}/fermer` |
| `/api/evenements` | `GET /`, `GET /{id}`, `GET /jpo/{idJpo}` | | `POST /`, `PUT /{id}`, `PATCH /{id}/reprogrammer` |
| `/api/commentaires` | `GET /evenement/{idEvenement}` | `POST /`, `PUT /{id}`, `DELETE /{id}` | `GET /admin`, `PATCH /{id}/publier`, `PATCH /{id}/masquer` |
| `/api/inscriptions-jpo` | | `POST /jpo/{idJpo}`, `GET /moi`, `PATCH /{id}/annuler` | `GET /jpo/{idJpo}`, `PATCH /{id}/confirmer` |
| `/api/inscriptions-evenement` | | `POST /evenement/{id}`, `GET /moi`, `PATCH /{id}/annuler` | `GET /evenement/{id}`, `PATCH /{id}/confirmer`, `PATCH /{id}/presence` |
| `/api/utilisateurs` | | `GET /moi`, `PUT /moi`, `PATCH /moi/password`, `PATCH /moi/interesse` | `GET /admin?role=VISITEUR`, `GET /admin/{id}`, `PATCH /{id}/role` |
| `/api/images` | `GET /{id}` | | `POST /` |
