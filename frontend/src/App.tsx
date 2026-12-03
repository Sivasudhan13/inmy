import React, { Suspense, lazy, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SheruVoiceAssistant } from './components/SheruVoiceAssistant';
import { SeoManager } from './components/SeoManager';
import { VehicleCruiserProvider } from './context/VehicleCruiserContext';
import { GlobalVehicleOverlay } from './components/GlobalVehicleOverlay';
import { Hero } from './sections/Hero';
import { TechStrip } from './sections/TechStrip';
import { ControlToExecution } from './sections/ControlToExecution';
import { InmyActionStory } from './sections/InmyActionStory';
import { Approach } from './sections/Approach';
import { OurWork } from './sections/OurWork';
import { Capabilities } from './sections/Capabilities';
import { Innovation } from './sections/Innovation';
import { Commitment } from './sections/Commitment';
import { About } from './sections/About';
import { Careers } from './sections/Careers';
import { Faq } from './sections/Faq';
import { Contact } from './sections/Contact';
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const IndustriesPage = lazy(() => import('./pages/IndustriesPage').then((m) => ({ default: m.IndustriesPage })));
const InnovationPage = lazy(() => import('./pages/InnovationPage').then((m) => ({ default: m.InnovationPage })));
const OurWorkPage = lazy(() => import('./pages/OurWorkPage').then((m) => ({ default: m.OurWorkPage })));
const AcademyPage = lazy(() => import('./pages/AcademyPage').then((m) => ({ default: m.AcademyPage })));
const CareersPage = lazy(() => import('./pages/CareersPage').then((m) => ({ default: m.CareersPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const CityPage = lazy(() => import('./pages/CityPage').then((m) => ({ default: m.CityPage })));
import { scrollToSection } from './utils/scroll';

const HomePage: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      window.setTimeout(() => scrollToSection(id), 80);
    }
  }, [location.hash]);

  return (
    <main>
      <Hero />
      <TechStrip />
      <ControlToExecution />
      <InmyActionStory />
      <Approach />
      <OurWork />
      <Capabilities />
      <Innovation />
      <Commitment />
      <About />
      <Careers />
      <Faq />
      <Contact />
    </main>
  );
};

export function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <VehicleCruiserProvider>
          <SeoManager />
          <div className="min-h-screen bg-white text-[#0B0B0D] flex flex-col">
          <motion.div
            style={{ scaleX }}
            className="fixed top-0 left-0 right-0 h-[2.5px] bg-[#9C2FF1] origin-left z-50 pointer-events-none"
            aria-hidden="true"
          />
          <Navbar />
          <div className="flex-1">
            <Suspense
              fallback={
                <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-[#64748B]">
                  Loading INMY...
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/industries" element={<IndustriesPage />} />
                <Route path="/innovation" element={<InnovationPage />} />
                <Route path="/our-work" element={<OurWorkPage />} />
                <Route path="/academy" element={<AcademyPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/city" element={<CityPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </div>
          <Footer />
          <SheruVoiceAssistant />
          <GlobalVehicleOverlay />
        </div>
        </VehicleCruiserProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
