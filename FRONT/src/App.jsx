// Mise en page et pages
import Navbar from './composants/navigation/navbar'
import Footer from './composants/footer/footer'
import GoUpArrow from './composants/navigation/GoUpArrow'
import OpenMenu from './composants/navigation/OpenMenu'
import TransitionPage from './composants/animations/TransitionPage'

import NotFound from './pages/404/notfound'

import Accueil from './pages/accueil/accueil';
import VisiteVirtuelle from './pages/visiteVirtuelle/visiteVirtuelle';
import VisiteGuidee from './pages/visite/visiteGuidee';
import JPO from './pages/JPO/JPO';
import PlanningJPO from './pages/JPO/PlanningJPO';
import ActiviteDetails from './pages/JPO/ActiviteDetails';
import Formation from './pages/formation/formation';
import Projets from './pages/projets/Projets';
import Actualites from './pages/actualités/Actualites';
import ActualiteDetails from './pages/actualités/ActualiteDetails';

import MonEspace from './pages/MonEspace/MonEspace';
import Authentification from './pages/auth/auth';

import DashBoardAdmin from './Admin/pagesAdmin/Dashboard';
import RouteProtegee from './session/RouteProtegee';

import CGU from './pages/droits/CGU';
import Cookies from './pages/droits/Cookies';
import MentionsLegales from './pages/droits/MentionsLegales'
import PolitiqueConfidentialite from './pages/droits/PolitiqueConfidentialite';

import SondageJPO from './pages/Sondage/sondage'

import Contact from './pages/contact/contact';
import PlanDuSite from './pages/PlanDuSite/PlanDuSite';

// Librairies
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

// Remonte en haut de page à chaque changement de route
function OnPageChangeScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    const smoother = ScrollSmoother.get()
    if (smoother) {
      smoother.scrollTo(0, false)
      requestAnimationFrame(() => ScrollTrigger.refresh())
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [pathname]);

  return null;
}

function App() {
  useLayoutEffect(() => {
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 0.7,
      effects: true,
      smoothTouch: 0.1,
    })

    return () => smoother.kill()
  }, [])

  return (
    <BrowserRouter>
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <OnPageChangeScrollToTop />
          <Navbar />
          <main className="min-h-screen">
            <Routes>
              <Route path="/" element={<Accueil />} />
              <Route path="/visite-guidee" element={<VisiteGuidee />} />
              <Route path="/MMI/visite-virtuelle" element={<VisiteVirtuelle />} />

              <Route path="/JPO/jpo-details" element={<JPO />} />
              <Route path="/JPO/planning-jpo" element={<PlanningJPO />} />
              <Route path="/JPO/planning-jpo/:slug" element={<ActiviteDetails />} />

              <Route path="/MMI/formation" element={<Formation />} />
              <Route path="/MMI/projets" element={<Projets />} />

              <Route path="/MMI/actus" element={<Actualites />} />
              <Route path="/MMI/actus/:slug" element={<ActualiteDetails />} />

              {/* RouteProtegee : réservé aux utilisateurs connectés */}
              <Route path="/mon-espace" element={<RouteProtegee><MonEspace /></RouteProtegee>} />
              <Route path="/auth" element={<Authentification />} />

              <Route path="/admin/dashboard" element={<RouteProtegee admin><DashBoardAdmin /></RouteProtegee>} />

              <Route path="/cgu" element={<CGU />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/mentions-legales" element={<MentionsLegales />} />
              <Route path="/politique-confidentialite" element={<PolitiqueConfidentialite />} />

              <Route path="/sondage" element={<SondageJPO />} />

              <Route path="/contact" element={<Contact />} />
              <Route path="/planDuSite" element={<PlanDuSite />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>

        <OpenMenu/>
        <GoUpArrow />
      </div>

      {/* hors de #smooth-wrapper pour rester fixe à l'écran */}
      <TransitionPage />
    </BrowserRouter>
  )
}

export default App
