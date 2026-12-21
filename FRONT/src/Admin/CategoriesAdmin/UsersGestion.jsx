// Ethan

import { useEffect, useState } from "react";
import { useConfirmation } from "../../composants/modal/useConfirmation";

import { utilisateursApi } from "../../services/api";
import { useAuth } from "../../session/useAuth";

import BarreRecherche from "../../composants/listes/BarreRecherche";
import Pagination from "../../composants/listes/pagination";
import Spinner from "../../composants/animations/Spinner";
import LigneUtilisateur from "./composantsAdmin/LigneUtilisateur";

const UTILISATEURS_PAR_PAGE = 10;

// Minuscules et sans accents : « helene » trouve « Hélène »
const normaliser = (texte) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Recherche sur nom, prénom et mail : chaque mot saisi doit être trouvé
function rechercher(utilisateurs, recherche) {
    const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
    if (mots.length === 0) return utilisateurs;
    return utilisateurs.filter(({ nom, prenom, email }) => {
        const texte = normaliser([nom, prenom, email].filter(Boolean).join(" "));
        return mots.every((mot) => texte.includes(mot));
    });
}

// Tableau des comptes, avec recherche et pagination
export default function UsersGestion() {
    const confirmer = useConfirmation(); // modal de confirmation du site (au lieu du confirm() du navigateur)
    const { utilisateur: administrateur, setUtilisateur: setAdministrateur } = useAuth();
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");
    const [suppressionEnCours, setSuppressionEnCours] = useState(null);
    const [page, setPage] = useState(1);
    const [recherche, setRecherche] = useState("");

    useEffect(() => {
        utilisateursApi.listerTousAdmin()
            .then(setUtilisateurs)
            .catch((e) => setErreur(e.message))
            .finally(() => setChargement(false));
    }, []);

    async function supprimerUtilisateur(utilisateur) {
        const ok = await confirmer({
            titre: "Supprimer le compte",
            message: `Supprimer définitivement le compte de ${utilisateur.prenom} ${utilisateur.nom} ?`,
            libelleConfirmer: "Supprimer",
        });
        if (!ok) return;

        setSuppressionEnCours(utilisateur.idUtilisateur);
        setErreur("");
        try {
            await utilisateursApi.supprimer(utilisateur.idUtilisateur);
            setUtilisateurs((liste) => liste.filter((element) => element.idUtilisateur !== utilisateur.idUtilisateur));
        } catch (e) {
            setErreur(e.message);
        } finally {
            setSuppressionEnCours(null);
        }
    }

    // Remplace le compte dans la liste par la version enregistrée par le back
    function mettreAJour(compte) {
        setUtilisateurs((liste) => liste.map((element) =>
            element.idUtilisateur === compte.idUtilisateur ? compte : element
        ));
        // L'admin a modifié son propre compte : on met aussi à jour la session
        if (compte.idUtilisateur === administrateur?.idUtilisateur) {
            const { nom, prenom, email, genre, dateNaissance } = compte;
            setAdministrateur({ ...administrateur, nom, prenom, email, genre, dateNaissance });
        }
    }

    // Recherche puis pagination
    const utilisateursTrouves = rechercher(utilisateurs, recherche);
    const pluriel = utilisateursTrouves.length > 1 ? "s" : "";
    const totalPages = Math.ceil(utilisateursTrouves.length / UTILISATEURS_PAR_PAGE);
    const pageCourante = Math.min(page, Math.max(totalPages, 1));
    const utilisateursPage = utilisateursTrouves.slice(
        (pageCourante - 1) * UTILISATEURS_PAR_PAGE,
        pageCourante * UTILISATEURS_PAR_PAGE
    );

    return (
        <section className="max-w-full">
            <h2 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h2>
            <p className="mt-1 text-gray-600">Consultez et gérez les comptes du site.</p>

            {erreur && (
                <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                    {erreur}
                </p>
            )}

            {utilisateurs.length > 0 && (
                <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                    <p className="text-sm text-slate-600" role="status">
                        {utilisateursTrouves.length} compte{pluriel}{recherche.trim() && ` trouvé${pluriel}`}
                    </p>

                    <BarreRecherche
                        label="Rechercher un compte"
                        placeholder="Nom, prénom ou mail"
                        value={recherche}
                        onChange={(texte) => {
                            setRecherche(texte);
                            setPage(1);
                        }}
                    />
                </div>
            )}

            {chargement ? (
                <Spinner label="Chargement des utilisateurs…" />
            ) : (
                utilisateurs.length === 0 ? (
                    !erreur && <p className="mt-6 text-gray-600">Aucun utilisateur à afficher.</p>
                ) : utilisateursTrouves.length === 0 ? (
                    <p className="mt-4 text-gray-600">Aucun compte ne correspond à « {recherche.trim()} ».</p>
                ) : (
                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                                <tr>
                                    <th className="whitespace-nowrap px-4 py-3">Nom</th>
                                    <th className="whitespace-nowrap px-4 py-3">Prénom</th>
                                    <th className="whitespace-nowrap px-4 py-3">Date de naissance</th>
                                    <th className="whitespace-nowrap px-4 py-3">Mail</th>
                                    <th className="whitespace-nowrap px-4 py-3">Genre</th>
                                    <th className="whitespace-nowrap px-4 py-3">Adresse</th>
                                    <th className="whitespace-nowrap px-4 py-3">Ville</th>
                                    <th className="whitespace-nowrap px-4 py-3">Type de compte</th>
                                    <th className="sticky right-0 whitespace-nowrap border-l border-slate-200 bg-slate-50 px-4 py-3">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {utilisateursPage.map((personne) => (
                                    <LigneUtilisateur
                                        key={personne.idUtilisateur}
                                        personne={personne}
                                        estMoi={personne.idUtilisateur === administrateur?.idUtilisateur} // ni suppression ni changement de rôle
                                        suppressionBloquee={suppressionEnCours !== null} // une suppression à la fois
                                        onSupprimer={supprimerUtilisateur}
                                        onModifie={mettreAJour}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            )}

            <Pagination page={pageCourante} totalPages={totalPages} onChange={setPage} className="mt-6" />
        </section>
    );
}