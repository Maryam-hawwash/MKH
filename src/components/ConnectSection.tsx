import React, { useState } from 'react';
import { Download, Github, Linkedin, MessageCircle } from 'lucide-react';
import { ContactLinks, ProfileInfo } from '../types/portfolio';
import { localizeProfile, UI_COPY, useLanguage } from '../lib/i18n';
import { getWhatsAppUrl } from '../lib/storage';
import { sanitizeExternalUrl, sanitizeMediaOrDownloadUrl } from '../lib/urlSafety';
import { downloadVerifiedPdf } from '../lib/cvDownload';

interface ConnectSectionProps {
  profile: ProfileInfo;
  contact: ContactLinks;
  onOpenStudio?: () => void;
}

export const ConnectSection: React.FC<ConnectSectionProps> = ({
  profile: rawProfile,
  contact,
  onOpenStudio,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].connect;
  const heroT = UI_COPY[lang].hero;
  const navT = UI_COPY[lang].nav;
  const profile = localizeProfile(rawProfile, lang);
  const [downloadingCv, setDownloadingCv] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  const linkedinUrl = sanitizeExternalUrl(contact.linkedin);
  const hasLinkedin = Boolean(linkedinUrl);
  const whatsappUrl = sanitizeExternalUrl(getWhatsAppUrl(contact.whatsappPhone));
  const hasWhatsapp = Boolean(whatsappUrl);
  const githubUrl = sanitizeExternalUrl(contact.github);
  const hasGithub = Boolean(githubUrl);
  const cvHref = sanitizeMediaOrDownloadUrl(contact.cvDataUrl || contact.cvUrl);
  const canShowCv = Boolean(cvHref && contact.showCv);
  const hasAnyPublicLink = hasLinkedin || hasWhatsapp || hasGithub || canShowCv;

  const handleDownloadCv = async () => {
    if (downloadingCv) return;
    setCvError(null);
    setDownloadingCv(true);
    try {
      const res = await downloadVerifiedPdf(
        contact.cvDataUrl || contact.cvUrl,
        contact.cvFileName || 'Maryam_Khalid_Hawwash_CV 2.pdf'
      );
      if (!res.ok) {
        setCvError(heroT.downloadError);
      }
    } finally {
      setDownloadingCv(false);
    }
  };

  return (
    <>
      <section
        id="contact"
        className="relative overflow-hidden mkh-midnight-panel text-[#FFFFFF] py-20 lg:py-24"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
        >
          <defs>
            <linearGradient id="mkh-connect-wave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9565E8" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#38C9C3" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#62BDEB" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path
            d="M 0 270 C 320 200, 620 290, 960 220 C 1180 175, 1320 215, 1440 190 L 1440 320 L 0 320 Z"
            fill="url(#mkh-connect-wave)"
          />
        </svg>

        <div className="relative mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-2xl">
              <div className="h-0.5 w-10 rounded-full bg-gradient-to-r from-[#38C9C3] to-[#9565E8] mb-3" />
              <h2
                className="font-display text-2xl sm:text-[40px] font-semibold tracking-tight text-[#FFFFFF] leading-[1.18]"
                style={{ textWrap: 'balance' }}
              >
                {t.line1}{' '}
                <span className="text-[#D8C8FA]">{t.line2}</span>
              </h2>
            </div>

            {hasAnyPublicLink && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  {canShowCv && (
                    <button
                      type="button"
                      onClick={() => void handleDownloadCv()}
                      disabled={downloadingCv}
                      className="inline-flex items-center gap-2 rounded-full bg-[#D8C8FA] px-5 py-3 text-xs sm:text-sm font-semibold text-[#111A32] hover:bg-[#FFFFFF] disabled:opacity-65 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="h-4 w-4 text-[#111A32]" />
                      <span>{downloadingCv ? heroT.downloadingCv : t.viewCv}</span>
                    </button>
                  )}

                  {hasWhatsapp && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-5 py-3 text-xs sm:text-sm font-medium text-[#FFFFFF] hover:bg-white/[0.16] hover:border-[#38C9C3]/60 transition-all whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="h-4 w-4 text-[#38C9C3]" />
                      <span>{t.whatsapp}</span>
                    </a>
                  )}

                  {hasLinkedin && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-5 py-3 text-xs sm:text-sm font-medium text-[#FFFFFF] hover:bg-white/[0.16] hover:border-[#62BDEB]/60 transition-all whitespace-nowrap shrink-0"
                    >
                      <Linkedin className="h-4 w-4 text-[#62BDEB]" />
                      <span>{t.linkedin}</span>
                    </a>
                  )}

                  {hasGithub && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-5 py-3 text-xs sm:text-sm font-medium text-[#FFFFFF] hover:bg-white/[0.16] hover:border-[#9565E8]/60 transition-all whitespace-nowrap shrink-0"
                    >
                      <Github className="h-4 w-4 text-[#D8C8FA]" />
                      <span>{t.github}</span>
                    </a>
                  )}
                </div>

                {cvError && (
                  <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
                    {cvError}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#111A32] py-8 text-[#F8F8FC]/78">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="inline-flex flex-wrap items-center gap-2.5">
            <span dir="ltr" className="font-display font-bold text-sm text-[#FFFFFF]">
              {profile.brandMark}
            </span>
            <span aria-hidden="true" className="text-[#38C9C3]">
              ·
            </span>
            <span className="text-[#F8F8FC]/85">{t.copyright}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-[#D8C8FA]/75">{profile.tagline}</span>
            {onOpenStudio && (
              <button
                type="button"
                onClick={onOpenStudio}
                className="text-xs font-medium text-[#38C9C3] hover:text-[#FFFFFF] transition-colors whitespace-nowrap"
              >
                {navT.studioCms}
              </button>
            )}
          </div>
        </div>
      </footer>
    </>
  );
};
