const STYLES = {
    erreur: { className: "bg-red-50 text-red-700", role: "alert" },
    succes: { className: "bg-green-50 text-green-800", role: "status" },
};

// Message d'erreur ou de succès (rien si vide)
export default function Alerte({ type = "succes", children }) {
    if (!children) return null;
    const { className, role } = STYLES[type];
    return (
        <p className={`mt-4 rounded-lg px-4 py-3 text-sm ${className}`} role={role}>
            {children}
        </p>
    );
}
