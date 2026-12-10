import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { SafeImage } from './SafeImage';
import { sanitizeExternalUrl } from '../lib/urlSafety';
import { localizeProject, localizeTechnologyTag, UI_COPY, useLanguage } from '../lib/i18n';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  embedded?: boolean;
}

type KindFilterId = 'all' | 'Enterprise System' | 'SaaS Concept' | 'Website' | 'Concept';

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  onSelectProject,
  embedded = false,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].portfolio;
  const [kindFilter, setKindFilter] = useState<KindFilterId>('all');

  const rawFeatured = useMemo(
    () =>
      [...projects]
        .filter((p) => p.tier !== 'other')
        .sort((a, b) => a.priority - b.priority),
    [projects]
  );

  const kindOptions: Array<{ id: KindFilterId; label: string }> = [
    { id: 'all', label: t.kindFilters.all },
    { id: 'Enterprise System', label: t.kindFilters.enterprise },
    { id: 'SaaS Concept', label: t.kindFilters.saas },
    { id: 'Website', label: t.kindFilters.website },
    { id: 'Concept', label: t.kindFilters.concept },
  ];

  const filteredProjects = useMemo(() => {
    const list =
      kindFilter === 'all'
        ? rawFeatured
        : rawFeatured.filter((p) => (p.kindLabel ?? '') === kindFilter);
    return list.map((p) => ({
      raw: p,
      localized: localizeProject(p, lang),
    }));
  }, [rawFeatured, kindFilter, lang]);

  const showLeadSplit = kindFilter === 'all' && filteredProjects.length > 0;
  const leadEntry = showLeadSplit ? filteredProjects[0] : null;
  const gridEntries = showLeadSplit ? filteredProjects.slice(1) : filteredProjects;
  const leadSafeUrl = leadEntry ? sanitizeExternalUrl(leadEntry.raw.projectUrl) : '';

  const content = (
    <>
      {/* Type Filter */}
      <div className="mt-7 flex flex-wrap items-center gap-1.5" role="group">
        {kindOptions.map((opt) => {
          const active = kindFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setKindFilter(opt.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#111A32] text-[#FFFFFF]'
                  : 'text-[#202B4A]/75 hover:text-[#111A32] hover:bg-[#F0EDFA]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Lead Showcase */}
      {leadEntry && (
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.3 }}
          className="mt-7 grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl mkh-midnight-panel text-[#FFFFFF] shadow-sm"
        >
          <div className="lg:col-span-6 flex flex-col justify-between p-7 sm:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D8C8FA]">
                {leadEntry.localized.kindLabel && (
                  <>
                    <span className="font-medium text-white">
                      {leadEntry.localized.kindLabel}
                    </span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                  </>
                )}
                <span className="font-semibold text-[#38C9C3]">
                  {leadEntry.localized.status}
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl sm:text-[30px] font-semibold leading-tight text-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => onSelectProject(leadEntry.raw)}
                  className="text-start hover:text-[#D8C8FA] transition-colors"
                >
                  {leadEntry.localized.title}
                </button>
              </h3>

              <p className="mt-3 text-sm sm:text-[15px] leading-[1.75] text-[#F8F8FC]/86 max-w-xl">
                {leadEntry.localized.subtitle || leadEntry.localized.overview}
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-[#62BDEB]">
                {leadEntry.localized.technologies
                  .slice(0, 4)
                  .map((tech) => localizeTechnologyTag(tech, lang))
                  .join(' · ')}
              </span>

              <div className="flex flex-wrap items-center gap-2.5">
                {leadSafeUrl && (
                  <a
                    href={leadSafeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-medium text-[#FFFFFF] hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.openLink}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#38C9C3]" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onSelectProject(leadEntry.raw)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D8C8FA] px-5 py-2.5 text-xs font-semibold text-[#111A32] hover:bg-[#FFFFFF] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.viewCaseStudy}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 overflow-hidden bg-[#202B4A]">
            <button
              type="button"
              onClick={() => onSelectProject(leadEntry.raw)}
              aria-label={`${t.viewCaseStudy}: ${leadEntry.localized.title}`}
              className="group block h-full w-full aspect-[4/3] lg:aspect-auto lg:min-h-[360px] overflow-hidden focus:outline-none"
            >
              <SafeImage
                src={leadEntry.raw.heroImage}
                alt={leadEntry.localized.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                fallbackTitle={leadEntry.localized.title}
                aspectClass="h-full w-full"
              />
            </button>
          </div>
        </motion.article>
      )}

      {/* Editorial Grid */}
      {gridEntries.length > 0 && (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-7">
          {gridEntries.map(({ raw, localized }, idx) => {
            const cardDescription = localized.subtitle || localized.overview;
            const safeExternal = sanitizeExternalUrl(raw.projectUrl);

            return (
              <motion.article
                key={raw.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className="group flex flex-col justify-between rounded-2xl border border-[#111A32]/10 bg-[#FFFFFF] p-4 transition-all duration-300 hover:border-[#9565E8]/45 hover:shadow-md"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#111A32]/8 bg-[#F0EDFA]/50">
                    <button
                      type="button"
                      onClick={() => onSelectProject(raw)}
                      aria-label={`${t.viewCaseStudy}: ${localized.title}`}
                      className="block h-full w-full focus:outline-none"
                    >
                      <SafeImage
                        src={raw.heroImage}
                        alt={localized.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        fallbackTitle={localized.title}
                        aspectClass="aspect-[4/3]"
                      />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#202B4A]/70">
                    {localized.kindLabel ? (
                      <span className="font-medium text-[#9565E8] truncate">
                        {localized.kindLabel}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="shrink-0 text-[#289690] font-semibold">
                      {localized.status}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-lg sm:text-xl font-semibold leading-snug text-[#111A32]">
                    <button
                      type="button"
                      onClick={() => onSelectProject(raw)}
                      className="text-start hover:text-[#9565E8] transition-colors"
                    >
                      {localized.title}
                    </button>
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#202B4A]/78 line-clamp-3">
                    {cardDescription}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#111A32]/10 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#202B4A]/62 truncate">
                    {localized.technologies
                      .slice(0, 2)
                      .map((tech) => localizeTechnologyTag(tech, lang))
                      .join(' · ')}
                  </span>

                  <div className="flex items-center gap-3 shrink-0">
                    {safeExternal && (
                      <a
                        href={safeExternal}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${t.openLink}: ${localized.title}`}
                        className="inline-flex items-center text-[#202B4A]/65 hover:text-[#9565E8] transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectProject(raw)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#111A32] hover:text-[#9565E8] transition-colors whitespace-nowrap"
                    >
                      <span>{t.viewCaseStudy}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#9565E8] rtl:-scale-x-100" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </>
  );

  if (embedded) {
    return <div>{content}</div>;
  }

  return (
    <section
      id="projects"
      className="border-b border-[#111A32]/8 bg-[#F8F8FC] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">{content}</div>
    </section>
  );
};
