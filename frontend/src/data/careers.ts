export interface CareerRole {
  id: string;
  title: string;
  department: string;
  employmentType: string;
  description: string;
  focusAreas: string[];
}

export const CAREER_ROLES: CareerRole[] = [
  {
    id: 'ai-ml-engineer',
    title: 'AI / Machine Learning Engineer',
    department: 'Artificial Intelligence & Research',
    employmentType: 'Full-Time / Project-Based',
    description:
      'Design, fine-tune, and integrate machine learning models, intelligent agents, and applied AI pipelines into next-generation products.',
    focusAreas: ['LLM Integration', 'Applied ML', 'Agentic Workflows'],
  },
  {
    id: 'react-native-developer',
    title: 'React Native Developer',
    department: 'Mobile Engineering',
    employmentType: 'Full-Time / Project-Based',
    description:
      'Build high-performance cross-platform Android and iOS applications with smooth animations, real-time sync, and clean native bridges.',
    focusAreas: ['iOS & Android', 'TypeScript', 'Real-Time Mobile'],
  },
  {
    id: 'full-stack-developer',
    title: 'Full Stack Developer',
    department: 'Product Engineering',
    employmentType: 'Full-Time / Project-Based',
    description:
      'Architect and deliver end-to-end digital platforms spanning responsive frontend interfaces, scalable APIs, and resilient data layers.',
    focusAreas: ['TypeScript', 'System Architecture', 'Cloud Platforms'],
  },
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    department: 'Web & Interactive Experiences',
    employmentType: 'Full-Time / Project-Based',
    description:
      'Craft minimalist, high-craft web applications and interactive interfaces with obsessive attention to motion, typography, and performance.',
    focusAreas: ['React', 'Motion & 3D', 'Design Systems'],
  },
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    department: 'Systems & Infrastructure',
    employmentType: 'Full-Time / Project-Based',
    description:
      'Engineer reliable APIs, event-driven automation pipelines, and secure service architectures that power intelligent applications.',
    focusAreas: ['APIs & Microservices', 'Databases', 'Automation'],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    department: 'Design & Experience',
    employmentType: 'Full-Time / Project-Based',
    description:
      'Shape intuitive user journeys, refined dark/light design systems, and futuristic yet human-centered digital product interfaces.',
    focusAreas: ['Design Systems', 'Interaction Design', 'Prototyping'],
  },
  {
    id: 'python-developer',
    title: 'Python Developer',
    department: 'AI, Data & Automation',
    employmentType: 'Full-Time / Project-Based',
    description:
      'Develop data processing pipelines, automation backends, scientific computing tools, and AI service integrations in Python.',
    focusAreas: ['FastAPI / Async', 'Data Pipelines', 'Automation'],
  },
  {
    id: 'research-intern-ai-neuro',
    title: 'Research Intern — AI & Neuroscience',
    department: 'Exploratory Research Lab',
    employmentType: 'Internship / Research',
    description:
      'Collaborate on exploratory studies at the intersection of artificial intelligence, EEG signal processing concepts, and cognitive technology.',
    focusAreas: ['Neural Data', 'Signal Processing', 'AI Research'],
  },
];
