// Spinner de chargement centré
// <Spinner label="Chargement des utilisateurs…" className="py-4" />
// className : espace autour du spinner (py-12 par défaut)
export default function Spinner({ label = "Chargement…", className = "py-12" }) {
    return (
        <div role="status" className={`flex justify-center ${className}`}>
            <span
                aria-hidden="true"
                className="h-10 w-10 animate-spin rounded-full border-4 border-[#212684]/20 border-t-[#212684]"
            />
            {/* Texte lu par les lecteurs d'écran, invisible à l'écran */}
            <span className="sr-only">{label}</span>
        </div>
    );
}
