import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Search,
  X,
} from 'lucide-react';
import {
  AchievementItem,
  LibraryEntry,
  ProjectItem,
  SkillNode,
} from '../types/portfolio';
import { DocumentPreviewImage } from './DocumentPreviewImage';
import { ImageLightbox, LightboxPayload } from './ImageLightbox';
import { isPdfSource } from '../lib/pdfPreview';
import { sanitizeExternalUrl, sanitizeMediaOrDownloadUrl } from '../lib/urlSafety';
import { downloadSafeFile } from '../lib/cvDownload';
import {
  localizeLibraryEntry,
  localizeLibraryType,
  localizeProject,
  localizeSkill,
  UI_COPY,
  useLanguage,
} from '../lib/i18n';

interface LearningLibrarySectionProps {
  entries: LibraryEntry[];
  achievements: AchievementItem[];
  projects: ProjectItem[];
  skills?: SkillNode[];
  onOpenProject: (projectId: string) => void;
  embedded?: boolean;
}

type LearningBucketId =
  | 'All'
  | 'Notes'
  | 'Courses'
  | 'Code & Resources'
  | 'Personal Observation';

const BUCKET_IDS: LearningBucketId[] = [
  'All',
  'Notes',
  'Courses',
  'Code & Resources',
  'Personal Observation',
];

export const LearningLibrarySection: React.FC<LearningLibrarySectionProps> = ({
  entries,
  projects,
  skills = [],
  onOpenProject,
  embedded = false,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].portfolio;

  const [query, setQuery] = useState('');
  const [activeBucket, setActiveBucket] = useState<LearningBucketId>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [resolvedPreviews, setResolvedPreviews] = useState<Record<string, string>>({});

  const items = useMemo(() => {
    return entries
      .filter((e) => !e.hidden)
      .map((raw) => {
        let bucket: LearningBucketId = 'Notes';
        if (raw.type === 'Course Summary') bucket = 'Courses';
        else if (raw.type === 'Personal Observation') bucket = 'Personal Observation';
        else if (
          raw.type === 'Code Snippet' ||
          raw.type === 'PDF Resource' ||
          raw.type === 'Learning Link'
        ) {
          bucket = 'Code & Resources';
        }
        return {
          raw,
          localized: localizeLibraryEntry(raw, lang),
          bucket,
        };
      });
  }, [entries, lang]);

  const bucketCounts = useMemo(() => {
    const counts: Record<LearningBucketId, number> = {
      All: items.length,
      Notes: 0,
      Courses: 0,
      'Code & Resources': 0,
      'Personal Observation': 0,
    };
    items.forEach((item) => {
      counts[item.bucket] += 1;
    });
    return counts;
  }, [items]);

  const subjects = useMemo(() => {
    const map = new Map<string, string>();
    items.forEach((item) => {
      if (item.raw.subject) {
        map.set(item.raw.subject, item.localized.subject);
      }
    });
    return Array.from(map.entries());
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(({ raw, localized, bucket }) => {
      if (activeBucket !== 'All' && bucket !== activeBucket) {
        return false;
      }
      if (selectedSubject !== 'All' && raw.subject !== selectedSubject) {
        return false;
      }
      if (!q) return true;
      const hay = [
        raw.title,
        localized.title,
        raw.subject,
        localized.subject,
        raw.technology,
        localized.technology,
        localized.summary,
        localized.course,
        raw.ar?.title ?? '',
        raw.ar?.subject ?? '',
        raw.ar?.technology ?? '',
        raw.ar?.summary ?? '',
        raw.ar?.course ?? '',
        raw.codeSnippet ?? '',
        ...raw.tags,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, activeBucket, selectedSubject, query]);

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // ignore
    }
  };

  const hasVisualAttachment = (item: LibraryEntry) => {
    if (item.previewImageUrl) return true;
    if (!item.attachmentDataUrl) return false;
    return (
      isPdfSource(item.attachmentDataUrl, item.attachmentName) ||
      item.attachmentDataUrl.startsWith('data:image/') ||
      /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(item.attachmentDataUrl)
    );
  };

  const getMatchingSkills = (raw: LibraryEntry): SkillNode[] => {
    const tech = (raw.technology ?? '').toLowerCase();
    const subj = raw.subject.toLowerCase();
    return skills
      .filter((sk) => {
        const skName = sk.name.toLowerCase();
        const tools = (sk.tools ?? []).map((tool) => tool.toLowerCase());
        return (
          (tech && (skName === tech || tools.includes(tech))) ||
          skName.includes(subj) ||
          subj.includes(skName)
        );
      })
      .map((sk) => localizeSkill(sk, lang));
  };

  const content = (
    <>
      {/* Clean Filter Strip + Search */}
      <div className="mt-7 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {BUCKET_IDS.map((id) => {
            const active = activeBucket === id;
            const label = t.allLearningBuckets[id];
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveBucket(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#111A32] text-[#FFFFFF]'
                    : 'text-[#202B4A]/75 hover:text-[#111A32] hover:bg-[#F0EDFA]'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-[#38C9C3]' : 'text-[#202B4A]/45'
                  }`}
                >
                  {bucketCounts[id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9565E8]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchLearningPlaceholder}
              aria-label={t.searchLearningPlaceholder}
              className="w-full rounded-xl border border-[#111A32]/12 bg-[#FFFFFF] ps-10 pe-9 py-2.5 text-sm text-[#111A32] placeholder:text-[#202B4A]/45 focus:border-[#9565E8] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.reset}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#202B4A]/60 hover:text-[#111A32]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              aria-label={t.allSubjects}
              className="w-full rounded-xl border border-[#111A32]/12 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#111A32] focus:border-[#9565E8] focus:outline-none"
            >
              <option value="All">{t.allSubjects}</option>
              {subjects.map(([rawSubj, locSubj]) => (
                <option key={rawSubj} value={rawSubj}>
                  {locSubj}
                </option>
              ))}
            </select>
            {(query || activeBucket !== 'All' || selectedSubject !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveBucket('All');
                  setSelectedSubject('All');
                }}
                className="shrink-0 text-xs font-semibold text-[#9565E8] hover:underline whitespace-nowrap"
              >
                {t.reset}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Editorial Resource Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 py-12 text-center">
          <BookOpen className="mx-auto h-7 w-7 text-[#9565E8]/60 mb-2" />
          <p className="text-sm font-medium text-[#111A32]">{t.noLearningResults}</p>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(({ raw, localized }) => {
            const isOpen = expandedId === raw.id;
            const relatedProjRaw = projects.find((p) => p.id === raw.relatedProjectId);
            const relatedProject = relatedProjRaw
              ? localizeProject(relatedProjRaw, lang)
              : undefined;
            const matchedSkills = getMatchingSkills(raw);
            const showVisual = hasVisualAttachment(raw);
            const isPdf = isPdfSource(raw.attachmentDataUrl, raw.attachmentName);
            const safeDownloadUrl = sanitizeMediaOrDownloadUrl(raw.attachmentDataUrl);
            const safeExternalUrl = sanitizeExternalUrl(raw.externalUrl);
            const previewUrl =
              resolvedPreviews[raw.id] ??
              raw.previewImageUrl ??
              (!isPdf ? safeDownloadUrl || undefined : undefined);
            const typeDisplay = localizeLibraryType(raw.type, lang);

            const hasDetails = Boolean(
              raw.codeSnippet ||
                safeDownloadUrl ||
                safeExternalUrl ||
                localized.course ||
                localized.summary.length > 95 ||
                relatedProject ||
                matchedSkills.length > 0
            );

            return (
              <article
                key={raw.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#111A32]/10 bg-[#FFFFFF] hover:border-[#9565E8]/55 transition-colors"
              >
                {showVisual && safeDownloadUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!previewUrl) return;
                      setLightbox({
                        title: localized.title,
                        subtitle: `${typeDisplay} · ${localized.subject}`,
                        imageUrl: previewUrl,
                        downloadUrl: safeDownloadUrl,
                        downloadName: raw.attachmentName || 'resource',
                        externalUrl: safeExternalUrl || undefined,
                      });
                    }}
                    className="group aspect-[16/10] w-full overflow-hidden border-b border-[#111A32]/8 bg-[#FFFFFF] p-2.5 focus:outline-none"
                  >
                    <DocumentPreviewImage
                      src={raw.attachmentDataUrl}
                      previewImageUrl={raw.previewImageUrl}
                      fileName={raw.attachmentName}
                      alt={localized.title}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      onResolvedImage={(url) =>
                        setResolvedPreviews((prev) =>
                          prev[raw.id] === url ? prev : { ...prev, [raw.id]: url }
                        )
                      }
                    />
                  </button>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#202B4A]/70">
                      <span className="font-semibold text-[#9565E8]">{typeDisplay}</span>
                      <span aria-hidden="true">·</span>
                      <span>{localized.subject}</span>
                      {localized.technology && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#38C9C3] font-semibold">
                            {localized.technology}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold text-[#111A32]">
                      {localized.title}
                    </h3>

                    <p
                      className={`mt-2 text-sm leading-relaxed text-[#202B4A]/78 ${
                        isOpen ? '' : 'line-clamp-2'
                      }`}
                    >
                      {localized.summary}
                    </p>
                  </div>

                  {hasDetails && (
                    <div className="mt-4 pt-3.5 border-t border-[#111A32]/8">
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : raw.id)}
                          aria-expanded={isOpen}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#111A32] hover:text-[#9565E8] transition-colors"
                        >
                          <span>{isOpen ? t.hideDetails : t.expandDetails}</span>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5 text-[#9565E8]" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-[#9565E8]" />
                          )}
                        </button>

                        {relatedProject && (
                          <button
                            type="button"
                            onClick={() => onOpenProject(relatedProject.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#202B4A]/75 hover:text-[#9565E8] truncate"
                          >
                            <span className="truncate">{relatedProject.title}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#9565E8] rtl:-scale-x-100" />
                          </button>
                        )}
                      </div>

                      {isOpen && (
                        <div className="mt-4 space-y-3">
                          {(localized.course || localized.date) && (
                            <div className="flex flex-wrap gap-2 text-xs text-[#202B4A]/70">
                              {localized.course && <span>{localized.course}</span>}
                              {localized.course && localized.date && (
                                <span aria-hidden="true">·</span>
                              )}
                              {localized.date && <span>{localized.date}</span>}
                            </div>
                          )}

                          {matchedSkills.length > 0 && (
                            <div className="text-xs text-[#202B4A]/75">
                              <span className="font-semibold text-[#111A32]">
                                {t.relatedCapabilities}:{' '}
                              </span>
                              {matchedSkills.map((sk) => sk.name).join(' · ')}
                            </div>
                          )}

                          {raw.codeSnippet && (
                            <div
                              dir="ltr"
                              className="overflow-hidden rounded-xl border border-[#111A32]/15 bg-[#111A32] text-[#FFFFFF] text-left"
                            >
                              <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 text-xs text-[#D8C8FA]">
                                <span className="font-mono">{raw.codeLanguage || 'code'}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyCode(raw.id, raw.codeSnippet ?? '')
                                  }
                                  className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] hover:bg-white/10 transition-colors"
                                >
                                  {copiedId === raw.id ? (
                                    <>
                                      <Check className="h-3 w-3 text-[#38C9C3]" />
                                      {t.copied}
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      {t.copy}
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="overflow-x-auto p-3.5 text-xs leading-relaxed font-mono">
                                <code>{raw.codeSnippet}</code>
                              </pre>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-4 text-xs">
                            {previewUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setLightbox({
                                    title: localized.title,
                                    subtitle: `${typeDisplay} · ${localized.subject}`,
                                    imageUrl: previewUrl,
                                    downloadUrl: safeDownloadUrl || undefined,
                                    downloadName: raw.attachmentName || 'resource',
                                    externalUrl: safeExternalUrl || undefined,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 font-semibold text-[#111A32] hover:text-[#9565E8]"
                              >
                                <Eye className="h-3.5 w-3.5 text-[#9565E8]" />
                                <span>{t.viewLarger}</span>
                              </button>
                            )}

                            {safeDownloadUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  void downloadSafeFile(
                                    safeDownloadUrl,
                                    raw.attachmentName || 'mkh-resource'
                                  )
                                }
                                className="inline-flex items-center gap-1.5 font-medium text-[#202B4A]/78 hover:text-[#111A32]"
                              >
                                <Download className="h-3.5 w-3.5 text-[#38C9C3]" />
                                <span>{raw.attachmentName || t.downloadFile}</span>
                              </button>
                            )}

                            {safeExternalUrl && (
                              <a
                                href={safeExternalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-[#202B4A]/78 hover:text-[#111A32]"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-[#62BDEB]" />
                                <span>{t.openLink}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );

  if (embedded) {
    return (
      <>
        {content}
        <ImageLightbox item={lightbox} onClose={() => setLightbox(null)} />
      </>
    );
  }

  return (
    <section
      id="library"
      className="border-b border-[#111A32]/8 bg-[#F8F8FC] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">{content}</div>
      <ImageLightbox item={lightbox} onClose={() => setLightbox(null)} />
    </section>
  );
};
