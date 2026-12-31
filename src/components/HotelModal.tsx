import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { ID_TEXT } from '../i18n/id';

interface HotelModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}

export function HotelModal({
  open,
  title,
  subtitle,
  onClose,
  maxWidthClass = 'max-w-2xl',
  children,
}: HotelModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hotel-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#0D0A08]/80 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-lg border border-[#3C3128] bg-[#211B17] text-[#F3ECE1] shadow-2xl ${maxWidthClass}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#3C3128] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id="hotel-modal-title"
              className="font-display text-2xl font-semibold tracking-tight text-[#F6F0E6] leading-tight"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs leading-relaxed text-[#B8AB9B] sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ID_TEXT.app.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#3C3128] text-[#B8AB9B] transition-colors hover:border-[#C89E5C]/60 hover:text-[#F3ECE1] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}
