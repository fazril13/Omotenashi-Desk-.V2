import type { ToastMessage } from '../types/vn';

interface ToastNotificationProps {
  toasts: ToastMessage[];
}

const TONE_STYLE_MAP: Record<ToastMessage['tone'], string> = {
  rui: 'border-[#5B8380] bg-[#1E2827]/95 text-[#E8F2F1]',
  hana: 'border-[#C89E5C] bg-[#292118]/95 text-[#F9EEDB]',
  commit: 'border-[#D8B070] bg-[#2D2216]/95 text-[#FAF0DE]',
  danger: 'border-[#A64A44] bg-[#2C1B19]/95 text-[#F9DFDC]',
  neutral: 'border-[#4B3D31] bg-[#211B17]/95 text-[#F3ECE1]',
};

const TONE_DOT_MAP: Record<ToastMessage['tone'], string> = {
  rui: 'bg-[#7FB0AC]',
  hana: 'bg-[#D8B070]',
  commit: 'bg-[#E5C180]',
  danger: 'bg-[#D96A63]',
  neutral: 'bg-[#B8AB9B]',
};

export function ToastNotification({ toasts }: ToastNotificationProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 top-16 z-40 flex flex-col items-end gap-2 sm:right-6 sm:top-[68px]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold tracking-wide shadow-lg transition-all duration-300 animate-[vnToastFade_2.8s_ease-in-out_forwards] sm:text-[13px] ${TONE_STYLE_MAP[toast.tone]}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT_MAP[toast.tone]}`}
          />
          <span className="whitespace-nowrap">{toast.text}</span>
        </div>
      ))}
    </div>
  );
}
