'use client';

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Phone } from 'lucide-react';
import { clinicInfo } from '@/data/clinicInfo';
import DentalServices from './DentalServices';
import './DentalHero.css';

const DentalHero3D = dynamic(() => import('./DentalHero3D'), { ssr: false });

/**
 * Animated HTML Canvas dotted wave at the bottom of the hero
 * plus subtle ambient floating micro-particles.
 */
function DottedWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = 0;
    let height = 0;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;
      const cols = isMobile ? 42 : 90;
      const rows = isMobile ? 10 : 16;
      const baseY = height * 0.81;

      for (let r = 0; r < rows; r++) {
        const rowRatio = r / rows;
        for (let c = 0; c < cols; c++) {
          const x = (c / (cols - 1)) * width;
          const wave1 = Math.sin(c * 0.11 + time * 0.75 + r * 0.28) * 18;
          const wave2 = Math.cos(c * 0.06 - time * 0.45 + r * 0.42) * 12;
          const y = baseY + rowRatio * (height * 0.19) + wave1 + wave2;

          const alpha = 0.35 + (1 - rowRatio) * 0.55;
          const radius = 1.15 + (1 - rowRatio) * 0.95;

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = r % 3 === 0 ? `rgba(255, 255, 255, ${alpha})` : `rgba(224, 242, 254, ${alpha * 0.85})`;
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        time += 0.018;
        animationId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  return <canvas ref={canvasRef} className="dental-hero-wave-canvas" aria-hidden="true" />;
}

export default function DentalHero() {
  return (
    <section className="dental-hero-section" aria-label="Shekhar Dental Clinic Hero">
      <DottedWaveCanvas />

      <div className="dental-hero-container">
        <div className="dental-hero-grid">
          {/* LEFT COLUMN (~48%) */}
          <div className="dental-hero-left">
            <motion.div
              className="dental-hero-badge"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <MapPin size={14} style={{ color: '#1765E8', flexShrink: 0 }} />
              <span>BEST DENTAL CLINIC IN DELHI &bull; SAGARPUR EAST</span>
              <span className="dental-hero-open-pill">
                <span className="dental-hero-open-dot" />
                OPEN NOW
              </span>
            </motion.div>

            <motion.h1
              className="dental-hero-title"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              Shekhar <span className="dental-hero-title-accent">Dental</span> Clinic &amp; <br />
              Orthodontic Centre
            </motion.h1>

            {/* Curved Blue Wave Swoosh */}
            <motion.svg
              className="dental-hero-swoosh"
              viewBox="0 0 180 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              initial={{ opacity: 0, scaleX: 0.7 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.45, delay: 0.14 }}
              style={{ transformOrigin: 'left center' }}
            >
              <path
                d="M2 16.5C18 1.5 52 1.2 86 11.2C118 20.6 154 20.2 176.5 4.8C178.2 3.7 179.6 5.6 178.1 7.1C156 26.8 117 28.4 82 17.6C49 7.6 19.5 7.4 4.2 18.4C2.4 19.7 0.5 17.9 2 16.5Z"
                fill="url(#hero-swoosh-grad)"
              />
              <defs>
                <linearGradient id="hero-swoosh-grad" x1="2" y1="14" x2="178" y2="14" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#3b6ef5" />
                  <stop offset="50%" stopColor="#2f5ee6" />
                  <stop offset="100%" stopColor="#4072f8" />
                </linearGradient>
              </defs>
            </motion.svg>

            <motion.p
              className="dental-hero-description"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
            >
              Led by Dr. Prakash Thakur with 15+ years of clinical excellence in painless implants, braces, root canals and complete dental care for the whole family.
            </motion.p>

            {/* Four Compact Service Cards */}
            <DentalServices />

            {/* CTAs */}
            <motion.div
              className="dental-hero-ctas"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.38 }}
            >
              <Link href="/appointment" className="dental-btn-primary">
                <Calendar size={18} />
                <span>Book Consultation</span>
              </Link>
              <a
                href={`tel:${clinicInfo.phoneNumbers[0].value}`}
                className="dental-btn-secondary"
              >
                <Phone size={18} />
                <span>{clinicInfo.phoneNumbers[0].label}</span>
              </a>
            </motion.div>
          </div>

          {/* RIGHT COLUMN (~52%): 3D artwork */}
          <div className="dental-hero-right">
            <DentalHero3D />
          </div>
        </div>
      </div>
    </section>
  );
}
