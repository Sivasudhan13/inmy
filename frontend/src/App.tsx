import React, { Suspense, lazy, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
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
import { BlogTeaser } from './sections/BlogTeaser';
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
// SEO: service sub-pages
const MobileAppDevelopmentPage = lazy(() =>
  import('./pages/services/MobileAppDevelopmentPage').then((m) => ({ default: m.MobileAppDevelopmentPage }))
);
const ServiceSubPage = lazy(() =>
  import('./pages/services/ServiceSubPage').then((m) => ({ default: m.ServiceSubPage }))
);
// SEO: location pages
const LocationPage = lazy(() =>
  import('./pages/locations/LocationPage').then((m) => ({ default: m.LocationPage }))
);
// SEO: academy sub-pages
const AcademySubPage = lazy(() =>
  import('./pages/academy/AcademySubPage').then((m) => ({ default: m.AcademySubPage }))
);
// SEO: career support
const CareerSupportPage = lazy(() =>
  import('./pages/CareerSupportPage').then((m) => ({ default: m.CareerSupportPage }))
);
// SEO: project detail pages
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
// SEO: case studies
const CaseStudiesPage = lazy(() =>
  import('./pages/CaseStudiesPage').then((m) => ({ default: m.CaseStudiesPage }))
);
// SEO: blog
const BlogPage = lazy(() =>
  import('./pages/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const BlogPostPage = lazy(() =>
  import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage }))
);
// 404
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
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
      <BlogTeaser />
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
                {/* Service sub-pages */}
                <Route path="/services/mobile-app-development" element={<MobileAppDevelopmentPage />} />
                <Route path="/services/:slug" element={<ServiceSubPage />} />
                {/* Location pages */}
                <Route path="/locations/:city" element={<LocationPage />} />
                <Route path="/industries" element={<IndustriesPage />} />
                <Route path="/innovation" element={<InnovationPage />} />
                <Route path="/projects" element={<OurWorkPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                <Route path="/case-studies" element={<CaseStudiesPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                {/* Academy + sub-pages */}
                <Route path="/academy" element={<AcademyPage />} />
                <Route path="/academy/:track" element={<AcademySubPage />} />
                {/* Career support */}
                <Route path="/career-support" element={<CareerSupportPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/city" element={<CityPage />} />
                <Route path="*" element={<NotFoundPage />} />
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
