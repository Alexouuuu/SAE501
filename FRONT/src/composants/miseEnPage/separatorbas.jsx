// Vague qui ferme le bas d'une section bleue
export default function SeparatorBas() {
    return (
        <svg
            className="relative top-2 z-10 -mt-14 block h-24 w-full sm:-mt-16 sm:h-32"
            viewBox="0 0 1440 140"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
        >
            <path
                d="M0 92 C240 56 470 120 720 92 C960 64 1200 58 1440 104 V0 H0 Z"
                fill="#2f2a85"
            />
            <path
                d="M0 92 C240 56 470 120 720 92 C960 64 1200 58 1440 104"
                fill="none"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
            />
        </svg>
    );
}