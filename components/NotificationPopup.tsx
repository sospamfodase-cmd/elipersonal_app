import React from 'react';
import { X } from 'lucide-react';

type NotificationVariant = 'success' | 'error' | 'info';

interface NotificationPopupProps {
  message: string;
  title?: string;
  variant?: NotificationVariant;
  onClose: () => void;
}

const variantConfig: Record<NotificationVariant, { accent: string; border: string; bar: string; label: string }> = {
  success: {
    accent: 'text-emerald-600',
    border: 'border-emerald-200',
    bar: 'bg-emerald-500',
    label: 'Sucesso'
  },
  error: {
    accent: 'text-rose-600',
    border: 'border-rose-200',
    bar: 'bg-rose-500',
    label: 'Erro'
  },
  info: {
    accent: 'text-blue-600',
    border: 'border-blue-200',
    bar: 'bg-blue-500',
    label: 'Aviso'
  }
};

export const NotificationPopup: React.FC<NotificationPopupProps> = ({
  message,
  title,
  variant = 'info',
  onClose
}) => {
  const style = variantConfig[variant];
  const displayTitle = title || style.label;

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`w-full max-w-sm overflow-hidden rounded-2xl border bg-white shadow-2xl ${style.border}`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={`h-1 ${style.bar}`} />
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className={`text-xs font-bold uppercase tracking-wide ${style.accent}`}>{displayTitle}</p>
            <p className="mt-2 text-sm text-slate-700 whitespace-pre-line">{message}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Fechar notificacao"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
