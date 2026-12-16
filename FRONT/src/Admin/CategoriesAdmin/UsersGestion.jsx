import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import { utilisateursApi } from "../../services/api";
import { useAuth } from "../../session/useAuth";
import Pagination from "../../composants/pagination";

const UTILISATEURS_PAR_PAGE = 10;

const afficherValeur = (valeur) => valeur || "—";

export default function UsersGestion() {
    // Tableau des comptes
    const { utilisateur: administrateur } = useAuth();
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");
    const [suppressionEnCours, setSuppressionEnCours] = useState(null);
    const [page, setPage] = useState(1);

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

    const totalPages = Math.ceil(utilisateurs.length / UTILISATEURS_PAR_PAGE);
    const pageCourante = Math.min(page, Math.max(totalPages, 1));
    const utilisateursPage = utilisateurs.slice(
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

            {chargement ? (
                <p className="mt-6 text-gray-600" role="status">Chargement des utilisateurs…</p>
            ) : (
                utilisateurs.length === 0 ? (
                    // Si le chargement a échoué, le message d'erreur suffit
                    !erreur && <p className="mt-6 text-gray-600">Aucun utilisateur à afficher.</p>
                ) : (
                    <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200">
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
                                                <button
                                                    type="button"
                                                    onClick={() => supprimerUtilisateur(personne)}
                                                    disabled={estAdministrateurConnecte || suppressionEnCours !== null}
                                                    title={estAdministrateurConnecte ? "Vous ne pouvez pas supprimer votre propre compte." : "Supprimer le compte"}
                                                    aria-label={`Supprimer le compte de ${personne.prenom} ${personne.nom}`}
                                                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    <FaTrash aria-hidden="true" />
                                                    Supprimer
                                                </button>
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