import { useEffect, useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";

import { utilisateursApi } from "../../services/api";
import { useAuth } from "../../session/useAuth";

import BarreRecherche from "../../composants/BarreRecherche";
import Pagination from "../../composants/pagination";

const UTILISATEURS_PAR_PAGE = 10;

// Boutons d'action carrés : teinte légère au repos, couleur pleine au survol
const boutonActionClassName =
    "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40";

const afficherValeur = (valeur) => valeur || "—";

// Minuscules et sans accents : « helene » trouve « Hélène »
const normaliser = (texte) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function rechercher(utilisateurs, recherche) {
    const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
    if (mots.length === 0) return utilisateurs;
    return utilisateurs.filter(({ nom, prenom, email }) => {
        const texte = normaliser([nom, prenom, email].filter(Boolean).join(" "));
        return mots.every((mot) => texte.includes(mot));
    });
}

export default function UsersGestion() {
    // Tableau des comptes
    const { utilisateur: administrateur } = useAuth();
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
        if (!window.confirm(`Supprimer définitivement le compte de ${utilisateur.prenom} ${utilisateur.nom} ?`)) {
            return;
        }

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
                <p className="mt-6 text-gray-600" role="status">Chargement des utilisateurs…</p>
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
                                    <th className="whitespace-nowrap px-4 py-3">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {utilisateursPage.map((personne) => {
                                    const estAdministrateurConnecte = personne.idUtilisateur === administrateur?.idUtilisateur;
                                    const adresse = [personne.adresse, personne.complementAdresse, personne.codePostal]
                                        .filter(Boolean)
                                        .join(", ");

                                    return (
                                        <tr key={personne.idUtilisateur} className="align-middle text-slate-700">
                                            <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{personne.nom}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{personne.prenom}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{afficherValeur(personne.dateNaissance)}</td>
                                            <td className="px-4 py-3">{personne.email}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{afficherValeur(personne.genre)}</td>
                                            <td className="min-w-52 px-4 py-3">{adresse || "—"}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{afficherValeur(personne.ville)}</td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                {personne.role === "ADMIN" ? "Administrateur" : "Utilisateur"}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        title="Modifier le compte"
                                                        aria-label={`Modifier le compte de ${personne.prenom} ${personne.nom}`}
                                                        className={`${boutonActionClassName} border-mmi-bleu/20 bg-mmi-bleu/5 text-mmi-bleu enabled:hover:border-mmi-bleu enabled:hover:bg-mmi-bleu enabled:hover:text-white focus-visible:outline-mmi-bleu`}
                                                    >
                                                        <FaEdit aria-hidden="true" className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => supprimerUtilisateur(personne)}
                                                        disabled={estAdministrateurConnecte || suppressionEnCours !== null}
                                                        title={estAdministrateurConnecte ? "Vous ne pouvez pas supprimer votre propre compte." : "Supprimer le compte"}
                                                        aria-label={`Supprimer le compte de ${personne.prenom} ${personne.nom}`}
                                                        className={`${boutonActionClassName} border-red-200 bg-red-50 text-red-700 enabled:hover:border-red-700 enabled:hover:bg-red-700 enabled:hover:text-white focus-visible:outline-red-700`}
                                                    >
                                                        <FaTrash aria-hidden="true" className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )
            )}

            <Pagination page={pageCourante} totalPages={totalPages} onChange={setPage} className="mt-6" />
        </section>
    );
}