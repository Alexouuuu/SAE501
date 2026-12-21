//Ethan

import { useState } from "react";
import { FaPlus } from "react-icons/fa";

import Alerte from "./composantsAdmin/Alerte";
import useGestionJpo from "./ComposantsGestionJPO/useGestionJpo";
import Bouton from "./ComposantsGestionJPO/Bouton";
import EnTeteJpo from "./ComposantsGestionJPO/EnTeteJpo";
import FormulaireActivite from "./ComposantsGestionJPO/FormulaireActivite";
import FormulaireJpo from "./ComposantsGestionJPO/FormulaireJpo";
import ListeActivites from "./ComposantsGestionJPO/ListeActivites";
import ListeJpos from "./ComposantsGestionJPO/ListeJpos";
import ListesPresence from "./ComposantsGestionJPO/ListesPresence";

export default function JPOGestion() {
  // Données et actions : voir ComposantsGestionJPO/useGestionJpo.js
  const gestion = useGestionJpo();
  const { jpos, jpoSelectionnee, evenements, formJpo, formActivite, envoi } = gestion;
  const [ongletPresence, setOngletPresence] = useState("jpo");

  // Bouton « Inscriptions » d'une activité : ouvre l'onglet présence de cette activité.
  function voirInscriptions(activite) {
    gestion.choisirActivite(activite.idEvenement);
    setOngletPresence("activite");
  }

  return (
    // flex-1 : la section prend toute la hauteur du panneau (pour que l'encadré « Aucune JPO » descende jusqu'en bas)
    <section className="flex max-w-full flex-1 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Gestion des Journées Portes Ouvertes
          </h2>
          <p className="mt-1 text-gray-600">
            Sélectionnez une JPO pour gérer ses activités.
          </p>
        </div>
        <Bouton variante="principal" Icone={FaPlus} onClick={() => gestion.ouvrirFormJpo()}>
          Nouvelle JPO
        </Bouton>
      </div>

      <Alerte type="erreur">{gestion.erreur}</Alerte>
      <Alerte type="succes">{gestion.message}</Alerte>

      {formJpo && (
        <FormulaireJpo
          key={formJpo.jpo?.idJpo ?? "nouvelle"} // repart de zéro quand on change de JPO à modifier
          jpo={formJpo.jpo}
          envoi={envoi}
          onEnregistrer={gestion.enregistrerJpo}
          onFermer={gestion.fermerFormJpo}
        />
      )}

      {gestion.chargement ? (
        <p className="mt-6 text-slate-600">Chargement…</p>
      ) : jpos.length === 0 ? (
        <p className="mt-6 flex flex-1 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-600">
          Aucune JPO. Cliquez sur « Nouvelle JPO » pour commencer.
        </p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <ListeJpos
            jpos={jpos}
            idJpoSelectionnee={jpoSelectionnee?.idJpo}
            onChoisir={gestion.choisirJpo}
          />

          {jpoSelectionnee && (
            // Partie de droite (JPO sélectionnée) : fond gris pour la détacher de la liste,
            // ses blocs (en-tête, activités, présences) restent blancs par-dessus.
            <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-100 p-4 sm:p-5">
              <EnTeteJpo
                jpo={jpoSelectionnee}
                envoi={envoi}
                onBasculerInscription={() => gestion.basculerInscriptionJpo(jpoSelectionnee)}
                onModifier={() => gestion.ouvrirFormJpo(jpoSelectionnee)}
                onSupprimer={() => gestion.supprimerJpo(jpoSelectionnee)}
              />

              <div className="mt-5 flex items-center justify-between">
                <h4 className="text-lg font-bold text-slate-900">
                  Activités ({evenements.length})
                </h4>
                <Bouton variante="principal" Icone={FaPlus} onClick={() => gestion.ouvrirFormActivite()}>
                  Ajouter
                </Bouton>
              </div>

              {formActivite && (
                <FormulaireActivite
                  key={`formulaire-${formActivite.activite?.idEvenement ?? "nouvelle"}`}
                  activite={formActivite.activite}
                  jpo={jpoSelectionnee}
                  envoi={envoi}
                  onEnregistrer={gestion.enregistrerActivite}
                  onFermer={gestion.fermerFormActivite}
                />
              )}

              <ListeActivites
                key={`activites-${jpoSelectionnee.idJpo}`} // repart de la page 1 quand on change de JPO (préfixe : clé unique entre voisins)
                activites={evenements}
                onInscriptions={voirInscriptions}
                onModifier={gestion.ouvrirFormActivite}
                onSupprimer={gestion.supprimerActivite}
              />

              <ListesPresence
                key={`presences-${jpoSelectionnee.idJpo}`} // repart de la page 1 quand on change de JPO (préfixe : clé unique entre voisins)
                onglet={ongletPresence}
                onChangerOnglet={setOngletPresence}
                inscriptions={gestion.inscriptions}
                activites={evenements}
                idActivite={gestion.idActivite}
                onChoisirActivite={gestion.choisirActivite}
                trouverUtilisateur={gestion.trouverUtilisateur}
                onConfirmer={gestion.confirmerInscription}
                onPresence={gestion.changerPresence}
                onSupprimer={gestion.supprimerInscription}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
