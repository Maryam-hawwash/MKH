import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Download, Linkedin, MessageCircle } from 'lucide-react';
import { PortfolioData, PortfolioTab } from '../types/portfolio';
import { ImageLightbox, LightboxPayload } from './ImageLightbox';
import { localizeProfile, UI_COPY, useLanguage } from '../lib/i18n';
import { getWhatsAppUrl } from '../lib/storage';
import { sanitizeExternalUrl, sanitizeMediaOrDownloadUrl } from '../lib/urlSafety';
import { downloadVerifiedPdf } from '../lib/cvDownload';

interface HeroSectionProps {
  data: PortfolioData;
  onNavigateSection: (sectionId: string, portfolioTab?: PortfolioTab) => void;
}

const DEFAULT_ORIGINAL_PORTRAIT = '/assets/maryam-portrait-hero.png';

export const HeroSection: React.FC<HeroSectionProps> = ({
  data,
  onNavigateSection,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].hero;
  const profile = localizeProfile(data.profile, lang);
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [downloadingCv, setDownloadingCv] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  const portraitSrc =
    sanitizeMediaOrDownloadUrl(data.profile.photoUrl) || DEFAULT_ORIGINAL_PORTRAIT;

  const cvHref = sanitizeMediaOrDownloadUrl(data.contact.cvDataUrl || data.contact.cvUrl);
  const canShowCv = Boolean(cvHref && data.contact.showCv);
  const whatsappUrl = sanitizeExternalUrl(getWhatsAppUrl(data.contact.whatsappPhone));
  const linkedinUrl = sanitizeExternalUrl(data.contact.linkedin);

  const handleDownloadCv = async () => {
    if (downloadingCv) return;
    setCvError(null);
    setDownloadingCv(true);
    try {
      const result = await downloadVerifiedPdf(
        data.contact.cvDataUrl || data.contact.cvUrl,
        data.contact.cvFileName || 'Maryam_Khalid_Hawwash_CV 2.pdf'
      );
      if (!result.ok) {
        setCvError(t.downloadError);
      }
    } finally {
      setDownloadingCv(false);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden mkh-midnight-hero text-[#FFFFFF]"
    >
      {/* Subtle Ambient Wave Horizon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 540"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
      >
        <defs>
          <linearGradient id="mkh-wave-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9565E8" stopOpacity="0" />
            <stop offset="48%" stopColor="#9565E8" stopOpacity="0.28" />
            <stop offset="82%" stopColor="#38C9C3" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#62BDEB" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 0 490 C 320 445, 560 365, 860 420 C 1100 462, 1270 385, 1440 400 L 1440 540 L 0 540 Z"
          fill="url(#mkh-wave-1)"
        />
      </svg>

      <div className="relative mx-auto max-w-[1380px] px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Introduction + Clear Contact Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5"
          >
            <h1
              className="font-display font-semibold tracking-tight text-[#FFFFFF] leading-[1.12]"
              style={{
                fontSize: 'clamp(2.25rem, 4.1vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              {profile.fullName}
            </h1>

            <p className="text-base sm:text-lg leading-[1.75] text-[#F8F8FC]/88 max-w-xl">
              {profile.heroShortIntro || t.intro}
            </p>

            {/* Primary CTA + Three Contact Actions */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateSection('portfolio', 'all')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D8C8FA] px-6 py-3 text-xs sm:text-sm font-semibold text-[#111A32] hover:bg-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38C9C3]"
                >
                  <span>{t.explorePortfolio}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>

                {canShowCv && (
                  <button
                    type="button"
                    onClick={() => void handleDownloadCv()}
                    disabled={downloadingCv}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D8C8FA]/40 bg-[#202B4A]/80 px-5 py-3 text-xs sm:text-sm font-semibold text-[#FFFFFF] hover:border-[#38C9C3] hover:bg-[#38C9C3] hover:text-[#111A32] disabled:opacity-65 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38C9C3]"
                  >
                    <Download className="h-4 w-4 shrink-0" />
                    <span>{downloadingCv ? t.downloadingCv : t.downloadCv}</span>
                  </button>
                )}

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.06] px-5 py-3 text-xs sm:text-sm font-medium text-[#F8F8FC] hover:border-[#38C9C3]/70 hover:bg-white/[0.14] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38C9C3]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#38C9C3]" />
                    <span>{t.whatsapp}</span>
                  </a>
                )}

                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.06] px-5 py-3 text-xs sm:text-sm font-medium text-[#F8F8FC] hover:border-[#62BDEB]/70 hover:bg-white/[0.14] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38C9C3]"
                  >
                    <Linkedin className="h-4 w-4 shrink-0 text-[#62BDEB]" />
                    <span>{t.linkedin}</span>
                  </a>
                )}
              </div>

              {cvError && (
                <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
                  {cvError}
                </p>
              )}
            </div>
          </motion.div>

          {/* Clean Portrait Focal Centerpiece (Hero Only) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[330px] sm:max-w-[360px]">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-t-[220px] rounded-b-3xl bg-gradient-to-b from-[#9565E8]/30 via-[#62BDEB]/14 to-[#38C9C3]/20 blur-2xl opacity-70"
              />

              <div className="relative overflow-hidden rounded-t-[220px] rounded-b-3xl border border-white/20 bg-[#202B4A] shadow-2xl">
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      title: profile.fullName,
                      subtitle: profile.brandMark,
                      imageUrl: portraitSrc,
                    })
                  }
                  aria-label={`${t.viewPortraitAria} ${profile.fullName}`}
                  className="group block aspect-[4/5] w-full overflow-hidden focus:outline-none"
                >
                  <img
                    src={portraitSrc}
                    alt={profile.fullName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <ImageLightbox item={lightbox} onClose={() => setLightbox(null)} />
    </section>
  );
};
