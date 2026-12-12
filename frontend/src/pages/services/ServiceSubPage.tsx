/**
 * Generic service sub-page component.
 * Used for Android, iOS, Web, Software, AI, Automation, and E-commerce pages.
 * Each is configured via the SERVICE_CONFIGS map below.
 */
import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Globe,
  Mail,
  MessageSquare,
  Rocket,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';

// ─── Service config ───────────────────────────────────────────────────────────

interface ServiceConfig {
  slug: string;
  icon: React.ElementType;
  label: string;
  h1: string;
  h1Sub: string;
  intro: string;
  features: string[];
  process: { step: string; title: string; desc: string }[];
  faqs: { q: string; a: string }[];
  relatedLinks: { label: string; to: string }[];
}

const SERVICE_CONFIGS: Record<string, ServiceConfig> = {
  'android-app-development': {
    slug: 'android-app-development',
    icon: Smartphone,
    label: 'Android App Development',
    h1: 'Android App Development Company',
    h1Sub: 'in Tamil Nadu, India',
    intro:
      'INMY Solutions builds professional Android applications for businesses, startups, and entrepreneurs across Tiruppur, Coimbatore, Erode, Chennai, and India. From simple business apps to complex multi-role platforms, we engineer for performance and reliability.',
    features: [
      'Native Android development (Kotlin/Java)',
      'Google Play Store deployment',
      'Material Design & custom UI',
      'REST API & third-party integrations',
      'Firebase, notifications & real-time sync',
      'Offline mode & local storage',
      'Multi-language & RTL support',
      'Ongoing maintenance & updates',
    ],
    process: [
      { step: '01', title: 'Requirements & Scope', desc: 'Define core features, user flows, and technical requirements for your Android application.' },
      { step: '02', title: 'Design', desc: 'Create wireframes and high-fidelity UI designs following Material Design and your brand guidelines.' },
      { step: '03', title: 'Development', desc: 'Build the application using Kotlin or Java with clean architecture and best practices.' },
      { step: '04', title: 'Testing', desc: 'Test across Android devices, OS versions, and network conditions.' },
      { step: '05', title: 'Launch', desc: 'Deploy to Google Play Store with store listing optimization and ongoing support.' },
    ],
    faqs: [
      { q: 'Which Android versions do you support?', a: 'We develop apps compatible with Android 8.0 (API 26) and above, covering the vast majority of active Android devices in India.' },
      { q: 'Do you use Kotlin or Java for Android development?', a: 'We primarily use Kotlin, the modern language recommended by Google for Android development. We can work with Java for existing projects.' },
      { q: 'Can I see my app progress during development?', a: 'Yes. We share regular builds and updates throughout development so you can review progress and provide feedback.' },
      { q: 'Do you help with Google Play Store submission?', a: 'Yes. We handle the full Play Store submission process including store listing creation, screenshots, and compliance review.' },
    ],
    relatedLinks: [
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'iOS App Development', to: '/services/ios-app-development' },
      { label: 'Web Development', to: '/services/web-development' },
      { label: 'Our Portfolio', to: '/projects' },
    ],
  },

  'ios-app-development': {
    slug: 'ios-app-development',
    icon: Smartphone,
    label: 'iOS App Development',
    h1: 'iOS App Development Company',
    h1Sub: 'in Tamil Nadu, India',
    intro:
      'INMY Solutions builds custom iPhone and iPad applications for businesses and startups across Tamil Nadu and India. We develop iOS apps using native Swift or React Native, with clean UI and App Store-ready quality.',
    features: [
      'Native iOS development (Swift)',
      'Cross-platform with React Native',
      'Apple App Store deployment',
      'Human Interface Guidelines design',
      'Push notifications & In-App purchases',
      'iCloud, Apple Pay & HealthKit integration',
      'iOS performance optimization',
      'Post-launch maintenance & updates',
    ],
    process: [
      { step: '01', title: 'Discovery', desc: 'Understand your target iOS users, features, and business objectives.' },
      { step: '02', title: 'UI/UX Design', desc: 'Design interfaces that follow Apple\'s Human Interface Guidelines and your brand.' },
      { step: '03', title: 'Development', desc: 'Build using Swift with clean, maintainable architecture.' },
      { step: '04', title: 'Testing', desc: 'Test on real iOS devices and simulators across iPhone and iPad.' },
      { step: '05', title: 'App Store Launch', desc: 'Submit to App Store with optimized listing, screenshots, and ongoing support.' },
    ],
    faqs: [
      { q: 'Do you develop apps for iPhone and iPad?', a: 'Yes. We develop apps that work on both iPhone and iPad, with layouts optimized for each screen size.' },
      { q: 'Can I get both Android and iOS versions of my app?', a: 'Yes. We can build cross-platform apps using React Native, or native apps for each platform, depending on your budget and requirements.' },
      { q: 'Do you help with Apple App Store submission?', a: 'Yes. We handle the complete App Store submission process including Apple Developer Account setup, metadata, screenshots, and review responses.' },
      { q: 'What iOS versions do you support?', a: 'We develop apps for iOS 15 and above, which covers the vast majority of active iPhones in India.' },
    ],
    relatedLinks: [
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'Android App Development', to: '/services/android-app-development' },
      { label: 'Web Development', to: '/services/web-development' },
      { label: 'Our Portfolio', to: '/projects' },
    ],
  },

  'web-development': {
    slug: 'web-development',
    icon: Globe,
    label: 'Web Development',
    h1: 'Web Development Company',
    h1Sub: 'in Tamil Nadu, India',
    intro:
      'INMY Solutions builds modern, responsive websites and web applications using React, Node.js, and MERN stack. We serve businesses in Tiruppur, Coimbatore, Erode, Chennai, and across India — from business websites to complex web platforms.',
    features: [
      'React & TypeScript web applications',
      'MERN stack full-stack development',
      'Responsive, mobile-first design',
      'SaaS & multi-user platforms',
      'REST API & GraphQL backend',
      'E-commerce & marketplace development',
      'Admin dashboards & analytics panels',
      'SEO-optimized web architecture',
      'Progressive Web App (PWA) capabilities — installable, offline-tolerant apps',
    ],
    process: [
      { step: '01', title: 'Project Scoping', desc: 'Define the website type, features, user roles, and performance requirements.' },
      { step: '02', title: 'Design System', desc: 'Build a component-based design system aligned with your brand.' },
      { step: '03', title: 'Development', desc: 'Engineer the frontend and backend with clean, maintainable code.' },
      { step: '04', title: 'Testing & Performance', desc: 'Test across browsers, devices, and network conditions. Optimize Core Web Vitals.' },
      { step: '05', title: 'Deployment', desc: 'Deploy to your preferred hosting (Vercel, AWS, VPS) with CI/CD setup.' },
    ],
    faqs: [
      { q: 'Do you build websites for small businesses?', a: 'Yes. We build websites for small businesses, startups, and enterprises. Every project gets the same attention to quality, performance, and SEO.' },
      { q: 'What is the cost of website development in India?', a: 'Website cost depends on features, number of pages, design complexity, and backend requirements. Contact us with your requirements for a transparent estimate.' },
      { q: 'Do you build e-commerce websites?', a: 'Yes. We build custom e-commerce websites with product catalogues, cart systems, payment gateways, and admin panels.' },
      { q: 'Will my website work on mobile phones?', a: 'All websites we build are responsive by default — they work correctly on phones, tablets, and desktops.' },
    ],
    relatedLinks: [
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'Software Development', to: '/services/custom-software-development' },
      { label: 'E-commerce Development', to: '/services/ecommerce-development' },
      { label: 'Our Portfolio', to: '/projects' },
    ],
  },

  'custom-software-development': {
    slug: 'custom-software-development',
    icon: Code2,
    label: 'Software Development',
    h1: 'Custom Software Development Company',
    h1Sub: 'in Tamil Nadu, India',
    intro:
      'INMY Solutions delivers custom software development for startups, SMEs, and businesses across Tamil Nadu. From SaaS platforms and ERP systems to business management software and automation tools — we build exactly what your business needs.',
    features: [
      'Custom business software development',
      'SaaS platform development',
      'ERP & CRM software',
      'Admin dashboard development',
      'Multi-role user management systems',
      'Third-party API integration',
      'Cloud-based application development',
      'Legacy software modernization',
    ],
    process: [
      { step: '01', title: 'Business Analysis', desc: 'Understand your business workflows, pain points, and software requirements in detail.' },
      { step: '02', title: 'Architecture Design', desc: 'Design a scalable system architecture that supports your current and future needs.' },
      { step: '03', title: 'Development', desc: 'Build the software in iterative sprints with regular reviews and feedback.' },
      { step: '04', title: 'Testing & Security', desc: 'Thorough functional, integration, and security testing before deployment.' },
      { step: '05', title: 'Deployment & Training', desc: 'Deploy the software and train your team on how to use it effectively.' },
    ],
    faqs: [
      { q: 'Can you replace or modernize our existing software?', a: 'Yes. We help businesses migrate from outdated software to modern, scalable systems — either by rebuilding or incrementally modernizing existing tools.' },
      { q: 'Do you build multi-user software with role-based access?', a: 'Yes. We build role-based access control (RBAC) systems where different users — admins, managers, staff, customers — have appropriate access levels.' },
      { q: 'Can the software integrate with our existing tools?', a: 'Yes. We integrate with payment gateways, accounting software, CRMs, messaging platforms, and third-party APIs based on your requirements.' },
      { q: 'Do you build software for textile or manufacturing businesses in Tiruppur?', a: 'Yes. We understand local industry needs and build software solutions tailored for manufacturing, trading, and service businesses in Tiruppur and the surrounding region.' },
    ],
    relatedLinks: [
      { label: 'Web Development', to: '/services/web-development' },
      { label: 'AI Solutions', to: '/services/ai-development' },
      { label: 'Business Automation', to: '/services/business-automation' },
      { label: 'Our Portfolio', to: '/projects' },
    ],
  },

  'ai-development': {
    slug: 'ai-development',
    icon: Sparkles,
    label: 'AI Solutions',
    h1: 'AI Development Company',
    h1Sub: 'in Tamil Nadu, India',
    intro:
      'INMY Solutions builds AI-powered applications and intelligent systems for businesses in Tamil Nadu and India. From AI chatbots and intelligent automation to machine learning features inside mobile and web apps — we make AI practical and accessible.',
    features: [
      'AI chatbot development',
      'Machine learning model integration',
      'Intelligent workflow automation',
      'Natural language processing (NLP)',
      'Computer vision applications',
      'AI-powered analytics & insights',
      'Recommendation engines',
      'AI feature integration in existing apps',
    ],
    process: [
      { step: '01', title: 'Problem Definition', desc: 'Identify the specific business problem AI can solve and define success criteria.' },
      { step: '02', title: 'Data & Model Strategy', desc: 'Assess available data, choose appropriate AI/ML approaches, and plan the architecture.' },
      { step: '03', title: 'Model Development', desc: 'Build, train, and validate machine learning models or integrate pre-trained models.' },
      { step: '04', title: 'Integration & Testing', desc: 'Integrate AI capabilities into your app or platform with thorough accuracy testing.' },
      { step: '05', title: 'Deployment & Monitoring', desc: 'Deploy the AI system with monitoring and ongoing model performance maintenance.' },
    ],
    faqs: [
      { q: 'Can AI really help my small or medium business?', a: 'Yes. AI can automate repetitive tasks, improve customer service with chatbots, provide data-driven insights, and help you serve customers better — even for small businesses.' },
      { q: 'Do you build AI chatbots for businesses?', a: 'Yes. We build AI chatbots for websites, WhatsApp, and mobile apps that can handle customer inquiries, bookings, and support tickets automatically.' },
      { q: 'What AI technologies do you work with?', a: 'We work with Python-based machine learning frameworks, large language model APIs (OpenAI, etc.), computer vision libraries, and NLP tools depending on project requirements.' },
      { q: 'How is AI development priced?', a: 'AI project pricing depends on the complexity of the problem, data requirements, and integration scope. Contact us with your use case for an assessment.' },
    ],
    relatedLinks: [
      { label: 'Innovation & R&D', to: '/innovation' },
      { label: 'Business Automation', to: '/services/business-automation' },
      { label: 'Software Development', to: '/services/custom-software-development' },
      { label: 'Our Portfolio', to: '/projects' },
    ],
  },

  'business-automation': {
    slug: 'business-automation',
    icon: Workflow,
    label: 'Business Automation',
    h1: 'Business Automation Services',
    h1Sub: 'for Tamil Nadu Businesses',
    intro:
      'INMY Solutions helps businesses in Tiruppur, Coimbatore, Erode, and Chennai automate repetitive processes, reduce manual work, and improve operational efficiency through intelligent software and workflow automation.',
    features: [
      'Workflow automation design & development',
      'Report generation automation',
      'Inventory & order management automation',
      'Customer communication automation',
      'Data entry & processing automation',
      'Scheduled task automation',
      'Third-party system integration',
      'Business process digitization',
    ],
    process: [
      { step: '01', title: 'Process Mapping', desc: 'Document your existing manual workflows to identify automation opportunities.' },
      { step: '02', title: 'Solution Design', desc: 'Design a software system that automates the identified processes.' },
      { step: '03', title: 'Development', desc: 'Build and configure the automation tools and integrations.' },
      { step: '04', title: 'Testing', desc: 'Verify accuracy and reliability of automated processes before go-live.' },
      { step: '05', title: 'Training & Handover', desc: 'Train your team and document all automated processes for smooth adoption.' },
    ],
    faqs: [
      { q: 'What kinds of business processes can be automated?', a: 'Many processes can be automated — invoicing, inventory tracking, appointment scheduling, customer follow-ups, report generation, data entry, and more.' },
      { q: 'Do you automate processes for textile or trading businesses in Tiruppur?', a: 'Yes. Tiruppur\'s textile and trading businesses have many repetitive processes that software can handle — from order management to billing and dispatch.' },
      { q: 'Is automation only for large companies?', a: 'Not at all. Even a small business with 2–5 employees can benefit from automation — saving hours each week on manual tasks.' },
      { q: 'Will automation require our staff to learn new tools?', a: 'We design automation tools with simplicity in mind. We also provide training and documentation to make adoption straightforward.' },
    ],
    relatedLinks: [
      { label: 'AI Solutions', to: '/services/ai-development' },
      { label: 'Software Development', to: '/services/custom-software-development' },
      { label: 'Web Development', to: '/services/web-development' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },

  'ecommerce-development': {
    slug: 'ecommerce-development',
    icon: ShoppingBag,
    label: 'E-commerce Development',
    h1: 'E-commerce App & Website Development',
    h1Sub: 'in Tamil Nadu, India',
    intro:
      'INMY Solutions builds custom e-commerce websites and mobile shopping apps for businesses in Tamil Nadu. From single-vendor online stores to multi-vendor marketplace platforms — we build digital commerce solutions that drive sales.',
    features: [
      'Custom e-commerce website development',
      'Mobile shopping app (Android & iOS)',
      'Product catalogue & inventory management',
      'Shopping cart & checkout system',
      'Payment gateway integration (Razorpay, UPI)',
      'Order tracking & delivery management',
      'Admin panel for store management',
      'SEO-optimized product pages',
    ],
    process: [
      { step: '01', title: 'Store Planning', desc: 'Define product categories, user flows, payment methods, and admin requirements.' },
      { step: '02', title: 'Design', desc: 'Design a conversion-focused storefront that builds buyer trust and simplifies checkout.' },
      { step: '03', title: 'Development', desc: 'Build the store with product management, cart, checkout, and payment integration.' },
      { step: '04', title: 'Testing', desc: 'Test all purchase flows, payment processing, and admin functionality.' },
      { step: '05', title: 'Launch', desc: 'Deploy and configure for search engines, speed optimization, and marketing tools.' },
    ],
    faqs: [
      { q: 'Can I manage my own products and orders?', a: 'Yes. We build admin panels that let you add products, manage inventory, track orders, and generate reports without technical knowledge.' },
      { q: 'Which payment methods do you integrate?', a: 'We integrate Razorpay, PayU, Stripe, UPI, net banking, and other Indian payment gateways based on your preference.' },
      { q: 'Can I sell both on a website and mobile app?', a: 'Yes. We can build a website and mobile app that share the same product database and backend, so you manage everything from one admin panel.' },
      { q: 'Do you build multi-vendor marketplace platforms?', a: 'Yes. We build marketplace platforms where multiple vendors can list products, with separate seller dashboards, commission management, and buyer protection.' },
    ],
    relatedLinks: [
      { label: 'Web Development', to: '/services/web-development' },
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'Software Development', to: '/services/custom-software-development' },
      { label: 'Our Portfolio', to: '/projects' },
    ],
  },

  'react-native-development': {
    slug: 'react-native-development',
    icon: Smartphone,
    label: 'React Native Development',
    h1: 'React Native App Development Company',
    h1Sub: 'India — Android & iOS from One Codebase',
    intro:
      'INMY Solutions builds cross-platform mobile applications using React Native for businesses across India and internationally. One codebase, two platforms — Android and iOS — with near-native performance and significant cost efficiency compared to building two separate native apps.',
    features: [
      'Single codebase for Android & iOS',
      'Near-native performance',
      'React Native with TypeScript',
      'Expo or bare workflow',
      'REST API & GraphQL integration',
      'Push notifications (FCM & APNs)',
      'App Store & Google Play deployment',
      'OTA (over-the-air) updates',
      'Offline mode & local storage',
      'Third-party SDK integration',
    ],
    process: [
      { step: '01', title: 'Platform strategy', desc: 'Decide on Expo managed or bare React Native workflow based on your app requirements.' },
      { step: '02', title: 'UI/UX design', desc: 'Design adaptive interfaces that work naturally on both iOS and Android.' },
      { step: '03', title: 'Development', desc: 'Build using React Native with TypeScript, following component architecture best practices.' },
      { step: '04', title: 'Testing', desc: 'Test on real Android and iOS devices across multiple screen sizes and OS versions.' },
      { step: '05', title: 'Deployment', desc: 'Deploy to both App Store and Google Play with store listing optimization.' },
    ],
    faqs: [
      { q: 'Is React Native as good as native development?', a: 'For most business apps, React Native delivers performance that is comparable to native apps. Apps with heavy graphics, AR, or real-time video may benefit more from fully native development.' },
      { q: 'Is React Native cheaper than building two separate apps?', a: 'Yes. Because you share one codebase across Android and iOS, development time and cost are significantly lower than maintaining two separate native apps.' },
      { q: 'Can React Native apps be published to both App Store and Google Play?', a: 'Yes. We handle submission to both stores, including store listing creation, screenshots, metadata, and compliance review.' },
      { q: 'Do you use Expo or bare React Native?', a: 'We evaluate this based on your requirements. Expo managed workflow speeds up development for most apps; bare workflow gives more control for apps that need native modules.' },
    ],
    relatedLinks: [
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'Android App Development', to: '/services/android-app-development' },
      { label: 'iOS App Development', to: '/services/ios-app-development' },
      { label: 'Our Portfolio', to: '/projects' },
    ],
  },

  'api-integration': {
    slug: 'api-integration',
    icon: Code2,
    label: 'API Integration',
    h1: 'API Integration & Development Services',
    h1Sub: 'India — REST, GraphQL & Third-Party APIs',
    intro:
      'INMY Solutions designs, builds, and integrates APIs for businesses across India. Whether you need a custom REST API for your mobile app, a GraphQL API for your web platform, or integration with third-party services like payment gateways, CRMs, and delivery platforms, we build reliable, well-documented APIs.',
    features: [
      'Custom REST API development',
      'GraphQL API design',
      'Third-party API integration',
      'Payment gateway integration (Razorpay, Stripe)',
      'SMS, WhatsApp & email API integration',
      'Maps & geolocation APIs',
      'Social login (Google, Apple, Meta)',
      'Webhook implementation',
      'API documentation (Swagger/OpenAPI)',
      'API security & authentication (JWT, OAuth)',
    ],
    process: [
      { step: '01', title: 'API architecture design', desc: 'Design the API structure, endpoints, authentication, and data models.' },
      { step: '02', title: 'Development', desc: 'Build the API using Node.js/Express or Python/FastAPI with proper error handling.' },
      { step: '03', title: 'Integration', desc: 'Connect the API to your frontend, mobile app, or third-party systems.' },
      { step: '04', title: 'Documentation', desc: 'Write clear API documentation so your team or partners can use it effectively.' },
      { step: '05', title: 'Testing & monitoring', desc: 'Test all endpoints and set up monitoring for reliability in production.' },
    ],
    faqs: [
      { q: 'What is the difference between REST and GraphQL?', a: 'REST APIs use fixed endpoints and return defined data structures. GraphQL lets clients request exactly the data they need in one query. We recommend the right approach based on your use case.' },
      { q: 'Can you integrate an existing API into my app?', a: 'Yes. We regularly integrate third-party APIs — payment gateways, shipping APIs, CRMs, communication platforms, government APIs, and more — into existing apps.' },
      { q: 'Do you build APIs for mobile apps?', a: 'Yes. We build backend APIs specifically designed to serve mobile apps efficiently, including authentication, real-time data, push notifications, and offline sync.' },
      { q: 'Can you add an API to my existing website or software?', a: 'Yes. We can build an API layer on top of your existing software to enable integration with other systems, mobile apps, or partner platforms.' },
    ],
    relatedLinks: [
      { label: 'Software Development', to: '/services/custom-software-development' },
      { label: 'Web Development', to: '/services/web-development' },
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'AI Solutions', to: '/services/ai-development' },
    ],
  },

  'saas-development': {
    slug: 'saas-development',
    icon: Globe,
    label: 'SaaS Development',
    h1: 'SaaS Application Development Company',
    h1Sub: 'India — Build Your Software as a Service',
    intro:
      'INMY Solutions builds Software as a Service (SaaS) applications for startups and businesses in India. From multi-tenant architecture and subscription billing to admin dashboards and user management — we engineer SaaS products that are built to scale.',
    features: [
      'Multi-tenant SaaS architecture',
      'Subscription & billing integration (Razorpay, Stripe)',
      'Role-based user management',
      'Admin dashboard development',
      'Analytics & reporting dashboards',
      'REST API backend',
      'Scalable cloud-ready infrastructure',
      'Automated onboarding flows',
      'SaaS pricing tier management',
      'White-label SaaS options',
    ],
    process: [
      { step: '01', title: 'Product scoping', desc: 'Define the SaaS problem, target users, feature set, and monetization model.' },
      { step: '02', title: 'Architecture design', desc: 'Design multi-tenant data models, API structure, and infrastructure plan.' },
      { step: '03', title: 'MVP development', desc: 'Build the core product features first to validate with real users quickly.' },
      { step: '04', title: 'Billing & onboarding', desc: 'Integrate subscription management, payment processing, and user onboarding flows.' },
      { step: '05', title: 'Scale & iterate', desc: 'Launch, gather feedback, and iterate on features based on real user data.' },
    ],
    faqs: [
      { q: 'What is multi-tenant architecture?', a: 'Multi-tenant means multiple customers (tenants) use the same application instance with their data isolated from each other. This is the standard approach for SaaS products.' },
      { q: 'Can you help build an MVP SaaS product?', a: 'Yes. We help startups build a focused MVP with core features that can be launched quickly and iterated based on early user feedback.' },
      { q: 'Do you integrate subscription billing for SaaS?', a: 'Yes. We integrate Razorpay, Stripe, or other payment gateways with subscription plan management, free trials, upgrades, and invoice generation.' },
      { q: 'Can you rebuild our existing software as a SaaS product?', a: 'Yes. We help businesses migrate existing desktop or server-based software to a cloud-based SaaS model accessible via a web browser.' },
    ],
    relatedLinks: [
      { label: 'Software Development', to: '/services/custom-software-development' },
      { label: 'Web Development', to: '/services/web-development' },
      { label: 'API Integration', to: '/services/api-integration' },
      { label: 'AI Solutions', to: '/services/ai-development' },
    ],
  },
  'business-app-development': {
    slug: 'business-app-development',
    icon: Workflow,
    label: 'Business App Development',
    h1: 'Business App Development Company',
    h1Sub: 'Tamil Nadu & India — Apps That Run Your Operations',
    intro:
      'INMY Solutions builds business applications — the internal and customer-facing apps that companies actually run on: quotation and billing apps, field-staff and delivery apps, inventory and order management, approval workflows, and customer portals. Built for businesses in Tiruppur, Coimbatore, Chennai and across India.',
    features: [
      'Quotation, billing & invoicing apps',
      'Field staff, delivery & attendance tracking apps',
      'Inventory, order & purchase management',
      'Approval workflows & role-based access',
      'Customer & vendor portals',
      'WhatsApp, SMS & email notifications',
      'Reports & exportable dashboards',
      'Offline-first design for weak connectivity',
      'Web admin panel alongside the mobile app',
      'Ongoing maintenance & feature growth',
    ],
    process: [
      { step: '01', title: 'Process study', desc: 'Map how your business handles the workflow today — on paper, spreadsheets or legacy tools.' },
      { step: '02', title: 'Scope & design', desc: 'Define the app screens, roles, and data model, and design the interface around your team\'s daily usage.' },
      { step: '03', title: 'Development', desc: 'Build the app (mobile and/or web) with an admin backend and the integrations you need.' },
      { step: '04', title: 'Pilot & training', desc: 'Run the app with a small group of your staff, fix friction, and train your team.' },
      { step: '05', title: 'Rollout & support', desc: 'Roll out across your business with ongoing support, updates, and new features as you grow.' },
    ],
    faqs: [
      { q: 'What is a business app versus a normal mobile app?', a: 'A business app is built around a specific operational workflow — billing, field tracking, inventory, approvals — rather than public consumers. It usually has roles, an admin panel, and integrations with your existing tools.' },
      { q: 'Can you replace our Excel or paper-based process with an app?', a: 'Yes. That is the most common request we handle. We study the current process first, then build an app that keeps what works and removes the manual repetition.' },
      { q: 'Do our staff need training to use it?', a: 'We design around daily usage simplicity and run a pilot phase with a small group of your staff, so most teams need little to no formal training.' },
      { q: 'Can the app work without internet?', a: 'Yes. For field and warehouse use we build offline-first apps that sync when connectivity returns.' },
    ],
    relatedLinks: [
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'Business Automation', to: '/services/business-automation' },
      { label: 'Custom Software Development', to: '/services/custom-software-development' },
      { label: 'Contact INMY', to: '/contact' },
    ],
  },
  'digital-transformation': {
    slug: 'digital-transformation',
    icon: Globe,
    label: 'Digital Transformation',
    h1: 'Digital Transformation Services',
    h1Sub: 'Tamil Nadu & India — Move Operations Online, Step by Step',
    intro:
      'INMY helps businesses move from paper, spreadsheets and ad-hoc tools to organised digital operations. We work incrementally: map the current process, digitise the highest-friction step first, keep staff using the new system, then extend. No rewrites of the whole business at once.',
    features: [
      'Process mapping before any build',
      'Incremental digitisation, one workflow at a time',
      'Data moved from spreadsheets into structured systems',
      'Staff-facing tools that survive real daily use',
      'Reporting that replaces manual compilation',
      'Integration with tools you already use',
      'Training and pilot-phase support',
      'Rollout plans that do not stop the business',
    ],
    process: [
      { step: '01', title: 'Current-state map', desc: 'Document how work happens today — every step, tool and handoff — before changing anything.' },
      { step: '02', title: 'Priority workflow', desc: 'Choose the process with the highest friction or cost, and digitise that first.' },
      { step: '03', title: 'Build & pilot', desc: 'Build the tool, run it with a small group of staff, and fix the friction they report.' },
      { step: '04', title: 'Rollout', desc: 'Extend to the full team with training and a fallback path during transition.' },
      { step: '05', title: 'Next workflow', desc: 'Repeat for the next process, using the data and habits already established.' },
    ],
    faqs: [
      { q: 'Do we have to replace everything at once?', a: 'No. Big-bang replacements fail often. We digitise one workflow at a time so your operations keep running and staff adjust gradually.' },
      { q: 'We keep everything in Excel. Is that a problem?', a: 'It is a common starting point. We move the data into a structured system with validation and reporting, and keep exports available so nothing feels locked in.' },
      { q: 'Will our staff be able to use the new systems?', a: 'We design for daily use simplicity and run a pilot phase with a small group before full rollout, incorporating their feedback.' },
      { q: 'How long does a transformation take?', a: 'It depends on the number of processes. A first workflow is typically weeks; a broader programme proceeds in the same increments, reviewed at every step.' },
    ],
    relatedLinks: [
      { label: 'Business Automation', to: '/services/business-automation' },
      { label: 'Business App Development', to: '/services/business-app-development' },
      { label: 'Custom Software Development', to: '/services/custom-software-development' },
      { label: 'Contact INMY', to: '/contact' },
    ],
  },
  'startup-development': {
    slug: 'startup-development',
    icon: Rocket,
    label: 'Startup Development',
    h1: 'Startup Technology Development',
    h1Sub: 'India — Build, Ship and Iterate with One Engineering Partner',
    intro:
      'INMY works with startup founders as a single engineering partner — from first working prototype to the product early customers actually use. We scope ruthlessly, ship the core workflow first, and keep the architecture boring enough to extend quickly as the product finds its market.',
    features: [
      'MVP scoping around one core workflow',
      'Mobile, web or full-stack builds',
      'Backend APIs designed to stay reusable',
      'Auth, payments and notifications integrated early',
      'Admin tools sized to the current team',
      'Analytics instrumented from day one',
      'Release cadence with visible progress',
      'Iteration support after launch',
    ],
    process: [
      { step: '01', title: 'Idea to scope', desc: 'Cut the idea to the one job the product does for its first users, and define what proves it works.' },
      { step: '02', title: 'Prototype', desc: 'Build the smallest working version of the core workflow, end to end.' },
      { step: '03', title: 'Launch', desc: 'Ship to real users with analytics, crash reporting and a feedback channel in place.' },
      { step: '04', title: 'Measure', desc: 'Review activation, completion and retention — and only then decide what to build next.' },
      { step: '05', title: 'Iterate', desc: 'Extend in small releases, keeping the codebase maintainable as features grow.' },
    ],
    faqs: [
      { q: 'Can you build our MVP while we validate the idea?', a: 'Yes — that is the usual engagement. We define the smallest buildable core workflow together, ship it, and iterate based on real usage.' },
      { q: 'Do you work with non-technical founders?', a: 'Yes. We explain decisions in plain language, keep you reviewing working software regularly, and document what you need to know to run the product.' },
      { q: 'Who owns the code?', a: 'You do, from the start. Repositories and credentials are handed over in your name, with documentation.' },
      { q: 'What happens after launch?', a: 'We offer iteration support — small steady releases, maintenance and monitoring — or a clean handover to your own team if you hire one.' },
    ],
    relatedLinks: [
      { label: 'Mobile App Development', to: '/services/mobile-app-development' },
      { label: 'SaaS Development', to: '/services/saas-development' },
      { label: 'Business App Development', to: '/services/business-app-development' },
      { label: 'Contact INMY', to: '/contact' },
    ],
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const ServiceSubPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const cfg = slug ? SERVICE_CONFIGS[slug] : null;

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [slug]);

  if (!cfg) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="text-lg font-semibold text-[#0B0B0D]">Service page not found.</p>
        <Link to="/services" className="text-[#9C2FF1] hover:underline text-sm">
          ← Back to Services
        </Link>
      </main>
    );
  }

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
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs text-[#6B6870]">
              <li><Link to="/" className="hover:text-[#9C2FF1] transition-colors">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/services" className="hover:text-[#9C2FF1] transition-colors">Services</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0B0B0D] font-medium">{cfg.label}</li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#F3E6FC] flex items-center justify-center">
              <Icon className="w-6 h-6 text-[#9C2FF1]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9C2FF1]">{cfg.label}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.2rem] font-extrabold tracking-tight leading-[1.1] text-[#0B0B0D]">
            {cfg.h1}
            <span className="block text-[#9C2FF1] mt-1">{cfg.h1Sub}</span>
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

      {/* Features */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight mb-10">
            What&apos;s Included
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cfg.features.map((f) => (
              <div key={f} className="flex items-center gap-3 rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-5 py-4 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 transition-colors">
                <CheckCircle2 className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                <span className="text-sm font-medium text-[#0B0B0D]">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight mb-10 text-center">
            Our Process
          </h2>
          <div className="space-y-5">
            {cfg.process.map((p, idx) => (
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

      {/* FAQ */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold text-[#0B0B0D] mb-10">
            Frequently Asked Questions
          </h2>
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

      {/* CTA + Related Links */}
      <section className="py-20 sm:py-28 bg-[#F7F7F9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
            Ready to Get Started?
          </h2>
          <p className="mt-4 text-base text-[#6B6870]">
            Tell us about your project and we&apos;ll help you plan the right solution.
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
            {cfg.relatedLinks.map((link) => (
              <Link key={link.label} to={link.to} className="text-[#9C2FF1] hover:underline">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
