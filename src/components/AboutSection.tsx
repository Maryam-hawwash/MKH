import React from 'react';
import {
  EducationItem,
  ExperienceItem,
  PortfolioTab,
  ProfileInfo,
} from '../types/portfolio';
import { localizeProfile, UI_COPY, useLanguage } from '../lib/i18n';

interface AboutSectionProps {
  profile: ProfileInfo;
  education?: EducationItem[];
  experience?: ExperienceItem[];
  onNavigateSection?: (sectionId: string, portfolioTab?: PortfolioTab) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  profile: rawProfile,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].about;
  const profile = localizeProfile(rawProfile, lang);

  const bioParagraphs = (profile.aboutBio || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="about"
      className="border-b border-[#111A32]/8 bg-[#F0EDFA]/55 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Editorial Section Identity & Focus Areas */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <div className="h-0.5 w-10 rounded-full bg-gradient-to-r from-[#9565E8] to-[#38C9C3] mb-3" />
              <h2
                className="font-display text-2xl sm:text-[32px] font-semibold leading-snug tracking-tight text-[#111A32]"
                style={{ textWrap: 'balance' }}
              >
                {t.title}
              </h2>
            </div>

            {profile.aboutFocusAreas.length > 0 && (
              <div className="pt-2 border-t border-[#111A32]/10 space-y-3">
                <h3 className="text-xs font-semibold tracking-wide text-[#9565E8]">
                  {t.interestsTitle}
                </h3>
                <ul className="space-y-2">
                  {profile.aboutFocusAreas.map((area, idx) => (
                    <li
                      key={`${area}-${idx}`}
                      className="flex items-start gap-2.5 text-sm font-medium text-[#111A32]/85 leading-snug"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#38C9C3] shrink-0"
                      />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Balanced Editorial Biography */}
          <div className="lg:col-span-8 max-w-3xl space-y-5">
            <p className="font-display text-lg sm:text-[22px] font-medium leading-[1.68] text-[#111A32]">
              {profile.aboutIntro}
            </p>

            {bioParagraphs.length > 0 && (
              <div className="space-y-4 border-t border-[#111A32]/10 pt-5">
                {bioParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-[15px] leading-[1.85] text-[#202B4A]/85"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

