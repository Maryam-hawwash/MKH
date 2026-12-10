import React, { useMemo } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Layers,
} from 'lucide-react';
import { PortfolioData, PortfolioTab, ProjectItem } from '../types/portfolio';
import { UI_COPY, useLanguage } from '../lib/i18n';
import { ProjectsSection } from './ProjectsSection';
import { EducationAndCertificationsSection } from './EducationAndCertificationsSection';
import { LearningLibrarySection } from './LearningLibrarySection';

interface UnifiedPortfolioSectionProps {
  data: PortfolioData;
  activeTab: PortfolioTab;
  onChangeTab: (tab: PortfolioTab) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export const UnifiedPortfolioSection: React.FC<UnifiedPortfolioSectionProps> = ({
  data,
  activeTab,
  onChangeTab,
  onSelectProject,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].portfolio;

  const counts = useMemo(() => {
    const projectsCount = data.projects.filter((p) => p.tier !== 'other').length;
    const educationCount = data.education.length;
    const certificatesCount = data.achievements.filter(
      (a) =>
        !a.isPlaceholder &&
        !a.hidden &&
        Boolean(a.previewImageUrl || a.attachmentDataUrl)
    ).length;
    const learningCount = data.library.filter((l) => !l.hidden).length;
    const experienceCount = data.experience.length + 1;

    return {
      all: projectsCount + educationCount + certificatesCount + learningCount + experienceCount,
      projects: projectsCount,
      education: educationCount,
      certificates: certificatesCount,
      learning: learningCount,
      experience: experienceCount,
    };
  }, [data]);

  const tabs: Array<{
    id: PortfolioTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'all', label: t.tabs.all, count: counts.all, icon: Layers },
    { id: 'projects', label: t.tabs.projects, count: counts.projects, icon: FolderKanban },
    { id: 'education', label: t.tabs.education, count: counts.education, icon: GraduationCap },
    { id: 'certificates', label: t.tabs.certificates, count: counts.certificates, icon: Award },
    { id: 'learning', label: t.tabs.learning, count: counts.learning, icon: BookOpen },
    { id: 'experience', label: t.tabs.experience, count: counts.experience, icon: Briefcase },
  ];

  const handleOpenProjectById = (pid: string) => {
    const found = data.projects.find((p) => p.id === pid);
    if (found) onSelectProject(found);
  };

  return (
    <section
      id="portfolio"
      className="border-b border-[#111A32]/8 bg-[#F8F8FC] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        {/* Clean Editorial Section Header & Tab Underline Navigation */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#111A32]/10 pb-0">
          <div className="pb-6">
            <div className="h-0.5 w-10 rounded-full bg-gradient-to-r from-[#9565E8] to-[#38C9C3] mb-3" />
            <h2
              className="font-display text-2xl sm:text-[32px] font-semibold leading-snug tracking-tight text-[#111A32]"
              style={{ textWrap: 'balance' }}
            >
              {t.title}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={t.title}
            className="flex flex-wrap items-center gap-1 sm:gap-2 -mb-px"
          >
            {tabs.map(({ id, label, count, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeTab(id)}
                  className={`relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-3 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-[#9565E8] text-[#111A32]'
                      : 'border-transparent text-[#202B4A]/68 hover:text-[#111A32]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? 'text-[#9565E8]' : 'text-[#202B4A]/45'
                    }`}
                  />
                  <span>{label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-[#9565E8]' : 'text-[#202B4A]/45'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* All Portfolio Showcase */}
        {activeTab === 'all' && (
          <div className="space-y-16">
            <ProjectsSection
              embedded
              projects={data.projects}
              onSelectProject={onSelectProject}
            />

            <div className="pt-12 border-t border-[#111A32]/10">
              <EducationAndCertificationsSection
                embedded
                viewMode="all"
                education={data.education}
                experience={data.experience}
                bootcamp={data.bootcamp}
                achievements={data.achievements}
              />
            </div>

            <div className="pt-12 border-t border-[#111A32]/10">
              <div className="mb-2">
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#111A32]">
                  {t.tabs.learning}
                </h3>
              </div>
              <LearningLibrarySection
                embedded
                entries={data.library}
                achievements={data.achievements}
                projects={data.projects}
                skills={data.skills}
                onOpenProject={handleOpenProjectById}
              />
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <ProjectsSection
            embedded
            projects={data.projects}
            onSelectProject={onSelectProject}
          />
        )}

        {activeTab === 'education' && (
          <EducationAndCertificationsSection
            embedded
            viewMode="education"
            education={data.education}
            experience={data.experience}
            bootcamp={data.bootcamp}
            achievements={data.achievements}
          />
        )}

        {activeTab === 'certificates' && (
          <EducationAndCertificationsSection
            embedded
            viewMode="certificates"
            education={data.education}
            experience={data.experience}
            bootcamp={data.bootcamp}
            achievements={data.achievements}
          />
        )}

        {activeTab === 'learning' && (
          <LearningLibrarySection
            embedded
            entries={data.library}
            achievements={data.achievements}
            projects={data.projects}
            skills={data.skills}
            onOpenProject={handleOpenProjectById}
          />
        )}

        {activeTab === 'experience' && (
          <EducationAndCertificationsSection
            embedded
            viewMode="experience"
            education={data.education}
            experience={data.experience}
            bootcamp={data.bootcamp}
            achievements={data.achievements}
          />
        )}
      </div>
    </section>
  );
};
