import React, { useEffect, useState } from 'react';
import { KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { claimInitialAdminPasscode, loginAdmin } from '../lib/adminAuth';
import { UI_COPY, useLanguage } from '../lib/i18n';

interface AdminAuthModalProps {
  open: boolean;
  requiresSetup: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  open,
  requiresSetup,
  onClose,
  onAuthenticated,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].admin;

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPasscode('');
    setConfirmPasscode('');
    setErrorMsg(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (requiresSetup) {
      if (passcode.trim().length < 8) {
        setErrorMsg(t.lengthError);
        return;
      }
      if (passcode.trim() !== confirmPasscode.trim()) {
        setErrorMsg(t.mismatchError);
        return;
      }
    } else if (!passcode.trim()) {
      return;
    }

    setSubmitting(true);
    try {
      if (requiresSetup) {
        await claimInitialAdminPasscode(passcode.trim());
      } else {
        await loginAdmin(passcode.trim());
      }
      onAuthenticated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.authFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111A32]/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#D8C8FA]/35 bg-[#FFFFFF] shadow-2xl">
        <div className="flex items-start justify-between gap-4 bg-[#111A32] px-6 py-5 text-[#FFFFFF]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38C9C3]">
              {requiresSetup ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>{t.badge}</span>
            </div>
            <h2 id="admin-auth-title" className="font-display text-lg font-semibold text-[#FFFFFF]">
              {requiresSetup ? t.setupTitle : t.loginTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="rounded-full p-1.5 text-[#D8C8FA] hover:bg-white/10 hover:text-[#FFFFFF] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm leading-relaxed text-[#202B4A]/80">
            {requiresSetup ? t.setupSubtitle : t.loginSubtitle}
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#B43C54]/30 bg-[#B43C54]/10 px-4 py-2.5 text-xs font-medium text-[#932D42]"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-passcode-input"
              className="block text-xs font-semibold text-[#111A32]"
            >
              {t.passcodeLabel}
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9565E8]" />
              <input
                id="admin-passcode-input"
                type="password"
                autoComplete={requiresSetup ? 'new-password' : 'current-password'}
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={t.passcodePlaceholder}
                className="w-full rounded-xl border border-[#111A32]/15 bg-[#F8F8FC] ps-10 pe-4 py-2.5 text-sm text-[#111A32] placeholder:text-[#202B4A]/45 focus:border-[#9565E8] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>

          {requiresSetup && (
            <div>
              <label
                htmlFor="admin-passcode-confirm"
                className="block text-xs font-semibold text-[#111A32]"
              >
                {t.confirmPasscodeLabel}
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#38C9C3]" />
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder={t.passcodePlaceholder}
                  className="w-full rounded-xl border border-[#111A32]/15 bg-[#F8F8FC] ps-10 pe-4 py-2.5 text-sm text-[#111A32] placeholder:text-[#202B4A]/45 focus:border-[#9565E8] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#F0EDFA] px-4 py-2.5 text-xs font-semibold text-[#111A32] hover:bg-[#D8C8FA]/60 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#111A32] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#202B4A] disabled:opacity-60 transition-colors"
            >
              {submitting
                ? t.verifying
                : requiresSetup
                ? t.setupSubmit
                : t.loginSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
