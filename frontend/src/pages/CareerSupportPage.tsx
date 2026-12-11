import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  FileText,
  GraduationCap,
  Mail,
  MessageSquare,
  Target,
  Users,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';

const GUIDANCE_AREAS = [
  {
    icon: FileText,
    title: 'Resume Preparation',
    desc: 'Build a software engineering resume that highlights your projects, skills, and practical experience clearly. We cover resume structure, project descriptions, and what hiring managers look for.',
  },
  {
    icon: Code2,
    title: 'Technical Interview Preparation',
    desc: 'Practice data structures, algorithms, and coding problems. Understand how technical rounds work at software companies and how to approach problem-solving questions.',
  },
  {
    icon: Users,
    title: 'HR & Communication Rounds',
    desc: 'Prepare for HR interviews, group discussions, and communication rounds. Learn how to present yourself professionally and answer common HR questions confidently.',
  },
  {
    icon: Target,
    title: 'Portfolio & GitHub Profile',
    desc: 'Build a GitHub portfolio with real projects that demonstrates your skills to employers. Learn how to present projects clearly and write good README documentation.',
  },
  {
    icon: Briefcase,
    title: 'Career Path Guidance',
    desc: 'Understand different software engineering career paths — frontend, backend, mobile, AI, DevOps. Get guidance on which path suits your skills and interests.',
  },
  {
    icon: GraduationCap,
    title: 'Skill Gap Identification',
    desc: 'Identify what skills you need to develop for your target role and get a learning roadmap that prioritises the most important areas.',
  },
];

const WHAT_WE_DO_NOT_PROMISE = [
  'We do not guarantee job placements or employment.',
  'We do not promise specific salary packages.',
  'We do not have a formal placement cell or recruitment partnerships at this stage.',
  'Job outcomes depend on your effort, skills, portfolio quality, and the job market.',
];

const FAQS = [
  {
    q: 'Is this a placement guarantee program?',
    a: 'No. INMY does not guarantee placements or employment. We provide career guidance, skill development support, and interview preparation to improve your readiness. Getting hired depends on your skills, portfolio, effort, and the job market.',
  },
  {
    q: 'Who is this career support for?',
    a: 'Software engineering students, freshers (0–1 year experience), and career changers who want to transition into software roles. Particularly helpful for students who have done INMY Academy training or internships.',
  },
  {
    q: 'Is this connected to the INMY Academy training programs?',
    a: 'Yes. Career support complements the INMY Academy training and internship programs. Students who complete our courses or internships get focused guidance on how to present their new skills to employers.',
  },
  {
    q: 'How do I access career support?',
    a: 'Contact us through WhatsApp or email. We discuss your current situation, skills, and career goals, and provide structured guidance from there.',
  },
  {
    q: 'Is there a cost for career guidance?',
    a: 'Contact us to discuss the current availability and structure of career support. This may be provided as part of a training or internship program.',
  },
];

export const CareerSupportPage: React.FC = () => {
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
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs text-[#6B6870]">
              <li><Link to="/" className="hover:text-[#9C2FF1] transition-colors">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/academy" className="hover:text-[#9C2FF1] transition-colors">Academy</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0B0B0D] font-medium">Career Support</li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#F3E6FC] flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-[#9C2FF1]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">Career Support</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#0B0B0D]">
            Software Career Guidance
            <span className="block text-[#9C2FF1] mt-1">for Freshers — Tamil Nadu</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl leading-relaxed">
            INMY provides career guidance and job readiness support for software engineering freshers and students in Tamil Nadu. We help you prepare your resume, sharpen your technical interview skills, build a project portfolio, and understand your career options — honestly, without false promises.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`${COMPANY_INFO.contact.whatsappHref}?text=${encodeURIComponent('Hi INMY, I would like to know more about career guidance for freshers.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask on WhatsApp</span>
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

      {/* What we provide */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] mb-10">
            Career Guidance Areas
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GUIDANCE_AREAS.map((area, idx) => {
              const Icon = area.icon;
              return (
                <motion.div
                  key={area.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-6 hover:border-[#9C2FF1]/40 hover:bg-[#F5EEFF] transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F3E6FC] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#9C2FF1]" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B0B0D]">{area.title}</h3>
                  <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">{area.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Honest disclaimer */}
      <section className="py-16 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="rounded-2xl border border-[#E9E9EC] bg-white p-7">
            <h2 className="font-display text-xl font-bold text-[#0B0B0D] mb-4">
              What We Do Not Promise
            </h2>
            <p className="text-sm text-[#6B6870] mb-5 leading-relaxed">
              We believe in honest career guidance. Here is what INMY career support does not include:
            </p>
            <div className="space-y-3">
              {WHAT_WE_DO_NOT_PROMISE.map((item) => (
                <div key={item} className="flex items-start gap-3 text-sm text-[#444]">
                  <span className="w-5 h-5 rounded-full bg-[#FEF2F2] border border-red-200 text-red-500 flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">✕</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 pt-5 border-t border-[#E9E9EC]">
              <div className="flex items-start gap-3 text-sm text-[#444]">
                <CheckCircle2 className="w-5 h-5 text-[#9C2FF1] shrink-0 mt-0.5" />
                <span>What we do provide: honest skill development guidance, interview preparation, portfolio building support, and career direction — based on real experience building software products.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold text-[#0B0B0D] mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-5">
            {FAQS.map((faq) => (
              <div key={faq.q} className="rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] p-6">
                <h3 className="font-semibold text-[#0B0B0D]">{faq.q}</h3>
                <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 bg-[#F7F7F9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] mb-4">
            Start Your Software Career Journey
          </h2>
          <p className="text-base text-[#6B6870] mb-8 max-w-xl mx-auto">
            Reach out to discuss your situation, skills, and what you want to achieve. We will help you figure out the right next steps — honestly.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={`${COMPANY_INFO.contact.whatsappHref}?text=${encodeURIComponent('Hi INMY, I am a fresher looking for career guidance in software engineering.')}`}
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
            <Link to="/academy" className="text-[#9C2FF1] hover:underline">INMY Academy</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/academy/internship" className="text-[#9C2FF1] hover:underline">Internship Program</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/academy/mern-stack" className="text-[#9C2FF1] hover:underline">MERN Stack Training</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/careers" className="text-[#9C2FF1] hover:underline">INMY Careers</Link>
          </div>
        </div>
      </section>
    </main>
  );
};
