import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#172B45] text-white border border-[#172B45] shadow-sm ' +
    'hover:bg-[#102238] hover:border-[#102238] hover:shadow-md ' +
    'focus-visible:ring-[#356B9A] active:scale-[0.98]',

  secondary:
    'bg-[#356B9A] text-white border border-[#356B9A] shadow-sm ' +
    'hover:bg-[#2B5880] hover:border-[#2B5880] hover:shadow-md ' +
    'focus-visible:ring-[#356B9A] active:scale-[0.98]',

  teal:
    'bg-[#279B91] text-white border border-[#279B91] shadow-sm ' +
    'hover:bg-[#1D7A71] hover:border-[#1D7A71] hover:shadow-md ' +
    'focus-visible:ring-[#279B91] active:scale-[0.98]',

  violet:
    'bg-[#8067B8] text-white border border-[#8067B8] shadow-sm ' +
    'hover:bg-[#6A52A0] hover:border-[#6A52A0] hover:shadow-md ' +
    'focus-visible:ring-[#8067B8] active:scale-[0.98]',

  outline:
    'bg-white text-[#172B45] border border-[#CBD5E1] shadow-sm ' +
    'hover:bg-[#F6F7FA] hover:border-[#94A3B8] hover:shadow ' +
    'focus-visible:ring-[#356B9A] active:scale-[0.98]',

  ghost:
    'bg-transparent text-[#475569] border border-transparent ' +
    'hover:bg-[#F1F5F9] hover:text-[#172B45] ' +
    'focus-visible:ring-[#356B9A] active:scale-[0.98]',

  danger:
    'bg-[#FBEFEF] text-[#C74646] border border-[#EBBDBD] shadow-sm ' +
    'hover:bg-[#C74646] hover:text-white hover:border-[#C74646] hover:shadow ' +
    'focus-visible:ring-[#C74646] active:scale-[0.98]',

  success:
    'bg-[#EBF5F0] text-[#27845D] border border-[#B7DFCC] shadow-sm ' +
    'hover:bg-[#27845D] hover:text-white hover:border-[#27845D] hover:shadow ' +
    'focus-visible:ring-[#27845D] active:scale-[0.98]',

  gradient:
    'bg-gradient-to-r from-[#172B45] to-[#356B9A] text-white border border-[#172B45] shadow-sm ' +
    'hover:from-[#102238] hover:to-[#2B5880] hover:shadow-md ' +
    'focus-visible:ring-[#356B9A] active:scale-[0.98]',
};

const SIZES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-[5px]',
  sm: 'h-8 px-3.5 text-xs gap-1.5 rounded-md',
  md: 'h-9 px-4 text-sm gap-2 rounded-md',
  lg: 'h-10 px-5 text-sm gap-2 rounded-md',
  xl: 'h-11 px-6 text-sm gap-2.5 rounded-md',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  icon: Icon,
  iconRight: IconRight,
  type = 'button',
  ...props
}) {
  const base = [
    'inline-flex items-center justify-center font-semibold',
    'transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F5F9]',
    'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed',
    'select-none',
  ].join(' ');

  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;
  const noShadow = variant === 'ghost' ? 'shadow-none' : '';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${noShadow} ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="h-4 w-4 shrink-0" />
      ) : null}
      {children}
      {IconRight && !loading && <IconRight className="h-4 w-4 shrink-0" />}
    </button>
  );
}
