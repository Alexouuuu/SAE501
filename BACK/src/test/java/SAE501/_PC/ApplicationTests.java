package SAE501._PC;

import SAE501._PC.dto.UtilisateurAdminRequest;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.enums.Genre;
import SAE501._PC.enums.Role;
import SAE501._PC.enums.StatutCommentaire;
import SAE501._PC.enums.TypeProjet;
import SAE501._PC.entity.Image;
import SAE501._PC.service.CommentaireService;
import SAE501._PC.service.ImageService;
import SAE501._PC.repository.ActualiteRepo;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.entity.Evenement;
import SAE501._PC.entity.Adresse;
import SAE501._PC.entity.InscriptionJPO;
import SAE501._PC.entity.JPO;
import SAE501._PC.repository.AdresseRepo;
import SAE501._PC.repository.InscriptionJpoRepo;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.service.StatsService;
import SAE501._PC.entity.InscriptionEvenement;
import SAE501._PC.repository.InscriptionEvenementRepo;
import SAE501._PC.dto.MessageContactRequest;
import SAE501._PC.repository.MessageContactRepo;
import SAE501._PC.service.MessageContactService;
import SAE501._PC.service.ProjetService;
import SAE501._PC.service.UtilisateurService;
import SAE501._PC.repository.ImageRepo;
import SAE501._PC.repository.ProjetRepo;
import SAE501._PC.repository.UtilisateurRepo;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.ActiveProfiles;
import org.junit.jupiter.api.io.TempDir;
import java.nio.file.Path;

// Les tests tournent sur H2 (profil local) : pas besoin que MySQL soit lancé
@SpringBootTest
@ActiveProfiles("local")
class ApplicationTests {

	@Autowired
	private ProjetService projetService;

	@Autowired
	private UtilisateurRepo utilisateurRepo;

	@Autowired
	private ImageRepo imageRepo;

	@Autowired
	private ProjetRepo projetRepo;

	@Autowired
	private UtilisateurService utilisateurService;

	@Autowired
	private CommentaireService commentaireService;

	@Autowired
	private EvenementRepo evenementRepo;

	@Autowired
	private ActualiteRepo actualiteRepo;

	@Autowired
	private InscriptionEvenementRepo inscriptionEvenementRepo;

	@Autowired
	private StatsService statsService;

	@Autowired
	private AdresseRepo adresseRepo;

	@Autowired
	private JpoRepo jpoRepo;

	@Autowired
	private InscriptionJpoRepo inscriptionJpoRepo;

	@Autowired
	private MessageContactService messageContactService;

	@Autowired
	private MessageContactRepo messageContactRepo;

	@Test
	void contextLoads() {
	}

	@Test
	@Transactional
	void statistiquesProfilDepuisTousLesComptes() {
		Adresse adresse = adresseRepo.save(new Adresse(
			"1 rue Test", null, "77100", "Meaux"
		));
		Utilisateur utilisateur = utilisateurRepo.save(new Utilisateur(
			"Paul",
			"Martin",
			Genre.HOMME,
			LocalDate.of(2005, 1, 1),
			"stats@test.fr",
			"motdepasse",
			Role.VISITEUR,
			adresse.getIdAdresse()
		));
		JPO jpo = jpoRepo.save(new JPO(
			"JPO test",
			LocalDate.of(2027, 1, 30),
			null,
			null,
			"Meaux"
		));
		inscriptionJpoRepo.save(new InscriptionJPO(
			utilisateur.getIdUtilisateur(),
			jpo.getIdJpo()
		));
		utilisateurRepo.save(new Utilisateur(
			"Julie",
		"Durand",
			Genre.FEMME,
			LocalDate.of(2006, 1, 1),
			"stats2@test.fr",
			"motdepasse",
			Role.VISITEUR,
			adresse.getIdAdresse()
		));

		var stats = statsService.statistiques();
		assertEquals(1L, stats.profil().genre().stream()
			.filter(element -> element.label().equals("Homme"))
			.findFirst().orElseThrow().total());
		assertEquals(1L, stats.profil().genre().stream()
			.filter(element -> element.label().equals("Femme"))
			.findFirst().orElseThrow().total());
		assertEquals(2L, stats.profil().age().stream()
			.filter(element -> element.label().equals("18-24 ans"))
			.findFirst().orElseThrow().total());
		assertEquals(2L, stats.profil().ville().stream()
			.filter(element -> element.label().equals("Meaux"))
			.findFirst().orElseThrow().total());
		assertEquals(1L, stats.inscriptionsJpo().stream()
			.filter(element -> element.label().equals("2027"))
			.findFirst().orElseThrow().total());
	}

	@Test
	@Transactional
	void projetPeutEtreDateEtSupprimeSansReapparaitreDansLaListeAdmin() {
		Long idAdmin = utilisateurRepo.findByRoleOrderByNomAsc(Role.ADMIN).get(0).getIdUtilisateur();
		LocalDate datePublication = LocalDate.of(2025, 6, 12);
		var projet = projetService.creerProjet(
			"Projet test administrateur",
			"Par un groupe d'élèves",
			List.of(TypeProjet.SITE_WEB, TypeProjet.MODELISATION_3D),
			"https://example.com",
			idAdmin,
			List.of(),
			datePublication
		);

		assertEquals(List.of(TypeProjet.SITE_WEB, TypeProjet.MODELISATION_3D), projet.getTypes());
		Assertions.assertEquals(
			datePublication.atStartOfDay().toInstant(ZoneOffset.UTC),
			projet.getDatePublication()
		);
		projetService.publier(projet.getIdProjet());
		projetService.supprimer(projet.getIdProjet());

		Assertions.assertFalse(projetService.listerAllProjets().stream()
			.anyMatch(element -> element.getIdProjet().equals(projet.getIdProjet())));
		Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> projetService.trouver(projet.getIdProjet())
		);
	}

	@Test
	@Transactional
	void anciennePhotoEstSupprimeeQuandOnLaRemplaceDansUnProjet() {
		Long idAdmin = utilisateurRepo.findByRoleOrderByNomAsc(Role.ADMIN).get(0).getIdUtilisateur();
		Image ancienne = imageRepo.save(new Image("ancienne-photo.webp"));
		Image nouvelle = imageRepo.save(new Image("nouvelle-photo.webp"));
		List<TypeProjet> types = List.of(TypeProjet.SITE_WEB);
		var projet = projetService.creerProjet(
			"Projet photo remplacée", null, types, null, idAdmin, List.of(ancienne.getIdIMG()), null
		);

		projetService.modifier(
			projet.getIdProjet(), "Projet photo remplacée", null, types, null, List.of(nouvelle.getIdIMG()), null
		);

		imageRepo.flush();
		Assertions.assertFalse(imageRepo.existsById(ancienne.getIdIMG()));
		Assertions.assertTrue(imageRepo.existsById(nouvelle.getIdIMG()));
	}

	@Test
	@Transactional
	void imagePartageeEstSupprimeeSeulementApresLaSuppressionDuDernierProjet() {
		Long idAdmin = utilisateurRepo.findByRoleOrderByNomAsc(Role.ADMIN).get(0).getIdUtilisateur();
		Image image = imageRepo.save(new Image("photo-partagee.webp"));
		List<Long> idsImage = List.of(image.getIdIMG());
		List<TypeProjet> types = List.of(TypeProjet.SITE_WEB, TypeProjet.MODELISATION_3D);
		var premierProjet = projetService.creerProjet(
			"Projet image partagé 1",
			null,
			types,
			null,
			idAdmin,
			idsImage,
			null
		);
		var deuxiemeProjet = projetService.creerProjet(
			"Projet image partagé 2",
			null,
			types,
			null,
			idAdmin,
			idsImage,
			null
		);

		projetService.supprimer(premierProjet.getIdProjet());
		Assertions.assertTrue(imageRepo.existsById(image.getIdIMG()));

		projetService.supprimer(deuxiemeProjet.getIdProjet());
		assertEquals(0L, projetRepo.compterUtilisationsImage(image.getIdIMG()));
		imageRepo.flush();
		Assertions.assertFalse(imageRepo.existsById(image.getIdIMG()));
	}

	@Test
	@Transactional
	void imageImporteeEstStockeeEtRenvoyeeDepuisUnRepertoireSecurise(@TempDir Path repertoireTemporaire) {
		byte[] signaturePng = {
			(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x01
		};
		ImageService service = new ImageService(imageRepo, projetRepo, actualiteRepo, evenementRepo, repertoireTemporaire.toString());
		MockMultipartFile image = new MockMultipartFile(
			"file",
			"photo.png",
			"image/png",
			signaturePng
		);

		var imageEnregistree = service.importer(image);
		var imageLue = service.telecharger(imageEnregistree.getIdIMG());

		assertArrayEquals(signaturePng, imageLue.contenu());
		assertEquals("image/png", imageLue.typeMedia());
		Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> service.importer(new MockMultipartFile("file", "photo.svg", "image/svg+xml", "<svg/>".getBytes()))
		);
	}

	@Test
	@Transactional
	void imageInutiliseePeutEtreSupprimeeAvecSonFichier(@TempDir Path repertoireTemporaire) {
		byte[] signaturePng = {
			(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x01
		};
		ImageService service = new ImageService(imageRepo, projetRepo, actualiteRepo, evenementRepo, repertoireTemporaire.toString());
		var image = service.importer(new MockMultipartFile("file", "photo.png", "image/png", signaturePng));
		Path fichier = repertoireTemporaire.resolve(image.getPath().substring("upload:".length()));
		Assertions.assertTrue(java.nio.file.Files.exists(fichier));

		service.supprimerInutilisee(image.getIdIMG());

		imageRepo.flush();
		Assertions.assertFalse(imageRepo.existsById(image.getIdIMG()));
		Assertions.assertFalse(java.nio.file.Files.exists(fichier));
	}

	@Test
	@Transactional
	void adressePeutEtreAjouteeEtRelueDepuisLeProfil() {
		Long idUtilisateur = utilisateurRepo.findByRoleOrderByNomAsc(Role.ADMIN).get(0).getIdUtilisateur();

		Adresse creee = utilisateurService.modifierAdresse(
			idUtilisateur,
			"12 rue des Lilas",
			null,
			"77100",
			"Meaux"
		);
		Adresse relue = utilisateurService.trouverAdresse(idUtilisateur);

		assertEquals(creee.getIdAdresse(), relue.getIdAdresse());
		assertEquals("12 rue des Lilas", relue.getAdresse());
		assertEquals("77100", relue.getCodePostal());
		assertEquals("Meaux", relue.getVille());
		assertEquals(creee.getIdAdresse(), utilisateurService.trouver(idUtilisateur).getIdAdresse());
	}

	@Test
	@Transactional
	void commentaireEstVisibleApresValidationAvecLeNomAbregeDeLAuteur() {
		Long idAuteur = utilisateurRepo.save(new Utilisateur(
			"Paul", "Martin", null, null, "paul@test.fr", "motdepasse", Role.VISITEUR, null
		)).getIdUtilisateur();
		Instant debut = Instant.parse("2027-01-30T13:00:00Z");
		Long idEvenement = evenementRepo.save(new Evenement(
			"Atelier", "Atelier", debut, debut.plusSeconds(3600), null, "312", 30, 1L, null
		)).getIdEvenement();

		InscriptionEvenement inscription = inscriptionEvenementRepo.save(
			new InscriptionEvenement(idAuteur, idEvenement)
		);
		inscription.confirmer();
		inscriptionEvenementRepo.save(inscription);

		Long idCommentaire = commentaireService.creer("Super atelier", idAuteur, idEvenement).getIdCommentaire();
		Assertions.assertTrue(commentaireService.listerParEvenement(idEvenement, null, false).isEmpty());

		commentaireService.publier(idCommentaire);
		var publies = commentaireService.listerParEvenement(idEvenement, null, false);
		assertEquals(1, publies.size());
		assertEquals("Paul M.", publies.get(0).auteur());
		assertEquals("Super atelier", publies.get(0).contenu());

		assertEquals("é".repeat(200), commentaireService.creer("é".repeat(200), idAuteur, idEvenement).getContenu());
		Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> commentaireService.creer("a".repeat(201), idAuteur, idEvenement)
		);

		Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> commentaireService.supprimerDefinitivement(idCommentaire)
		);
		commentaireService.supprimer(idCommentaire, idAuteur, false);
		commentaireService.supprimerDefinitivement(idCommentaire);
		Assertions.assertFalse(commentaireService.listerTous().stream()
			.anyMatch(commentaire -> commentaire.getIdCommentaire().equals(idCommentaire)));
	}

	// permet d'empêcher un problème où pour l'admin un commentaire en attente apparaissait au dessus des commentaires déjà acceptés
	@Test
	@Transactional
	void commentairesEnAttenteSontApresLesCommentairesPublies() {
		Long idAuteur = utilisateurRepo.save(new Utilisateur(
			"Paul", "Martin", null, null, "paul-ordre@test.fr", "motdepasse", Role.VISITEUR, null
		)).getIdUtilisateur();
		Instant debut = Instant.parse("2027-01-30T13:00:00Z");
		Long idEvenement = evenementRepo.save(new Evenement(
			"Atelier ordre", "Atelier", debut, debut.plusSeconds(3600), null, "312", 30, 1L, null
		)).getIdEvenement();

		InscriptionEvenement inscription = inscriptionEvenementRepo.save(
			new InscriptionEvenement(idAuteur, idEvenement)
		);
		inscription.confirmer();
		inscriptionEvenementRepo.save(inscription);

		var publie = commentaireService.creer("Déjà validé", idAuteur, idEvenement);
		commentaireService.publier(publie.getIdCommentaire());
		commentaireService.creer("En attente", idAuteur, idEvenement);

		var commentairesAuteur = commentaireService.listerParEvenement(idEvenement, idAuteur, false);
		var commentairesAdmin = commentaireService.listerParEvenement(idEvenement, null, true);

		assertEquals(List.of(StatutCommentaire.PUBLIE, StatutCommentaire.EN_ATTENTE),
			commentairesAuteur.stream().map(commentaire -> commentaire.statutCommentaire()).toList());
		assertEquals(List.of(StatutCommentaire.PUBLIE, StatutCommentaire.EN_ATTENTE),
			commentairesAdmin.stream().map(commentaire -> commentaire.statutCommentaire()).toList());
	}

	@Test
	@Transactional
	void messageDeContactEstRattacheAuCompteDeSonAuteur() {
		Long idAuteur = utilisateurRepo.save(new Utilisateur(
			"Paul", "Martin", null, null, "paul-contact@test.fr", "motdepasse", Role.VISITEUR, null
		)).getIdUtilisateur();
		var donnees = new MessageContactRequest("Martin", "Paul", "paul@test.fr", "JPO", "é".repeat(5000));

		Long idMessage = messageContactService.creer(donnees, idAuteur).getIdMessage();
		Long idAnonyme = messageContactService.creer(donnees, null).getIdMessage();

		var mesMessages = messageContactService.listerParUtilisateur(idAuteur);
		assertEquals(List.of(idMessage), mesMessages.stream().map(message -> message.getIdMessage()).toList());
		assertEquals(2, messageContactService.listerTous().size());

		Assertions.assertFalse(mesMessages.get(0).isLu());
		Assertions.assertTrue(messageContactService.marquerLu(idMessage).isLu());
		Assertions.assertFalse(messageContactService.marquerNonLu(idMessage).isLu());

		messageContactService.supprimer(idAnonyme);
		Assertions.assertFalse(messageContactRepo.existsById(idAnonyme));

		// La suppression du compte efface aussi ses messages
		utilisateurService.supprimer(idAuteur);
		Assertions.assertFalse(messageContactRepo.existsById(idMessage));
	}

	@Test
	@Transactional
	void reponseDeLAdminEstStockeeSurLeMessage() {
		Long idAuteur = utilisateurRepo.save(new Utilisateur(
			"Paul", "Martin", null, null, "paul-reponse@test.fr", "motdepasse", Role.VISITEUR, null
		)).getIdUtilisateur();
		var donnees = new MessageContactRequest("Martin", "Paul", "paul@test.fr", "JPO", "Bonjour");
		Long idMessage = messageContactService.creer(donnees, idAuteur).getIdMessage();
		Long idAnonyme = messageContactService.creer(donnees, null).getIdMessage();
		Assertions.assertNull(messageContactService.trouver(idMessage).getReponse());

		messageContactService.repondre(idMessage, " Première réponse ");
		var message = messageContactService.listerParUtilisateur(idAuteur).get(0);
		assertEquals("Première réponse", message.getReponse());
		Assertions.assertNotNull(message.getDateReponse());
		Assertions.assertTrue(message.isLu());
		assertEquals("Corrigée", messageContactService.repondre(idMessage, "Corrigée").getReponse());

		// Réponse vide, trop longue, ou auteur sans compte
		Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> messageContactService.repondre(idMessage, " ")
		);
		Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> messageContactService.repondre(idMessage, "a".repeat(5001))
		);
		Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> messageContactService.repondre(idAnonyme, "Bonjour")
		);
	}

	@Test
	@Transactional
	void messageDeContactInvalideEstRefuse() {
		for (var donnees : List.of(
			new MessageContactRequest(" ", "Paul", "paul@test.fr", "JPO", "Bonjour"),
			new MessageContactRequest("Martin", "Paul", "pas-un-email", "JPO", "Bonjour"),
			new MessageContactRequest("Martin", "Paul", "paul@test.fr", "a".repeat(256), "Bonjour"),
			new MessageContactRequest("Martin", "Paul", "paul@test.fr", "JPO", "a".repeat(5001))
		)) {
			Assertions.assertThrows(
				org.springframework.web.server.ResponseStatusException.class,
				() -> messageContactService.creer(donnees, null)
			);
		}
	}

	private UtilisateurAdminRequest compte(String email, String adresse, String codePostal, String ville, Role role) {
		return new UtilisateurAdminRequest(
			"Hélène", "Lefèvre", LocalDate.of(2004, 11, 7), email, Genre.FEMME, adresse, null, codePostal, ville, role
		);
	}

	@Test
	@Transactional
	void adminPeutModifierToutLeCompteDUnUtilisateur() {
		Long idAdmin = utilisateurRepo.findByRoleOrderByNomAsc(Role.ADMIN).get(0).getIdUtilisateur();
		Long id = utilisateurRepo.save(new Utilisateur(
			"Paul", "Martin", null, null, "paul@test.fr", "motdepasse", Role.VISITEUR, null
		)).getIdUtilisateur();

		// Sans adresse : le compte reste sans adresse
		var sansAdresse = utilisateurService.modifierParAdmin(idAdmin, id, compte(" helene@test.fr ", "", "", "", Role.VISITEUR));
		assertEquals("helene@test.fr", sansAdresse.email());
		assertEquals("Hélène", sansAdresse.prenom());
		Assertions.assertNull(sansAdresse.ville());

		var complet = utilisateurService.modifierParAdmin(idAdmin, id, compte("helene@test.fr", "1 rue A", "77100", "Meaux", Role.ADMIN));
		assertEquals("Meaux", complet.ville());
		assertEquals(Role.ADMIN, complet.role());
		Assertions.assertTrue(utilisateurService.listerTousAdmin().contains(complet));
	}

	@Test
	@Transactional
	void modificationParAdminRefuseLesValeursInterdites() {
		Utilisateur admin = utilisateurRepo.findByRoleOrderByNomAsc(Role.ADMIN).get(0);
		Long idAdmin = admin.getIdUtilisateur();
		Long id = utilisateurRepo.save(new Utilisateur(
			"Paul", "Martin", null, null, "paul@test.fr", "motdepasse", Role.VISITEUR, null
		)).getIdUtilisateur();
		var erreur = org.springframework.web.server.ResponseStatusException.class;

		// email déjà pris, code postal invalide, rôle absent, propre rôle
		Assertions.assertThrows(erreur, () -> utilisateurService.modifierParAdmin(idAdmin, id,
			compte(admin.getEmail(), "", "", "", Role.VISITEUR)));
		Assertions.assertThrows(erreur, () -> utilisateurService.modifierParAdmin(idAdmin, id,
			compte("paul@test.fr", "1 rue A", "771", "Meaux", Role.VISITEUR)));
		Assertions.assertThrows(erreur, () -> utilisateurService.modifierParAdmin(idAdmin, id,
			compte("paul@test.fr", "", "", "", null)));
		Assertions.assertThrows(erreur, () -> utilisateurService.modifierParAdmin(idAdmin, idAdmin,
			compte(admin.getEmail(), "", "", "", Role.VISITEUR)));
	}

}
