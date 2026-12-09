import img from "../../../images/formation/materiel.webp";
import patternGauche from "../../../images/svg/pattern-side-left.svg";

export default function MaterielFormation() {
    return (
        <section className="relative bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute hidden md:block -top-48 -bottom-36 left-0 w-1/2 bg-no-repeat"
                style={{ backgroundImage: `url(${patternGauche})`, backgroundSize: "100% 100%" }}
            />

            <div className="relative mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-14">

                <div className="flex aspect-4/3 items-center justify-center rounded-2xl bg-slate-100 text-center text-slate-500">
                    <img
                        src={img}
                        alt="Salle de tournage de l'IUT de Meaux, éclairée par des projecteurs de couleur"
                        className="h-full w-full rounded-2xl object-cover"
                    />
                </div>

                <div>
                    <h3>
                        <span className="text-sm font-semibold uppercase tracking-widest text-[#2f2a85]">
                            Site de Meaux
                        </span>
                    </h3>
                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#2f2a85] sm:text-4xl lg:text-5xl">
                        Du matériel à disposition
                    </h2>
                    <p className="mt-5 leading-7 text-slate-600 sm:text-lg">
                        Pour mener à bien leurs projets, l'IUT met à disposition des étudiants <span className="underline decoration-[#2f2a85] font-bold">des ressources et du matériel professionnel</span> :
                    </p>
                    <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-slate-600 marker:text-[#2f2a85] sm:text-lg">
                        <li>des salles gamings ;</li>
                        <li>un studio de tournage avec fond vert ;</li>
                        <li>des caméras, des micros et du matériel audiovisuel ;</li>
                        <li>des réductions sur les licences de logiciels.</li>
                        <li>Et tant d'autres choses...</li>
                    </ul>
                </div>

            </div>
        </section>
    )
}