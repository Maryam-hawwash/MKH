import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  Database,
  FlaskConical,
  Lightbulb,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ExperimentItem,
  JourneyItem,
  LibraryEntry,
  PortfolioTab,
  ProjectItem,
  SkillCategory,
  SkillNode,
} from '../types/portfolio';
import {
  localizeExperiment,
  localizeJourneyItem,
  localizeLibraryEntry,
  localizeProject,
  localizeSkill,
  localizeSkillCategory,
  UI_COPY,
  useLanguage,
} from '../lib/i18n';

interface SkillsNetworkSectionProps {
  skills: SkillNode[];
  projects: ProjectItem[];
  library: LibraryEntry[];
  experiments: ExperimentItem[];
  journey: JourneyItem[];
  highlightedSkillId?: string | null;
  onOpenProject: (projectId: string) => void;
  onNavigateSection: (sectionId: string, portfolioTab?: PortfolioTab) => void;
}

const ALL_SKILL_CATEGORIES: SkillCategory[] = [
  'Data & Analytics',
  'Artificial Intelligence',
  'Programming & Data Processing',
  'Digital Solutions & Automation',
  'Innovation & Problem Solving',
];

const DOMAIN_META: Record<
  SkillCategory,
  {
    color: string;
    x: number;
    y: number;
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  }
> = {
  'Data & Analytics': { color: '#38C9C3', x: 50, y: 15, icon: Database },
  'Artificial Intelligence': { color: '#9565E8', x: 80, y: 40, icon: Sparkles },
  'Programming & Data Processing': { color: '#62BDEB', x: 73, y: 82, icon: Cpu },
  'Digital Solutions & Automation': { color: '#38C9C3', x: 27, y: 82, icon: Wrench },
  'Innovation & Problem Solving': { color: '#D8C8FA', x: 20, y: 40, icon: Lightbulb },
};

export const SkillsNetworkSection: React.FC<SkillsNetworkSectionProps> = ({
  skills: rawSkills,
  projects,
  library,
  experiments,
  journey,
  highlightedSkillId,
  onOpenProject,
  onNavigateSection,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].skills;

  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(rawSkills[0]?.id ?? '');
  const [showToolsDetails, setShowToolsDetails] = useState(false);

  const skills = useMemo(
    () =>
      rawSkills.map((sk) => ({
        raw: sk,
        localized: localizeSkill(sk, lang),
      })),
    [rawSkills, lang]
  );

  useEffect(() => {
    if (highlightedSkillId) {
      const target = rawSkills.find((s) => s.id === highlightedSkillId);
      setSelectedSkillId(highlightedSkillId);
      setSelectedCategory(target ? target.category : 'All');
      setShowToolsDetails(false);
    }
  }, [highlightedSkillId, rawSkills]);

  const visibleSkills = useMemo(() => {
    if (selectedCategory === 'All') return skills;
    return skills.filter((s) => s.raw.category === selectedCategory);
  }, [skills, selectedCategory]);

  const activeEntry = useMemo(
    () => skills.find((s) => s.raw.id === selectedSkillId) ?? skills[0] ?? null,
    [skills, selectedSkillId]
  );

  const activeConnections = useMemo(() => {
    if (!activeEntry) {
      return { projects: [], experiments: [], notes: [], courses: [] };
    }
    const rawSkill = activeEntry.raw;
    const nameLower = rawSkill.name.toLowerCase();
    const toolsLower = (rawSkill.tools ?? []).map((tool) => tool.toLowerCase());

    const matchedProjects = projects
      .filter(
        (p) =>
          rawSkill.relatedProjectIds.includes(p.id) ||
          p.linkedSkillIds?.includes(rawSkill.id) ||
          p.technologies.some(
            (tech) => tech.toLowerCase() === nameLower || toolsLower.includes(tech.toLowerCase())
          )
      )
      .map((p) => localizeProject(p, lang));

    const matchedExperiments = experiments
      .filter(
        (e) =>
          !e.hidden &&
          (matchedProjects.some((p) => p.id === e.relatedProjectId) ||
            e.technologies.some(
              (tech) => tech.toLowerCase() === nameLower || toolsLower.includes(tech.toLowerCase())
            ))
      )
      .map((e) => localizeExperiment(e, lang));

    const matchedNotes = library
      .filter(
        (l) =>
          !l.hidden &&
          (l.subject.toLowerCase() === nameLower ||
            l.technology.toLowerCase() === nameLower ||
            toolsLower.includes(l.technology.toLowerCase()) ||
            matchedProjects.some((p) => p.id === l.relatedProjectId))
      )
      .map((l) => localizeLibraryEntry(l, lang));

    const matchedCourses = journey
      .filter(
        (j) =>
          !j.hidden &&
          (j.description.toLowerCase().includes(nameLower) ||
            j.title.toLowerCase().includes(nameLower) ||
            matchedProjects.some((p) => p.id === j.linkedProjectId))
      )
      .map((j) => localizeJourneyItem(j, lang));

    return {
      projects: matchedProjects,
      experiments: matchedExperiments,
      notes: matchedNotes,
      courses: matchedCourses,
    };
  }, [activeEntry, projects, experiments, library, journey, lang]);

  return (
    <section
      id="skills"
      className="border-b border-[#111A32]/8 bg-[#F0EDFA]/55 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        {/* Clean Header */}
        <div className="pb-8 border-b border-[#111A32]/10">
          <div className="h-0.5 w-10 rounded-full bg-gradient-to-r from-[#9565E8] to-[#38C9C3] mb-3" />
          <h2
            className="font-display text-2xl sm:text-[32px] font-semibold leading-snug tracking-tight text-[#111A32]"
            style={{ textWrap: 'balance' }}
          >
            {t.title}
          </h2>
        </div>

        {/* Interactive Hub + Open Editorial Inspector */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Constellation Stage + Selectable Skill Nodes */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative h-[340px] sm:h-[380px] w-full overflow-hidden rounded-2xl mkh-midnight-panel shadow-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(149, 101, 232, 0.3), rgba(56, 201, 195, 0.08) 45%, transparent 72%)',
                }}
              />

              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="33"
                  fill="none"
                  stroke="#D8C8FA"
                  strokeOpacity="0.18"
                  strokeWidth="0.35"
                  strokeDasharray="1.2 1.8"
                />
                {ALL_SKILL_CATEGORIES.map((cat) => {
                  const meta = DOMAIN_META[cat];
                  const isCatActive =
                    selectedCategory === cat || activeEntry?.raw.category === cat;
                  return (
                    <g key={cat}>
                      <line
                        x1="50"
                        y1="50"
                        x2={meta.x}
                        y2={meta.y}
                        stroke={isCatActive ? meta.color : '#D8C8FA'}
                        strokeOpacity={isCatActive ? 0.85 : 0.25}
                        strokeWidth={isCatActive ? 0.6 : 0.3}
                      />
                      {isCatActive && (
                        <motion.circle
                          cx={50}
                          cy={50}
                          r={0.85}
                          fill={meta.color}
                          initial={{ cx: 50, cy: 50 }}
                          animate={{ cx: [50, meta.x], cy: [50, meta.y] }}
                          transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Center Capability Hub Node */}
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex h-20 w-20 sm:h-22 sm:w-22 flex-col items-center justify-center rounded-full border border-[#D8C8FA]/60 bg-gradient-to-br from-[#9565E8] via-[#202B4A] to-[#38C9C3] text-white shadow-[0_0_28px_rgba(149,101,232,0.5)] hover:scale-105 transition-transform focus:outline-none"
                aria-label={t.showAllDomains}
              >
                <span className="font-display text-xs sm:text-sm font-semibold tracking-tight">
                  {t.allDomains}
                </span>
                <span className="mt-0.5 text-[11px] text-[#D8C8FA] font-medium tabular-nums">
                  ({skills.length})
                </span>
              </button>

              {/* 5 Domain Nodes */}
              {ALL_SKILL_CATEGORIES.map((cat) => {
                const meta = DOMAIN_META[cat];
                const Icon = meta.icon;
                const isSelectedCat = selectedCategory === cat;
                const isActiveSkillCat = activeEntry?.raw.category === cat;
                const count = rawSkills.filter((s) => s.category === cat).length;
                const catLabel = localizeSkillCategory(cat, lang);

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      if (count === 0) {
                        setSelectedCategory('All');
                        return;
                      }
                      setSelectedCategory(isSelectedCat ? 'All' : cat);
                      const firstInCat = rawSkills.find((s) => s.category === cat);
                      if (firstInCat) {
                        setSelectedSkillId(firstInCat.id);
                        setShowToolsDetails(false);
                      }
                    }}
                    style={{ left: `${meta.x}%`, top: `${meta.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-2 rounded-xl px-3 py-2 text-start transition-all max-w-[165px] sm:max-w-[225px] ${
                      isSelectedCat || isActiveSkillCat
                        ? 'border border-[#38C9C3] bg-[#202B4A]/95 text-[#FFFFFF] shadow-lg ring-1 ring-[#9565E8]/45'
                        : 'border border-white/15 bg-[#111A32]/85 text-[#F8F8FC]/90 hover:border-[#D8C8FA]/60 hover:bg-[#202B4A]'
                    }`}
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: meta.color }}
                    />
                    <span className="text-[11px] sm:text-xs font-semibold leading-tight truncate">
                      {catLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Domain Filter Strip & Readable Skill Nodes */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#202B4A]/70">
                <span className="font-semibold text-[#111A32] tabular-nums">
                  {selectedCategory === 'All'
                    ? `${t.allAreasLabel} (${visibleSkills.length})`
                    : `${localizeSkillCategory(selectedCategory, lang)} (${visibleSkills.length})`}
                </span>
                {selectedCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="font-semibold text-[#9565E8] hover:underline"
                  >
                    {t.showAllDomains}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {visibleSkills.map(({ raw, localized }) => {
                  const isSelected = activeEntry?.raw.id === raw.id;
                  const meta = DOMAIN_META[raw.category];
                  return (
                    <button
                      key={raw.id}
                      type="button"
                      onClick={() => {
                        setSelectedSkillId(raw.id);
                        setShowToolsDetails(false);
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-[13px] font-medium transition-colors ${
                        isSelected
                          ? 'bg-[#111A32] text-[#FFFFFF]'
                          : 'border border-[#111A32]/12 bg-[#FFFFFF] text-[#111A32] hover:border-[#9565E8]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: isSelected ? '#38C9C3' : meta.color,
                        }}
                      />
                      <span>{localized.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Clean Editorial Skill Inspector (Zero Scores/Percentages, Relevant Links Only) */}
          <div className="lg:col-span-5 lg:border-s lg:border-[#111A32]/10 lg:ps-8 space-y-5">
            {activeEntry ? (
              <>
                <div>
                  <div className="text-xs font-semibold text-[#9565E8]">
                    {localizeSkillCategory(activeEntry.raw.category, lang)}
                  </div>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#111A32]">
                    {activeEntry.localized.name}
                  </h3>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#202B4A]/85 border-t border-[#111A32]/10 pt-4">
                  {activeEntry.localized.notes}
                </p>

                {activeEntry.localized.tools && activeEntry.localized.tools.length > 0 && (
                  <div className="border-t border-[#111A32]/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowToolsDetails((prev) => !prev)}
                      aria-expanded={showToolsDetails}
                      className="flex w-full items-center justify-between py-1 text-xs font-semibold text-[#111A32] hover:text-[#9565E8]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Wrench className="h-3.5 w-3.5 text-[#38C9C3]" />
                        <span>{t.relatedTools}</span>
                      </span>
                      {showToolsDetails ? (
                        <ChevronUp className="h-3.5 w-3.5 text-[#9565E8]" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-[#9565E8]" />
                      )}
                    </button>
                    {showToolsDetails && (
                      <div className="mt-2 text-xs text-[#202B4A]/80">
                        {activeEntry.localized.tools.join(' · ')}
                      </div>
                    )}
                  </div>
                )}

                {activeConnections.projects.length > 0 && (
                  <div className="border-t border-[#111A32]/10 pt-4 space-y-2">
                    <div className="text-xs font-semibold text-[#202B4A]/75 tabular-nums">
                      {t.connectedProjects} ({activeConnections.projects.length})
                    </div>
                    <div className="space-y-1.5">
                      {activeConnections.projects.map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => onOpenProject(proj.id)}
                          className="flex w-full items-center justify-between rounded-xl border border-[#111A32]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-start text-xs font-medium text-[#111A32] hover:border-[#9565E8] transition-colors"
                        >
                          <span className="truncate">{proj.title}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#9565E8] rtl:-scale-x-100" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(activeConnections.notes.length > 0 || activeConnections.experiments.length > 0) && (
                  <div className="border-t border-[#111A32]/10 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeConnections.notes.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#202B4A]/75 tabular-nums">
                          <BookOpen className="h-3.5 w-3.5 text-[#38C9C3]" />
                          <span>
                            {t.libraryLabel} ({activeConnections.notes.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {activeConnections.notes.slice(0, 2).map((note) => (
                            <button
                              key={note.id}
                              type="button"
                              onClick={() => onNavigateSection('portfolio', 'learning')}
                              className="block w-full truncate rounded-lg bg-[#FFFFFF] border border-[#111A32]/10 px-3 py-1.5 text-start text-xs text-[#111A32] hover:border-[#38C9C3]"
                            >
                              {note.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeConnections.experiments.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#202B4A]/75 tabular-nums">
                          <FlaskConical className="h-3.5 w-3.5 text-[#9565E8]" />
                          <span>
                            {t.labLabel} ({activeConnections.experiments.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {activeConnections.experiments.slice(0, 2).map((exp) => (
                            <button
                              key={exp.id}
                              type="button"
                              onClick={() => onNavigateSection('lab')}
                              className="block w-full truncate rounded-lg bg-[#FFFFFF] border border-[#111A32]/10 px-3 py-1.5 text-start text-xs text-[#111A32] hover:border-[#9565E8]"
                            >
                              {exp.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeConnections.courses.length > 0 && (
                  <div className="border-t border-[#111A32]/10 pt-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#202B4A]/75">
                      <Compass className="h-3.5 w-3.5 text-[#62BDEB]" />
                      <span>{t.journeyLabel}</span>
                    </div>
                    <div className="space-y-1">
                      {activeConnections.courses.slice(0, 2).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onNavigateSection('journey')}
                          className="block w-full truncate rounded-lg bg-[#FFFFFF] border border-[#111A32]/10 px-3 py-1.5 text-start text-xs text-[#111A32] hover:border-[#62BDEB]"
                        >
                          {c.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeEntry.raw.connectedTo.length > 0 && (
                  <div className="border-t border-[#111A32]/10 pt-4">
                    <div className="text-[11px] font-semibold text-[#202B4A]/65 mb-2">
                      {t.connectedCapabilities}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeEntry.raw.connectedTo.slice(0, 4).map((cid) => {
                        const target = skills.find((s) => s.raw.id === cid);
                        if (!target) return null;
                        return (
                          <button
                            key={target.raw.id}
                            type="button"
                            onClick={() => {
                              setSelectedSkillId(target.raw.id);
                              setShowToolsDetails(false);
                            }}
                            className="rounded-lg border border-[#111A32]/12 bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#111A32] hover:bg-[#111A32] hover:text-white transition-colors"
                          >
                            {target.localized.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-sm text-[#202B4A]/70">{t.selectPrompt}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
