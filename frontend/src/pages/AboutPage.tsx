import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  Brain,
  Cpu,
  Mail,
  MessageSquare,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { FounderCard } from '../components/FounderCard';
import { ThiruvalluvarWisdom } from '../components/ThiruvalluvarWisdom';

export const AboutPage: React.FC = () => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  });
  const timelineScaleY = useSpring(timelineProgress, {
    stiffness: 120,
    damping: 24,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const facts = [
    {
      label: 'Company',
      value: 'INMY — Technology, Software Engineering & Innovation Company.',
    },
    {
      label: 'Founder',
      value: `${COMPANY_INFO.founder.name} (${COMPANY_INFO.founder.designation})`,
    },
    {
      label: 'What we do',
      value:
        'We design and engineer mobile applications, web platforms, and AI-enabled software systems while exploring neuroscience and emerging technologies.',
    },
    {
      label: 'Focus areas',
      value:
        'Artificial Intelligence, Mobile & Web Engineering, Intelligent Automation, Neuroscience & Brain-Computer Interface concepts.',
    },
    {
      label: 'Location',
      value: COMPANY_INFO.contact.locationFull,
      href: COMPANY_INFO.contact.mapsHref,
      external: true,
    },
    {
      label: 'Phone',
      value: COMPANY_INFO.contact.phoneDisplay,
      href: COMPANY_INFO.contact.phoneHref,
    },
    {
      label: 'Email',
      value: COMPANY_INFO.contact.email,
      href: COMPANY_INFO.contact.emailHref,
    },
  ];

  const snapshots = [
    {
      title: 'Artificial Intelligence',
      subtitle: 'Applied ML & Intelligent Assistants',
      icon: Sparkles,
    },
    {
      title: 'Neuroscience & BCI',
      subtitle: 'EEG & Neural Data Exploration',
      icon: Brain,
    },
    {
      title: 'Mobile & Web Systems',
      subtitle: 'Android, iOS & Cloud Platforms',
      icon: Smartphone,
    },
    {
      title: 'Emerging Technologies',
      subtitle: 'Automation & Computer Vision',
      icon: Cpu,
    },
  ];

  return (
    <main className="bg-white text-[#0B0B0D]">
      {/* 1. Centered Hero Banner (Home Page Palette) */}
      <section className="relative overflow-hidden border-b border-[#E9E9EC] bg-[#F7F7F9] py-20 sm:py-28">
        <div
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            backgroundSize: '56px 56px',
            backgroundImage:
              'linear-gradient(to right, rgba(156,47,241,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(156,47,241,0.05) 1px, transparent 1px)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.12]">
            <span className="block text-[#0B0B0D]">
              About INMY, a Technology &amp;
            </span>
            <span className="block text-[#9A9BA1] font-semibold mt-1">
              Innovation Company in Tamil Nadu
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#6B6870] max-w-2xl mx-auto leading-relaxed">
            INMY designs, engineers, and explores{' '}
            <Link
              to="/#services"
              className="text-[#9C2FF1] underline underline-offset-4 hover:bg-[#F5EEFF] px-1 rounded transition-colors"
            >
              Android, iOS, and web platforms
            </Link>{' '}
            alongside{' '}
            <Link
              to="/#innovation"
              className="text-[#9C2FF1] underline underline-offset-4 hover:bg-[#F5EEFF] px-1 rounded transition-colors"
            >
              artificial intelligence and neuroscience
            </Link>
            . Based in Tamil Nadu, India, we focus on solving real-world challenges through thoughtful engineering.
          </p>
        </div>
      </section>

      {/* THIRUVALLUVAR WISDOM (Centered Sitting + Speaking Kural 619) */}
      <ThiruvalluvarWisdom />

      {/* 2. WHAT WE DO */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
            What We Do
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15]">
            <span className="text-[#0B0B0D]">Intelligent software for </span>
            <span className="text-[#9A9BA1] font-semibold">
              businesses, platforms and emerging tech
            </span>
          </h2>

          <div className="mt-6 space-y-4 text-base text-[#6B6870] leading-relaxed">
            <p>
              INMY is a technology and innovation company focused on creating meaningful digital solutions. We plan, design, engineer, and refine software applications while actively researching emerging domains.
            </p>
            <p>
              From{' '}
              <Link
                to="/#our-work"
                className="text-[#9C2FF1] underline underline-offset-4 hover:bg-[#F5EEFF] px-1 rounded transition-colors"
              >
                mobile and web ecosystems
              </Link>{' '}
              to{' '}
              <Link
                to="/#innovation"
                className="text-[#9C2FF1] underline underline-offset-4 hover:bg-[#F5EEFF] px-1 rounded transition-colors"
              >
                AI and exploratory neuroscience
              </Link>
              , our work bridges practical product engineering with forward-looking research.
            </p>
          </div>

          <ul className="mt-7 space-y-2.5 text-sm sm:text-base text-[#6B6870]">
            {[
              {
                title: 'Product planning',
                text: 'turning an ambitious idea or manual workflow into a clear, structured technical architecture.',
              },
              {
                title: 'UX/UI design',
                text: 'clean interfaces and intuitive user flows crafted before development begins.',
              },
              {
                title: 'Android, iOS & web engineering',
                text: 'reliable mobile applications, web platforms, and backend systems built for everyday use.',
              },
              {
                title: 'AI & intelligent automation',
                text: 'integrating practical machine learning, intelligent assistants, and automated workflows.',
              },
              {
                title: 'Research & prototyping',
                text: 'exploring EEG signal processing concepts, neural data, computer vision, and emerging technologies.',
              },
            ].map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-3 rounded-xl px-3 py-2 -mx-3 hover:bg-[#F5EEFF] transition-colors duration-200"
              >
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#9C2FF1] shrink-0" />
                <span>
                  <strong className="font-semibold text-[#0B0B0D]">
                    {item.title}:
                  </strong>{' '}
                  {item.text}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 space-y-3 text-sm sm:text-base text-[#6B6870] leading-relaxed">
            <p>
              Led by founder <strong className="text-[#0B0B0D]">{COMPANY_INFO.founder.name}</strong>, INMY brings together product design, software engineering, and exploratory research.
            </p>
            <p>
              Our{' '}
              <Link
                to="/#our-work"
                className="text-[#9C2FF1] underline underline-offset-4 hover:bg-[#F5EEFF] px-1 rounded transition-colors"
              >
                work categories
              </Link>{' '}
              span intelligent digital platforms, mobile ecosystems, e-commerce, booking systems, and experimental R&amp;D. To discuss a requirement,{' '}
              <Link
                to="/#contact"
                className="text-[#9C2FF1] underline underline-offset-4 hover:bg-[#F5EEFF] px-1 rounded transition-colors"
              >
                contact our team
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* 3. INMY IN FOCUS BAND */}
      <section className="py-16 sm:py-20 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
              INMY IN <span className="text-[#9C2FF1]">FOCUS</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B0D] uppercase md:text-right">
              IMAGINE. RESEARCH. ENGINEER.
              <br />
              <span className="text-[#9A9BA1] font-semibold">INNOVATE.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {snapshots.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="rounded-2xl border border-[#E9E9EC] bg-white p-6 shadow-sm flex flex-col justify-between h-52 transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#6B6870] mt-1">{card.subtitle}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CENTERED STATEMENT + TIMELINE */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
              ABOUT <span className="text-[#9C2FF1]">INMY</span>
            </p>
            <p className="mt-5 font-display text-2xl sm:text-3xl font-bold text-[#0B0B0D] leading-snug">
              INMY is a technology and innovation company focused on creating meaningful digital solutions—bridging practical software engineering with artificial intelligence, neuroscience, and emerging technologies.
            </p>
          </div>

          {/* 2-Column Visual + Vertical Timeline */}
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E9E9EC] bg-[#0B0B0D] text-white p-7 sm:p-8 shadow-md">
                <span className="inline-block rounded-full bg-[#9C2FF1]/20 text-[#F3E6FC] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                  Curiosity to Engineering
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold leading-snug">
                  {COMPANY_INFO.tagline}
                </h3>
                <p className="mt-3 text-sm text-[#9A9BA1] leading-relaxed">
                  Every system we build starts with understanding the problem deeply, researching the right architecture, and engineering for long-term reliability.
                </p>
                <div className="mt-8 pt-5 border-t border-white/10 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="block text-[#9A9BA1]">Focus</span>
                    <span className="font-semibold text-white">AI · Apps · R&amp;D</span>
                  </div>
                  <div>
                    <span className="block text-[#9A9BA1]">Location</span>
                    <span className="font-semibold text-white">Tamil Nadu, India</span>
                  </div>
                </div>
              </div>
            </div>

            <div ref={timelineRef} className="lg:col-span-7 relative pl-8 space-y-6 border-l border-[#E9E9EC] ml-3">
              {/* Scroll-driven purple progress line */}
              <motion.div
                style={reducedMotion ? undefined : { scaleY: timelineScaleY }}
                className="absolute -left-px top-0 bottom-0 w-[2px] origin-top bg-[#9C2FF1]"
                aria-hidden="true"
              />
              {[
                {
                  title: 'How We Started',
                  active: true,
                  body: 'INMY was founded by Sivasudhan E with a clear vision: to build a technology company that does not limit itself to conventional software delivery, but actively explores AI, neuroscience, and next-generation digital systems.',
                },
                {
                  title: 'Our Mission',
                  active: false,
                  body: 'To transform ambitious ideas into dependable mobile applications, web platforms, and intelligent software through thoughtful engineering and user-centered design.',
                },
                {
                  title: 'Our Vision',
                  active: false,
                  body: 'To bridge applied software engineering with exploratory research in artificial intelligence, brain-computer interfaces, and emerging technologies.',
                },
              ].map((milestone) => (
                <div
                  key={milestone.title}
                  className="relative rounded-xl p-4 -ml-2 transition-colors duration-200 hover:bg-[#F5EEFF]"
                >
                  <span
                    className={`absolute -left-[33px] top-5 w-4 h-4 rounded border-2 flex items-center justify-center bg-white ${
                      milestone.active ? 'border-[#9C2FF1]' : 'border-[#D6D6DA]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        milestone.active ? 'bg-[#9C2FF1]' : 'bg-[#9A9BA1]'
                      }`}
                    />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#9C2FF1]">
                    {milestone.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#6B6870] leading-relaxed">
                    {milestone.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. LEADERSHIP / FOUNDER */}
      <section className="py-16 sm:py-20 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
            MEET <span className="text-[#9C2FF1]">LEADERSHIP</span>
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight uppercase">
            FOUNDER &amp; <span className="text-[#9A9BA1] font-semibold">VISION</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4">
              <FounderCard ctaLabel={`Email ${COMPANY_INFO.founder.name}`} />
            </div>

            <div className="md:col-span-8 space-y-4">
              <p className="text-base sm:text-lg text-[#6B6870] leading-relaxed">
                {COMPANY_INFO.founder.statement}
              </p>
              <p className="text-sm text-[#6B6870] leading-relaxed">
                At INMY, leadership stays directly involved in technology exploration, system architecture, and collaborating with partners and builders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMPANY FACTS TABLE */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
            COMPANY FACTS
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
            <span className="text-[#0B0B0D]">ABOUT </span>
            <span className="text-[#9A9BA1] font-semibold">INMY</span>
          </h2>

          <div className="mt-8 divide-y divide-[#E9E9EC] border-t border-[#E9E9EC]">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="py-4 sm:py-5 px-3 -mx-3 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-start transition-colors duration-200 hover:bg-[#F5EEFF]"
              >
                <div className="sm:col-span-3 text-sm font-semibold text-[#0B0B0D]">
                  {fact.label}
                </div>
                <div className="sm:col-span-9 text-sm sm:text-[15px] text-[#6B6870]">
                  {fact.href ? (
                    <a
                      href={fact.href}
                      target={fact.external ? '_blank' : undefined}
                      rel={fact.external ? 'noopener noreferrer' : undefined}
                      className="text-[#9C2FF1] underline underline-offset-4 hover:text-[#352673]"
                    >
                      {fact.value}
                    </a>
                  ) : (
                    fact.value
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CONNECT WITH OUR FOUNDER CARD */}
      <section className="py-16 sm:py-20 bg-[#F7F7F9]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="rounded-3xl border border-[#E9E9EC] bg-white p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-colors duration-200 hover:border-[#9C2FF1]/40">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#9C2FF1] uppercase tracking-tight">
                Connect With Our Founder!
              </h2>
              <p className="text-sm sm:text-base text-[#6B6870] leading-relaxed">
                Looking to build a mobile application, modern web platform, or explore AI and emerging technology solutions? Reach out directly to discuss your idea or requirement.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={COMPANY_INFO.contact.emailHref}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email {COMPANY_INFO.founder.name}</span>
                </a>

                <a
                  href={COMPANY_INFO.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>In WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end">
              <div className="rounded-2xl bg-[#F5EEFF] p-5 text-sm text-[#0B0B0D]/80 leading-relaxed w-full">
                &ldquo;Innovation begins with curiosity, grows through research and becomes meaningful through engineering.&rdquo;
              </div>
              <div className="mt-4 flex flex-col items-end self-end">
                <span className="inline-block bg-[#9C2FF1] text-white text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-md">
                  {COMPANY_INFO.founder.name}
                </span>
                <span className="mt-1 bg-[#F3E6FC] text-[#352673] text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded">
                  Founder, INMY
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
