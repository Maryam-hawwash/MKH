import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { UI_COPY, useLanguage } from '../lib/i18n';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].confirm;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111A32]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FFFFFF] border border-[#111A32]/15 shadow-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9565E8]/15 text-[#9565E8]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 id="confirm-modal-title" className="text-lg font-semibold text-[#111A32]">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#202B4A]/80">{message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-[#202B4A]/65 hover:bg-[#F0EDFA] hover:text-[#111A32] transition-colors"
            aria-label={t.closeAria}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[#111A32] bg-[#F0EDFA] hover:bg-[#D8C8FA]/60 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {cancelLabel ?? t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-[#FFFFFF] bg-[#B43C54] hover:bg-[#932D42] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {confirmLabel ?? t.confirmDelete}
          </button>
        </div>
      </div>
    </div>
  );
};
