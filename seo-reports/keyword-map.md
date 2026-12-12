# INMY Keyword Map — intent → target page assignments

Covers every indexable route exactly once so no two pages chase the same primary intent (cannibalization control). No search volumes, difficulty scores or ranking claims appear here: those require Google Keyword Planner / Search Console credentials, and every IntentMesh seed row stays labeled `verified:false` until then. Priority = editorial sequencing, not a measured estimate.

## Primary service keywords

| Intent (primary phrase family) | Target page | Priority |
|---|---|---|
| Mobile app development company (TN/India) | `/services/mobile-app-development` | High |
| Android app development company | `/services/android-app-development` | High |
| iOS app development company | `/services/ios-app-development` | Medium |
| React Native app development / cross-platform | `/services/react-native-development` | High |
| Web development company / web application development | `/services/web-development` | High |
| Custom software development company | `/services/custom-software-development` | High |
| SaaS application development company | `/services/saas-development` | Medium |
| AI development company / AI solutions for business | `/services/ai-development` | High |
| AI integration into existing software | `/services/ai-development` (integration section — same intent cluster, one page) | Medium |
| Business automation services / workflow automation | `/services/business-automation` | High |
| API integration services / REST & GraphQL development | `/services/api-integration` | Medium |
| E-commerce app & website development | `/services/ecommerce-development` | Medium |
| Startup app development | `/services/startup-development` | High |
| MVP development company for startups | `/services/startup-development` (MVP section — one page owns both phrasings) | High |
| Business application development (billing/field/inventory apps) | `/services/business-app-development` | High |
| Digital transformation services for small business | `/services/digital-transformation` | Medium |
| E-learning / campus placement training / WFH internship | `/academy`, `/academy/mern-stack`, `/academy/full-stack`, `/academy/internship` | Medium |

Anti-cannibalization decisions (deliberate, to avoid duplicate near-identical pages):
- "AI Development" and "AI Integration" share `/services/ai-development`; a separate integration page would duplicate it.
- "Startup App Development" and "MVP Development" share `/services/startup-development`.
- Hybrid/Flutter development keywords are **not targeted** — the repository shows no Flutter work, and copying a competitor's service list without capability would be dishonest marketing. Revisit only if real Flutter delivery exists.

## Location keywords

| Intent | Target page |
|---|---|
| Mobile/software development company Tiruppur (+ textile/trading operational software) | `/locations/tiruppur` |
| App development company Coimbatore | `/locations/coimbatore` |
| Software/app development Erode | `/locations/erode` |
| App development company Chennai | `/locations/chennai` |
| Software development company Tamil Nadu | `/locations/tamil-nadu` |
| App development for Bangalore startups | `/locations/bangalore` |
| App development company India / offshore development | `/locations/india` |

## Competitor-informed gaps (public-page analysis of itboomi.com, 2026-12-12)

Observed on their site, treated as data:
- Deep homepage content: named productized platforms ("InstaLaunch" suite), client testimonials with named clients, numbered per-service sections (iOS, Android, React Native, Hybrid, PWA, Flutter cross-platform, App Integration, QA).
- robots.txt explicitly allows AI/search crawlers (GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot, Google-Extended, Applebot) — mirrored for INMY in this pass, since it is an honest visibility gain with no downside.
- Their "free consultation" CTA pattern is equivalent to INMY's contact/WhatsApp CTAs, already wired to conversion events.

Opportunities where INMY can genuinely be better, blocked on owner data (nothing invented):
1. Named product platform pages (the six project names) — INMY has no verified details in the repo.
2. Verified client testimonials — none exist in the repo; publishing fabricated ones is forbidden.
3. QA/testing and PWA service angles — PWA was added truthfully to `/services/web-development` (React web capability). A dedicated QA page is not justified until QA is offered standalone.

## Informational keywords → blog

| Intent | Article |
|---|---|
| How AI helps small business | `/blog/how-ai-is-transforming-small-businesses` |
| Build a mobile app for a startup | `/blog/how-to-build-a-mobile-app-for-your-startup` |
| React Native vs native | `/blog/react-native-vs-native-app-development` |
| Business automation time savings | `/blog/how-business-automation-saves-time` |
| How to choose a software company | `/blog/how-to-choose-a-software-development-company` |
| AI solutions for business | `/blog/ai-solutions-for-modern-businesses` |
| Custom software for startups | `/blog/why-startups-need-custom-software` |
| Mobile app development trends | `/blog/mobile-app-development-trends` |

Planned (calendar in `seo-roadmap.md`): app development cost in India; MERN stack explained; SaaS development guide; AI integration without an in-house team.

## International keywords

Owned today by `/locations/india` and English service pages: "app development company for US/UK clients (India-based)", "outsource app development to India", "hire React Native developers India". These are phrasing targets inside existing copy — no fake country pages will be created; genuine `/us`, `/uk` style pages require real service evidence and localized value, per the international-SEO rules already in force.
