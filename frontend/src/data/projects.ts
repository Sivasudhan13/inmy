// Portfolio data — single source of truth lives at frontend/seo/portfolio-categories.json
// so the React pages and the build-time prerender/sitemap step read identical data.
import categoriesJson from '../../seo/portfolio-categories.json';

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

const data = categoriesJson.categories as PortfolioCategory[];

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = data;

export const getPortfolioCategory = (id: string): PortfolioCategory | undefined =>
  data.find((c) => c.id === id);
