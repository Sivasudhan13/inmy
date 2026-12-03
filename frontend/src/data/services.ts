export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string;
  deliverables: string[];
}

export const TECHNOLOGY_SERVICES: ServiceItem[] = [
  {
    id: 'mobile-application-development',
    number: '01',
    title: 'Mobile Application Development',
    summary: 'Android, iOS and cross-platform application engineering.',
    details:
      'We design and engineer reliable mobile applications for Android and iOS using native and cross-platform architectures, focusing on smooth navigation, offline resilience, and real-time responsiveness.',
    deliverables: [
      'Android & iOS Applications',
      'Cross-Platform (React Native)',
      'Real-Time Sync & Notifications',
    ],
  },
  {
    id: 'web-application-development',
    number: '02',
    title: 'Web Application Development',
    summary: 'Modern responsive websites, web applications and business platforms.',
    details:
      'From corporate websites to complex multi-user web platforms, we build fast, accessible, and maintainable web software structured for clarity and long-term growth.',
    deliverables: [
      'Responsive Web Applications',
      'SaaS & Business Dashboards',
      'E-commerce & Booking Portals',
    ],
  },
  {
    id: 'ai-machine-learning',
    number: '03',
    title: 'AI & Machine Learning',
    summary: 'AI-powered applications, intelligent assistants and machine learning solutions.',
    details:
      'We integrate practical artificial intelligence into software products—building intelligent assistants, automated triage workflows, and data-driven decision tools.',
    deliverables: [
      'AI-Powered Applications',
      'Intelligent Assistants',
      'Applied ML Workflows',
    ],
  },
  {
    id: 'ui-ux-design',
    number: '04',
    title: 'UI/UX Design',
    summary: 'User-friendly interface design and digital experiences.',
    details:
      'We craft clean, intuitive user journeys, wireframes, and cohesive design systems that make complex software feel straightforward and trustworthy.',
    deliverables: [
      'User Flows & Wireframing',
      'Interface Design Systems',
      'Interactive Prototypes',
    ],
  },
  {
    id: 'software-engineering',
    number: '05',
    title: 'Software Engineering',
    summary: 'Custom software, scalable platforms and system development.',
    details:
      'End-to-end custom software engineering tailored to specific operational workflows, combining clean codebases, modular APIs, and dependable system architecture.',
    deliverables: [
      'Custom Software Systems',
      'API & Backend Architecture',
      'System Modernization',
    ],
  },
  {
    id: 'intelligent-automation',
    number: '06',
    title: 'Intelligent Automation',
    summary: 'Business process automation and intelligent workflow solutions.',
    details:
      'We streamline repetitive manual operations by connecting tools, automating data pipelines, and building intelligent operational dashboards.',
    deliverables: [
      'Workflow Automation',
      'System Integrations',
      'Operational Dashboards',
    ],
  },
  {
    id: 'neuroscience-brain-tech',
    number: '07',
    title: 'Neuroscience & Brain Technology',
    summary:
      'Exploration of EEG signal processing, neural data and brain-computer interaction concepts.',
    details:
      'An active exploratory research area at INMY focused on studying EEG signal processing paradigms, neural data analysis, and future human-computer interaction concepts.',
    deliverables: [
      'Exploratory Research',
      'EEG & Neural Data Concepts',
      'HCI Feasibility Studies',
    ],
  },
  {
    id: 'technology-research-prototyping',
    number: '08',
    title: 'Technology Research & Prototyping',
    summary: 'Exploring emerging technologies and building experimental solutions.',
    details:
      'Rapid technical feasibility studies and functional prototypes to evaluate new architectures, computer vision concepts, and experimental product ideas before full-scale engineering.',
    deliverables: [
      'Technical Feasibility Studies',
      'Proof-of-Concept Prototypes',
      'Emerging Tech Exploration',
    ],
  },
];
