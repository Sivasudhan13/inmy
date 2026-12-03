import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus, Check } from 'lucide-react';
import { TECHNOLOGY_SERVICES } from '../data/services';
import { SectionHeading } from '../components/SectionHeading';

export const Capabilities: React.FC = () => {
  const [openId, setOpenId] = useState<string>('');

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? '' : id));
  };

  return (
    <section
      id="services"
      className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="Our Technology Services"
          title="Technology Services"
          titleMuted="Built Around Your Ideas."
          description="From mobile and web application engineering to AI integration and exploratory research."
        />

        <div className="mt-12 divide-y divide-[#E9E9EC] border-y border-[#E9E9EC]">
          {TECHNOLOGY_SERVICES.map((service) => {
            const isOpen = openId === service.id;
            return (
              <div
                key={service.id}
                className="py-6 sm:py-7 px-3 -mx-3 rounded-xl transition-colors duration-200 hover:bg-[#F5EEFF]/70"
              >
                <button
                  type="button"
                  onClick={() => toggle(service.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9C2FF1] rounded-lg"
                >
                  <div className="flex items-center gap-6 sm:gap-10 min-w-0">
                    <span className="font-mono text-xs text-[#6B6870] shrink-0 w-6">
                      {service.number}
                    </span>
                    <h3 className="font-display text-xl sm:text-3xl font-bold text-[#0B0B0D] group-hover:text-[#9C2FF1] transition-colors tracking-tight">
                      {service.title}
                    </h3>
                  </div>

                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'border-[#9C2FF1] bg-[#F5EEFF] text-[#9C2FF1]'
                        : 'border-[#E9E9EC] bg-white text-[#0B0B0D] group-hover:border-[#9C2FF1]/40'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4 pl-12 sm:pl-16 pr-12 space-y-3 max-w-3xl">
                        <p className="text-sm sm:text-base text-[#6B6870] leading-relaxed">
                          {service.details}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {service.deliverables.map((d) => (
                            <span
                              key={d}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E9E9EC] px-3 py-1 text-xs font-medium text-[#0B0B0D]"
                            >
                              <Check className="w-3 h-3 text-[#9C2FF1]" />
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
