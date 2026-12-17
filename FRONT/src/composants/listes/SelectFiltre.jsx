import { HiChevronDown } from "react-icons/hi2";

// Liste déroulante de filtre : champ fermé stylisé, liste d'options native.
export default function SelectFiltre({ label, value, onChange, children, largeur = "min-w-48" }) {
    return (
        <label className="text-sm font-semibold text-slate-700">
            {label}
            <span className={`relative mt-2 block ${largeur}`}>
                <select
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className="block w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pl-3 pr-10 font-normal text-slate-800 outline-none transition-colors hover:border-mmi-bleu focus:border-mmi-bleu focus:ring-1 focus:ring-mmi-bleu"
                >
                    {children}
                </select>
                <HiChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-mmi-bleu"
                />
            </span>
        </label>
    );
}
