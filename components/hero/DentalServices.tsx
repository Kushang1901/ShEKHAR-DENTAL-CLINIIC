'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface DentalServicesProps {
  reducedMotion?: boolean;
}

const HERO_SERVICES = [
  {
    label: 'Dental Implants',
    href: '/services/dental-implants',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 4.5C5.5 4.5 4.5 6 4.5 8c0 2.5 1 4.5 1.8 6.5.5 1.3 1.2 2 1.9 2 .8 0 1.2-1 1.8-1s1 1 1.8 1c.7 0 1.4-.7 1.9-2 .8-2 1.8-4 1.8-6.5 0-2-1-3.5-2.5-3.5-1.1 0-2 .6-3 .6s-1.9-.6-3-.6Z" />
        <path d="M10 16.5v4.5M8.5 18h3M8.5 20h3" />
        <path d="M18.5 3.5v3M17 5h3" />
      </svg>
    ),
  },
  {
    label: 'Braces & Aligners',
    href: '/services/orthodontic-braces',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="2" y1="12" x2="22" y2="12" />
        <rect className="dental-brace-fill" x="4" y="9" width="4" height="6" rx="1" />
        <rect className="dental-brace-fill" x="10" y="9" width="4" height="6" rx="1" />
        <rect className="dental-brace-fill" x="16" y="9" width="4" height="6" rx="1" />
      </svg>
    ),
  },
  {
    label: 'Root Canal Treatment',
    href: '/services/root-canal-treatment',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7.5 4C5.5 4 4 5.8 4 8.5c0 3 1.4 5.5 2.2 8.5.4 1.5 1.1 2.8 2 2.8s1.3-1.4 1.9-3.2c.4-1.2 1.2-1.6 1.9-1.6s1.5.4 1.9 1.6c.6 1.8 1 3.2 1.9 3.2s1.6-1.3 2-2.8C18.6 14 20 11.5 20 8.5 20 5.8 18.5 4 16.5 4c-1.5 0-2.8.8-4.5.8S9 4 7.5 4Z" />
        <path d="M12 7.5v5.5" />
      </svg>
    ),
  },
  {
    label: 'Cosmetic Dentistry',
    href: '/services/teeth-whitening',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 5C5.5 5 4.2 6.5 4.5 9c.4 3 1.5 5.5 2.2 8.2.4 1.4 1.2 2.3 2 2.3.8 0 1.3-1.3 2-2.6.4-.8 1-1.1 1.3-1.1s.9.3 1.3 1.1c.7 1.3 1.2 2.6 2 2.6.8 0 1.6-.9 2-2.3.7-2.7 1.8-5.2 2.2-8.2.3-2.5-1-4-2.5-4-1.4 0-2.4.7-3.5.7S8.4 5 7 5Z" />
        <path d="M18.5 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6.6-1.4Z" />
      </svg>
    ),
  },
];

export default function DentalServices({ reducedMotion = false }: DentalServicesProps) {
  return (
    <motion.div
      className="dental-services-grid"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.25 }}
    >
      {HERO_SERVICES.map((service, idx) => (
        <motion.div
          key={service.label}
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.28 + idx * 0.06 }}
        >
          <Link href={service.href} className="dental-service-card">
            <span className="dental-service-icon-wrap">{service.icon}</span>
            <span className="dental-service-label">{service.label}</span>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
