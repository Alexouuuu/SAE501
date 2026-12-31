// maxime derènes

import { useEffect } from "react";

// Titre de l'onglet du navigateur
export default function TitreProps({ titre }) {
    useEffect(() => {
        document.title = `${titre} - JPO 2027 - Gustave Eiffel`;
    }, [titre]);

    return null;
}