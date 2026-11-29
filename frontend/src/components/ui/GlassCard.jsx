import { motion } from 'framer-motion';

const VARIANTS = {
  default: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    shadow: 'var(--shadow-card)',
    text: '#172B45',
  },
  elevated: {
    bg: '#FFFFFF',
    border: '#CBD5E1',
    shadow: 'var(--shadow-elevated)',
    text: '#172B45',
  },
  bordered: {
    bg: '#F6F7FA',
    border: '#CBD5E1',
    shadow: 'none',
    text: '#172B45',
  },
  tinted: {
    bg: '#EAF3FB',
    border: '#CDDDF0',
    shadow: 'var(--shadow-card)',
    text: '#172B45',
  },
  featured: {
    bg: 'linear-gradient(135deg, #EAF3FB 0%, #F0F0FC 100%)',
    border: '#CDDDF0',
    shadow: 'var(--shadow-elevated)',
    text: '#172B45',
  },
  navy: {
    bg: 'linear-gradient(135deg, #102238 0%, #172B45 100%)',
    border: 'rgba(255,255,255,0.1)',
    shadow: 'var(--shadow-prominent)',
    text: 'white',
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    shadow: 'none',
    text: '#172B45',
  },
  interactive: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    shadow: 'var(--shadow-card)',
    text: '#172B45',
    hover: true,
  },
};

export function GlassCard({
  children,
  className = '',
  variant = 'default',
  noPadding = false,
  noAnimation = false,
  onClick,
  delay: _delay = 0,
  ...props
}) {
  const v = VARIANTS[variant] || VARIANTS.default;
  const isGradient = typeof v.bg === 'string' && v.bg.includes('gradient');

  const style = {
    background: v.bg,
    border: `1px solid ${v.border}`,
    boxShadow: v.shadow,
    color: v.text,
  };

  if (onClick || v.hover) {
    return (
      <motion.div
        whileHover={{ y: -2, boxShadow: 'var(--shadow-elevated)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className={['rounded-lg overflow-hidden cursor-pointer transition-colors', className].join(' ')}
        style={style}
        onClick={onClick}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={['rounded-lg overflow-hidden', className].join(' ')}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}
