/**
 * Academy sub-pages: MERN Stack, Full Stack, Internship.
 * Route: /academy/:track  (mern-stack | full-stack | internship)
 */
import React, { useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  GraduationCap,
  Laptop,
  Mail,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';

interface TrackConfig {
  slug: string;
  icon: React.ElementType;
  label: string;
  h1: string;
  intro: string;
  whatYouLearn: string[];
  whoFor: string;
  duration: string;
  mode: string;
  outcome: string;
  curriculum: { module: string; topics: string[] }[];
  faqs: { q: string; a: string }[];
}

const TRACKS: Record<string, TrackConfig> = {
  'mern-stack': {
    slug: 'mern-stack',
    icon: Code2,
    label: 'MERN Stack Training',
    h1: 'MERN Stack Development Training — Tamil Nadu',
    intro:
      'Learn full-stack web development using the MERN stack (MongoDB, Express.js, React, Node.js) with practical projects at INMY Academy. This training is designed for students and freshers who want to build industry-ready web applications and start a software engineering career.',
    whatYouLearn: [
      'JavaScript fundamentals and ES6+ features',
      'React with hooks, context, and state management',
      'TypeScript for scalable frontend code',
      'Node.js and Express.js REST API development',
      'MongoDB database design and Mongoose ODM',
      'Authentication with JWT and bcrypt',
      'Deployment to Vercel, Render, and cloud platforms',
      'Git, GitHub, and collaborative development workflows',
      'Real project building and portfolio preparation',
    ],
    whoFor:
      'Engineering students (CSE, IT, ECE), recent graduates, and working professionals who want to transition into full-stack web development. No prior framework experience required — basic programming knowledge is sufficient.',
    duration: '8–12 weeks',
    mode: 'Work-From-Home (Remote) / Hybrid',
    outcome:
      'Build 2–3 real full-stack projects for your GitHub portfolio. Gain practical experience that you can directly reference in job interviews and placements.',
    curriculum: [
      {
        module: 'Module 1 — JavaScript & ES6+',
        topics: ['Variables, functions, closures', 'Async/await, Promises', 'Array methods, destructuring', 'DOM manipulation'],
      },
      {
        module: 'Module 2 — React & TypeScript',
        topics: ['Component architecture', 'useState, useEffect, useContext', 'React Router', 'TypeScript with React'],
      },
      {
        module: 'Module 3 — Node.js & Express',
        topics: ['REST API design', 'Middleware and routing', 'File handling and streams', 'Error handling patterns'],
      },
      {
        module: 'Module 4 — MongoDB & Mongoose',
        topics: ['Schema design', 'CRUD operations', 'Indexing and aggregation', 'MongoDB Atlas setup'],
      },
      {
        module: 'Module 5 — Full-Stack Project',
        topics: ['End-to-end project build', 'Auth system', 'Deployment', 'GitHub portfolio preparation'],
      },
    ],
    faqs: [
      { q: 'Is this training available online?', a: 'Yes. This is a Work-From-Home (remote) training program. All sessions, reviews, and project work are conducted online.' },
      { q: 'Do I get a certificate?', a: 'Yes. Students who complete the program receive a verified INMY Academy completion certificate with a unique certificate number that can be verified online.' },
      { q: 'What do I need to start?', a: 'A laptop or desktop with internet access. Basic knowledge of any programming language is helpful but not required. We start from JavaScript fundamentals.' },
      { q: 'Can freshers join this training?', a: 'Yes. This training is specifically designed for students and freshers who want to build practical skills for placements and job applications.' },
    ],
  },

  'full-stack': {
    slug: 'full-stack',
    icon: BookOpen,
    label: 'Full Stack Development Training',
    h1: 'Full Stack Development Training — Tamil Nadu',
    intro:
      'A comprehensive full-stack web development training program at INMY Academy covering frontend, backend, databases, and deployment. Learn by building real applications with industry tools and practices used in professional software development.',
    whatYouLearn: [
      'HTML, CSS, and responsive design',
      'React and modern JavaScript development',
      'Backend development with Node.js and Express',
      'SQL and NoSQL database fundamentals',
      'API design and integration',
      'Version control with Git and GitHub',
      'Cloud deployment and CI/CD basics',
      'Software development workflows and best practices',
      'Building and presenting portfolio projects',
    ],
    whoFor:
      'Students from any engineering background, recent graduates, and career changers who want to become full-stack web developers. Suitable for complete beginners with no prior web development experience.',
    duration: '10–14 weeks',
    mode: 'Work-From-Home (Remote)',
    outcome:
      'Graduate with a portfolio of real web applications, practical experience across the full development stack, and the confidence to apply for entry-level software engineering roles.',
    curriculum: [
      {
        module: 'Module 1 — Web Foundations',
        topics: ['HTML5 semantics', 'CSS3 and Flexbox/Grid', 'Responsive design', 'Browser developer tools'],
      },
      {
        module: 'Module 2 — Frontend Development',
        topics: ['JavaScript and DOM', 'React fundamentals', 'Component design', 'State management'],
      },
      {
        module: 'Module 3 — Backend Development',
        topics: ['Node.js runtime', 'Express framework', 'REST APIs', 'Authentication systems'],
      },
      {
        module: 'Module 4 — Databases',
        topics: ['SQL basics with PostgreSQL', 'MongoDB and NoSQL', 'Database modeling', 'Query optimization'],
      },
      {
        module: 'Module 5 — Deployment & Projects',
        topics: ['Git workflows', 'Vercel and Render deployment', 'Full-stack project', 'Portfolio review'],
      },
    ],
    faqs: [
      { q: 'Is this different from the MERN Stack training?', a: 'Yes. The Full Stack training covers a broader foundation including HTML, CSS, SQL databases, and general deployment. The MERN Stack training is more focused on the specific JavaScript stack used in many modern web apps.' },
      { q: 'How long does this training take?', a: 'Typically 10–14 weeks depending on your pace. We work around student schedules.' },
      { q: 'Will I be able to get a job after this training?', a: 'We help you build a strong portfolio and develop interview-ready skills. We do not guarantee employment. Job outcomes depend on your effort, portfolio quality, and the job market.' },
      { q: 'Can I do this alongside my college studies?', a: 'Yes. The training is remote and flexible, designed to fit around college schedules.' },
    ],
  },

  internship: {
    slug: 'internship',
    icon: Laptop,
    label: 'Software Engineering Internship',
    h1: 'Work-From-Home Software Engineering Internship — INMY Academy',
    intro:
      'The INMY Academy WFH Internship Program gives engineering students hands-on experience working on real software projects remotely. Interns contribute to actual development tasks in mobile, web, or AI tracks — with mentorship from the INMY engineering team.',
    whatYouLearn: [
      'Real project development workflow',
      'Code reviews and professional feedback',
      'Working with version control (Git/GitHub)',
      'Mobile app development (Android, iOS, React Native)',
      'Web application development (React, Node.js)',
      'Applied AI and automation basics',
      'Technical documentation and reporting',
      'Remote collaboration and professional communication',
    ],
    whoFor:
      'Engineering students (2nd year onwards), final-year students needing internship experience, and recent graduates. Colleges can partner with INMY for student batches through an MoU.',
    duration: '4–8 weeks',
    mode: '100% Work-From-Home (Remote)',
    outcome:
      'Complete the internship with verified project contributions, an INMY Academy internship completion certificate with a certificate number verifiable online, and practical experience to add to your resume.',
    curriculum: [
      {
        module: 'Week 1–2 — Onboarding & Setup',
        topics: ['Project briefing', 'Tool setup (Git, VS Code, etc.)', 'Task allocation', 'Team communication setup'],
      },
      {
        module: 'Week 2–4 — Active Development',
        topics: ['Feature development tasks', 'Daily progress check-ins', 'Code reviews', 'Bug fixing and testing'],
      },
      {
        module: 'Week 4–6 — Project Delivery',
        topics: ['Feature completion', 'Documentation', 'Final review', 'Portfolio update guidance'],
      },
      {
        module: 'Completion — Certificate & Feedback',
        topics: ['Certificate issuance', 'Performance feedback', 'LinkedIn recommendation guidance', 'Next steps guidance'],
      },
    ],
    faqs: [
      { q: 'Is this a paid internship?', a: 'The current WFH internship program is a learning-focused, unpaid internship providing real project experience, mentorship, and a verified certificate. This may change as INMY grows.' },
      { q: 'How do colleges partner with INMY for student internships?', a: 'Colleges can sign a Memorandum of Understanding (MoU) with INMY Academy to provide structured WFH internship placements for student batches. Contact us via the Academy page to initiate the partnership.' },
      { q: 'What technology tracks are available?', a: 'Mobile App Development (Android, iOS, React Native), Web Application Development (React, Node.js), and Applied AI tracks.' },
      { q: 'Will I work on real projects?', a: 'Yes. Interns are assigned to actual development tasks — not generic exercises. The work you do contributes to real software and can be referenced in your portfolio.' },
      { q: 'Do I get a certificate?', a: 'Yes. All interns who successfully complete the program receive a verified INMY Academy certificate with a unique ID that can be verified at our website.' },
    ],
  },
};

export const AcademySubPage: React.FC = () => {
  const { track } = useParams<{ track: string }>();
  const cfg = track ? TRACKS[track] : null;

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [track]);

  if (!cfg) return <Navigate to="/academy" replace />;

  const Icon = cfg.icon;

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
              <li><Link to="/academy" className="hover:text-[#9C2FF1] transition-colors">INMY Academy</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0B0B0D] font-medium">{cfg.label}</li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#F3E6FC] flex items-center justify-center">
              <Icon className="w-6 h-6 text-[#9C2FF1]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">INMY Academy</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#0B0B0D]">
            {cfg.h1}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#6B6870] max-w-2xl leading-relaxed">{cfg.intro}</p>

          {/* Quick stats */}
          <div className="mt-8 flex flex-wrap gap-4">
            {[
              { label: 'Duration', value: cfg.duration },
              { label: 'Mode', value: cfg.mode },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-[#E9E9EC] bg-white px-5 py-3">
                <p className="text-xs text-[#9A9BA1] font-medium">{s.label}</p>
                <p className="text-sm font-bold text-[#0B0B0D] mt-0.5">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`${COMPANY_INFO.contact.whatsappHref}?text=${encodeURIComponent(`Hi INMY Academy, I am interested in the ${cfg.label} program. Please share more details.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </a>
            <Link
              to="/academy"
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Apply via Academy Page</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* What you learn */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="font-display text-3xl font-extrabold text-[#0B0B0D] mb-6">What You Will Learn</h2>
              <div className="space-y-3">
                {cfg.whatYouLearn.map((item) => (
                  <div key={item} className="flex items-start gap-3 text-sm text-[#0B0B0D]">
                    <CheckCircle2 className="w-4 h-4 text-[#9C2FF1] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-6">
                <h3 className="font-semibold text-[#0B0B0D] mb-2">Who This Is For</h3>
                <p className="text-sm text-[#6B6870] leading-relaxed">{cfg.whoFor}</p>
              </div>
              <div className="rounded-2xl border border-[#9C2FF1]/30 bg-[#F5EEFF] p-6">
                <h3 className="font-semibold text-[#0B0B0D] mb-2">What You Will Walk Away With</h3>
                <p className="text-sm text-[#6B6870] leading-relaxed">{cfg.outcome}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold text-[#0B0B0D] mb-10">Curriculum</h2>
          <div className="space-y-5">
            {cfg.curriculum.map((mod, idx) => (
              <motion.div
                key={mod.module}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="rounded-2xl border border-[#E9E9EC] bg-white p-6"
              >
                <h3 className="font-bold text-[#9C2FF1] text-sm mb-3">{mod.module}</h3>
                <div className="flex flex-wrap gap-2">
                  {mod.topics.map((t) => (
                    <span key={t} className="rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-1 text-xs text-[#0B0B0D]">{t}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold text-[#0B0B0D] mb-10">Frequently Asked Questions</h2>
          <div className="space-y-5">
            {cfg.faqs.map((faq) => (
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
          <Sparkles className="w-8 h-8 text-[#9C2FF1] mx-auto mb-4" />
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] mb-4">
            Ready to Start?
          </h2>
          <p className="text-base text-[#6B6870] mb-8">
            Apply through the INMY Academy page or reach us directly on WhatsApp.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={`${COMPANY_INFO.contact.whatsappHref}?text=${encodeURIComponent(`Hi INMY Academy, I want to apply for the ${cfg.label} program.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Enquiry</span>
            </a>
            <Link
              to="/academy"
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Apply on Academy Page</span>
            </Link>
            <a
              href={COMPANY_INFO.contact.emailHref}
              className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white text-[#0B0B0D] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 text-sm font-semibold px-6 py-3 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Us</span>
            </a>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/academy" className="text-[#9C2FF1] hover:underline">INMY Academy</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/academy/mern-stack" className="text-[#9C2FF1] hover:underline">MERN Stack</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/academy/full-stack" className="text-[#9C2FF1] hover:underline">Full Stack</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/academy/internship" className="text-[#9C2FF1] hover:underline">Internship</Link>
            <span className="text-[#D6D6DA]">·</span>
            <Link to="/career-support" className="text-[#9C2FF1] hover:underline">Career Support</Link>
          </div>
        </div>
      </section>
    </main>
  );
};
