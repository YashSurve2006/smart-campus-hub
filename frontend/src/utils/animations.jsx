/**
 * Smart Campus Hub — Premium Motion System v2.0
 * Purposeful animations for the Modern Institutional design.
 */
import { motion } from 'framer-motion';

/* ─────────────────────── VARIANT OBJECTS (for variants prop) ─────────────────────── */

export const pageVariants = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.38, ease: [0.22,1,0.36,1] } },
};

export const cardVariants = {
  hidden:  { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, delay: i * 0.065, ease: [0.22,1,0.36,1] },
  }),
};

export const staggerContainer = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const staggerFast = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

export const slideInLeft = {
  hidden:  { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0,  transition: { duration: 0.42, ease: [0.22,1,0.36,1] } },
};

export const slideInRight = {
  hidden:  { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0,  transition: { duration: 0.42, ease: [0.22,1,0.36,1] } },
};

export const fadeIn = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
};

export const fadeUpVariant = {
  hidden:  { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.38, ease: [0.22,1,0.36,1] } },
};

export const scaleIn = {
  hidden:  { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1,   transition: { duration: 0.32, ease: [0.22,1,0.36,1] } },
};

export const modalVariants = {
  hidden:  { opacity: 0, scale: 0.95, y: 8 },
  visible: { opacity: 1, scale: 1,    y: 0, transition: { duration: 0.28, ease: [0.22,1,0.36,1] } },
  exit:    { opacity: 0, scale: 0.96, y: 4, transition: { duration: 0.2,  ease: 'easeIn' } },
};

export const drawerVariants = {
  hidden:  { opacity: 0, x: -280 },
  visible: { opacity: 1, x: 0,   transition: { duration: 0.32, ease: [0.22,1,0.36,1] } },
  exit:    { opacity: 0, x: -280, transition: { duration: 0.22, ease: 'easeIn' } },
};

export const dropdownVariants = {
  hidden:  { opacity: 0, y: -6, scale: 0.97 },
  visible: { opacity: 1, y: 0,  scale: 1,   transition: { duration: 0.18, ease: [0.22,1,0.36,1] } },
  exit:    { opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.14, ease: 'easeIn' } },
};

/* ─────────────────────── FUNCTION-STYLE HELPERS (backward compat) ─────────────────────── */

export const fadeUp = (delay = 0) => ({
  initial:    { opacity: 0, y: 16 },
  animate:    { opacity: 1, y: 0  },
  transition: { duration: 0.42, delay, ease: [0.22,1,0.36,1] },
});

export const fadeDown = (delay = 0) => ({
  initial:    { opacity: 0, y: -12 },
  animate:    { opacity: 1, y: 0   },
  transition: { duration: 0.38, delay, ease: [0.22,1,0.36,1] },
});

export const scaleInFn = (delay = 0) => ({
  initial:    { opacity: 0, scale: 0.95 },
  animate:    { opacity: 1, scale: 1    },
  transition: { duration: 0.3, delay, ease: [0.22,1,0.36,1] },
});

export const slideInLeftFn = (delay = 0) => ({
  initial:    { opacity: 0, x: -20 },
  animate:    { opacity: 1, x: 0   },
  transition: { duration: 0.38, delay, ease: [0.22,1,0.36,1] },
});

export const slideInRight_fn = (delay = 0) => ({
  initial:    { opacity: 0, x: 20 },
  animate:    { opacity: 1, x: 0  },
  transition: { duration: 0.38, delay, ease: [0.22,1,0.36,1] },
});

export const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
};

/* ─────────────────────── HOVER & TAP MOTION PROPS ─────────────────────── */

export const hoverLift = {
  whileHover:  { y: -3, boxShadow: '0 8px 24px rgba(23,43,69,0.13)' },
  whileTap:    { y: 0,  boxShadow: '0 2px 6px rgba(23,43,69,0.08)' },
  transition:  { type: 'spring', stiffness: 300, damping: 22 },
};

export const hoverScale = {
  whileHover: { scale: 1.03 },
  whileTap:   { scale: 0.97 },
  transition: { type: 'spring', stiffness: 320, damping: 20 },
};

export const hoverGlow = {
  whileHover: { boxShadow: '0 0 0 3px rgba(53,107,154,0.22), 0 4px 16px rgba(23,43,69,0.10)' },
  transition: { duration: 0.2 },
};

/* ─────────────────────── LEGACY STUB EXPORTS ─────────────────────── */

/** @deprecated Use hoverLift spread instead */
export const hoverElevate = hoverLift;

/** Orb and GridTexture are intentionally suppressed in the institutional design */
export function Orb() { return null; }
export function GridTexture() { return null; }
