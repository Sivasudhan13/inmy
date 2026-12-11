import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Smartphone,
  ArrowRight,
  CheckCircle2,
  Code2,
  Layers,
  Zap,
  MessageSquare,
  Mail,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';

const FEATURES = [
  'Native Android & iOS development',
  'Cross-platform apps with React Native',
  'Offline-first architecture',
  'Real-time data sync & push notifications',
  'Payment gateway integration',
  'App Store & Google Play deployment',
  'Performance-optimized UX',
  'Ongoing maintenance & updates',
];

const PROCESS = [
  { step: '01', title: 'Discovery & Requirements', desc: 'Understand your business goals, users, and technical requirements before writing a single line of code.' },
  { step: '02', title: 'UI/UX Design', desc: 'Create wireframes and high-fidelity designs focused on intuitive navigation and your brand identity.' },
  { step: '03', title: 'Development & Integration', desc: 'Build the app using proven technologies — React Native, Android (Kotlin/Java), or iOS (Swift).' },
  { step: '04', title: 'Testing & QA', desc: 'Thorough testing across devices, screen sizes, and network conditions before release.' },
  { step: '05', title: 'Launch & Support', desc: 'Deploy to App Store and Google Play, then provide ongoing maintenance and feature updates.' },
];

const FAQS = [
  {
    q: 'How long does it take to develop a mobile app?',
    a: 'A basic mobile app typically takes 6–12 weeks. More complex apps with backend systems, payment integrations, or AI features may take 3–6 months. We provide a detailed timeline after understanding your requirements.',
  },
  {
    q: 'Do you develop apps for both Android and iOS?',
    a: 'Yes. We develop native Android apps, native iOS apps, and cross-platform applications using React Native — which allows one codebase to run on both Android and iOS efficiently.',
  },
  {
    q: 'Can you develop an app for my existing business?',
    a: 'Absolutely. We regularly build apps for existing businesses that want to go digital — from booking systems and service marketplaces to inventory management and customer-facing apps.',
  },
  {
    q: 'What is the cost of mobile app development in India?',
    a: 'App development cost depends on complexity, features, platform, and design requirements. Contact us with your project details and we will provide a transparent estimate.',
  },
  {
    q: 'Do you provide maintenance after the app is launched?',
    a: 'Yes. We offer ongoing maintenance, bug fixes, OS compatibility updates, and feature enhancements after launch.',
  },
];

export const MobileAppDevelopmentPage: React.FC = () => {
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, []);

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
              <li className="text-[#0B0B0D] font-medium">Mobile App Development</li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#F3E6FC] flex items-center justify-center">
              <Smartphone className="w-6 h-6 text-[#9C2FF1]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">Mobile App Development</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.2rem] font-extrabold tracking-tight leading-[1.1] text-[#0B0B0D]">
            Mobile App Development Company
            <span className="block text-[#9C2FF1] mt-1">in Tamil Nadu, India</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl leading-relaxed">
            INMY Solutions builds custom Android and iOS mobile applications for businesses and startups across Tiruppur, Coimbatore, Erode, Chennai, and India. We handle everything from design to App Store deployment.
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

      {/* What we build */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
                What We Build
              </h2>
              <p className="mt-4 text-base text-[#6B6870] leading-relaxed">
                Whether you need a customer-facing app, an internal business tool, or a startup MVP, we engineer mobile applications that are fast, stable, and built to scale.
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FEATURES.map((f) => (
                  <div key={f} className="flex items-center gap-3 text-sm text-[#0B0B0D]">
                    <CheckCircle2 className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {[
                { icon: Smartphone, title: 'Android & iOS', desc: 'Native development or React Native for both platforms from a single codebase.' },
                { icon: Code2, title: 'Clean Architecture', desc: 'Maintainable code structure that makes future updates and scaling straightforward.' },
                { icon: Layers, title: 'Full-Stack Delivery', desc: 'App + backend API + admin dashboard — everything your mobile product needs.' },
                { icon: Zap, title: 'Performance First', desc: 'Fast load times, smooth animations, and optimized battery usage on every device.' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-4 rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] p-5 hover:border-[#9C2FF1]/40 hover:bg-[#F5EEFF] transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-[#F3E6FC] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#9C2FF1]" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0B0B0D]">{item.title}</p>
                      <p className="mt-1 text-sm text-[#6B6870]">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Development Process */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight mb-12 text-center">
            Our Development Process
          </h2>
          <div className="space-y-5">
            {PROCESS.map((p, idx) => (
              <motion.div
                key={p.step}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="flex gap-5 rounded-2xl border border-[#E9E9EC] bg-white p-6 hover:border-[#9C2FF1]/40 hover:bg-[#F5EEFF] transition-colors"
              >
                <span className="font-mono text-lg font-bold text-[#9C2FF1] shrink-0 w-8">{p.step}</span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B0B0D]">{p.title}</h3>
                  <p className="mt-1 text-sm text-[#6B6870] leading-relaxed">{p.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D] mb-4">
            Serving Businesses Across Tamil Nadu
          </h2>
          <p className="text-sm text-[#6B6870] mb-8">We work with clients in Tiruppur, Coimbatore, Erode, Chennai, and beyond.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Tiruppur', 'Coimbatore', 'Erode', 'Chennai', 'Tamil Nadu', 'India'].map((loc) => (
              <span key={loc} className="rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-4 py-2 text-sm font-medium text-[#0B0B0D]">
                {loc}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
            <Link to="/locations/tiruppur" className="text-[#9C2FF1] hover:underline">Mobile app development Tiruppur</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/locations/coimbatore" className="text-[#9C2FF1] hover:underline">App development Coimbatore</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/locations/erode" className="text-[#9C2FF1] hover:underline">App development Erode</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/locations/chennai" className="text-[#9C2FF1] hover:underline">App development Chennai</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold text-[#0B0B0D] mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-5">
            {FAQS.map((faq) => (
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
            Ready to Build Your Mobile App?
          </h2>
          <p className="mt-4 text-base text-[#6B6870]">
            Tell us about your project and we'll help you turn your idea into a live mobile application.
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
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/services" className="text-[#9C2FF1] hover:underline">All Services</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/services/android-app-development" className="text-[#9C2FF1] hover:underline">Android Development</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/services/ios-app-development" className="text-[#9C2FF1] hover:underline">iOS Development</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/services/web-development" className="text-[#9C2FF1] hover:underline">Web Development</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/our-work" className="text-[#9C2FF1] hover:underline">Our Portfolio</Link>
          </div>
        </div>
      </section>
    </main>
  );
};
