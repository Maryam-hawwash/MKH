import React, { useState } from 'react';
import { Globe, LogOut, Menu, X } from 'lucide-react';
import { PortfolioTab } from '../types/portfolio';
import { UI_COPY, useLanguage } from '../lib/i18n';

interface HeaderProps {
  brandMark: string;
  fullName: string;
  activeSectionId: string;
  showStudioButton: boolean;
  showSignOut: boolean;
  onOpenStudio: () => void;
  onSignOut: () => void;
  onNavigateSection: (sectionId: string, portfolioTab?: PortfolioTab) => void;
}

export const Header: React.FC<HeaderProps> = ({
  brandMark,
  fullName,
  activeSectionId,
  showStudioButton,
  showSignOut,
  onOpenStudio,
  onSignOut,
  onNavigateSection,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang } = useLanguage();
  const t = UI_COPY[lang].nav;
  const cleanBrand = (brandMark || 'MKH').replace(/\.+$/, '') || 'MKH';

  const primaryNav = [
    { id: 'top', label: t.home },
    { id: 'about', label: t.about },
    { id: 'portfolio', label: t.portfolio },
    { id: 'skills', label: t.skills },
    { id: 'journey', label: t.journey },
    { id: 'lab', label: t.lab },
    { id: 'contact', label: t.connect },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111A32]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 sm:gap-4 xl:gap-6 px-4 sm:px-8">
        {/* Zone 1: Brand Identity (MKH logo only) */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('top');
          }}
          aria-label={`${cleanBrand} — ${fullName}`}
          className="inline-flex items-center text-[#FFFFFF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38C9C3]"
        >
          <span
            dir="ltr"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#FFFFFF]"
          >
            {cleanBrand}
          </span>
        </a>

        {/* Zone 2: 7-Destination Navigation */}
        <nav
          aria-label={t.primaryNavAria}
          className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0"
        >
          {primaryNav.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38C9C3] ${
                  isActive
                    ? 'text-[#FFFFFF]'
                    : 'text-[#D8C8FA]/80 hover:text-[#FFFFFF]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 start-0 h-[2px] rounded-full transition-all duration-200 ${
                    isActive
                      ? 'w-full bg-gradient-to-r from-[#38C9C3] to-[#9565E8]'
                      : 'w-0 bg-[#38C9C3]'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Private Authenticated Studio CMS Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.languageSwitcherAria}
            className="inline-flex h-9 items-center rounded-full border border-white/15 bg-white/8 p-0.5 text-xs font-semibold shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-full px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
                lang === 'en'
                  ? 'bg-[#38C9C3] text-[#111A32]'
                  : 'text-[#D8C8FA]/80 hover:text-[#FFFFFF]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('ar')}
              aria-pressed={lang === 'ar'}
              className={`rounded-full px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
                lang === 'ar'
                  ? 'bg-[#38C9C3] text-[#111A32]'
                  : 'text-[#D8C8FA]/80 hover:text-[#FFFFFF]'
              }`}
            >
              AR
            </button>
          </div>

          {showStudioButton && (
            <>
              <button
                type="button"
                onClick={onOpenStudio}
                className="hidden sm:inline-flex h-9 items-center justify-center rounded-full bg-[#D8C8FA] px-3.5 text-xs font-semibold text-[#111A32] hover:bg-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38C9C3]"
              >
                {t.studioCms}
              </button>

              {showSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label={t.signOut}
                  title={t.signOut}
                  className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#D8C8FA] hover:bg-white/16 hover:text-[#FFFFFF] transition-colors shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center h-11 w-11 rounded-full border border-white/15 bg-white/8 text-[#FFFFFF] hover:bg-white/16 transition-colors"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#111A32] px-5 py-4">
          <nav aria-label={t.mobileNavAria} className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {primaryNav.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#202B4A] text-[#38C9C3]'
                      : 'text-[#F8F8FC]/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-[#FFFFFF]"
            >
              <Globe className="h-4 w-4 text-[#38C9C3]" />
              <span>{lang === 'en' ? 'العربية (AR)' : 'English (EN)'}</span>
            </button>

            {showStudioButton && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenStudio();
                  }}
                  className="flex-1 min-h-[44px] rounded-full bg-[#D8C8FA] px-4 py-2.5 text-sm font-semibold text-[#111A32] hover:bg-[#FFFFFF] transition-colors"
                >
                  {t.openStudioCms}
                </button>
                {showSignOut && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onSignOut();
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-[#FFFFFF]"
                  >
                    <LogOut className="h-4 w-4 text-[#D8C8FA]" />
                    <span>{t.signOut}</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
