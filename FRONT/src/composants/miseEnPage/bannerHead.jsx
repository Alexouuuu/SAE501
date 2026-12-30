// maxime derènes

import pattern from "../../images/pattern2.webp"
import motif from "../../images/svg/topography.svg";

// Bandeau décoratif en haut des pages
export default function BannerHead({ banner = pattern } = {}) {
    return(
        <div
            aria-hidden="true"
            className="h-50 w-full bg-mmi-bleu-pale"
            style={{ backgroundImage: `url(${motif})` }}
        />
    )
}