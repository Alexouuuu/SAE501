import { HiMagnifyingGlass } from "react-icons/hi2";

// Champ de recherche avec loupe ; onChange reçoit le texte saisi
export default function BarreRecherche({ label, value, onChange, placeholder, largeur = "sm:w-80" }) {
    return (
        <label className="block w-full text-sm font-semibold text-slate-700 sm:w-auto">
            {label}
            <span className={`relative mt-2 block w-full ${largeur}`}>
                <HiMagnifyingGlass
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-mmi-bleu"
                />
                <input
                    type="search"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    autoComplete="off"
                    className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 font-normal text-slate-800 outline-none transition-colors placeholder:text-slate-500 hover:border-mmi-bleu focus:border-mmi-bleu focus:ring-1 focus:ring-mmi-bleu [&::-webkit-search-cancel-button]:cursor-pointer"
                />
            </span>
        </label>
    );
}
