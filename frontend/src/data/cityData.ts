export type CityVehicleType = 'walk' | 'bike' | 'auto' | 'car' | 'helicopter' | 'boat';

export interface CourseDepartment {
  name: string;
  focus: string;
  projects: string;
}

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  hpBoost?: number;
}

export interface PoliticalParty {
  id: string;
  name: string;
  tamilName: string;
  color: string;
  symbol: string;
}

export const POLITICAL_PARTIES: PoliticalParty[] = [
  { id: 'ttk', name: 'TTK', tamilName: 'டிடிகே (TTK)', color: '#9C2FF1', symbol: '🌟' },
  { id: 'tnk', name: 'TNK', tamilName: 'டிஎன்கே (TNK)', color: '#EF4444', symbol: '☀️' },
  { id: 'adnk', name: 'ADNK', tamilName: 'ஏடிஎன்கே (ADNK)', color: '#16A34A', symbol: '🌿' },
  { id: 'bjp', name: 'BJP', tamilName: 'பிஜேபி (BJP)', color: '#F97316', symbol: '🪷' },
];

export interface CityBuilding {
  id: string;
  name: string;
  subtitle: string;
  category: 'hq' | 'app' | 'web' | 'academy' | 'mou' | 'tea' | 'mall' | 'it' | 'election';
  archStyle: 'tower' | 'curved' | 'campus' | 'mall' | 'stall' | 'dome' | 'stepped';
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  accent: string;
  hasHelipad: boolean;
  coastal?: boolean;
  description: string;
  workers: Array<{ name: string; role: string; task: string }>;
  departments?: CourseDepartment[];
  shopItems?: ShopItem[];
}

export const CITY_WORLD = {
  width: 2200,
  height: 1560,
  seaX: 1580, // Ocean starts at x = 1580 on the east coast!
};

export const CITY_BUILDINGS: CityBuilding[] = [
  {
    id: 'inmy-office',
    name: 'INMY Office (HQ)',
    subtitle: 'Command Center · Start Here',
    category: 'hq',
    archStyle: 'tower',
    x: 240,
    y: 420,
    w: 250,
    h: 185,
    color: '#EDE9FE',
    accent: '#9C2FF1',
    hasHelipad: true,
    description:
      'INMY Solutions Headquarters — where AI systems, client platforms, and real-world engineering teams collaborate every day.',
    workers: [
      { name: 'Arun', role: 'Lead Architect', task: 'Reviewing distributed API specs' },
      { name: 'Divya', role: 'AI Engineer', task: 'Training voice assistant models' },
      { name: 'Karthik', role: 'Product Designer', task: 'Polishing interactive 3D UI' },
      { name: 'Meera', role: 'DevOps Lead', task: 'Deploying production clusters' },
    ],
  },
  {
    id: 'mobile-app-tower',
    name: 'Mobile App Tower',
    subtitle: 'Android · iOS · Flutter Studio',
    category: 'app',
    archStyle: 'curved',
    x: 680,
    y: 170,
    w: 220,
    h: 175,
    color: '#DBEAFE',
    accent: '#3B82F6',
    hasHelipad: true,
    description:
      'Dedicated mobile engineering studio building consumer apps, fintech wallets, and AI-powered field tools.',
    workers: [
      { name: 'Vikram', role: 'Flutter Lead', task: 'Building 60fps animations' },
      { name: 'Sneha', role: 'iOS Developer', task: 'Testing SwiftUI widgets' },
      { name: 'Praveen', role: 'QA Automation', task: 'Running device farm tests' },
    ],
  },
  {
    id: 'web-platform-hub',
    name: 'Web Platform Hub',
    subtitle: 'React · Cloud · Enterprise SaaS',
    category: 'web',
    archStyle: 'stepped',
    x: 1120,
    y: 170,
    w: 230,
    h: 175,
    color: '#D1FAE5',
    accent: '#10B981',
    hasHelipad: true,
    description:
      'Full-stack web engineering hub crafting high-speed portals, admin dashboards, and scalable cloud backends.',
    workers: [
      { name: 'Sanjay', role: 'Full Stack Dev', task: 'Optimizing MongoDB queries' },
      { name: 'Nithya', role: 'Frontend Engineer', task: 'Shipping TypeScript modules' },
      { name: 'Harish', role: 'Cloud Engineer', task: 'Configuring zero-downtime CI/CD' },
    ],
  },
  {
    id: 'inmy-academy',
    name: 'INMY Academy · Courses',
    subtitle: 'Full Stack · AI · Cloud · Internships',
    category: 'academy',
    archStyle: 'dome',
    x: 720,
    y: 670,
    w: 260,
    h: 185,
    color: '#F3E8FF',
    accent: '#9C2FF1',
    hasHelipad: true,
    description:
      'INMY Academy training campus! Explore industry-ready engineering departments and live project mentorship.',
    workers: [
      { name: 'Prof. Kumar', role: 'AI Mentor', task: 'Guiding LLM Capstone batch' },
      { name: 'Ananya', role: 'Full Stack Mentor', task: 'Live code review session' },
      { name: 'Rohan', role: 'Cloud Mentor', task: 'Docker & Kubernetes lab' },
    ],
    departments: [
      {
        name: 'Full Stack Engineering',
        focus: 'React, TypeScript, Node.js, Express & MongoDB',
        projects: 'Production SaaS & E-Commerce Portals',
      },
      {
        name: 'AI Engineering',
        focus: 'LLMs, RAG Pipelines, Agents & Python ML',
        projects: 'Voice Assistants & Vision Automation',
      },
      {
        name: 'Cloud & DevOps',
        focus: 'AWS, Docker, CI/CD, Linux & Microservices',
        projects: 'Auto-Scaling Zero-Downtime Clusters',
      },
      {
        name: 'Data Science & Analytics',
        focus: 'Python, SQL, PowerBI & Predictive Modeling',
        projects: 'Real-Time Business Intelligence Dashboards',
      },
      {
        name: 'UI/UX & Product Design',
        focus: 'Figma, Design Systems & Motion Prototyping',
        projects: 'Interactive Web & Mobile Experiences',
      },
      {
        name: 'Cybersecurity',
        focus: 'AppSec, API Hardening & Network Defense',
        projects: 'Pen-Testing & Zero-Trust Audits',
      },
    ],
  },
  {
    id: 'rvs-college',
    name: 'RVS College (MoU)',
    subtitle: 'Signed MoU Partner Campus',
    category: 'mou',
    archStyle: 'campus',
    x: 1180,
    y: 670,
    w: 230,
    h: 175,
    color: '#FEF3C7',
    accent: '#F59E0B',
    hasHelipad: true,
    description:
      'RVS College of Engineering & Technology — official INMY MoU Partner for internships, hackathons, and placement training.',
    workers: [
      { name: 'Dr. Ramesh', role: 'MoU Coordinator', task: 'Scheduling student internships' },
      { name: 'Deepika', role: 'Campus Ambassador', task: 'Organizing AI workshop' },
    ],
  },
  {
    id: 'psg-college',
    name: 'PSG College (MoU)',
    subtitle: 'Coastal Tech MoU Campus',
    category: 'mou',
    archStyle: 'campus',
    x: 1720,
    y: 250,
    w: 240,
    h: 175,
    color: '#E0E7FF',
    accent: '#6366F1',
    hasHelipad: true,
    coastal: true,
    description:
      'PSG College of Technology — coastal MoU Partner island! Reachable by Helicopter rooftop landing or Speed Boat across the sea!',
    workers: [
      { name: 'Dr. Selvam', role: 'Research Lead', task: 'Joint AI & Robotics MoU lab' },
      { name: 'Kavya', role: 'Student Innovator', task: 'Building smart city prototype' },
    ],
  },
  {
    id: 'hindusthan-college',
    name: 'Hindusthan College (MoU)',
    subtitle: 'Harbor MoU Partner Campus',
    category: 'mou',
    archStyle: 'campus',
    x: 1720,
    y: 780,
    w: 250,
    h: 175,
    color: '#FFE4E6',
    accent: '#EF4444',
    hasHelipad: true,
    coastal: true,
    description:
      'Hindusthan College of Engineering — harbor MoU Partner campus! Sail here by Boat or fly in by Helicopter!',
    workers: [
      { name: 'Prof. Balaji', role: 'Placement Head', task: 'Reviewing INMY MoU cohorts' },
      { name: 'Surya', role: 'Final Year Intern', task: 'Deploying cloud capstone' },
    ],
  },
  {
    id: 'tea-milk-shop',
    name: 'Aavin Milk & Tea Kadai',
    subtitle: 'Fresh Milk · Masala Tea · Snacks',
    category: 'tea',
    archStyle: 'stall',
    x: 240,
    y: 740,
    w: 195,
    h: 145,
    color: '#FDE68A',
    accent: '#D97706',
    hasHelipad: false,
    description:
      'Cozy street-side Milk & Tea stall! Buy fresh Aavin Milk or sip hot Ginger Tea to boost your energy!',
    workers: [
      { name: 'Muthu Master', role: 'Tea Master', task: 'Pouring hot meter tea' },
      { name: 'Selvi', role: 'Counter', task: 'Serving fresh milk & puffs' },
    ],
    shopItems: [
      { id: 'milk', name: 'Fresh Milk (பால்)', emoji: '🥛', price: 15, hpBoost: 20 },
      { id: 'tea', name: 'Hot Masala Tea (டீ)', emoji: '☕', price: 10, hpBoost: 25 },
      { id: 'bun', name: 'Butter Bun & Vada', emoji: '🥐', price: 20, hpBoost: 30 },
    ],
  },
  {
    id: 'inmy-mall',
    name: 'INMY Grand Mall',
    subtitle: 'Fashion · Tech · Lifestyle Shopping',
    category: 'mall',
    archStyle: 'mall',
    x: 720,
    y: 940,
    w: 255,
    h: 175,
    color: '#FCE7F3',
    accent: '#EC4899',
    hasHelipad: true,
    description:
      'Multi-floor Shopping Mall! Spend your earned cash on luxury watches, laptops, suits, and gadgets.',
    workers: [
      { name: 'Riya', role: 'Mall Host', task: 'Helping shoppers at Tech Zone' },
      { name: 'Deepak', role: 'Store Manager', task: 'Restocking flagship gadgets' },
    ],
    shopItems: [
      { id: 'watch', name: 'Gold Smart Watch', emoji: '⌚', price: 150 },
      { id: 'suit', name: 'Boss Gold Suit', emoji: '👔', price: 200 },
      { id: 'laptop', name: 'Pro Dev Laptop', emoji: '💻', price: 450 },
      { id: 'juice', name: 'Energy Smoothie', emoji: '🧃', price: 25, hpBoost: 35 },
    ],
  },
  {
    id: 'it-company',
    name: 'INMY IT Park',
    subtitle: 'Sit at Desk · Code · Earn $300',
    category: 'it',
    archStyle: 'stepped',
    x: 1180,
    y: 940,
    w: 245,
    h: 175,
    color: '#E0F2FE',
    accent: '#0EA5E9',
    hasHelipad: true,
    description:
      'Modern IT Corporate Campus! Sit down at your own workstation, type code, ship a feature, and earn $300 salary!',
    workers: [
      { name: 'Naveen', role: 'Tech Lead', task: 'Reviewing pull requests' },
      { name: 'Swathi', role: 'Cloud Dev', task: 'Scaling Kubernetes pods' },
    ],
  },
  {
    id: 'election-hq',
    name: 'CM / PM Election HQ',
    subtitle: 'Join TTK · TNK · ADNK · BJP',
    category: 'election',
    archStyle: 'dome',
    x: 240,
    y: 165,
    w: 245,
    h: 175,
    color: '#FEF9C3',
    accent: '#F59E0B',
    hasHelipad: true,
    description:
      'State Assembly & Election Commission! Choose your party (TTK, TNK, ADNK, or BJP), win public votes, and become CM / PM!',
    workers: [
      { name: 'Chief Officer', role: 'Election Head', task: 'Counting live ballot votes' },
      { name: 'Press Anchor', role: 'Live News', task: 'Broadcasting CM / PM results' },
    ],
  },
];

export type PlayerCostume = 'veshti' | 'tshirt' | 'pantshirt';

export interface CityCitizen {
  id: string;
  name: string;
  kind: 'pedestrian' | 'gangster' | 'car' | 'bike' | 'superman' | 'paatti' | 'girl' | 'appuser';
  costume?: 'veshti' | 'saree' | 'tshirt' | 'pantshirt';
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  lines: string[];
}

export const INITIAL_CITIZENS: CityCitizen[] = [
  {
    id: 'g1',
    name: 'Rocky (Gangster)',
    kind: 'gangster',
    x: 560,
    y: 590,
    vx: 1.5,
    vy: 0,
    color: '#0B0B0D',
    lines: [
      'Yo! This is our block in INMY City!',
      'Nice ride! Wanna race down Main Street?',
      'Stay sharp — don’t bump my crew!',
    ],
  },
  {
    id: 'g2',
    name: 'Viper (Gangster)',
    kind: 'gangster',
    x: 1020,
    y: 590,
    vx: -1.4,
    vy: 0,
    color: '#352673',
    lines: [
      'Hey boss, heading to PSG by boat or chopper?',
      'Watch out! Gangster patrol coming through!',
      'We respect INMY engineers around here.',
    ],
  },
  {
    id: 'p1',
    name: 'Aarav (Dev)',
    kind: 'pedestrian',
    x: 420,
    y: 625,
    vx: 1.1,
    vy: 0,
    color: '#9C2FF1',
    lines: [
      'Just finished an AI sprint at INMY Office!',
      'Check out the Full Stack department in Academy!',
    ],
  },
  {
    id: 'p2',
    name: 'Priya (Girl)',
    kind: 'girl',
    x: 1380,
    y: 520,
    vx: 0,
    vy: 1.0,
    color: '#EC4899',
    lines: [
      'On my way to RVS & PSG MoU career fair!',
      'Have you seen the AI Engineering lab inside Academy?',
    ],
  },
  {
    id: 'paatti1',
    name: 'Lakshmi Paatti',
    kind: 'paatti',
    x: 1410,
    y: 675,
    vx: -0.45,
    vy: 0,
    color: '#A855F7',
    lines: [
      'மெதுவா போ கண்ணா! இந்த ஊரு ரொம்ப அழகா இருக்கு!',
      'Be careful on the road, dear! Visit Thiruvalluvar & Academy!',
    ],
  },
  {
    id: 'u1',
    name: 'Arjun (App User)',
    kind: 'appuser',
    x: 1360,
    y: 860,
    vx: 0,
    vy: -0.95,
    color: '#0EA5E9',
    lines: [
      'Just logged into INMY App! Exploring the city!',
      'Built my portfolio project with INMY team!',
    ],
  },
  {
    id: 'p3',
    name: 'Kiran (Boy)',
    kind: 'pedestrian',
    x: 1390,
    y: 560,
    vx: 0,
    vy: -1.0,
    color: '#10B981',
    lines: [
      'The sea breeze near the Port Pier is awesome!',
      'Walk onto the Pier and take the Boat to PSG College!',
    ],
  },
  {
    id: 'c1',
    name: 'City Cruiser',
    kind: 'car',
    x: 340,
    y: 605,
    vx: 2.8,
    vy: 0,
    color: '#F59E0B',
    lines: ['Beep beep! Traffic moving smoothly!'],
  },
  {
    id: 'c2',
    name: 'Tech Sedan',
    kind: 'car',
    x: 1240,
    y: 635,
    vx: -2.6,
    vy: 0,
    color: '#3B82F6',
    lines: ['Cruising past RVS MoU Campus!'],
  },
  {
    id: 'b1',
    name: 'Street Rider',
    kind: 'bike',
    x: 615,
    y: 350,
    vx: 0,
    vy: 2.6,
    color: '#EF4444',
    lines: ['Vroom! Heading north to Web Platform Hub!'],
  },
  {
    id: 's1',
    name: 'INMY Superman',
    kind: 'superman',
    x: 520,
    y: 260,
    vx: 2.2,
    vy: 0.7,
    color: '#FBBF24',
    lines: [
      'Flying high above INMY City! Rooftops are clear!',
      'Meet you on top of INMY Academy!',
    ],
  },
];
