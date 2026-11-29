import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const SIZE_MAP = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[95vw]',
};

export function Modal({
  open,
  onClose,
  title,
  children,
  size = 'md',
  footer,
  hideClose = false,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const maxW = SIZE_MAP[size] || SIZE_MAP.md;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#102238]/60 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={[
              'relative z-[81] flex max-h-[90vh] w-full flex-col overflow-hidden',
              'rounded-t-xl sm:rounded-xl border border-[#CBD5E1] bg-white',
              maxW,
            ].join(' ')}
            style={{ boxShadow: 'var(--shadow-modal)' }}
          >
            {(title || !hideClose) && (
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F6F7FA] px-5 py-3.5">
                {title && (
                  <h2 id="modal-title" className="text-base font-bold text-[#172B45]">
                    {title}
                  </h2>
                )}
                {!hideClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className={[
                      'rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-[#E2E8F0]/70 hover:text-[#172B45]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#356B9A]',
                      title ? 'ml-auto' : '',
                    ].join(' ')}
                    aria-label="Close dialog"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4 text-[#172B45]">
              {children}
            </div>

            {footer && (
              <div className="shrink-0 border-t border-[#E2E8F0] bg-[#F6F7FA] px-5 py-3.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
