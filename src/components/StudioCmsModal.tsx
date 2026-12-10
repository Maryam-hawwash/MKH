import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AchievementCategory,
  AchievementItem,
  BootcampInfo,
  EducationItem,
  ExperienceItem,
  ExperimentItem,
  JourneyCategory,
  JourneyItem,
  LearningStatus,
  LibraryEntry,
  LibraryItemType,
  PortfolioData,
  ProjectItem,
  ProjectStatus,
  ProjectTier,
  SkillCategory,
  SkillNode,
} from '../types/portfolio';
import { exportPortfolioJson, getWhatsAppUrl, readFileAsDataUrl } from '../lib/storage';
import { sanitizeMediaOrDownloadUrl } from '../lib/urlSafety';
import { downloadVerifiedPdf } from '../lib/cvDownload';
import { describeStorageCapabilities } from '../lib/storageAdapter';
import {
  localizeAchievement,
  localizeAchievementCategory,
  localizeEducation,
  localizeExperience,
  localizeExperiment,
  localizeJourneyCategory,
  localizeJourneyItem,
  localizeLearningStatus,
  localizeLibraryEntry,
  localizeLibraryType,
  localizeProfile,
  localizeProject,
  localizeProjectStatus,
  localizeSkill,
  localizeSkillCategory,
  UI_COPY,
  useLanguage,
} from '../lib/i18n';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialPortfolio';
import { isPdfSource, renderPdfFirstPageToImage } from '../lib/pdfPreview';
import { ConfirmModal } from './ConfirmModal';

const CMS_INPUT =
  'mt-1 w-full rounded-xl border border-[#111A32]/15 bg-white px-3 py-2 text-sm text-[#111A32] focus:border-[#9565E8] focus:outline-none';
const CMS_LABEL = 'block text-xs font-semibold text-[#202B4A]/85';

export type StudioTab =
  | 'projects'
  | 'skills'
  | 'education'
  | 'bootcamp'
  | 'experiments'
  | 'journey'
  | 'library'
  | 'achievements'
  | 'about'
  | 'contact'
  | 'storage';

interface StudioCmsModalProps {
  open: boolean;
  serverAuthAvailable: boolean;
  initialTab: StudioTab;
  initialEditProjectId?: string | null;
  data: PortfolioData;
  onClose: () => void;
  onSignOut: () => void;
  onUpdateData: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onResetAll: () => void;
}

const TAB_ORDER: StudioTab[] = [
  'projects',
  'skills',
  'education',
  'bootcamp',
  'achievements',
  'journey',
  'library',
  'experiments',
  'about',
  'contact',
  'storage',
];

const PROJECT_STATUSES: ProjectStatus[] = [
  'Concept',
  'In Progress',
  'Prototype',
  'Completed',
  'Deployed',
];

export const StudioCmsModal: React.FC<StudioCmsModalProps> = ({
  open,
  serverAuthAvailable,
  initialTab,
  initialEditProjectId,
  data,
  onClose,
  onSignOut,
  onUpdateData,
  onResetAll,
}) => {
  const { lang } = useLanguage();
  const cmsT = UI_COPY[lang].cms;
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [editingSkill, setEditingSkill] = useState<SkillNode | null>(null);
  const [editingJourney, setEditingJourney] = useState<JourneyItem | null>(null);
  const [editingLibrary, setEditingLibrary] = useState<LibraryEntry | null>(null);
  const [editingExperiment, setEditingExperiment] = useState<ExperimentItem | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<AchievementItem | null>(null);
  const [editingEducation, setEditingEducation] = useState<EducationItem | null>(null);
  const [editingExperience, setEditingExperience] = useState<ExperienceItem | null>(null);
  const [bootcampDraft, setBootcampDraft] = useState<BootcampInfo>(data.bootcamp);

  const [aboutDraft, setAboutDraft] = useState(data.profile);
  const [focusAreasText, setFocusAreasText] = useState(data.profile.aboutFocusAreas.join('\n'));
  const [arFocusAreasText, setArFocusAreasText] = useState(
    (data.profile.ar?.aboutFocusAreas ?? []).join('\n')
  );
  const [contactDraft, setContactDraft] = useState(data.contact);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setFeedback(null);
    setErrorMsg(null);
    setAboutDraft(data.profile);
    setFocusAreasText(data.profile.aboutFocusAreas.join('\n'));
    setArFocusAreasText((data.profile.ar?.aboutFocusAreas ?? []).join('\n'));
    setContactDraft(data.contact);
    setBootcampDraft(data.bootcamp);

    if (initialEditProjectId) {
      const target = data.projects.find((p) => p.id === initialEditProjectId) ?? null;
      setEditingProject(target);
    } else {
      setEditingProject(null);
    }
    setEditingSkill(null);
    setEditingJourney(null);
    setEditingLibrary(null);
    setEditingExperiment(null);
    setEditingAchievement(null);
    setEditingEducation(null);
    setEditingExperience(null);
  }, [open, initialTab, initialEditProjectId, data]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmState) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, confirmState, onClose]);

  if (!open) return null;

  const notifySaved = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
    setTimeout(() => setFeedback((curr) => (curr === msg ? null : curr)), 2600);
  };

  const sortedProjects = [...data.projects].sort((a, b) => a.priority - b.priority);

  const moveProjectPriority = (projectId: string, direction: -1 | 1) => {
    const ordered = [...data.projects].sort((a, b) => a.priority - b.priority);
    const idx = ordered.findIndex((p) => p.id === projectId);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
    const temp = ordered[idx];
    ordered[idx] = ordered[swapIdx];
    ordered[swapIdx] = temp;
    const reindexed = ordered.map((p, i) => ({ ...p, priority: i + 1 }));
    onUpdateData((prev) => ({ ...prev, projects: reindexed }));
    notifySaved(cmsT.projectsTab.savedOrder);
  };

  const quickUpdateProjectStatus = (projectId: string, status: ProjectStatus) => {
    onUpdateData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, status } : p)),
    }));
    notifySaved(cmsT.projectsTab.savedStatus);
  };

  // --- PROJECT SAVE ---
  const saveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (!editingProject.title.trim() || !editingProject.overview.trim()) {
      setErrorMsg(cmsT.projectsTab.requiredError);
      return;
    }

    // Sync linkedSkillIds into skill.relatedProjectIds so the Knowledge Graph stays connected!
    const linkedIds = editingProject.linkedSkillIds ?? [];
    onUpdateData((prev) => {
      const exists = prev.projects.some((p) => p.id === editingProject.id);
      const nextProjects = (
        exists
          ? prev.projects.map((p) => (p.id === editingProject.id ? editingProject : p))
          : [...prev.projects, editingProject]
      ).sort((a, b) => a.priority - b.priority);

      const nextSkills = prev.skills.map((sk) => {
        const shouldLink =
          linkedIds.includes(sk.id) ||
          editingProject.technologies.some(
            (t) => t.toLowerCase() === sk.name.toLowerCase()
          );
        const current = new Set(sk.relatedProjectIds);
        if (shouldLink) current.add(editingProject.id);
        else current.delete(editingProject.id);
        return { ...sk, relatedProjectIds: Array.from(current) };
      });

      return { ...prev, projects: nextProjects, skills: nextSkills };
    });

    setEditingProject(null);
    notifySaved(cmsT.projectsTab.savedProject);
  };

  // --- SKILL SAVE ---
  const saveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;
    if (!editingSkill.name.trim()) {
      setErrorMsg(cmsT.skillsTab.requiredError);
      return;
    }
    onUpdateData((prev) => {
      const exists = prev.skills.some((s) => s.id === editingSkill.id);
      const nextSkills = exists
        ? prev.skills.map((s) => (s.id === editingSkill.id ? editingSkill : s))
        : [...prev.skills, editingSkill];
      return { ...prev, skills: nextSkills };
    });
    setEditingSkill(null);
    notifySaved(cmsT.skillsTab.saved);
  };

  // --- JOURNEY SAVE ---
  const saveJourney = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJourney) return;
    if (!editingJourney.title.trim() || !editingJourney.description.trim()) {
      setErrorMsg(cmsT.journeyTab.requiredError);
      return;
    }
    onUpdateData((prev) => {
      const exists = prev.journey.some((j) => j.id === editingJourney.id);
      const nextJourney = exists
        ? prev.journey.map((j) => (j.id === editingJourney.id ? editingJourney : j))
        : [editingJourney, ...prev.journey];
      return { ...prev, journey: nextJourney };
    });
    setEditingJourney(null);
    notifySaved(cmsT.journeyTab.saved);
  };

  // --- LIBRARY SAVE ---
  const saveLibrary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLibrary) return;
    if (!editingLibrary.title.trim() || !editingLibrary.summary.trim()) {
      setErrorMsg(cmsT.libraryTab.requiredError);
      return;
    }
    onUpdateData((prev) => {
      const exists = prev.library.some((l) => l.id === editingLibrary.id);
      const nextLibrary = exists
        ? prev.library.map((l) => (l.id === editingLibrary.id ? editingLibrary : l))
        : [editingLibrary, ...prev.library];
      return { ...prev, library: nextLibrary };
    });
    setEditingLibrary(null);
    notifySaved(cmsT.libraryTab.saved);
  };

  // --- EXPERIMENT SAVE ---
  const saveExperiment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExperiment) return;
    if (!editingExperiment.title.trim() || !editingExperiment.summary.trim()) {
      setErrorMsg(cmsT.experimentsTab.requiredError);
      return;
    }
    onUpdateData((prev) => {
      const exists = prev.experiments.some((x) => x.id === editingExperiment.id);
      const nextExp = exists
        ? prev.experiments.map((x) => (x.id === editingExperiment.id ? editingExperiment : x))
        : [...prev.experiments, editingExperiment];
      return { ...prev, experiments: nextExp };
    });
    setEditingExperiment(null);
    notifySaved(cmsT.experimentsTab.saved);
  };

  // --- ACHIEVEMENT SAVE ---
  const saveAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAchievement) return;
    if (!editingAchievement.title.trim() || !editingAchievement.description.trim()) {
      setErrorMsg(cmsT.achievementsTab.requiredError);
      return;
    }
    onUpdateData((prev) => {
      const exists = prev.achievements.some((a) => a.id === editingAchievement.id);
      const nextAch = exists
        ? prev.achievements.map((a) => (a.id === editingAchievement.id ? editingAchievement : a))
        : [editingAchievement, ...prev.achievements];
      return { ...prev, achievements: nextAch };
    });
    setEditingAchievement(null);
    notifySaved(cmsT.achievementsTab.saved);
  };

  // --- ABOUT SAVE ---
  const saveAbout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aboutDraft.fullName.trim() || !aboutDraft.headline.trim()) {
      setErrorMsg(cmsT.aboutTab.requiredError);
      return;
    }
    const areas = focusAreasText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const arAreas = arFocusAreasText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    onUpdateData((prev) => ({
      ...prev,
      profile: {
        ...aboutDraft,
        aboutFocusAreas: areas,
        ar: {
          ...(aboutDraft.ar ?? {}),
          aboutFocusAreas: arAreas.length > 0 ? arAreas : undefined,
        },
      },
    }));
    notifySaved(cmsT.aboutTab.saved);
  };

  // --- CONTACT SAVE ---
  const saveContact = (e: React.FormEvent) => {
    e.preventDefault();
    const hasCvSource = Boolean(contactDraft.cvDataUrl?.trim() || contactDraft.cvUrl?.trim());
    onUpdateData((prev) => ({
      ...prev,
      contact: {
        ...contactDraft,
        email: '',
        whatsappPhone: (contactDraft.whatsappPhone ?? '').trim(),
        linkedin: contactDraft.linkedin.trim(),
        github: contactDraft.github.trim(),
        cvUrl: contactDraft.cvUrl.trim(),
        showCv: Boolean(contactDraft.showCv && hasCvSource),
      },
    }));
    notifySaved(cmsT.contactTab.saved);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortfolioData;
      if (!parsed.profile || !Array.isArray(parsed.projects) || !Array.isArray(parsed.skills)) {
        throw new Error(cmsT.common.importInvalid);
      }
      onUpdateData(() => parsed);
      notifySaved(cmsT.common.importSuccess);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : cmsT.common.importFailed);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#111A32]/75 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-cms-title"
    >
      <div className="mx-auto max-w-5xl rounded-3xl border border-[#D8C8FA]/30 bg-[#FFFFFF] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#111A32] via-[#202B4A] to-[#9565E8] px-6 py-4 text-[#FFFFFF]">
          <div>
            <h2 id="studio-cms-title" className="font-display text-lg font-bold">
              {cmsT.title}
            </h2>
            <p className="text-xs text-[#D8C8FA]/90">
              {serverAuthAvailable ? cmsT.subtitle : cmsT.subtitleLocal}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {serverAuthAvailable && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5 text-[#38C9C3]" />
                <span>{cmsT.signOut}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={cmsT.closeAria}
              className="rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Categorized Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#111A32]/10 bg-[#F0EDFA]/70 px-4 py-3">
          {TAB_ORDER.map((tabId) => {
            const active = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => {
                  setActiveTab(tabId);
                  setErrorMsg(null);
                  setFeedback(null);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#111A32] text-[#FFFFFF]'
                    : 'bg-white/85 text-[#111A32]/80 hover:text-[#111A32] hover:bg-white'
                }`}
              >
                {cmsT.tabs[tabId]}
              </button>
            );
          })}
        </div>

        {(feedback || errorMsg) && (
          <div className="px-6 pt-4">
            {feedback && (
              <div className="flex items-center gap-2 rounded-xl border border-[#38C9C3]/50 bg-[#38C9C3]/12 px-4 py-2.5 text-xs font-medium text-[#111A32]">
                <Check className="h-4 w-4 text-[#289690]" />
                <span>{feedback}</span>
              </div>
            )}
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
              >
                {errorMsg}
              </div>
            )}
          </div>
        )}

        <div className="p-6 max-h-[72vh] overflow-y-auto">
          {/* 1. DEDICATED PROJECT MANAGEMENT SCREEN */}
          {activeTab === 'projects' && (
            <div>
              {!editingProject ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#111A32]">
                        {cmsT.projectsTab.heading} ({sortedProjects.length})
                      </h3>
                      <p className="text-xs text-[#202B4A]/70">
                        {cmsT.projectsTab.subheading}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({
                          id: `proj-${Date.now()}`,
                          title: '',
                          subtitle: '',
                          category: 'Technology | Systems',
                          domain: 'Digital Solutions',
                          tier: 'featured',
                          priority: sortedProjects.length + 1,
                          status: 'Concept',
                          heroImage: '',
                          projectUrl: '',
                          overview: '',
                          businessProblem: '',
                          proposedSolution: '',
                          myContribution: '',
                          technologies: [],
                          linkedSkillIds: [],
                          implementedFeatures: [],
                          plannedFeatures: [],
                          screenshots: [],
                          outcomesAndLessons: '',
                          highlights: [],
                          ar: {},
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-4 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.projectsTab.newProject}
                    </button>
                  </div>

                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {sortedProjects.map((p, idx) => {
                      const loc = localizeProject(p, lang);
                      return (
                        <div
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-4 p-4"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="flex flex-col gap-0.5 pt-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveProjectPriority(p.id, -1)}
                                aria-label={`${cmsT.projectsTab.moveHigherAria} ${loc.title}`}
                                className="rounded p-1 text-[#202B4A]/65 hover:bg-[#F0EDFA] disabled:opacity-25"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === sortedProjects.length - 1}
                                onClick={() => moveProjectPriority(p.id, 1)}
                                aria-label={`${cmsT.projectsTab.moveLowerAria} ${loc.title}`}
                                className="rounded p-1 text-[#202B4A]/65 hover:bg-[#F0EDFA] disabled:opacity-25"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#9565E8]">
                                <span className="font-mono font-semibold text-[#111A32] tabular-nums">
                                  #{String(p.priority).padStart(2, '0')}
                                </span>
                                <span>·</span>
                                <span className="font-medium">
                                  {p.tier === 'featured'
                                    ? cmsT.projectsTab.featuredWork
                                    : cmsT.projectsTab.otherWork}
                                </span>
                                <span>·</span>
                                <span>{loc.category}</span>
                              </div>
                              <div className="mt-0.5 text-sm font-bold text-[#111A32] truncate">
                                {loc.title}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`${cmsT.projectsTab.statusAria} ${loc.title}`}
                              value={p.status}
                              onChange={(e) =>
                                quickUpdateProjectStatus(p.id, e.target.value as ProjectStatus)
                              }
                              className="rounded-lg border border-[#111A32]/15 bg-[#F0EDFA]/60 px-2.5 py-1.5 text-xs font-medium text-[#111A32]"
                            >
                              {PROJECT_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {localizeProjectStatus(st, lang)}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => setEditingProject(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#111A32]/15 px-3 py-1.5 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              {cmsT.common.edit}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.projectsTab.deleteTitle,
                                  message: cmsT.projectsTab.deleteConfirm,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      projects: prev.projects.filter((item) => item.id !== p.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.projectsTab.deletedProject);
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form onSubmit={saveProject} className="space-y-5">
                  <div className="flex items-center justify-between border-b border-[#111A32]/12 pb-3">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {editingProject.title
                        ? `${cmsT.projectsTab.editing} ${localizeProject(editingProject, lang).title}`
                        : cmsT.projectsTab.newProject}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="text-xs font-semibold text-[#9565E8] hover:text-[#111A32]"
                    >
                      {cmsT.projectsTab.backToProjects}
                    </button>
                  </div>

                  {/* Shared Placement & Status */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={CMS_LABEL}>{cmsT.projectsTab.fields.tier}</label>
                      <select
                        value={editingProject.tier}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            tier: e.target.value as ProjectTier,
                          })
                        }
                        className={CMS_INPUT}
                      >
                        <option value="featured">{cmsT.projectsTab.featuredWork}</option>
                        <option value="other">{cmsT.projectsTab.otherWork}</option>
                      </select>
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{cmsT.projectsTab.fields.status}</label>
                      <select
                        value={editingProject.status}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            status: e.target.value as ProjectStatus,
                          })
                        }
                        className={CMS_INPUT}
                      >
                        {PROJECT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {localizeProjectStatus(st, lang)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{cmsT.projectsTab.fields.priority}</label>
                      <input
                        type="number"
                        min={1}
                        value={editingProject.priority}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            priority: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                  </div>

                  {/* Bilingual EN + AR Panels */}
                  <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* English Fields */}
                    <div
                      dir="ltr"
                      className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                    >
                      <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                        {cmsT.common.enFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.title}</label>
                        <input
                          type="text"
                          required
                          value={editingProject.title}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, title: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>{cmsT.projectsTab.fields.kindLabel}</label>
                          <input
                            type="text"
                            value={editingProject.kindLabel ?? ''}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, kindLabel: e.target.value })
                            }
                            placeholder="Enterprise System / SaaS Concept"
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>{cmsT.projectsTab.fields.category}</label>
                          <input
                            type="text"
                            value={editingProject.category}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, category: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.domain}</label>
                        <input
                          type="text"
                          value={editingProject.domain}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, domain: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.subtitle}</label>
                        <input
                          type="text"
                          value={editingProject.subtitle}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, subtitle: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.overview}</label>
                        <textarea
                          rows={3}
                          required
                          value={editingProject.overview}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, overview: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.problem}</label>
                        <textarea
                          rows={2}
                          value={editingProject.businessProblem}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, businessProblem: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.solution}</label>
                        <textarea
                          rows={2}
                          value={editingProject.proposedSolution}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              proposedSolution: e.target.value,
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {cmsT.projectsTab.fields.implementedFeatures}
                        </label>
                        <textarea
                          rows={2}
                          value={(editingProject.implementedFeatures ?? []).join('\n')}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              implementedFeatures: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {cmsT.projectsTab.fields.plannedFeatures}
                        </label>
                        <textarea
                          rows={2}
                          value={(editingProject.plannedFeatures ?? []).join('\n')}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              plannedFeatures: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.contribution}</label>
                        <textarea
                          rows={2}
                          value={editingProject.myContribution}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, myContribution: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{cmsT.projectsTab.fields.outcomes}</label>
                        <textarea
                          rows={2}
                          value={editingProject.outcomesAndLessons}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              outcomesAndLessons: e.target.value,
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>

                    {/* Arabic Fields */}
                    <div
                      dir="rtl"
                      className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/50 p-4 space-y-3 text-right"
                    >
                      <div className="text-xs font-bold text-[#111A32]">
                        {cmsT.common.arFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.ar.cms.projectsTab.fields.title}</label>
                        <input
                          type="text"
                          value={editingProject.ar?.title ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: { ...(editingProject.ar ?? {}), title: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.projectsTab.fields.kindLabel}
                          </label>
                          <input
                            type="text"
                            value={editingProject.ar?.kindLabel ?? ''}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                ar: { ...(editingProject.ar ?? {}), kindLabel: e.target.value },
                              })
                            }
                            placeholder="نظام مؤسسي / مفهوم SaaS"
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.projectsTab.fields.category}
                          </label>
                          <input
                            type="text"
                            value={editingProject.ar?.category ?? ''}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                ar: { ...(editingProject.ar ?? {}), category: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.ar.cms.projectsTab.fields.domain}</label>
                        <input
                          type="text"
                          value={editingProject.ar?.domain ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: { ...(editingProject.ar ?? {}), domain: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.subtitle}
                        </label>
                        <input
                          type="text"
                          value={editingProject.ar?.subtitle ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: { ...(editingProject.ar ?? {}), subtitle: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.overview}
                        </label>
                        <textarea
                          rows={3}
                          value={editingProject.ar?.overview ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: { ...(editingProject.ar ?? {}), overview: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.problem}
                        </label>
                        <textarea
                          rows={2}
                          value={editingProject.ar?.businessProblem ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: {
                                ...(editingProject.ar ?? {}),
                                businessProblem: e.target.value,
                              },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.solution}
                        </label>
                        <textarea
                          rows={2}
                          value={editingProject.ar?.proposedSolution ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: {
                                ...(editingProject.ar ?? {}),
                                proposedSolution: e.target.value,
                              },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.implementedFeatures}
                        </label>
                        <textarea
                          rows={2}
                          value={(editingProject.ar?.implementedFeatures ?? []).join('\n')}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: {
                                ...(editingProject.ar ?? {}),
                                implementedFeatures: e.target.value
                                  .split('\n')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.plannedFeatures}
                        </label>
                        <textarea
                          rows={2}
                          value={(editingProject.ar?.plannedFeatures ?? []).join('\n')}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: {
                                ...(editingProject.ar ?? {}),
                                plannedFeatures: e.target.value
                                  .split('\n')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.contribution}
                        </label>
                        <textarea
                          rows={2}
                          value={editingProject.ar?.myContribution ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: { ...(editingProject.ar ?? {}), myContribution: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.projectsTab.fields.outcomes}
                        </label>
                        <textarea
                          rows={2}
                          value={editingProject.ar?.outcomesAndLessons ?? ''}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              ar: {
                                ...(editingProject.ar ?? {}),
                                outcomesAndLessons: e.target.value,
                              },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>
                  </div>

                  {/* External Project Link & Cover visual */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={CMS_LABEL}>{cmsT.projectsTab.fields.projectUrl}</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={editingProject.projectUrl ?? ''}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, projectUrl: e.target.value })
                        }
                        placeholder="https://..."
                        className={CMS_INPUT}
                      />
                    </div>

                    <div>
                      <label className={CMS_LABEL}>{cmsT.projectsTab.fields.coverVisual}</label>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          dir="ltr"
                          value={editingProject.heroImage}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, heroImage: e.target.value })
                          }
                          placeholder="/assets/images/..."
                          className="flex-1 min-w-[160px] rounded-xl border border-[#111A32]/15 bg-white px-3 py-2 text-xs"
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-[#F0EDFA] px-3 py-2 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/40">
                          <Upload className="h-3.5 w-3.5" />
                          {cmsT.projectsTab.fields.uploadCover}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              try {
                                const url = await readFileAsDataUrl(f, 4);
                                setEditingProject({ ...editingProject, heroImage: url });
                              } catch (err) {
                                setErrorMsg(
                                  err instanceof Error ? err.message : cmsT.common.uploadFailed
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Link Skills & Technologies */}
                  <div className="rounded-xl border border-[#111A32]/12 bg-[#F0EDFA]/45 p-4 space-y-3">
                    <div className="text-xs font-semibold text-[#111A32]">
                      {cmsT.projectsTab.fields.linkSkillsTitle}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {data.skills.map((sk) => {
                        const checked =
                          editingProject.linkedSkillIds?.includes(sk.id) ||
                          editingProject.technologies.some(
                            (t) => t.toLowerCase() === sk.name.toLowerCase()
                          );
                        return (
                          <button
                            key={sk.id}
                            type="button"
                            onClick={() => {
                              const currentTechs = new Set(editingProject.technologies);
                              const currentLinks = new Set(editingProject.linkedSkillIds ?? []);
                              if (checked) {
                                currentTechs.delete(sk.name);
                                currentLinks.delete(sk.id);
                              } else {
                                currentTechs.add(sk.name);
                                currentLinks.add(sk.id);
                              }
                              setEditingProject({
                                ...editingProject,
                                technologies: Array.from(currentTechs),
                                linkedSkillIds: Array.from(currentLinks),
                              });
                            }}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                              checked
                                ? 'bg-[#111A32] text-white'
                                : 'bg-white border border-[#111A32]/15 text-[#111A32]/80'
                            }`}
                          >
                            {localizeSkill(sk, lang).name}
                          </button>
                        );
                      })}
                    </div>
                    <div>
                      <label className={CMS_LABEL}>
                        {cmsT.projectsTab.fields.technologiesList}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingProject.technologies.join(', ')}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            technologies: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                  </div>

                  {/* Screenshots */}
                  <div className="rounded-xl border border-[#111A32]/12 bg-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#111A32]">
                        {cmsT.projectsTab.fields.screenshotsTitle} ({editingProject.screenshots.length})
                      </span>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-[#F0EDFA] px-3 py-1.5 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/40">
                        <Upload className="h-3.5 w-3.5" />
                        {cmsT.projectsTab.fields.uploadScreenshot}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              const url = await readFileAsDataUrl(f, 4);
                              setEditingProject({
                                ...editingProject,
                                screenshots: [
                                  ...editingProject.screenshots,
                                  { id: `shot-${Date.now()}`, url, caption: f.name, captionAr: '' },
                                ],
                              });
                            } catch (err) {
                              setErrorMsg(
                                err instanceof Error ? err.message : cmsT.common.uploadFailed
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    {editingProject.screenshots.map((shot, sIdx) => (
                      <div key={shot.id} className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">
                        <input
                          type="text"
                          dir="ltr"
                          value={shot.caption}
                          onChange={(e) => {
                            const next = editingProject.screenshots.map((item, i) =>
                              i === sIdx ? { ...item, caption: e.target.value } : item
                            );
                            setEditingProject({ ...editingProject, screenshots: next });
                          }}
                          className="sm:col-span-5 rounded-lg border border-[#111A32]/15 px-3 py-1.5 text-xs"
                          placeholder={`${cmsT.projectsTab.fields.screenshotCaption} (EN)`}
                        />
                        <input
                          type="text"
                          dir="rtl"
                          value={shot.captionAr ?? ''}
                          onChange={(e) => {
                            const next = editingProject.screenshots.map((item, i) =>
                              i === sIdx ? { ...item, captionAr: e.target.value } : item
                            );
                            setEditingProject({ ...editingProject, screenshots: next });
                          }}
                          className="sm:col-span-5 rounded-lg border border-[#9565E8]/30 px-3 py-1.5 text-xs"
                          placeholder={`${UI_COPY.ar.cms.projectsTab.fields.screenshotCaption} (AR)`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({
                              title: cmsT.projectsTab.fields.removeShotTitle,
                              message: cmsT.projectsTab.fields.removeShotMsg,
                              onConfirm: () => {
                                setEditingProject({
                                  ...editingProject,
                                  screenshots: editingProject.screenshots.filter(
                                    (s) => s.id !== shot.id
                                  ),
                                });
                                setConfirmState(null);
                              },
                            })
                          }
                          aria-label={cmsT.common.remove}
                          className="sm:col-span-1 justify-self-end rounded p-1.5 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="rounded-xl bg-[#F0EDFA] px-4 py-2 text-xs font-medium text-[#111A32]"
                    >
                      {cmsT.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#9565E8] transition-colors"
                    >
                      {cmsT.projectsTab.fields.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 2. SKILLS TAB */}
          {activeTab === 'skills' && (
            <div>
              {!editingSkill ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {cmsT.skillsTab.heading} ({data.skills.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingSkill({
                          id: `cap-${Date.now()}`,
                          name: '',
                          category: 'Data & Analytics',
                          manualLevel: '',
                          notes: '',
                          tools: [],
                          connectedTo: [],
                          relatedProjectIds: [],
                          ar: { name: '', manualLevel: '', notes: '', tools: [] },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.skillsTab.addBtn}
                    </button>
                  </div>

                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {data.skills.map((sk) => {
                      const locSk = localizeSkill(sk, lang);
                      return (
                        <div
                          key={sk.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-3.5"
                        >
                          <div>
                            <span className="text-sm font-semibold text-[#111A32]">{locSk.name}</span>
                            <span className="ms-2 text-xs text-[#9565E8]">
                              · {localizeSkillCategory(sk.category, lang)}
                              {locSk.manualLevel ? ` · ${locSk.manualLevel}` : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingSkill(sk)}
                              className="rounded-lg border border-[#111A32]/15 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              {cmsT.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.skillsTab.deleteTitle,
                                  message: cmsT.skillsTab.deleteMsg,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      skills: prev.skills.filter((item) => item.id !== sk.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.skillsTab.removed);
                                  },
                                })
                              }
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form onSubmit={saveSkill} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#111A32]/12 pb-3">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {editingSkill.name
                        ? `${cmsT.skillsTab.editingSkill} ${localizeSkill(editingSkill, lang).name}`
                        : cmsT.skillsTab.newSkill}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingSkill(null)}
                      className="text-xs font-semibold text-[#9565E8] hover:text-[#111A32]"
                    >
                      {cmsT.common.backToList}
                    </button>
                  </div>

                  <div>
                    <label className={CMS_LABEL}>{cmsT.skillsTab.fields.category}</label>
                    <select
                      value={editingSkill.category}
                      onChange={(e) =>
                        setEditingSkill({
                          ...editingSkill,
                          category: e.target.value as SkillCategory,
                        })
                      }
                      className={CMS_INPUT}
                    >
                      {(
                        [
                          'Data & Analytics',
                          'Artificial Intelligence',
                          'Programming & Data Processing',
                          'Digital Solutions & Automation',
                          'Innovation & Problem Solving',
                        ] as SkillCategory[]
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {localizeSkillCategory(cat, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div
                      dir="ltr"
                      className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                    >
                      <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                        {cmsT.common.enFieldBadge}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>{UI_COPY.en.cms.skillsTab.fields.name}</label>
                          <input
                            type="text"
                            required
                            value={editingSkill.name}
                            onChange={(e) =>
                              setEditingSkill({ ...editingSkill, name: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.skillsTab.fields.manualLevel}
                          </label>
                          <input
                            type="text"
                            value={editingSkill.manualLevel}
                            onChange={(e) =>
                              setEditingSkill({ ...editingSkill, manualLevel: e.target.value })
                            }
                            placeholder={UI_COPY.en.cms.skillsTab.fields.manualPlaceholder}
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.en.cms.skillsTab.fields.notes}</label>
                        <textarea
                          rows={3}
                          value={editingSkill.notes}
                          onChange={(e) =>
                            setEditingSkill({ ...editingSkill, notes: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.en.cms.skillsTab.fields.tools}</label>
                        <input
                          type="text"
                          value={(editingSkill.tools ?? []).join(', ')}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              tools: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder={UI_COPY.en.cms.skillsTab.fields.toolsPlaceholder}
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>

                    <div
                      dir="rtl"
                      className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                    >
                      <div className="text-xs font-bold text-[#9565E8]">
                        {cmsT.common.arFieldBadge}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>{UI_COPY.ar.cms.skillsTab.fields.name}</label>
                          <input
                            type="text"
                            value={editingSkill.ar?.name ?? ''}
                            onChange={(e) =>
                              setEditingSkill({
                                ...editingSkill,
                                ar: { ...(editingSkill.ar ?? {}), name: e.target.value },
                              })
                            }
                            placeholder={localizeSkill(editingSkill, 'ar').name}
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.skillsTab.fields.manualLevel}
                          </label>
                          <input
                            type="text"
                            value={editingSkill.ar?.manualLevel ?? ''}
                            onChange={(e) =>
                              setEditingSkill({
                                ...editingSkill,
                                ar: { ...(editingSkill.ar ?? {}), manualLevel: e.target.value },
                              })
                            }
                            placeholder={UI_COPY.ar.cms.skillsTab.fields.manualPlaceholder}
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.ar.cms.skillsTab.fields.notes}</label>
                        <textarea
                          rows={3}
                          value={editingSkill.ar?.notes ?? ''}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              ar: { ...(editingSkill.ar ?? {}), notes: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.ar.cms.skillsTab.fields.tools}</label>
                        <input
                          type="text"
                          value={(editingSkill.ar?.tools ?? []).join(', ')}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              ar: {
                                ...(editingSkill.ar ?? {}),
                                tools: e.target.value
                                  .split(/,|،/)
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                          placeholder={UI_COPY.ar.cms.skillsTab.fields.toolsPlaceholder}
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingSkill(null)}
                      className="rounded-xl bg-[#F0EDFA] px-4 py-2 text-xs font-medium text-[#111A32]"
                    >
                      {cmsT.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      {cmsT.skillsTab.fields.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 3. JOURNEY TAB */}
          {activeTab === 'journey' && (
            <div>
              {!editingJourney ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {cmsT.journeyTab.heading} ({data.journey.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingJourney({
                          id: `j-${Date.now()}`,
                          title: '',
                          category: 'Learning Milestone',
                          timeframe: '',
                          organizationOrSource: '',
                          description: '',
                          keyTakeaways: [],
                          ar: {
                            title: '',
                            timeframe: '',
                            organizationOrSource: '',
                            description: '',
                            keyTakeaways: [],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.journeyTab.addBtn}
                    </button>
                  </div>

                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {data.journey.map((j) => {
                      const locJ = localizeJourneyItem(j, lang);
                      return (
                        <div
                          key={j.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-4"
                        >
                          <div>
                            <div className="text-sm font-semibold text-[#111A32]">{locJ.title}</div>
                            <div className="text-xs text-[#9565E8]">
                              {localizeJourneyCategory(j.category, lang)} · {locJ.timeframe}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateData((prev) => ({
                                  ...prev,
                                  journey: prev.journey.map((item) =>
                                    item.id === j.id ? { ...item, hidden: !item.hidden } : item
                                  ),
                                }));
                                notifySaved(
                                  j.hidden
                                    ? cmsT.journeyTab.visibleToast
                                    : cmsT.journeyTab.hiddenToast
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#111A32]/15 px-2.5 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                              title={
                                j.hidden ? cmsT.common.toggleShowHint : cmsT.common.toggleHideHint
                              }
                            >
                              {j.hidden ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5 text-[#9565E8]" />
                                  <span>{cmsT.common.hidden}</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5 text-[#38C9C3]" />
                                  <span>{cmsT.common.visible}</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingJourney(j)}
                              className="rounded-lg border border-[#111A32]/15 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              {cmsT.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.journeyTab.deleteTitle,
                                  message: cmsT.journeyTab.deleteMsg,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      journey: prev.journey.filter((item) => item.id !== j.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.journeyTab.deleted);
                                  },
                                })
                              }
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form onSubmit={saveJourney} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#111A32]/12 pb-3">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {editingJourney.title ? cmsT.journeyTab.editTitle : cmsT.journeyTab.newTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingJourney(null)}
                      className="text-xs font-semibold text-[#9565E8] hover:text-[#111A32]"
                    >
                      {cmsT.common.backToList}
                    </button>
                  </div>

                  <div>
                    <label className={CMS_LABEL}>{cmsT.journeyTab.fields.category}</label>
                    <select
                      value={editingJourney.category}
                      onChange={(e) =>
                        setEditingJourney({
                          ...editingJourney,
                          category: e.target.value as JourneyCategory,
                        })
                      }
                      className={CMS_INPUT}
                    >
                      {(
                        [
                          'Learning Milestone',
                          'Course',
                          'Certification',
                          'New Technology',
                          'Practical Experience',
                          'Achievement',
                        ] as JourneyCategory[]
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {localizeJourneyCategory(cat, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div
                      dir="ltr"
                      className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                    >
                      <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                        {cmsT.common.enFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.en.cms.journeyTab.fields.title}</label>
                        <input
                          type="text"
                          required
                          value={editingJourney.title}
                          onChange={(e) =>
                            setEditingJourney({ ...editingJourney, title: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.journeyTab.fields.timeframe}
                          </label>
                          <input
                            type="text"
                            value={editingJourney.timeframe}
                            onChange={(e) =>
                              setEditingJourney({ ...editingJourney, timeframe: e.target.value })
                            }
                            placeholder={UI_COPY.en.cms.journeyTab.fields.timeframePlaceholder}
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>{UI_COPY.en.cms.journeyTab.fields.org}</label>
                          <input
                            type="text"
                            value={editingJourney.organizationOrSource}
                            onChange={(e) =>
                              setEditingJourney({
                                ...editingJourney,
                                organizationOrSource: e.target.value,
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.journeyTab.fields.description}
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingJourney.description}
                          onChange={(e) =>
                            setEditingJourney({ ...editingJourney, description: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.journeyTab.fields.takeaways}
                        </label>
                        <textarea
                          rows={3}
                          value={editingJourney.keyTakeaways.join('\n')}
                          onChange={(e) =>
                            setEditingJourney({
                              ...editingJourney,
                              keyTakeaways: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>

                    <div
                      dir="rtl"
                      className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                    >
                      <div className="text-xs font-bold text-[#9565E8]">
                        {cmsT.common.arFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.ar.cms.journeyTab.fields.title}</label>
                        <input
                          type="text"
                          value={editingJourney.ar?.title ?? ''}
                          onChange={(e) =>
                            setEditingJourney({
                              ...editingJourney,
                              ar: { ...(editingJourney.ar ?? {}), title: e.target.value },
                            })
                          }
                          placeholder={localizeJourneyItem(editingJourney, 'ar').title}
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.journeyTab.fields.timeframe}
                          </label>
                          <input
                            type="text"
                            value={editingJourney.ar?.timeframe ?? ''}
                            onChange={(e) =>
                              setEditingJourney({
                                ...editingJourney,
                                ar: { ...(editingJourney.ar ?? {}), timeframe: e.target.value },
                              })
                            }
                            placeholder={UI_COPY.ar.cms.journeyTab.fields.timeframePlaceholder}
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>{UI_COPY.ar.cms.journeyTab.fields.org}</label>
                          <input
                            type="text"
                            value={editingJourney.ar?.organizationOrSource ?? ''}
                            onChange={(e) =>
                              setEditingJourney({
                                ...editingJourney,
                                ar: {
                                  ...(editingJourney.ar ?? {}),
                                  organizationOrSource: e.target.value,
                                },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.journeyTab.fields.description}
                        </label>
                        <textarea
                          rows={3}
                          value={editingJourney.ar?.description ?? ''}
                          onChange={(e) =>
                            setEditingJourney({
                              ...editingJourney,
                              ar: { ...(editingJourney.ar ?? {}), description: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.journeyTab.fields.takeaways}
                        </label>
                        <textarea
                          rows={3}
                          value={(editingJourney.ar?.keyTakeaways ?? []).join('\n')}
                          onChange={(e) =>
                            setEditingJourney({
                              ...editingJourney,
                              ar: {
                                ...(editingJourney.ar ?? {}),
                                keyTakeaways: e.target.value
                                  .split('\n')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingJourney(null)}
                      className="rounded-xl bg-[#F0EDFA] px-4 py-2 text-xs font-medium text-[#111A32]"
                    >
                      {cmsT.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      {cmsT.journeyTab.fields.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 4. LIBRARY TAB */}
          {activeTab === 'library' && (
            <div>
              {!editingLibrary ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {cmsT.libraryTab.heading} ({data.library.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingLibrary({
                          id: `lib-${Date.now()}`,
                          title: '',
                          type: 'Note',
                          subject: 'Data Science',
                          technology: 'Python',
                          course: '',
                          status: 'In Progress',
                          date: new Date().toISOString().slice(0, 10),
                          summary: '',
                          tags: [],
                          ar: {
                            title: '',
                            subject: '',
                            technology: '',
                            course: '',
                            date: '',
                            summary: '',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.libraryTab.addBtn}
                    </button>
                  </div>

                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {data.library.map((item) => {
                      const locItem = localizeLibraryEntry(item, lang);
                      return (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-4"
                        >
                          <div>
                            <div className="text-sm font-semibold text-[#111A32]">{locItem.title}</div>
                            <div className="text-xs text-[#9565E8]">
                              {localizeLibraryType(item.type, lang)} · {locItem.subject} ·{' '}
                              {localizeLearningStatus(item.status, lang)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateData((prev) => ({
                                  ...prev,
                                  library: prev.library.map((l) =>
                                    l.id === item.id ? { ...l, hidden: !l.hidden } : l
                                  ),
                                }));
                                notifySaved(
                                  item.hidden
                                    ? cmsT.libraryTab.visibleToast
                                    : cmsT.libraryTab.hiddenToast
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#111A32]/15 px-2.5 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                              title={
                                item.hidden ? cmsT.common.toggleShowHint : cmsT.common.toggleHideHint
                              }
                            >
                              {item.hidden ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5 text-[#9565E8]" />
                                  <span>{cmsT.common.hidden}</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5 text-[#38C9C3]" />
                                  <span>{cmsT.common.visible}</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingLibrary(item)}
                              className="rounded-lg border border-[#111A32]/15 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              {cmsT.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.libraryTab.deleteTitle,
                                  message: cmsT.libraryTab.deleteMsg,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      library: prev.library.filter((l) => l.id !== item.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.libraryTab.deleted);
                                  },
                                })
                              }
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form onSubmit={saveLibrary} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#111A32]/12 pb-3">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {editingLibrary.title ? cmsT.libraryTab.editTitle : cmsT.libraryTab.newTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingLibrary(null)}
                      className="text-xs font-semibold text-[#9565E8] hover:text-[#111A32]"
                    >
                      {cmsT.common.backToList}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={CMS_LABEL}>{cmsT.libraryTab.fields.type}</label>
                      <select
                        value={editingLibrary.type}
                        onChange={(e) =>
                          setEditingLibrary({
                            ...editingLibrary,
                            type: e.target.value as LibraryItemType,
                          })
                        }
                        className={CMS_INPUT}
                      >
                        {(
                          [
                            'Note',
                            'Course Summary',
                            'Code Snippet',
                            'PDF Resource',
                            'Learning Link',
                            'Certificate',
                            'Personal Observation',
                          ] as LibraryItemType[]
                        ).map((lt) => (
                          <option key={lt} value={lt}>
                            {localizeLibraryType(lt, lang)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{cmsT.libraryTab.fields.status}</label>
                      <select
                        value={editingLibrary.status}
                        onChange={(e) =>
                          setEditingLibrary({
                            ...editingLibrary,
                            status: e.target.value as LearningStatus,
                          })
                        }
                        className={CMS_INPUT}
                      >
                        {(['Planned', 'In Progress', 'Completed', 'Reference'] as LearningStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {localizeLearningStatus(st, lang)}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{cmsT.libraryTab.fields.relatedProject}</label>
                      <select
                        value={editingLibrary.relatedProjectId ?? ''}
                        onChange={(e) =>
                          setEditingLibrary({
                            ...editingLibrary,
                            relatedProjectId: e.target.value || undefined,
                          })
                        }
                        className={CMS_INPUT}
                      >
                        <option value="">{cmsT.common.none}</option>
                        {sortedProjects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {localizeProject(p, lang).title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div
                      dir="ltr"
                      className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                    >
                      <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                        {cmsT.common.enFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.en.cms.libraryTab.fields.title}</label>
                        <input
                          type="text"
                          required
                          value={editingLibrary.title}
                          onChange={(e) =>
                            setEditingLibrary({ ...editingLibrary, title: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.libraryTab.fields.subject}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.subject}
                            onChange={(e) =>
                              setEditingLibrary({ ...editingLibrary, subject: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.libraryTab.fields.technology}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.technology}
                            onChange={(e) =>
                              setEditingLibrary({ ...editingLibrary, technology: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.libraryTab.fields.course}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.course}
                            onChange={(e) =>
                              setEditingLibrary({ ...editingLibrary, course: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.libraryTab.fields.date}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.date}
                            onChange={(e) =>
                              setEditingLibrary({ ...editingLibrary, date: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.libraryTab.fields.summary}
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingLibrary.summary}
                          onChange={(e) =>
                            setEditingLibrary({ ...editingLibrary, summary: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>

                    <div
                      dir="rtl"
                      className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                    >
                      <div className="text-xs font-bold text-[#9565E8]">
                        {cmsT.common.arFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.ar.cms.libraryTab.fields.title}</label>
                        <input
                          type="text"
                          value={editingLibrary.ar?.title ?? ''}
                          onChange={(e) =>
                            setEditingLibrary({
                              ...editingLibrary,
                              ar: { ...(editingLibrary.ar ?? {}), title: e.target.value },
                            })
                          }
                          placeholder={localizeLibraryEntry(editingLibrary, 'ar').title}
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.libraryTab.fields.subject}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.ar?.subject ?? ''}
                            onChange={(e) =>
                              setEditingLibrary({
                                ...editingLibrary,
                                ar: { ...(editingLibrary.ar ?? {}), subject: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.libraryTab.fields.technology}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.ar?.technology ?? ''}
                            onChange={(e) =>
                              setEditingLibrary({
                                ...editingLibrary,
                                ar: { ...(editingLibrary.ar ?? {}), technology: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.libraryTab.fields.course}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.ar?.course ?? ''}
                            onChange={(e) =>
                              setEditingLibrary({
                                ...editingLibrary,
                                ar: { ...(editingLibrary.ar ?? {}), course: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.libraryTab.fields.date}
                          </label>
                          <input
                            type="text"
                            value={editingLibrary.ar?.date ?? ''}
                            onChange={(e) =>
                              setEditingLibrary({
                                ...editingLibrary,
                                ar: { ...(editingLibrary.ar ?? {}), date: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.libraryTab.fields.summary}
                        </label>
                        <textarea
                          rows={3}
                          value={editingLibrary.ar?.summary ?? ''}
                          onChange={(e) =>
                            setEditingLibrary({
                              ...editingLibrary,
                              ar: { ...(editingLibrary.ar ?? {}), summary: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={CMS_LABEL}>{cmsT.libraryTab.fields.codeSnippet}</label>
                    <textarea
                      rows={4}
                      dir="ltr"
                      value={editingLibrary.codeSnippet ?? ''}
                      onChange={(e) =>
                        setEditingLibrary({ ...editingLibrary, codeSnippet: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#111A32]/15 bg-white px-3 py-2 text-xs font-mono text-[#111A32]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={CMS_LABEL}>{cmsT.libraryTab.fields.externalUrl}</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={editingLibrary.externalUrl ?? ''}
                        onChange={(e) =>
                          setEditingLibrary({ ...editingLibrary, externalUrl: e.target.value })
                        }
                        placeholder="https://..."
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{cmsT.libraryTab.fields.tags}</label>
                      <input
                        type="text"
                        value={editingLibrary.tags.join(', ')}
                        onChange={(e) =>
                          setEditingLibrary({
                            ...editingLibrary,
                            tags: e.target.value
                              .split(/,|،/)
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={CMS_LABEL}>{cmsT.libraryTab.fields.uploadLabel}</label>
                    <div className="mt-1 flex items-center gap-3">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-[#F0EDFA] px-3 py-2 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/40">
                        <Upload className="h-3.5 w-3.5" />
                        {cmsT.libraryTab.fields.uploadBtn}
                        <input
                          type="file"
                          accept=".pdf,image/*,.txt,.md,.py"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              const url = await readFileAsDataUrl(f, 4);
                              const pdf = isPdfSource(url, f.name);
                              let previewImageUrl: string | undefined;
                              if (pdf) {
                                try {
                                  previewImageUrl = await renderPdfFirstPageToImage(f);
                                } catch {
                                  previewImageUrl = undefined;
                                }
                              }
                              setEditingLibrary({
                                ...editingLibrary,
                                attachmentName: f.name,
                                attachmentDataUrl: url,
                                previewImageUrl,
                              });
                            } catch (err) {
                              setErrorMsg(
                                err instanceof Error ? err.message : cmsT.common.uploadFailed
                              );
                            }
                          }}
                        />
                      </label>
                      {editingLibrary.attachmentName && (
                        <span className="text-xs text-[#9565E8] font-medium">
                          {cmsT.common.attached}: {editingLibrary.attachmentName}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingLibrary(null)}
                      className="rounded-xl bg-[#F0EDFA] px-4 py-2 text-xs font-medium text-[#111A32]"
                    >
                      {cmsT.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      {cmsT.libraryTab.fields.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 5. EXPERIMENTS TAB */}
          {activeTab === 'experiments' && (
            <div>
              {!editingExperiment ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {cmsT.experimentsTab.heading} ({data.experiments.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingExperiment({
                          id: `exp-${Date.now()}`,
                          title: '',
                          domain: 'Python & Data Experiment',
                          kind: 'custom-notebook',
                          summary: '',
                          hypothesis: '',
                          pythonCode: '# Write your Python experiment snippet here\n',
                          technologies: ['Python'],
                          observations: '',
                          dateLabel: new Date().toISOString().slice(0, 10),
                          ar: {
                            title: '',
                            domain: '',
                            summary: '',
                            hypothesis: '',
                            observations: '',
                            dateLabel: '',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.experimentsTab.addBtn}
                    </button>
                  </div>

                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {data.experiments.map((exp) => {
                      const locExp = localizeExperiment(exp, lang);
                      return (
                        <div
                          key={exp.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-4"
                        >
                          <div>
                            <div className="text-sm font-semibold text-[#111A32]">{locExp.title}</div>
                            <div className="text-xs text-[#9565E8]">
                              {locExp.domain} · {locExp.dateLabel}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateData((prev) => ({
                                  ...prev,
                                  experiments: prev.experiments.map((x) =>
                                    x.id === exp.id ? { ...x, hidden: !x.hidden } : x
                                  ),
                                }));
                                notifySaved(
                                  exp.hidden
                                    ? cmsT.experimentsTab.visibleToast
                                    : cmsT.experimentsTab.hiddenToast
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#111A32]/15 px-2.5 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                              title={
                                exp.hidden ? cmsT.common.toggleShowHint : cmsT.common.toggleHideHint
                              }
                            >
                              {exp.hidden ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5 text-[#9565E8]" />
                                  <span>{cmsT.common.hidden}</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5 text-[#38C9C3]" />
                                  <span>{cmsT.common.visible}</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingExperiment(exp)}
                              className="rounded-lg border border-[#111A32]/15 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              {cmsT.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.experimentsTab.deleteTitle,
                                  message: cmsT.experimentsTab.deleteMsg,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      experiments: prev.experiments.filter((x) => x.id !== exp.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.experimentsTab.deleted);
                                  },
                                })
                              }
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form onSubmit={saveExperiment} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#111A32]/12 pb-3">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {editingExperiment.title
                        ? cmsT.experimentsTab.editTitle
                        : cmsT.experimentsTab.newTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingExperiment(null)}
                      className="text-xs font-semibold text-[#9565E8] hover:text-[#111A32]"
                    >
                      {cmsT.common.backToList}
                    </button>
                  </div>

                  <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div
                      dir="ltr"
                      className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                    >
                      <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                        {cmsT.common.enFieldBadge}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.experimentsTab.fields.title}
                          </label>
                          <input
                            type="text"
                            required
                            value={editingExperiment.title}
                            onChange={(e) =>
                              setEditingExperiment({ ...editingExperiment, title: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.experimentsTab.fields.domain}
                          </label>
                          <input
                            type="text"
                            value={editingExperiment.domain}
                            onChange={(e) =>
                              setEditingExperiment({ ...editingExperiment, domain: e.target.value })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.en.cms.libraryTab.fields.date}</label>
                        <input
                          type="text"
                          value={editingExperiment.dateLabel}
                          onChange={(e) =>
                            setEditingExperiment({ ...editingExperiment, dateLabel: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.experimentsTab.fields.summary}
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={editingExperiment.summary}
                          onChange={(e) =>
                            setEditingExperiment({ ...editingExperiment, summary: e.target.value })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.experimentsTab.fields.hypothesis}
                        </label>
                        <textarea
                          rows={3}
                          value={editingExperiment.hypothesis}
                          onChange={(e) =>
                            setEditingExperiment({
                              ...editingExperiment,
                              hypothesis: e.target.value,
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.experimentsTab.fields.observations}
                        </label>
                        <textarea
                          rows={3}
                          value={editingExperiment.observations}
                          onChange={(e) =>
                            setEditingExperiment({
                              ...editingExperiment,
                              observations: e.target.value,
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>

                    <div
                      dir="rtl"
                      className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                    >
                      <div className="text-xs font-bold text-[#9565E8]">
                        {cmsT.common.arFieldBadge}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.experimentsTab.fields.title}
                          </label>
                          <input
                            type="text"
                            value={editingExperiment.ar?.title ?? ''}
                            onChange={(e) =>
                              setEditingExperiment({
                                ...editingExperiment,
                                ar: { ...(editingExperiment.ar ?? {}), title: e.target.value },
                              })
                            }
                            placeholder={localizeExperiment(editingExperiment, 'ar').title}
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.experimentsTab.fields.domain}
                          </label>
                          <input
                            type="text"
                            value={editingExperiment.ar?.domain ?? ''}
                            onChange={(e) =>
                              setEditingExperiment({
                                ...editingExperiment,
                                ar: { ...(editingExperiment.ar ?? {}), domain: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>{UI_COPY.ar.cms.libraryTab.fields.date}</label>
                        <input
                          type="text"
                          value={editingExperiment.ar?.dateLabel ?? ''}
                          onChange={(e) =>
                            setEditingExperiment({
                              ...editingExperiment,
                              ar: { ...(editingExperiment.ar ?? {}), dateLabel: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.experimentsTab.fields.summary}
                        </label>
                        <textarea
                          rows={2}
                          value={editingExperiment.ar?.summary ?? ''}
                          onChange={(e) =>
                            setEditingExperiment({
                              ...editingExperiment,
                              ar: { ...(editingExperiment.ar ?? {}), summary: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.experimentsTab.fields.hypothesis}
                        </label>
                        <textarea
                          rows={3}
                          value={editingExperiment.ar?.hypothesis ?? ''}
                          onChange={(e) =>
                            setEditingExperiment({
                              ...editingExperiment,
                              ar: { ...(editingExperiment.ar ?? {}), hypothesis: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.experimentsTab.fields.observations}
                        </label>
                        <textarea
                          rows={3}
                          value={editingExperiment.ar?.observations ?? ''}
                          onChange={(e) =>
                            setEditingExperiment({
                              ...editingExperiment,
                              ar: { ...(editingExperiment.ar ?? {}), observations: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={CMS_LABEL}>{cmsT.experimentsTab.fields.technologies}</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingExperiment.technologies.join(', ')}
                        onChange={(e) =>
                          setEditingExperiment({
                            ...editingExperiment,
                            technologies: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>
                        {cmsT.experimentsTab.fields.relatedProject}
                      </label>
                      <select
                        value={editingExperiment.relatedProjectId ?? ''}
                        onChange={(e) =>
                          setEditingExperiment({
                            ...editingExperiment,
                            relatedProjectId: e.target.value || undefined,
                          })
                        }
                        className={CMS_INPUT}
                      >
                        <option value="">{cmsT.common.none}</option>
                        {sortedProjects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {localizeProject(p, lang).title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{cmsT.experimentsTab.fields.pythonCode}</label>
                    <textarea
                      rows={4}
                      dir="ltr"
                      value={editingExperiment.pythonCode}
                      onChange={(e) =>
                        setEditingExperiment({ ...editingExperiment, pythonCode: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#111A32]/15 bg-white px-3 py-2 text-xs font-mono text-[#111A32]"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingExperiment(null)}
                      className="rounded-xl bg-[#F0EDFA] px-4 py-2 text-xs font-medium text-[#111A32]"
                    >
                      {cmsT.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      {cmsT.experimentsTab.fields.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 6. ACHIEVEMENTS TAB */}
          {activeTab === 'achievements' && (
            <div>
              {!editingAchievement ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {cmsT.achievementsTab.heading} ({data.achievements.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingAchievement({
                          id: `ach-${Date.now()}`,
                          title: '',
                          category: 'Certificate',
                          issuerOrContext: '',
                          dateLabel: new Date().toISOString().slice(0, 10),
                          description: '',
                          isPlaceholder: false,
                          ar: {
                            title: '',
                            issuerOrContext: '',
                            dateLabel: '',
                            hoursOrGrade: '',
                            description: '',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.achievementsTab.addBtn}
                    </button>
                  </div>

                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {data.achievements.map((ach) => {
                      const locAch = localizeAchievement(ach, lang);
                      return (
                        <div
                          key={ach.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-4"
                        >
                          <div>
                            <div className="text-sm font-semibold text-[#111A32]">{locAch.title}</div>
                            <div className="text-xs text-[#9565E8]">
                              {localizeAchievementCategory(ach.category, lang)} ·{' '}
                              {locAch.issuerOrContext}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === ach.id ? { ...a, hidden: !a.hidden } : a
                                  ),
                                }));
                                notifySaved(
                                  ach.hidden
                                    ? cmsT.achievementsTab.visibleToast
                                    : cmsT.achievementsTab.hiddenToast
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#111A32]/15 px-2.5 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                              title={
                                ach.hidden
                                  ? cmsT.common.toggleShowHint
                                  : cmsT.common.toggleHideHint
                              }
                            >
                              {ach.hidden ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5 text-[#9565E8]" />
                                  <span>{cmsT.common.hidden}</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5 text-[#38C9C3]" />
                                  <span>{cmsT.common.visible}</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingAchievement(ach)}
                              className="rounded-lg border border-[#111A32]/15 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              {cmsT.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.achievementsTab.deleteTitle,
                                  message: `${cmsT.achievementsTab.deleteMsg} (${locAch.title})`,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      achievements: prev.achievements.filter((a) => a.id !== ach.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.achievementsTab.deleted);
                                  },
                                })
                              }
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form onSubmit={saveAchievement} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#111A32]/12 pb-3">
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {editingAchievement.title
                        ? cmsT.achievementsTab.editTitle
                        : cmsT.achievementsTab.newTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingAchievement(null)}
                      className="text-xs font-semibold text-[#9565E8] hover:text-[#111A32]"
                    >
                      {cmsT.common.backToList}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={CMS_LABEL}>{cmsT.achievementsTab.fields.category}</label>
                      <select
                        value={editingAchievement.category}
                        onChange={(e) =>
                          setEditingAchievement({
                            ...editingAchievement,
                            category: e.target.value as AchievementCategory,
                          })
                        }
                        className={CMS_INPUT}
                      >
                        {(
                          [
                            'Certificate',
                            'Completed Course',
                            'Project Milestone',
                            'Technical Accomplishment',
                            'Learning Achievement',
                          ] as const
                        ).map((cat) => (
                          <option key={cat} value={cat}>
                            {localizeAchievementCategory(cat, lang)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={CMS_LABEL}>
                        {cmsT.achievementsTab.fields.attachmentType}
                      </label>
                      <select
                        value={editingAchievement.previewType ?? 'image'}
                        onChange={(e) =>
                          setEditingAchievement({
                            ...editingAchievement,
                            previewType: e.target.value as 'image' | 'pdf',
                          })
                        }
                        className={CMS_INPUT}
                      >
                        <option value="image">{cmsT.achievementsTab.fields.imageType}</option>
                        <option value="pdf">{cmsT.achievementsTab.fields.pdfType}</option>
                      </select>
                    </div>
                  </div>

                  <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div
                      dir="ltr"
                      className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                    >
                      <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                        {cmsT.common.enFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.achievementsTab.fields.title}
                        </label>
                        <input
                          type="text"
                          required
                          value={editingAchievement.title}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              title: e.target.value,
                              isPlaceholder: false,
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.achievementsTab.fields.issuer}
                          </label>
                          <input
                            type="text"
                            value={editingAchievement.issuerOrContext}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                issuerOrContext: e.target.value,
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.achievementsTab.fields.date}
                          </label>
                          <input
                            type="text"
                            value={editingAchievement.dateLabel}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                dateLabel: e.target.value,
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.achievementsTab.fields.hoursOrGrade}
                        </label>
                        <input
                          type="text"
                          value={editingAchievement.hoursOrGrade ?? ''}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              hoursOrGrade: e.target.value,
                            })
                          }
                          placeholder={UI_COPY.en.cms.achievementsTab.fields.hoursPlaceholder}
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.en.cms.achievementsTab.fields.description}
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingAchievement.description}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              description: e.target.value,
                              isPlaceholder: false,
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>

                    <div
                      dir="rtl"
                      className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                    >
                      <div className="text-xs font-bold text-[#9565E8]">
                        {cmsT.common.arFieldBadge}
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.achievementsTab.fields.title}
                        </label>
                        <input
                          type="text"
                          value={editingAchievement.ar?.title ?? ''}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              ar: { ...(editingAchievement.ar ?? {}), title: e.target.value },
                            })
                          }
                          placeholder={localizeAchievement(editingAchievement, 'ar').title}
                          className={CMS_INPUT}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.achievementsTab.fields.issuer}
                          </label>
                          <input
                            type="text"
                            value={editingAchievement.ar?.issuerOrContext ?? ''}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                ar: {
                                  ...(editingAchievement.ar ?? {}),
                                  issuerOrContext: e.target.value,
                                },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.achievementsTab.fields.date}
                          </label>
                          <input
                            type="text"
                            value={editingAchievement.ar?.dateLabel ?? ''}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                ar: { ...(editingAchievement.ar ?? {}), dateLabel: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.achievementsTab.fields.hoursOrGrade}
                        </label>
                        <input
                          type="text"
                          value={editingAchievement.ar?.hoursOrGrade ?? ''}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              ar: {
                                ...(editingAchievement.ar ?? {}),
                                hoursOrGrade: e.target.value,
                              },
                            })
                          }
                          placeholder={UI_COPY.ar.cms.achievementsTab.fields.hoursPlaceholder}
                          className={CMS_INPUT}
                        />
                      </div>
                      <div>
                        <label className={CMS_LABEL}>
                          {UI_COPY.ar.cms.achievementsTab.fields.description}
                        </label>
                        <textarea
                          rows={3}
                          value={editingAchievement.ar?.description ?? ''}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              ar: { ...(editingAchievement.ar ?? {}), description: e.target.value },
                            })
                          }
                          className={CMS_INPUT}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={CMS_LABEL}>
                        {cmsT.achievementsTab.fields.credentialUrl}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={editingAchievement.credentialUrl ?? ''}
                        onChange={(e) =>
                          setEditingAchievement({
                            ...editingAchievement,
                            credentialUrl: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{cmsT.achievementsTab.fields.uploadLabel}</label>
                      <div className="mt-1 flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-[#F0EDFA] px-3 py-2 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/40">
                          <Upload className="h-3.5 w-3.5" />
                          {cmsT.achievementsTab.fields.uploadBtn}
                          <input
                            type="file"
                            accept=".pdf,image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              try {
                                const url = await readFileAsDataUrl(f, 4);
                                const pdf = isPdfSource(url, f.name);
                                let previewImageUrl: string | undefined;
                                if (pdf) {
                                  try {
                                    previewImageUrl = await renderPdfFirstPageToImage(f);
                                  } catch {
                                    previewImageUrl = undefined;
                                  }
                                }
                                setEditingAchievement({
                                  ...editingAchievement,
                                  attachmentName: f.name,
                                  attachmentDataUrl: url,
                                  previewImageUrl,
                                  originalUrl: undefined,
                                  previewType: pdf ? 'pdf' : 'image',
                                  cropHint: 'clean',
                                  isPlaceholder: false,
                                });
                              } catch (err) {
                                setErrorMsg(
                                  err instanceof Error ? err.message : cmsT.common.uploadFailed
                                );
                              }
                            }}
                          />
                        </label>
                        {editingAchievement.attachmentName && (
                          <span className="text-xs text-[#9565E8] truncate font-medium">
                            {editingAchievement.attachmentName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingAchievement(null)}
                      className="rounded-xl bg-[#F0EDFA] px-4 py-2 text-xs font-medium text-[#111A32]"
                    >
                      {cmsT.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      {cmsT.achievementsTab.fields.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 7. HOMEPAGE & BIO TAB */}
          {activeTab === 'about' && (
            <form onSubmit={saveAbout} className="space-y-5">
              <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div
                  dir="ltr"
                  className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                >
                  <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                    {cmsT.common.enFieldBadge}
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.aboutTab.fullName}</label>
                    <input
                      type="text"
                      required
                      value={aboutDraft.fullName}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, fullName: e.target.value })}
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.aboutTab.headline}</label>
                    <input
                      type="text"
                      required
                      value={aboutDraft.headline}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, headline: e.target.value })}
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.aboutTab.heroShortIntro}</label>
                    <textarea
                      rows={2}
                      value={aboutDraft.heroShortIntro}
                      onChange={(e) =>
                        setAboutDraft({ ...aboutDraft, heroShortIntro: e.target.value })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.aboutTab.aboutIntro}</label>
                    <textarea
                      rows={3}
                      value={aboutDraft.aboutIntro}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, aboutIntro: e.target.value })}
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.aboutTab.aboutBio}</label>
                    <textarea
                      rows={4}
                      value={aboutDraft.aboutBio}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, aboutBio: e.target.value })}
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.aboutTab.focusAreas}</label>
                    <textarea
                      rows={3}
                      value={focusAreasText}
                      onChange={(e) => setFocusAreasText(e.target.value)}
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.aboutTab.locationLabel}</label>
                    <input
                      type="text"
                      value={aboutDraft.locationLabel}
                      onChange={(e) =>
                        setAboutDraft({ ...aboutDraft, locationLabel: e.target.value })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                </div>

                <div
                  dir="rtl"
                  className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                >
                  <div className="text-xs font-bold text-[#9565E8]">
                    {cmsT.common.arFieldBadge}
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.aboutTab.fullName}</label>
                    <input
                      type="text"
                      value={aboutDraft.ar?.fullName ?? ''}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          ar: { ...(aboutDraft.ar ?? {}), fullName: e.target.value },
                        })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.aboutTab.headline}</label>
                    <input
                      type="text"
                      value={aboutDraft.ar?.headline ?? ''}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          ar: { ...(aboutDraft.ar ?? {}), headline: e.target.value },
                        })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.aboutTab.heroShortIntro}</label>
                    <textarea
                      rows={2}
                      value={aboutDraft.ar?.heroShortIntro ?? ''}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          ar: { ...(aboutDraft.ar ?? {}), heroShortIntro: e.target.value },
                        })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.aboutTab.aboutIntro}</label>
                    <textarea
                      rows={3}
                      value={aboutDraft.ar?.aboutIntro ?? ''}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          ar: { ...(aboutDraft.ar ?? {}), aboutIntro: e.target.value },
                        })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.aboutTab.aboutBio}</label>
                    <textarea
                      rows={4}
                      value={aboutDraft.ar?.aboutBio ?? ''}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          ar: { ...(aboutDraft.ar ?? {}), aboutBio: e.target.value },
                        })
                      }
                      placeholder={localizeProfile(aboutDraft, 'ar').aboutBio}
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.aboutTab.focusAreas}</label>
                    <textarea
                      rows={3}
                      value={arFocusAreasText}
                      onChange={(e) => setArFocusAreasText(e.target.value)}
                      placeholder={localizeProfile(aboutDraft, 'ar').aboutFocusAreas.join('\n')}
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.aboutTab.locationLabel}</label>
                    <input
                      type="text"
                      value={aboutDraft.ar?.locationLabel ?? ''}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          ar: { ...(aboutDraft.ar ?? {}), locationLabel: e.target.value },
                        })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#111A32]/10 bg-[#F8F8FC] p-4">
                <label className={CMS_LABEL}>{cmsT.aboutTab.portraitLabel}</label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-[#F0EDFA] px-3 py-2 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/40">
                    <Upload className="h-3.5 w-3.5" />
                    {cmsT.aboutTab.uploadPortrait}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const url = await readFileAsDataUrl(f, 4);
                          setAboutDraft({ ...aboutDraft, photoUrl: url });
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error ? err.message : cmsT.common.uploadFailed
                          );
                        }
                      }}
                    />
                  </label>
                  {aboutDraft.photoUrl && aboutDraft.photoUrl !== '/assets/maryam-portrait-hero.png' && (
                    <button
                      type="button"
                      onClick={() =>
                        setAboutDraft({ ...aboutDraft, photoUrl: '/assets/maryam-portrait-hero.png' })
                      }
                      className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      {cmsT.aboutTab.restorePortrait}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                >
                  {cmsT.aboutTab.saveBtn}
                </button>
              </div>
            </form>
          )}

          {/* EDUCATION & ROLES TAB */}
          {activeTab === 'education' && (
            <div className="space-y-8">
              {/* Academic Education */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111A32]">
                      {cmsT.educationTab.eduHeading} ({data.education.length})
                    </h3>
                    <p className="text-xs text-[#202B4A]/70">
                      {cmsT.educationTab.eduSubheading}
                    </p>
                  </div>
                  {!editingEducation && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingEducation({
                          id: `edu-${Date.now()}`,
                          degree: '',
                          institution: '',
                          departmentOrField: '',
                          statusOrDate: '',
                          gradeOrGpa: '',
                          description: '',
                          ar: {
                            degree: '',
                            institution: '',
                            departmentOrField: '',
                            statusOrDate: '',
                            gradeOrGpa: '',
                            description: '',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.educationTab.addEdu}
                    </button>
                  )}
                </div>

                {!editingEducation ? (
                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {data.education.map((edu) => {
                      const locEdu = localizeEducation(edu, lang);
                      return (
                        <div key={edu.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                          <div>
                            <div className="text-sm font-semibold text-[#111A32]">{locEdu.degree}</div>
                            <div className="text-xs text-[#9565E8]">
                              {locEdu.institution} · {locEdu.statusOrDate}
                              {locEdu.gradeOrGpa ? ` · ${locEdu.gradeOrGpa}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingEducation(edu)}
                              className="rounded-lg border border-[#111A32]/15 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              {cmsT.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.educationTab.deleteEduTitle,
                                  message: `${cmsT.educationTab.deleteEduMsg} (${locEdu.degree})`,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      education: prev.education.filter((x) => x.id !== edu.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.educationTab.deletedEdu);
                                  },
                                })
                              }
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!editingEducation.degree.trim() || !editingEducation.institution.trim()) {
                        setErrorMsg(cmsT.educationTab.requiredEduError);
                        return;
                      }
                      onUpdateData((prev) => {
                        const exists = prev.education.some((x) => x.id === editingEducation.id);
                        return {
                          ...prev,
                          education: exists
                            ? prev.education.map((x) =>
                                x.id === editingEducation.id ? editingEducation : x
                              )
                            : [...prev.education, editingEducation],
                        };
                      });
                      setEditingEducation(null);
                      notifySaved(cmsT.educationTab.savedEdu);
                    }}
                    className="space-y-4 rounded-2xl border border-[#111A32]/12 bg-white p-4"
                  >
                    <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div
                        dir="ltr"
                        className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                      >
                        <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                          {cmsT.common.enFieldBadge}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={CMS_LABEL}>{UI_COPY.en.cms.educationTab.degree}</label>
                            <input
                              type="text"
                              required
                              value={editingEducation.degree}
                              onChange={(e) =>
                                setEditingEducation({ ...editingEducation, degree: e.target.value })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.en.cms.educationTab.institution}
                            </label>
                            <input
                              type="text"
                              required
                              value={editingEducation.institution}
                              onChange={(e) =>
                                setEditingEducation({
                                  ...editingEducation,
                                  institution: e.target.value,
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.en.cms.educationTab.statusOrDate}
                            </label>
                            <input
                              type="text"
                              value={editingEducation.statusOrDate}
                              onChange={(e) =>
                                setEditingEducation({
                                  ...editingEducation,
                                  statusOrDate: e.target.value,
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.en.cms.educationTab.gradeOrGpa}
                            </label>
                            <input
                              type="text"
                              value={editingEducation.gradeOrGpa ?? ''}
                              onChange={(e) =>
                                setEditingEducation({
                                  ...editingEducation,
                                  gradeOrGpa: e.target.value,
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.educationTab.description}
                          </label>
                          <textarea
                            rows={2}
                            value={editingEducation.description}
                            onChange={(e) =>
                              setEditingEducation({
                                ...editingEducation,
                                description: e.target.value,
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>

                      <div
                        dir="rtl"
                        className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                      >
                        <div className="text-xs font-bold text-[#9565E8]">
                          {cmsT.common.arFieldBadge}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={CMS_LABEL}>{UI_COPY.ar.cms.educationTab.degree}</label>
                            <input
                              type="text"
                              value={editingEducation.ar?.degree ?? ''}
                              onChange={(e) =>
                                setEditingEducation({
                                  ...editingEducation,
                                  ar: { ...(editingEducation.ar ?? {}), degree: e.target.value },
                                })
                              }
                              placeholder={localizeEducation(editingEducation, 'ar').degree}
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.ar.cms.educationTab.institution}
                            </label>
                            <input
                              type="text"
                              value={editingEducation.ar?.institution ?? ''}
                              onChange={(e) =>
                                setEditingEducation({
                                  ...editingEducation,
                                  ar: {
                                    ...(editingEducation.ar ?? {}),
                                    institution: e.target.value,
                                  },
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.ar.cms.educationTab.statusOrDate}
                            </label>
                            <input
                              type="text"
                              value={editingEducation.ar?.statusOrDate ?? ''}
                              onChange={(e) =>
                                setEditingEducation({
                                  ...editingEducation,
                                  ar: {
                                    ...(editingEducation.ar ?? {}),
                                    statusOrDate: e.target.value,
                                  },
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.ar.cms.educationTab.gradeOrGpa}
                            </label>
                            <input
                              type="text"
                              value={editingEducation.ar?.gradeOrGpa ?? ''}
                              onChange={(e) =>
                                setEditingEducation({
                                  ...editingEducation,
                                  ar: { ...(editingEducation.ar ?? {}), gradeOrGpa: e.target.value },
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.educationTab.description}
                          </label>
                          <textarea
                            rows={2}
                            value={editingEducation.ar?.description ?? ''}
                            onChange={(e) =>
                              setEditingEducation({
                                ...editingEducation,
                                ar: { ...(editingEducation.ar ?? {}), description: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-[#F0EDFA] px-3 py-2 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/40">
                        <Upload className="h-3.5 w-3.5" />
                        {cmsT.educationTab.uploadCertImg}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              const url = await readFileAsDataUrl(f, 4);
                              setEditingEducation({
                                ...editingEducation,
                                certificateUrl: url,
                                originalUrl: undefined,
                                certificateCropHint: 'clean',
                              });
                            } catch (err) {
                              setErrorMsg(
                                err instanceof Error ? err.message : cmsT.common.uploadFailed
                              );
                            }
                          }}
                        />
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingEducation(null)}
                          className="rounded-xl bg-[#F0EDFA] px-3 py-2 text-xs font-medium text-[#111A32]"
                        >
                          {cmsT.common.cancel}
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl bg-[#111A32] px-4 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                        >
                          {cmsT.educationTab.saveEduBtn}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* Experience Roles */}
              <div className="space-y-3 pt-4 border-t border-[#111A32]/12">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#111A32]">
                    {cmsT.educationTab.expHeading} ({data.experience.length})
                  </h3>
                  {!editingExperience && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingExperience({
                          id: `exp-role-${Date.now()}`,
                          role: '',
                          organization: '',
                          contextLabel: '',
                          description: '',
                          ar: {
                            role: '',
                            organization: '',
                            contextLabel: '',
                            description: '',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111A32] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {cmsT.educationTab.addRole}
                    </button>
                  )}
                </div>

                {!editingExperience ? (
                  <div className="divide-y divide-[#111A32]/10 rounded-2xl border border-[#111A32]/12 bg-white">
                    {data.experience.map((exp) => {
                      const locExp = localizeExperience(exp, lang);
                      return (
                        <div key={exp.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                          <div>
                            <div className="text-sm font-semibold text-[#111A32]">{locExp.role}</div>
                            <div className="text-xs text-[#9565E8]">
                              {locExp.organization} · {locExp.contextLabel}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingExperience(exp)}
                              className="rounded-lg border border-[#111A32]/15 px-3 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
                            >
                              {cmsT.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: cmsT.educationTab.deleteRoleTitle,
                                  message: `${cmsT.educationTab.deleteRoleMsg} (${locExp.role})`,
                                  onConfirm: () => {
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      experience: prev.experience.filter((x) => x.id !== exp.id),
                                    }));
                                    setConfirmState(null);
                                    notifySaved(cmsT.educationTab.deletedRole);
                                  },
                                })
                              }
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              {cmsT.common.delete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!editingExperience.role.trim() || !editingExperience.organization.trim()) {
                        setErrorMsg(cmsT.educationTab.requiredRoleError);
                        return;
                      }
                      onUpdateData((prev) => {
                        const exists = prev.experience.some((x) => x.id === editingExperience.id);
                        return {
                          ...prev,
                          experience: exists
                            ? prev.experience.map((x) =>
                                x.id === editingExperience.id ? editingExperience : x
                              )
                            : [...prev.experience, editingExperience],
                        };
                      });
                      setEditingExperience(null);
                      notifySaved(cmsT.educationTab.savedRole);
                    }}
                    className="space-y-4 rounded-2xl border border-[#111A32]/12 bg-white p-4"
                  >
                    <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div
                        dir="ltr"
                        className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                      >
                        <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                          {cmsT.common.enFieldBadge}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.en.cms.educationTab.roleTitle}
                            </label>
                            <input
                              type="text"
                              required
                              value={editingExperience.role}
                              onChange={(e) =>
                                setEditingExperience({ ...editingExperience, role: e.target.value })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.en.cms.educationTab.organization}
                            </label>
                            <input
                              type="text"
                              required
                              value={editingExperience.organization}
                              onChange={(e) =>
                                setEditingExperience({
                                  ...editingExperience,
                                  organization: e.target.value,
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.educationTab.contextPeriod}
                          </label>
                          <input
                            type="text"
                            value={editingExperience.contextLabel}
                            onChange={(e) =>
                              setEditingExperience({
                                ...editingExperience,
                                contextLabel: e.target.value,
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.en.cms.educationTab.description}
                          </label>
                          <textarea
                            rows={2}
                            value={editingExperience.description}
                            onChange={(e) =>
                              setEditingExperience({
                                ...editingExperience,
                                description: e.target.value,
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>

                      <div
                        dir="rtl"
                        className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                      >
                        <div className="text-xs font-bold text-[#9565E8]">
                          {cmsT.common.arFieldBadge}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.ar.cms.educationTab.roleTitle}
                            </label>
                            <input
                              type="text"
                              value={editingExperience.ar?.role ?? ''}
                              onChange={(e) =>
                                setEditingExperience({
                                  ...editingExperience,
                                  ar: { ...(editingExperience.ar ?? {}), role: e.target.value },
                                })
                              }
                              placeholder={localizeExperience(editingExperience, 'ar').role}
                              className={CMS_INPUT}
                            />
                          </div>
                          <div>
                            <label className={CMS_LABEL}>
                              {UI_COPY.ar.cms.educationTab.organization}
                            </label>
                            <input
                              type="text"
                              value={editingExperience.ar?.organization ?? ''}
                              onChange={(e) =>
                                setEditingExperience({
                                  ...editingExperience,
                                  ar: {
                                    ...(editingExperience.ar ?? {}),
                                    organization: e.target.value,
                                  },
                                })
                              }
                              className={CMS_INPUT}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.educationTab.contextPeriod}
                          </label>
                          <input
                            type="text"
                            value={editingExperience.ar?.contextLabel ?? ''}
                            onChange={(e) =>
                              setEditingExperience({
                                ...editingExperience,
                                ar: {
                                  ...(editingExperience.ar ?? {}),
                                  contextLabel: e.target.value,
                                },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                        <div>
                          <label className={CMS_LABEL}>
                            {UI_COPY.ar.cms.educationTab.description}
                          </label>
                          <textarea
                            rows={2}
                            value={editingExperience.ar?.description ?? ''}
                            onChange={(e) =>
                              setEditingExperience({
                                ...editingExperience,
                                ar: { ...(editingExperience.ar ?? {}), description: e.target.value },
                              })
                            }
                            className={CMS_INPUT}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingExperience(null)}
                        className="rounded-xl bg-[#F0EDFA] px-3 py-2 text-xs font-medium text-[#111A32]"
                      >
                        {cmsT.common.cancel}
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-[#111A32] px-4 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                      >
                        {cmsT.educationTab.saveRoleBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* BOOTCAMP & GALLERY TAB */}
          {activeTab === 'bootcamp' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateData((prev) => ({
                  ...prev,
                  bootcamp: bootcampDraft,
                }));
                notifySaved(cmsT.bootcampTab.saved);
              }}
              className="space-y-4"
            >
              <p className="text-xs text-[#202B4A]/70">{cmsT.common.bilingualHelper}</p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div
                  dir="ltr"
                  className="rounded-2xl border border-[#111A32]/12 bg-[#F8F8FC] p-4 space-y-3 text-left"
                >
                  <div className="text-xs font-bold uppercase tracking-wide text-[#9565E8]">
                    {cmsT.common.enFieldBadge}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={CMS_LABEL}>{UI_COPY.en.cms.bootcampTab.title}</label>
                      <input
                        type="text"
                        value={bootcampDraft.title}
                        onChange={(e) => setBootcampDraft({ ...bootcampDraft, title: e.target.value })}
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{UI_COPY.en.cms.bootcampTab.dates}</label>
                      <input
                        type="text"
                        value={bootcampDraft.dates}
                        onChange={(e) => setBootcampDraft({ ...bootcampDraft, dates: e.target.value })}
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{UI_COPY.en.cms.bootcampTab.projectTitle}</label>
                      <input
                        type="text"
                        value={bootcampDraft.projectTitle}
                        onChange={(e) =>
                          setBootcampDraft({ ...bootcampDraft, projectTitle: e.target.value })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>
                        {UI_COPY.en.cms.bootcampTab.hostAndPartners}
                      </label>
                      <input
                        type="text"
                        value={bootcampDraft.hostAndPartners}
                        onChange={(e) =>
                          setBootcampDraft({ ...bootcampDraft, hostAndPartners: e.target.value })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.bootcampTab.summary}</label>
                    <textarea
                      rows={3}
                      value={bootcampDraft.projectSummary}
                      onChange={(e) =>
                        setBootcampDraft({ ...bootcampDraft, projectSummary: e.target.value })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.en.cms.bootcampTab.disclaimer}</label>
                    <textarea
                      rows={2}
                      value={bootcampDraft.disclaimer}
                      onChange={(e) =>
                        setBootcampDraft({ ...bootcampDraft, disclaimer: e.target.value })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                </div>

                <div
                  dir="rtl"
                  className="rounded-2xl border border-[#9565E8]/25 bg-[#F0EDFA]/45 p-4 space-y-3 text-right"
                >
                  <div className="text-xs font-bold text-[#9565E8]">
                    {cmsT.common.arFieldBadge}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={CMS_LABEL}>{UI_COPY.ar.cms.bootcampTab.title}</label>
                      <input
                        type="text"
                        value={bootcampDraft.ar?.title ?? ''}
                        onChange={(e) =>
                          setBootcampDraft({
                            ...bootcampDraft,
                            ar: { ...(bootcampDraft.ar ?? {}), title: e.target.value },
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{UI_COPY.ar.cms.bootcampTab.dates}</label>
                      <input
                        type="text"
                        value={bootcampDraft.ar?.dates ?? ''}
                        onChange={(e) =>
                          setBootcampDraft({
                            ...bootcampDraft,
                            ar: { ...(bootcampDraft.ar ?? {}), dates: e.target.value },
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>{UI_COPY.ar.cms.bootcampTab.projectTitle}</label>
                      <input
                        type="text"
                        value={bootcampDraft.ar?.projectTitle ?? ''}
                        onChange={(e) =>
                          setBootcampDraft({
                            ...bootcampDraft,
                            ar: { ...(bootcampDraft.ar ?? {}), projectTitle: e.target.value },
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                    <div>
                      <label className={CMS_LABEL}>
                        {UI_COPY.ar.cms.bootcampTab.hostAndPartners}
                      </label>
                      <input
                        type="text"
                        value={bootcampDraft.ar?.hostAndPartners ?? ''}
                        onChange={(e) =>
                          setBootcampDraft({
                            ...bootcampDraft,
                            ar: { ...(bootcampDraft.ar ?? {}), hostAndPartners: e.target.value },
                          })
                        }
                        className={CMS_INPUT}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.bootcampTab.summary}</label>
                    <textarea
                      rows={3}
                      value={bootcampDraft.ar?.projectSummary ?? ''}
                      onChange={(e) =>
                        setBootcampDraft({
                          ...bootcampDraft,
                          ar: { ...(bootcampDraft.ar ?? {}), projectSummary: e.target.value },
                        })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                  <div>
                    <label className={CMS_LABEL}>{UI_COPY.ar.cms.bootcampTab.disclaimer}</label>
                    <textarea
                      rows={2}
                      value={bootcampDraft.ar?.disclaimer ?? ''}
                      onChange={(e) =>
                        setBootcampDraft({
                          ...bootcampDraft,
                          ar: { ...(bootcampDraft.ar ?? {}), disclaimer: e.target.value },
                        })
                      }
                      className={CMS_INPUT}
                    />
                  </div>
                </div>
              </div>

              {/* Bootcamp Photo Gallery Manager */}
              <div className="rounded-xl border border-[#111A32]/12 bg-[#F0EDFA]/45 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111A32]">
                    {cmsT.bootcampTab.galleryHeading} ({bootcampDraft.photos.length})
                  </span>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/35">
                    <Upload className="h-3.5 w-3.5" />
                    {cmsT.bootcampTab.uploadPhoto}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const url = await readFileAsDataUrl(f, 4);
                          setBootcampDraft({
                            ...bootcampDraft,
                            photos: [
                              ...bootcampDraft.photos,
                              {
                                id: `bc-photo-${Date.now()}`,
                                url,
                                caption: f.name,
                                captionAr: '',
                                kind: 'custom',
                              },
                            ],
                          });
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error ? err.message : cmsT.common.uploadFailed
                          );
                        }
                      }}
                    />
                  </label>
                </div>

                {bootcampDraft.photos.map((ph, idx) => (
                  <div key={ph.id} className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">
                    <input
                      type="text"
                      dir="ltr"
                      value={ph.caption}
                      onChange={(e) =>
                        setBootcampDraft({
                          ...bootcampDraft,
                          photos: bootcampDraft.photos.map((p, i) =>
                            i === idx ? { ...p, caption: e.target.value } : p
                          ),
                        })
                      }
                      placeholder="Caption (EN)"
                      className="sm:col-span-5 rounded-lg border border-[#111A32]/15 bg-white px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={ph.captionAr ?? ''}
                      onChange={(e) =>
                        setBootcampDraft({
                          ...bootcampDraft,
                          photos: bootcampDraft.photos.map((p, i) =>
                            i === idx ? { ...p, captionAr: e.target.value } : p
                          ),
                        })
                      }
                      placeholder="وصف الصورة (AR)"
                      className="sm:col-span-5 rounded-lg border border-[#9565E8]/30 bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBootcampDraft({
                          ...bootcampDraft,
                          photos: bootcampDraft.photos.filter((p) => p.id !== ph.id),
                        })
                      }
                      aria-label={cmsT.common.remove}
                      className="sm:col-span-1 justify-self-end rounded p-1.5 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Bootcamp Presentation PDF Upload */}
              <div className="rounded-xl border border-[#111A32]/12 bg-[#F0EDFA]/45 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#111A32]">
                    {cmsT.bootcampTab.deckHeading}
                  </span>
                  <p className="text-[11px] text-[#202B4A]/70">
                    {bootcampDraft.presentationPdfLabel || cmsT.bootcampTab.noDeck}
                  </p>
                </div>
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/35">
                  <Upload className="h-3.5 w-3.5" />
                  {cmsT.bootcampTab.replaceDeck}
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const url = await readFileAsDataUrl(f, 5);
                        let presentationPreviewUrl: string | undefined;
                        try {
                          presentationPreviewUrl = await renderPdfFirstPageToImage(f);
                        } catch {
                          presentationPreviewUrl = undefined;
                        }
                        setBootcampDraft({
                          ...bootcampDraft,
                          presentationPdfUrl: url,
                          presentationPdfLabel: f.name,
                          presentationPreviewUrl,
                        });
                      } catch (err) {
                        setErrorMsg(
                          err instanceof Error ? err.message : cmsT.common.uploadFailed
                        );
                      }
                    }}
                  />
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                >
                  {cmsT.bootcampTab.saveBtn}
                </button>
              </div>
            </form>
          )}

          {/* 8. LET'S CONNECT & CV TAB (No public email display) */}
          {activeTab === 'contact' && (
            <form onSubmit={saveContact} className="space-y-4">
              <div className="rounded-xl border border-[#111A32]/12 bg-[#F0EDFA]/55 p-4 text-xs text-[#202B4A]/85">
                {cmsT.contactTab.notice}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={CMS_LABEL}>{cmsT.contactTab.whatsappLabel}</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={contactDraft.whatsappPhone ?? ''}
                    onChange={(e) =>
                      setContactDraft({ ...contactDraft, whatsappPhone: e.target.value })
                    }
                    placeholder="+966570020288"
                    className={CMS_INPUT}
                  />
                  {getWhatsAppUrl(contactDraft.whatsappPhone) && (
                    <p dir="ltr" className="mt-1 text-[11px] text-[#9565E8] truncate">
                      {cmsT.contactTab.directLink} {getWhatsAppUrl(contactDraft.whatsappPhone)}
                    </p>
                  )}
                </div>

                <div>
                  <label className={CMS_LABEL}>{cmsT.contactTab.linkedinLabel}</label>
                  <input
                    type="url"
                    dir="ltr"
                    value={contactDraft.linkedin}
                    onChange={(e) => setContactDraft({ ...contactDraft, linkedin: e.target.value })}
                    placeholder="https://www.linkedin.com/in/..."
                    className={CMS_INPUT}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={CMS_LABEL}>{cmsT.contactTab.githubLabel}</label>
                  <input
                    type="url"
                    dir="ltr"
                    value={contactDraft.github}
                    onChange={(e) => setContactDraft({ ...contactDraft, github: e.target.value })}
                    placeholder="https://github.com/..."
                    className={CMS_INPUT}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#111A32]/12 bg-[#F0EDFA]/45 p-4 space-y-3">
                <div className="text-xs font-semibold text-[#111A32]">
                  {cmsT.contactTab.cvSectionTitle}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-white px-3 py-2 text-xs font-medium text-[#111A32] hover:border-[#9565E8]">
                    <Upload className="h-3.5 w-3.5" />
                    {cmsT.contactTab.uploadCv}
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const url = await readFileAsDataUrl(f, 5);
                          setContactDraft({
                            ...contactDraft,
                            cvUrl: '',
                            cvFileName: f.name,
                            cvDataUrl: url,
                            showCv: true,
                          });
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error ? err.message : cmsT.common.uploadFailed
                          );
                        }
                      }}
                    />
                  </label>

                  {contactDraft.cvDataUrl !== INITIAL_PORTFOLIO_DATA.contact.cvDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setContactDraft({
                          ...contactDraft,
                          cvUrl: INITIAL_PORTFOLIO_DATA.contact.cvUrl,
                          cvFileName: INITIAL_PORTFOLIO_DATA.contact.cvFileName,
                          cvDataUrl: INITIAL_PORTFOLIO_DATA.contact.cvDataUrl,
                          showCv: true,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#111A32]/15 bg-white px-3 py-2 text-xs font-medium text-[#111A32] hover:border-[#9565E8]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {cmsT.contactTab.restoreCv}
                    </button>
                  )}

                  {(() => {
                    const safeCvHref = sanitizeMediaOrDownloadUrl(
                      contactDraft.cvDataUrl || contactDraft.cvUrl
                    );
                    if (!safeCvHref) return null;
                    return (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs text-[#9565E8] font-medium">
                          {cmsT.contactTab.activeCv} {contactDraft.cvFileName || 'CV.pdf'}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await downloadVerifiedPdf(
                                safeCvHref,
                                contactDraft.cvFileName || 'Maryam_Khalid_Hawwash_CV 2.pdf'
                              );
                            } catch (err) {
                              setErrorMsg(
                                err instanceof Error ? err.message : UI_COPY[lang].hero.downloadError
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#111A32] hover:text-[#9565E8] hover:underline"
                        >
                          <Download className="h-3 w-3" />
                          {cmsT.common.download}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setContactDraft({
                              ...contactDraft,
                              cvUrl: '',
                              cvFileName: '',
                              cvDataUrl: '',
                              showCv: false,
                            })
                          }
                          className="text-xs font-medium text-rose-700 hover:underline"
                        >
                          {cmsT.common.remove}
                        </button>
                      </div>
                    );
                  })()}
                </div>

                <label className="flex items-center gap-2.5 text-xs font-medium text-[#111A32] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(contactDraft.showCv)}
                    disabled={!contactDraft.cvDataUrl && !contactDraft.cvUrl}
                    onChange={(e) =>
                      setContactDraft({ ...contactDraft, showCv: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-[#9565E8]"
                  />
                  <span>{cmsT.contactTab.showCvToggle}</span>
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-[#111A32] px-5 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                >
                  {cmsT.contactTab.saveBtn}
                </button>
              </div>
            </form>
          )}

          {/* 9. BACKUP & STORAGE TAB */}
          {activeTab === 'storage' && (() => {
            const capabilities = describeStorageCapabilities(serverAuthAvailable);
            return (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#111A32]/12 bg-white p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Database className="h-5 w-5 text-[#9565E8] mt-0.5 shrink-0" />
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111A32]">
                          {cmsT.storageInfo.heading}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#202B4A]/75">
                          {capabilities.isSharedAcrossVisitors
                            ? cmsT.storageInfo.body
                            : cmsT.storageInfo.bodyLocal}
                        </p>
                      </div>
                    </div>
                    {!capabilities.isSharedAcrossVisitors && (
                      <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                        {cmsT.storageInfo.localModeBadge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => exportPortfolioJson(data)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#111A32] px-4 py-2 text-xs font-medium text-white hover:bg-[#9565E8] transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {cmsT.storageInfo.exportJson}
                    </button>

                    <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-[#111A32]/15 bg-[#F0EDFA] px-4 py-2 text-xs font-medium text-[#111A32] hover:bg-[#D8C8FA]/40">
                      <Upload className="h-3.5 w-3.5" />
                      {cmsT.storageInfo.importJson}
                      <input
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={handleImportJson}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          title: cmsT.storageInfo.resetTitle,
                          message: cmsT.storageInfo.resetMessage,
                          onConfirm: () => {
                            onResetAll();
                            setConfirmState(null);
                            notifySaved(cmsT.storageInfo.resetDone);
                          },
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {cmsT.storageInfo.resetDefaults}
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#111A32]/12 bg-[#F0EDFA]/55 p-5 space-y-2 text-xs sm:text-sm text-[#202B4A]/85">
                  <h4 className="font-display font-bold text-[#111A32]">
                    {capabilities.isSharedAcrossVisitors
                      ? cmsT.storageInfo.deployTitle
                      : cmsT.storageInfo.deployTitleLocal}
                  </h4>
                  <p className="leading-relaxed">
                    {capabilities.isSharedAcrossVisitors
                      ? cmsT.storageInfo.deployBody
                      : cmsT.storageInfo.deployBodyLocal}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#38C9C3]/35 bg-[#38C9C3]/8 p-5 space-y-2 text-xs sm:text-sm text-[#202B4A]/85">
                  <h4 className="font-display font-bold text-[#111A32]">
                    {cmsT.storageInfo.cloudReadyTitle}
                  </h4>
                  <p className="leading-relaxed">{cmsT.storageInfo.cloudReadyBody}</p>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};
