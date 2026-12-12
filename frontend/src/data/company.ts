export interface NavDropdownItem {
  label: string;
  description: string;
  href: string;
  id: string;
}

export interface NavItem {
  label: string;
  href: string;
  id: string;
  dropdown?: NavDropdownItem[];
}

export const COMPANY_INFO = {
  name: 'INMY',
  tagline: 'Technology That Moves Ideas Forward.',
  founder: {
    name: 'Sivasudhan E',
    designation: 'Founder, INMY',
    statement:
      'Focused on exploring emerging technologies, disciplined research, and building meaningful digital systems that solve real-world challenges.',
  },
  social: {
    instagram: 'https://www.instagram.com/inmy.solutions/',
    linkedin: 'https://www.linkedin.com/in/inmy-solutions-904644455',
  },
  contact: {
    phoneDisplay: '+91 81443 37544',
    phoneHref: 'tel:+918144337544',
    email: 'sivasudhanofficial@gmail.com',
    emailHref: 'mailto:sivasudhanofficial@gmail.com',
    whatsappHref: 'https://wa.me/918144337544',
    locationFull: 'Sugavanam Garden, Vavipalayam, Tamil Nadu, India.',
    locationShort: 'Vavipalayam, Tamil Nadu, India.',
    mapsHref:
      'https://www.google.com/maps/search/?api=1&query=Sugavanam+Garden,+Vavipalayam,+Tamil+Nadu,+India',
  },
  copyright: '© 2026 INMY. All Rights Reserved.',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About Us', href: '#about', id: 'about' },
  {
    label: 'Services',
    href: '#services',
    id: 'services',
    dropdown: [
      {
        label: 'Mobile App Development',
        description: 'Android, iOS & cross-platform engineering',
        href: '#services',
        id: 'services',
      },
      {
        label: 'Web Application Development',
        description: 'Responsive websites & business platforms',
        href: '#services',
        id: 'services',
      },
      {
        label: 'AI & Machine Learning',
        description: 'AI-powered apps & intelligent assistants',
        href: '#services',
        id: 'services',
      },
      {
        label: 'UI/UX Design',
        description: 'User-centered interfaces & digital flows',
        href: '#services',
        id: 'services',
      },
      {
        label: 'Software & Automation',
        description: 'Custom systems & workflow automation',
        href: '#services',
        id: 'services',
      },
      {
        label: 'Research & Prototyping',
        description: 'Emerging tech & experimental concepts',
        href: '#services',
        id: 'services',
      },
    ],
  },
  { label: 'Innovation', href: '#innovation', id: 'innovation' },
  { label: 'Industries', href: '/industries', id: 'industries' },
  { label: 'Our Work', href: '#our-work', id: 'our-work' },
  { label: 'Academy', href: '/academy', id: 'academy' },
  { label: 'Careers', href: '#careers', id: 'careers' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export const HERO_CONTENT = {
  eyebrow: 'Technology, Software Engineering & Innovation',
  headline: 'Technology That Turns Ideas Into Reality.',
  description:
    'INMY is a technology and innovation company building intelligent digital experiences through software engineering, artificial intelligence, neuroscience and emerging technologies.',
  primaryCta: 'Explore Our Work',
  secondaryCta: "Let's Connect",
} as const;

export const TECH_STRIP_ITEMS: string[] = [
  'AI & Machine Learning',
  'Mobile Applications',
  'Web Development',
  'Neuroscience',
  'Automation',
  'Digital Platforms',
];

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand the problem, requirements and opportunities.',
  },
  {
    number: '02',
    title: 'Research & Design',
    description:
      'Explore technology possibilities and create user-friendly designs.',
  },
  {
    number: '03',
    title: 'Develop',
    description:
      'Engineer reliable mobile applications, web platforms and intelligent systems.',
  },
  {
    number: '04',
    title: 'Test & Launch',
    description: 'Test the solutions and prepare them for deployment.',
  },
  {
    number: '05',
    title: 'Evolve',
    description:
      'Maintain, improve and expand solutions as requirements grow.',
  },
];

export const COMMITMENT_ITEMS = [
  {
    title: 'Thoughtful Engineering',
    description:
      'We prioritize clean architecture, maintainability, and reliable software foundations over shortcuts.',
  },
  {
    title: 'User-Centered Design',
    description:
      'Every interface is structured around clarity, accessibility, and intuitive real-world workflows.',
  },
  {
    title: 'Reliable Development',
    description:
      'Disciplined engineering practices and thorough testing ensure systems perform consistently.',
  },
  {
    title: 'Continuous Improvement',
    description:
      'We iterate with feedback, refine performance, and adapt solutions as requirements evolve.',
  },
] as const;

export const ABOUT_CONTENT = {
  eyebrow: 'About INMY',
  heading: 'A Technology Company Driven by Innovation.',
  paragraphs: [
    'INMY is a technology and innovation company focused on creating meaningful digital solutions.',
    'From mobile applications and web platforms to artificial intelligence, neuroscience and emerging technologies, we explore opportunities to solve real-world challenges through thoughtful engineering.',
  ],
} as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What does INMY do?',
    answer:
      'INMY is a technology, software engineering, and innovation company. We build mobile applications, web platforms, and AI-enabled software solutions while actively researching emerging fields such as neuroscience, brain-computer interfaces, and intelligent automation.',
  },
  {
    question: 'What types of software solutions do you develop?',
    answer:
      'We develop mobile application platforms, web applications, e-commerce and marketplace systems, digital booking platforms, hyperlocal service platforms, AI-powered applications, and custom business software.',
  },
  {
    question: 'Does INMY develop Android and iOS applications?',
    answer:
      'Yes. We engineer Android, iOS, and cross-platform mobile applications (such as React Native) tailored for performance, real-time responsiveness, and clean user experience.',
  },
  {
    question: 'Does INMY work with Artificial Intelligence?',
    answer:
      'Yes. We explore and integrate applied Artificial Intelligence and Machine Learning into software workflows, including intelligent assistants, automation pipelines, and data-driven features.',
  },
  {
    question: 'What technology domains does INMY explore?',
    answer:
      'Our interests span Artificial Intelligence, Neuroscience, Brain-Computer Interface concepts, Computer Vision, Intelligent Automation, Mobile & Web Engineering, and Emerging Technologies.',
  },
  {
    question: 'Can businesses discuss custom software requirements?',
    answer:
      'Yes. Organizations and founders can reach out via our Contact section, email, phone, or WhatsApp to discuss custom software engineering, product design, or prototyping requirements.',
  },
  {
    question: 'How can I collaborate with INMY?',
    answer:
      'You can connect with us directly at sivasudhanofficial@gmail.com or +91 81443 37544 to discuss project collaborations, technology consulting, or exploratory research initiatives.',
  },
  {
    question: 'How can I apply for available positions?',
    answer:
      'Visit the Careers section on this page and click "Apply Now" on any open role. This opens your default email application with a prefilled subject addressed to sivasudhanofficial@gmail.com.',
  },
];
