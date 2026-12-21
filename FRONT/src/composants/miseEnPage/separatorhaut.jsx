// Vague qui ouvre le haut d'une section bleue
export default function SeparatorHaut() {
    return (
        <svg
            className="relative top-1 z-10 -mt-14 block h-24 w-full sm:-mt-16 sm:h-32"
            viewBox="0 0 1440 140"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
        >
            <path
                d="M0 48 C240 84 470 20 720 48 C960 76 1200 82 1440 36 V140 H0 Z"
                fill="#2f2a85"
            />
            <path
                d="M0 48 C240 84 470 20 720 48 C960 76 1200 82 1440 36"
                fill="none"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
            />
        </svg>
    );
}