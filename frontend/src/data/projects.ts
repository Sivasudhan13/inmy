export interface PortfolioCategory {
  id: string;
  code: string;
  category: string;
  techCategory: string;
  description: string;
  scopeNote: string;
  highlights: string[];
  mockupType: 'mobile' | 'commerce' | 'booking' | 'hyperlocal' | 'ai' | 'business' | 'research';
}

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  {
    id: 'mobile-application-platforms',
    code: '01',
    category: 'Mobile Application Platforms',
    techCategory: 'Android · iOS · Cross-Platform',
    description:
      'Consumer and partner mobile ecosystems designed for real-time communication, intuitive navigation, and dependable daily use.',
    scopeNote:
      'Representative category of mobile engineering work. Specific client and internal project identities remain confidential.',
    highlights: [
      'Customer & partner companion apps',
      'Real-time status & messaging flows',
      'Cross-platform responsive architecture',
    ],
    mockupType: 'mobile',
  },
  {
    id: 'ecommerce-marketplace-solutions',
    code: '02',
    category: 'E-commerce & Marketplace Solutions',
    techCategory: 'Web · Mobile · Commerce',
    description:
      'Modern digital storefronts, multi-vendor marketplace platforms, catalog management, and streamlined checkout experiences.',
    scopeNote:
      'Representative category of commerce systems. Specific client details are kept confidential.',
    highlights: [
      'Structured product & vendor catalogs',
      'Order lifecycle & inventory tracking',
      'Clean, conversion-focused checkout UI',
    ],
    mockupType: 'commerce',
  },
  {
    id: 'digital-booking-platforms',
    code: '03',
    category: 'Digital Booking Platforms',
    techCategory: 'Web Platforms · Scheduling',
    description:
      'Scheduling, slot availability, and reservation workflows built to simplify service coordination between users and providers.',
    scopeNote:
      'Representative category of booking and scheduling platforms.',
    highlights: [
      'Real-time slot & calendar coordination',
      'Automated booking confirmations',
      'Provider & customer management views',
    ],
    mockupType: 'booking',
  },
  {
    id: 'hyperlocal-service-platforms',
    code: '04',
    category: 'Hyperlocal Service Platforms',
    techCategory: 'Location-Aware · Real-Time',
    description:
      'Location-based service discovery, partner matching, and operational tracking systems tailored for regional service networks.',
    scopeNote:
      'Representative category of hyperlocal discovery and dispatch architectures.',
    highlights: [
      'Proximity-based service discovery',
      'Partner matching & dispatch workflows',
      'Live operational status updates',
    ],
    mockupType: 'hyperlocal',
  },
  {
    id: 'ai-powered-applications',
    code: '05',
    category: 'AI-Powered Applications',
    techCategory: 'Artificial Intelligence · ML',
    description:
      'Intelligent applications, AI-assisted workflows, and automated information processing systems designed for practical utility.',
    scopeNote:
      'Representative category of applied AI software and experimental prototypes.',
    highlights: [
      'Context-aware assistant interfaces',
      'Automated workflow & document triage',
      'Human-in-the-loop review tools',
    ],
    mockupType: 'ai',
  },
  {
    id: 'intelligent-business-systems',
    code: '06',
    category: 'Intelligent Business Systems',
    techCategory: 'Enterprise · Automation',
    description:
      'Custom internal platforms, operational dashboards, and process automation tools that unify complex organizational workflows.',
    scopeNote:
      'Representative category of custom business software and internal dashboards.',
    highlights: [
      'Role-based operational dashboards',
      'Automated reporting & process pipelines',
      'Modular, maintainable system design',
    ],
    mockupType: 'business',
  },
  {
    id: 'research-experimental-technology',
    code: '07',
    category: 'Research & Experimental Technology',
    techCategory: 'Neuroscience · Vision · R&D',
    description:
      'Ongoing exploratory research and conceptual prototyping in neuroscience, neural data analysis, computer vision, and emerging tech.',
    scopeNote:
      'Active internal R&D and experimental concepts—distinct from commercially deployed client products.',
    highlights: [
      'EEG & neural signal processing concepts',
      'Computer vision & perception studies',
      'Next-generation human-machine interaction',
    ],
    mockupType: 'research',
  },
];
