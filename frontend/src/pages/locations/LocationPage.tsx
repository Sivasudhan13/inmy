/**
 * Location landing page — unique content for each city.
 * Route: /locations/:city  (tiruppur | coimbatore | erode | chennai)
 */
import React, { useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Smartphone,
  Globe,
  Code2,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';

// ─── City config ──────────────────────────────────────────────────────────────

interface CityConfig {
  name: string;
  slug: string;
  h1: string;
  intro: string;
  context: string;
  services: { icon: React.ElementType; title: string; desc: string }[];
  useCases: string[];
  faqs: { q: string; a: string }[];
}

const CITY_CONFIGS: Record<string, CityConfig> = {
  tiruppur: {
    name: 'Tiruppur',
    slug: 'tiruppur',
    h1: 'Mobile App & Software Development Company in Tiruppur',
    intro:
      'INMY Solutions is a government-registered (UDYAM-TN-28-0239662) technology company based right here in Tiruppur, Tamil Nadu. We build mobile applications, websites, custom software, and AI solutions for local businesses, startups, and entrepreneurs.',
    context:
      'Tiruppur is the knitwear capital of India, home to thousands of textile manufacturers, exporters, traders, and small businesses. We understand the local business environment and build digital tools that fit how Tiruppur businesses actually work — from inventory management and billing software to customer-facing mobile apps.',
    services: [
      { icon: Smartphone, title: 'Mobile App Development', desc: 'Android and iOS apps for retail, logistics, delivery, booking, and service businesses in Tiruppur.' },
      { icon: Globe, title: 'Website Development', desc: 'Professional websites for textile exporters, trading companies, retail stores, and service businesses in Tiruppur.' },
      { icon: Code2, title: 'Custom Software', desc: 'Business management software, billing systems, inventory trackers, and ERP tools tailored for Tiruppur industries.' },
      { icon: Sparkles, title: 'AI & Automation', desc: 'Automate repetitive business processes and add intelligent features to your existing systems.' },
    ],
    useCases: [
      'Textile export business websites & order management apps',
      'Retail shop billing & inventory software',
      'Logistics & delivery tracking apps',
      'Booking & appointment management apps',
      'Staff attendance & payroll systems',
      'Customer communication & CRM tools',
      'B2B marketplace platforms for local trade',
      'College & school management systems',
    ],
    faqs: [
      { q: 'Is INMY Solutions based in Tiruppur?', a: 'Yes. INMY Solutions is registered and based in Tiruppur (Kalipalayam, Vavipalayam area), Tamil Nadu. Our Udyam Registration Number is UDYAM-TN-28-0239662.' },
      { q: 'Do you build software for textile businesses in Tiruppur?', a: 'Yes. We understand Tiruppur\'s textile and export industry and can build order management, inventory, billing, and logistics software for textile companies.' },
      { q: 'Can I meet the team in person?', a: 'Yes. As a Tiruppur-based company, we can meet locally to discuss your project. Contact us at +91 81443 37544 to arrange a meeting.' },
      { q: 'Do you work with small businesses in Tiruppur?', a: 'Absolutely. We work with businesses of all sizes — from small shops and startups to growing SMEs and larger companies in Tiruppur.' },
    ],
  },

  coimbatore: {
    name: 'Coimbatore',
    slug: 'coimbatore',
    h1: 'Mobile App & Software Development Company in Coimbatore',
    intro:
      'INMY Solutions serves businesses and startups in Coimbatore with mobile app development, web development, custom software, and AI solutions. We build digital products that help Coimbatore businesses grow and serve their customers better.',
    context:
      'Coimbatore is a major industrial and technology hub in Tamil Nadu — home to engineering companies, textile manufacturers, startups, educational institutions, healthcare providers, and service businesses. We understand the diversity of Coimbatore\'s business landscape and build technology solutions that address real local needs.',
    services: [
      { icon: Smartphone, title: 'Mobile App Development', desc: 'Android and iOS apps for Coimbatore businesses — delivery apps, booking platforms, service marketplaces, and customer tools.' },
      { icon: Globe, title: 'Website Development', desc: 'Professional websites for engineering companies, manufacturers, educational institutions, and service businesses in Coimbatore.' },
      { icon: Code2, title: 'Custom Software', desc: 'Business management systems, ERP tools, and custom platforms for Coimbatore\'s engineering and manufacturing sector.' },
      { icon: Sparkles, title: 'AI Solutions', desc: 'AI-powered tools, intelligent automation, and data-driven applications for businesses in Coimbatore.' },
    ],
    useCases: [
      'Engineering company websites & client portals',
      'Manufacturing ERP & production tracking software',
      'Educational institution management systems',
      'Healthcare appointment & clinic management apps',
      'Delivery & logistics tracking applications',
      'Retail & e-commerce platforms for Coimbatore businesses',
      'Service business booking & CRM apps',
      'Real estate listing & property management platforms',
    ],
    faqs: [
      { q: 'Does INMY Solutions serve businesses in Coimbatore?', a: 'Yes. While INMY is based in Tiruppur, we actively serve businesses in Coimbatore. We work remotely and can visit for key meetings. Contact us at +91 81443 37544.' },
      { q: 'Can you build apps for Coimbatore\'s engineering industry?', a: 'Yes. We build production tracking, quality management, inventory, and client management software for engineering and manufacturing businesses.' },
      { q: 'Do you build apps for healthcare providers in Coimbatore?', a: 'Yes. We build appointment booking apps, patient management systems, and clinic administration software for healthcare providers.' },
      { q: 'How do I start a project if I\'m in Coimbatore?', a: 'You can contact us via WhatsApp, phone, or email. We handle the full project remotely with video calls, shared documents, and regular progress updates.' },
    ],
  },

  erode: {
    name: 'Erode',
    slug: 'erode',
    h1: 'Mobile App & Software Development Company in Erode',
    intro:
      'INMY Solutions serves businesses and entrepreneurs in Erode with mobile application development, website development, custom software, and digital solutions. We build practical technology tools that help Erode businesses operate more efficiently and reach more customers.',
    context:
      'Erode is known for its textile industry, turmeric trade, agricultural produce markets, and growing small business community. We work with traders, manufacturers, retailers, and service providers in Erode to build digital tools that solve real problems — from inventory management to customer-facing apps.',
    services: [
      { icon: Smartphone, title: 'Mobile App Development', desc: 'Android and iOS apps for trading, retail, agriculture, delivery, and service businesses in Erode.' },
      { icon: Globe, title: 'Website Development', desc: 'Business websites and e-commerce platforms for textile companies, traders, and retailers in Erode.' },
      { icon: Code2, title: 'Custom Software', desc: 'Inventory management, billing software, and business management tools tailored for Erode businesses.' },
      { icon: Sparkles, title: 'Business Automation', desc: 'Automate billing, communication, and reporting processes to save time and reduce errors.' },
    ],
    useCases: [
      'Textile and fabric trading business websites',
      'Agricultural produce trading platforms',
      'Retail shop billing & inventory software',
      'B2B trading marketplace platforms',
      'Delivery and transport tracking apps',
      'Service business appointment management',
      'Educational institution portals',
      'Small business digital presence creation',
    ],
    faqs: [
      { q: 'Does INMY Solutions serve businesses in Erode?', a: 'Yes. We serve businesses in Erode remotely with the same quality and attention as local clients. We\'re a short distance from Erode and can meet when needed.' },
      { q: 'Can you build software for textile and trading businesses in Erode?', a: 'Yes. We understand the trading and textile business workflows and can build inventory, billing, order management, and customer communication tools.' },
      { q: 'What is the process for starting a project from Erode?', a: 'Start by contacting us via WhatsApp at +91 81443 37544 or email. We discuss requirements, provide a proposal, and begin work after agreement — entirely remote.' },
      { q: 'Do you build websites for small businesses in Erode?', a: 'Yes. We build professional websites for businesses of all sizes in Erode — from single-page business cards to full e-commerce platforms.' },
    ],
  },

  chennai: {
    name: 'Chennai',
    slug: 'chennai',
    h1: 'Mobile App & Software Development Services in Chennai',
    intro:
      'INMY Solutions serves businesses and startups in Chennai with mobile app development, web development, AI solutions, and custom software engineering. We bring Tamil Nadu-based technology expertise and competitive pricing to Chennai businesses.',
    context:
      'Chennai is Tamil Nadu\'s largest city and a major technology and business hub — home to IT companies, startups, healthcare enterprises, educational institutions, logistics businesses, and retail chains. We serve Chennai clients remotely with the same engineering quality and discipline we apply to every project.',
    services: [
      { icon: Smartphone, title: 'Mobile App Development', desc: 'Custom Android and iOS applications for Chennai startups and businesses across all industry verticals.' },
      { icon: Globe, title: 'Web Application Development', desc: 'Modern React-based web applications, SaaS platforms, and business portals for Chennai companies.' },
      { icon: Code2, title: 'Custom Software Development', desc: 'Enterprise software, SaaS tools, and custom business applications for Chennai\'s corporate and startup ecosystem.' },
      { icon: Sparkles, title: 'AI & Innovation', desc: 'AI-powered features, intelligent automation, and machine learning integration for technology-forward Chennai businesses.' },
    ],
    useCases: [
      'Startup MVP development and product launches',
      'Healthcare app development for Chennai clinics and hospitals',
      'Logistics and delivery tracking platforms',
      'Education technology (EdTech) applications',
      'On-demand service marketplace apps',
      'Corporate internal tools and employee management systems',
      'AI chatbot integration for customer service',
      'SaaS platform development for B2B businesses',
    ],
    faqs: [
      { q: 'Does INMY Solutions serve clients in Chennai?', a: 'Yes. We serve Chennai-based businesses and startups remotely. As a Tamil Nadu company, we understand Chennai\'s market and can collaborate effectively online.' },
      { q: 'Can INMY compete with Chennai\'s local IT companies?', a: 'Yes. We offer high-quality engineering with the responsiveness and cost-effectiveness of a focused team, without the overheads of large IT firms.' },
      { q: 'Do you work with Chennai startups for MVP development?', a: 'Yes. We regularly help startups build their first product — from requirements and design to a launch-ready MVP on Android, iOS, or web.' },
      { q: 'How do I begin a project with INMY from Chennai?', a: 'Contact us via WhatsApp (+91 81443 37544) or email. We schedule an initial call to understand your requirements and provide a detailed proposal within a few business days.' },
    ],
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const LocationPage: React.FC = () => {
  const { city } = useParams<{ city: string }>();
  const cfg = city ? CITY_CONFIGS[city] : null;

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [city]);

  if (!cfg) return <Navigate to="/" replace />;

  return (
    <main className="bg-white text-[#0B0B0D]">
      {/* Hero */}
      <section className="relative border-b border-[#E9E9EC] bg-[#F7F7F9] py-20 sm:py-28 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundSize: '56px 56px',
            backgroundImage:
              'linear-gradient(to right, rgba(156,47,241,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(156,47,241,0.05) 1px, transparent 1px)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs text-[#6B6870]">
              <li><Link to="/" className="hover:text-[#9C2FF1] transition-colors">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/services" className="hover:text-[#9C2FF1] transition-colors">Services</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0B0B0D] font-medium">{cfg.name}</li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#F3E6FC] flex items-center justify-center">
              <MapPin className="w-6 h-6 text-[#9C2FF1]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">
              Serving {cfg.name}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.2rem] font-extrabold tracking-tight leading-[1.1] text-[#0B0B0D]">
            {cfg.h1}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl leading-relaxed">
            {cfg.intro}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={COMPANY_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Discuss on WhatsApp</span>
            </a>
            <a
              href={COMPANY_INFO.contact.emailHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Us</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Local context */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D] mb-4">
            Technology for {cfg.name} Businesses
          </h2>
          <p className="text-base text-[#6B6870] leading-relaxed">{cfg.context}</p>
        </div>
      </section>

      {/* Services */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight mb-10">
            Our Services in {cfg.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {cfg.services.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <motion.div
                  key={svc.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="rounded-2xl border border-[#E9E9EC] bg-white p-6 hover:border-[#9C2FF1]/40 hover:bg-[#F5EEFF] transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F3E6FC] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#9C2FF1]" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B0B0D]">{svc.title}</h3>
                  <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">{svc.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D] mb-8">
            What We Build for {cfg.name} Businesses
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cfg.useCases.map((uc) => (
              <div key={uc} className="flex items-center gap-3 text-sm text-[#0B0B0D]">
                <CheckCircle2 className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                <span>{uc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold text-[#0B0B0D] mb-10">
            Questions About Our {cfg.name} Services
          </h2>
          <div className="space-y-5">
            {cfg.faqs.map((faq) => (
              <div key={faq.q} className="rounded-xl border border-[#E9E9EC] bg-white p-6">
                <h3 className="font-semibold text-[#0B0B0D]">{faq.q}</h3>
                <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
            Start Your Project in {cfg.name}
          </h2>
          <p className="mt-4 text-base text-[#6B6870]">
            Contact INMY Solutions to discuss your software, app, or website requirements.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={COMPANY_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={COMPANY_INFO.contact.emailHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Send an Email</span>
            </a>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/services" className="text-[#9C2FF1] hover:underline">All Services</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/services/mobile-app-development" className="text-[#9C2FF1] hover:underline">Mobile App Development</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/services/web-development" className="text-[#9C2FF1] hover:underline">Web Development</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/contact" className="text-[#9C2FF1] hover:underline">Contact Us</Link>
          </div>
        </div>
      </section>
    </main>
  );
};
