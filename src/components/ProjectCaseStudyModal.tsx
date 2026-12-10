import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Compass, ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import { ExperimentItem, LibraryEntry, PortfolioTab, ProjectItem } from '../types/portfolio';
import { SafeImage } from './SafeImage';
import { ImageLightbox, LightboxPayload } from './ImageLightbox';
import { sanitizeExternalUrl } from '../lib/urlSafety';
import {
  localizeExperiment,
  localizeLibraryEntry,
  localizeProject,
  localizeTechnologyTag,
  UI_COPY,
  useLanguage,
} from '../lib/i18n';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  allProjects: ProjectItem[];
  library: LibraryEntry[];
  experiments: ExperimentItem[];
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onNavigateSection: (sectionId: string, portfolioTab?: PortfolioTab) => void;
  onSelectSkillInGraph: (skillName: string) => void;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project: rawProject,
  allProjects,
  library,
  experiments,
  onClose,
  onSelectProject,
  onNavigateSection,
  onSelectSkillInGraph,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].caseStudy;

  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);

  const project = useMemo(
    () => (rawProject ? localizeProject(rawProject, lang) : null),
    [rawProject, lang]
  );

  useEffect(() => {
    if (!rawProject) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rawProject, lightbox, onClose]);

  const recommendations = useMemo(() => {
    if (!rawProject) {
      return { relatedProjects: [], relatedNotes: [], relatedExperiments: [] };
    }

    const techSet = new Set(rawProject.technologies.map((tech) => tech.toLowerCase()));

    const relatedProjects = allProjects
      .filter((p) => p.id !== rawProject.id)
      .map((p) => {
        const shared = p.technologies.filter((tech) => techSet.has(tech.toLowerCase()));
        return { project: localizeProject(p, lang), shared };
      })
      .filter((entry) => entry.shared.length > 0)
      .sort((a, b) => b.shared.length - a.shared.length)
      .slice(0, 2);

    const relatedNotes = library
      .filter(
        (l) =>
          !l.hidden &&
          (l.relatedProjectId === rawProject.id || techSet.has(l.technology.toLowerCase()))
      )
      .map((l) => localizeLibraryEntry(l, lang));

    const relatedExperiments = experiments
      .filter(
        (e) =>
          !e.hidden &&
          (e.relatedProjectId === rawProject.id ||
            e.technologies.some((tech) => techSet.has(tech.toLowerCase())))
      )
      .map((e) => localizeExperiment(e, lang));

    return { relatedProjects, relatedNotes, relatedExperiments };
  }, [rawProject, allProjects, library, experiments, lang]);

  if (!project || !rawProject) return null;

  const safeProjectUrl = sanitizeExternalUrl(rawProject.projectUrl);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#111A32]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
    >
      <div className="min-h-screen px-4 py-6 sm:py-10 flex items-start justify-center">
        <div className="w-full max-w-4xl rounded-3xl border border-[#111A32]/15 bg-[#FFFFFF] shadow-2xl overflow-hidden">
          {/* Top Action Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4 bg-[#111A32] text-[#FFFFFF]">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#D8C8FA] hover:text-[#FFFFFF] transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-[#38C9C3] rtl:rotate-180" />
              <span>{t.backToPortfolio}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={UI_COPY[lang].lightbox.close}
              className="rounded-full p-1.5 text-[#D8C8FA] hover:bg-white/10 hover:text-[#FFFFFF] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Hero Visual */}
          <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-[#202B4A]">
            <SafeImage
              src={rawProject.heroImage}
              alt={project.title}
              className="h-full w-full object-cover"
              fallbackTitle={project.title}
              aspectClass="h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111A32]/95 via-[#111A32]/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-[#FFFFFF]">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D8C8FA]">
                {project.kindLabel && (
                  <>
                    <span>{project.kindLabel}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#38C9C3]">{project.status}</span>
              </div>
              <h2
                id="case-study-title"
                className="mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {project.title}
              </h2>
              <div className="mt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <p className="text-sm sm:text-base text-[#F8F8FC]/88 max-w-2xl">
                  {project.subtitle}
                </p>
                {safeProjectUrl && (
                  <a
                    href={safeProjectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#38C9C3] px-4 py-2 text-xs font-semibold text-[#111A32] hover:bg-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    <span>{t.visitProjectLink}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Structured Content */}
          <div className="p-6 sm:p-8 space-y-8 bg-[#FFFFFF]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8 border-b border-[#111A32]/10">
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-[#9565E8]">
                  {t.coreScope}
                </h3>
                <ul className="mt-2.5 space-y-1.5">
                  {project.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#111A32]">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#38C9C3] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {rawProject.technologies.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-[#9565E8]">
                    {t.linkedCapabilities}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {rawProject.technologies.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectSkillInGraph(tech);
                        }}
                        className="rounded-lg border border-[#111A32]/12 bg-[#F0EDFA]/70 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#111A32] hover:text-white transition-colors"
                      >
                        {localizeTechnologyTag(tech, lang)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Narrative Sections */}
            <div className="space-y-7">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111A32]">
                  {t.overview}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#202B4A]/88 whitespace-pre-line">
                  {project.overview}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-[#D8C8FA]/60 bg-[#F0EDFA]/60 p-5">
                  <h3 className="font-display text-base font-semibold text-[#111A32]">
                    {t.problem}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#202B4A]/88 whitespace-pre-line">
                    {project.businessProblem}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#62BDEB]/40 bg-[#62BDEB]/10 p-5">
                  <h3 className="font-display text-base font-semibold text-[#111A32]">
                    {t.solution}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#202B4A]/88 whitespace-pre-line">
                    {project.proposedSolution}
                  </p>
                </div>
              </div>

              {(project.implementedFeatures?.length || project.plannedFeatures?.length) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl border border-[#38C9C3]/40 bg-[#38C9C3]/10 p-5">
                    <h4 className="text-xs font-semibold tracking-wide text-[#111A32]">
                      {t.implementedScope}
                    </h4>
                    {project.implementedFeatures && project.implementedFeatures.length > 0 ? (
                      <ul className="mt-2.5 space-y-1.5">
                        {project.implementedFeatures.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-[#111A32]">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#38C9C3] shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-[#202B4A]/65">{t.planningStage}</p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#9565E8]/35 bg-[#F0EDFA]/70 p-5">
                    <h4 className="text-xs font-semibold tracking-wide text-[#111A32]">
                      {t.plannedRoadmap}
                    </h4>
                    {project.plannedFeatures && project.plannedFeatures.length > 0 ? (
                      <ul className="mt-2.5 space-y-1.5">
                        {project.plannedFeatures.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-[#111A32]">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#9565E8] shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-[#202B4A]/65">{t.noPlannedExtensions}</p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-display text-lg font-semibold text-[#111A32]">
                  {t.myContribution}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#202B4A]/88 whitespace-pre-line">
                  {project.myContribution}
                </p>
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-[#111A32]">
                  {t.outcomes}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#202B4A]/88 whitespace-pre-line">
                  {project.outcomesAndLessons}
                </p>
              </div>
            </div>

            {/* Visuals */}
            {project.screenshots.length > 0 && (
              <div className="pt-6 border-t border-[#111A32]/10">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-[#9565E8]" />
                  <h3 className="font-display text-lg font-semibold text-[#111A32]">
                    {t.visuals}
                  </h3>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.screenshots.map((shot) => (
                    <figure
                      key={shot.id}
                      className="overflow-hidden rounded-2xl border border-[#111A32]/10 bg-white"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            title: project.title,
                            subtitle: shot.caption,
                            imageUrl: shot.url,
                          })
                        }
                        className="block w-full overflow-hidden focus:outline-none"
                      >
                        <SafeImage
                          src={shot.url}
                          alt={shot.caption || project.title}
                          className="aspect-[4/3] w-full object-cover hover:scale-[1.02] transition-transform duration-300"
                          fallbackTitle={shot.caption || project.title}
                        />
                      </button>
                      {shot.caption && (
                        <figcaption className="px-4 py-2.5 text-xs text-[#202B4A]/75 border-t border-[#111A32]/10">
                          {shot.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/* Exploration Recommendations */}
            {(recommendations.relatedProjects.length > 0 ||
              recommendations.relatedNotes.length > 0 ||
              recommendations.relatedExperiments.length > 0) && (
              <div className="rounded-2xl border border-[#111A32]/10 bg-[#F0EDFA]/65 p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111A32]">
                  <Compass className="h-4 w-4 text-[#9565E8]" />
                  <span>{t.exploreRelated}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {recommendations.relatedProjects.map(({ project: rp, shared }) => (
                    <button
                      key={rp.id}
                      type="button"
                      onClick={() => onSelectProject(rp.id)}
                      className="text-start rounded-xl border border-[#111A32]/10 bg-white p-3.5 hover:border-[#9565E8] transition-colors"
                    >
                      <div className="text-[11px] font-medium text-[#9565E8]">
                        {t.relatedProject} · {localizeTechnologyTag(shared[0], lang)}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs font-semibold text-[#111A32]">
                        <span className="truncate">{rp.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#9565E8] rtl:-scale-x-100" />
                      </div>
                    </button>
                  ))}

                  {recommendations.relatedExperiments.slice(0, 1).map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateSection('lab');
                      }}
                      className="text-start rounded-xl border border-[#111A32]/10 bg-white p-3.5 hover:border-[#38C9C3] transition-colors"
                    >
                      <div className="text-[11px] font-medium text-[#38C9C3]">
                        {t.labModule}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs font-semibold text-[#111A32]">
                        <span className="truncate">{exp.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#38C9C3] rtl:-scale-x-100" />
                      </div>
                    </button>
                  ))}

                  {recommendations.relatedNotes.slice(0, 1).map((note) => (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateSection('portfolio', 'learning');
                      }}
                      className="text-start rounded-xl border border-[#111A32]/10 bg-white p-3.5 hover:border-[#62BDEB] transition-colors"
                    >
                      <div className="text-[11px] font-medium text-[#62BDEB]">
                        {t.learningNote}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs font-semibold text-[#111A32]">
                        <span className="truncate">{note.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#62BDEB] rtl:-scale-x-100" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ImageLightbox item={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
};
