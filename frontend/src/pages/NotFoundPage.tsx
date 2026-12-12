import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Home, MessageSquare } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';

export const NotFoundPage: React.FC = () => {
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, []);

  return (
    <main className="min-h-[75vh] flex items-center justify-center bg-[#F7F7F9] px-5 py-20">
      <div className="max-w-xl w-full text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <span className="text-8xl font-extrabold text-[#9C2FF1] font-display tracking-tight">404</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="space-y-3"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight">
            Page Not Found
          </h1>
          <p className="text-base text-[#6B6870] max-w-sm mx-auto leading-relaxed">
            The page you're looking for doesn't exist or may have moved. Let us help you find what you need.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
          className="flex flex-wrap justify-center gap-3 pt-2"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-sm font-semibold px-6 py-3 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Go to Homepage</span>
          </Link>
          <a
            href={COMPANY_INFO.contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-sm font-semibold px-6 py-3 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Contact Us</span>
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.24 }}
          className="pt-6 border-t border-[#E9E9EC]"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A9BA1] mb-4">
            Useful Pages
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-sm">
            {[
              { label: 'Services', to: '/services' },
              { label: 'Our Work', to: '/projects' },
              { label: 'Innovation', to: '/innovation' },
              { label: 'Academy', to: '/academy' },
              { label: 'About INMY', to: '/about' },
              { label: 'Contact', to: '/contact' },
            ].map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="inline-flex items-center gap-1 text-[#9C2FF1] hover:underline"
              >
                {link.label}
                <ArrowRight className="w-3 h-3" />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </main>
  );
};
