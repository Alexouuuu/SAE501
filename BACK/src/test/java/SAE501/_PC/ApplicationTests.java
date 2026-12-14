package SAE501._PC;

import SAE501._PC.enums.Role;
import SAE501._PC.enums.TypeProjet;
import SAE501._PC.entity.Adresse;
import SAE501._PC.entity.Image;
import SAE501._PC.service.ImageService;
import SAE501._PC.service.ProjetService;
import SAE501._PC.service.UtilisateurService;
import SAE501._PC.repository.ImageRepo;
import SAE501._PC.repository.ProjetRepo;
import SAE501._PC.repository.UtilisateurRepo;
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

	@Test
	void contextLoads() {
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
		ImageService service = new ImageService(imageRepo, repertoireTemporaire.toString());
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

}
