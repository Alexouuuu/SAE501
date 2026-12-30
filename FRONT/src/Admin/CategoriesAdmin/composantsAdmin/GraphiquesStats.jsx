import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

const COULEURS = [
    "#3c3792",
    "#6f68c8",
    "#948fcf",
    "#24205e",
    "#18143f",
    "#b5b1df",
];

const OPTIONS_COMMUNES = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: {
                color: "#334155",
                boxWidth: 12,
                boxHeight: 12,
            },
        },
        tooltip: {
            titleColor: "#ffffff",
            bodyColor: "#ffffff",
            backgroundColor: "#1e293b",
        },
    },
};

// Carte commune : garde le même rythme visuel que les autres blocs admin.
function CarteGraphique({ titre, description, children }) {
    return (
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">{titre}</h3>
            {description && (
                <p className="mt-1 text-sm text-slate-600">{description}</p>
            )}
            <div className="mt-5 h-72 sm:h-80 lg:h-96">{children}</div>
        </article>
    );
}

// Crée un graphique Chart.js et le détruit quand les données changent.
function CanvasGraphique({ type, labels, valeurs, couleurs, options, label }) {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        chartRef.current?.destroy();
        chartRef.current = new Chart(canvasRef.current, {
            type,
            data: {
                labels,
                datasets: [{
                    label,
                    data: valeurs,
                    backgroundColor: couleurs,
                    borderColor: type === "line" ? "#3c3792" : couleurs,
                    pointBackgroundColor: type === "line" ? couleurs : undefined,
                    pointBorderColor: type === "line" ? couleurs : undefined,
                    borderWidth: type === "line" ? 2 : 1,
                    tension: type === "line" ? 0.25 : 0,
                    fill: type === "line" ? false : undefined,
                }],
            },
            options: {
                ...OPTIONS_COMMUNES,
                ...options,
            },
        });

        return () => {
            chartRef.current?.destroy();
            chartRef.current = null;
        };
    }, [type, labels, valeurs, couleurs, options, label]);

    return (
        <canvas
            ref={canvasRef}
            role="img"
            aria-label={label}
        />
    );
}

// Classement des valeurs : la plus grande reçoit la couleur la plus foncée.
// Deux valeurs égales sont différenciées selon leur ordre d'apparition.
function couleursSelonValeurs(valeurs) {
    const ordre = valeurs
        .map((valeur, index) => ({ valeur, index }))
        .sort((a, b) =>
            b.valeur - a.valeur || a.index - b.index
        );
    const couleurs = Array(valeurs.length);

    ordre.forEach(({ index }, rang) => {
        couleurs[index] = COULEURS[rang % COULEURS.length];
    });

    return couleurs;
}

// Histogramme : genre, âge, villes ou résultats de sondage.
export function GraphiqueBarres({
    titre,
    description,
    labels,
    valeurs,
    couleur = COULEURS[0],
    horizontal = false,
}) {
    const couleurs = couleur === COULEURS[0]
        ? couleursSelonValeurs(valeurs)
        : labels.map(() => couleur);
    const options = {
        indexAxis: horizontal ? "y" : "x",
        scales: {
            x: horizontal ? {
                beginAtZero: true,
                ticks: {
                    precision: 0,
                    color: "#475569",
                },
                grid: { color: "#e2e8f0" },
            } : {
                ticks: {
                    color: "#475569",
                    maxRotation: 45,
                    minRotation: 0,
                    autoSkip: true,
                    maxTicksLimit: 8,
                },
                grid: { display: false },
            },
            y: horizontal ? {
                ticks: {
                    color: "#475569",
                    autoSkip: true,
                    maxTicksLimit: 12,
                },
                grid: { display: false },
            } : {
                beginAtZero: true,
                ticks: {
                    precision: 0,
                    color: "#475569",
                },
                grid: { color: "#e2e8f0" },
            },
        },
    };

    return (
        <CarteGraphique titre={titre} description={description}>
            <CanvasGraphique
                type="bar"
                labels={labels}
                valeurs={valeurs}
                couleurs={couleurs}
                options={options}
                label={titre}
            />
        </CarteGraphique>
    );
}

// Courbe : inscriptions JPO par année.
export function GraphiqueLignes({
    titre,
    description,
    labels,
    valeurs,
}) {
    const options = {
        scales: {
            x: {
                ticks: { color: "#475569" },
                grid: { display: false },
            },
            y: {
                beginAtZero: true,
                ticks: {
                    precision: 0,
                    color: "#475569",
                },
                grid: { color: "#e2e8f0" },
            },
        },
    };

    return (
        <CarteGraphique titre={titre} description={description}>
            <CanvasGraphique
                type="line"
                labels={labels}
                valeurs={valeurs}
                couleurs={couleursSelonValeurs(valeurs)}
                options={options}
                label={titre}
            />
        </CarteGraphique>
    );
}

// Anneau : répartition d'une catégorie, avec une couleur par valeur.
export function GraphiqueAnneau({
    titre,
    description,
    labels,
    valeurs,
}) {
    const couleurs = couleursSelonValeurs(valeurs);
    const options = {
        cutout: "58%",
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    color: "#334155",
                    boxWidth: 12,
                    boxHeight: 12,
                },
            },
        },
    };

    return (
        <CarteGraphique titre={titre} description={description}>
            <CanvasGraphique
                type="doughnut"
                labels={labels}
                valeurs={valeurs}
                couleurs={couleurs}
                options={options}
                label={titre}
            />
        </CarteGraphique>
    );
}
