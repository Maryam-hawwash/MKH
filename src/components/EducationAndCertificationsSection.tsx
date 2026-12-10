import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Eye, Search, X } from 'lucide-react';
import {
  AchievementItem,
  BootcampInfo,
  EducationItem,
  ExperienceItem,
} from '../types/portfolio';
import { DocumentPreviewImage } from './DocumentPreviewImage';
import { ImageLightbox, LightboxPayload } from './ImageLightbox';
import { SafeImage } from './SafeImage';
import { isPdfSource } from '../lib/pdfPreview';
import { sanitizeExternalUrl, sanitizeMediaOrDownloadUrl } from '../lib/urlSafety';
import {
  localizeAchievement,
  localizeBootcamp,
  localizeEducation,
  localizeExperience,
  UI_COPY,
  useLanguage,
} from '../lib/i18n';

interface EducationAndCertificationsSectionProps {
  education: EducationItem[];
  experience: ExperienceItem[];
  bootcamp: BootcampInfo;
  achievements: AchievementItem[];
  viewMode?: 'all' | 'education' | 'certificates' | 'experience';
  embedded?: boolean;
}

type CertFilterId = 'all' | 'Certificate' | 'Learning Achievement';

export const EducationAndCertificationsSection: React.FC<
  EducationAndCertificationsSectionProps
> = ({
  education: rawEducation,
  experience: rawExperience,
  bootcamp: rawBootcamp,
  achievements: rawAchievements,
  viewMode = 'all',
  embedded = false,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].portfolio;

  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [resolvedMap, setResolvedMap] = useState<Record<string, string>>({});
  const [certFilter, setCertFilter] = useState<CertFilterId>('all');
  const [certQuery, setCertQuery] = useState('');

  const education = useMemo(
    () => rawEducation.map((e) => localizeEducation(e, lang)),
    [rawEducation, lang]
  );
  const experience = useMemo(
    () => rawExperience.map((e) => localizeExperience(e, lang)),
    [rawExperience, lang]
  );
  const bootcamp = useMemo(() => localizeBootcamp(rawBootcamp, lang), [rawBootcamp, lang]);

  const validCertificates = useMemo(
    () =>
      rawAchievements
        .filter(
          (a) =>
            !a.isPlaceholder &&
            !a.hidden &&
            Boolean(a.previewImageUrl || a.attachmentDataUrl)
        )
        .map((a) => ({
          raw: a,
          localized: localizeAchievement(a, lang),
        })),
    [rawAchievements, lang]
  );

  const filteredCertificates = useMemo(() => {
    const q = certQuery.trim().toLowerCase();
    return validCertificates.filter(({ raw, localized }) => {
      if (certFilter !== 'all' && raw.category !== certFilter) return false;
      if (!q) return true;
      const hay = [
        localized.title,
        localized.issuerOrContext,
        localized.dateLabel,
        localized.description,
        raw.title,
        raw.issuerOrContext,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [validCertificates, certFilter, certQuery]);

  const registerResolved = (key: string, url: string) => {
    setResolvedMap((prev) => (prev[key] === url ? prev : { ...prev, [key]: url }));
  };

  const showEducation = viewMode === 'all' || viewMode === 'education';
  const showCertificates = viewMode === 'all' || viewMode === 'certificates';
  const showExperience = viewMode === 'all' || viewMode === 'experience';

  const certTabs: Array<{ id: CertFilterId; label: string }> = [
    { id: 'all', label: t.certFilters.all },
    { id: 'Certificate', label: t.certFilters.certificates },
    { id: 'Learning Achievement', label: t.certFilters.achievements },
  ];

  const innerContent = (
    <div className="mt-8 space-y-14">
      {/* EDUCATION — Open Editorial Rows */}
      {showEducation && (
        <div className="space-y-2">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#111A32] pb-2">
            {t.academicEducation}
          </h3>

          <div className="divide-y divide-[#111A32]/10 border-t border-[#111A32]/10">
            {education.map((edu) => {
              const resolvedCert = resolvedMap[`edu-${edu.id}`] ?? edu.certificateUrl;

              return (
                <article
                  key={edu.id}
                  className="py-7 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center"
                >
                  <div className={edu.certificateUrl ? 'md:col-span-7 space-y-2.5' : 'md:col-span-12 space-y-2.5'}>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#202B4A]/70">
                      <span className="font-semibold text-[#9565E8]">{edu.institution}</span>
                      <span aria-hidden="true">·</span>
                      <span>{edu.statusOrDate}</span>
                      {edu.gradeOrGpa && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#111A32] tabular-nums">
                            {edu.gradeOrGpa}
                          </span>
                        </>
                      )}
                    </div>

                    <h4 className="font-display text-xl sm:text-2xl font-semibold text-[#111A32]">
                      {edu.degree}
                    </h4>

                    {edu.departmentOrField && (
                      <div className="text-xs font-medium text-[#202B4A]/65">
                        {edu.departmentOrField}
                      </div>
                    )}

                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#202B4A]/80 max-w-2xl">
                      {edu.description}
                    </p>

                    {edu.certificateUrl && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              title: edu.degree,
                              subtitle: `${edu.institution} · ${edu.statusOrDate}`,
                              imageUrl: resolvedCert!,
                              originalUrl: edu.originalUrl,
                              downloadName: `${edu.id}.png`,
                            })
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111A32] hover:text-[#9565E8] transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#38C9C3]" />
                          <span>{t.inspectCertificate}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {edu.certificateUrl && (
                    <div className="md:col-span-5">
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            title: edu.degree,
                            subtitle: `${edu.institution} · ${edu.statusOrDate}`,
                            imageUrl: resolvedCert!,
                            originalUrl: edu.originalUrl,
                            downloadName: `${edu.id}.png`,
                          })
                        }
                        aria-label={`${t.inspectCertificate}: ${edu.degree}`}
                        className="group block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#111A32]/10 bg-[#FFFFFF] p-3 focus:outline-none hover:border-[#9565E8]/60 hover:shadow-sm transition-all"
                      >
                        <DocumentPreviewImage
                          src={edu.certificateUrl}
                          cropHint={edu.certificateCropHint}
                          alt={edu.degree}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                          onResolvedImage={(url) => registerResolved(`edu-${edu.id}`, url)}
                        />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* CERTIFICATES */}
      {showCertificates && validCertificates.length > 0 && (
        <div
          className={`space-y-7 ${
            viewMode === 'all' ? 'pt-10 border-t border-[#111A32]/10' : ''
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#111A32]">
              {t.certificatesGallery}{' '}
              <span className="font-mono text-base text-[#9565E8] tabular-nums">
                ({filteredCertificates.length})
              </span>
            </h3>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9565E8]" />
                <input
                  type="text"
                  value={certQuery}
                  onChange={(e) => setCertQuery(e.target.value)}
                  placeholder={t.searchCertificatesPlaceholder}
                  aria-label={t.searchCertificatesPlaceholder}
                  className="w-full rounded-xl border border-[#111A32]/12 bg-[#FFFFFF] ps-9 pe-8 py-2 text-xs text-[#111A32] placeholder:text-[#202B4A]/45 focus:border-[#9565E8] focus:outline-none"
                />
                {certQuery && (
                  <button
                    type="button"
                    onClick={() => setCertQuery('')}
                    aria-label={t.reset}
                    className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#202B4A]/60 hover:text-[#111A32]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="tablist">
                {certTabs.map((tab) => {
                  const active = certFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCertFilter(tab.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#111A32] text-[#FFFFFF]'
                          : 'text-[#202B4A]/75 hover:text-[#111A32] hover:bg-[#F0EDFA]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredCertificates.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#202B4A]/75">
              {t.noCertResults}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredCertificates.map(({ raw, localized }, idx) => {
                const isPdf =
                  raw.previewType === 'pdf' ||
                  isPdfSource(raw.attachmentDataUrl, raw.attachmentName);
                const safeCredentialUrl = sanitizeExternalUrl(raw.credentialUrl);
                const safeAttachmentUrl = sanitizeMediaOrDownloadUrl(raw.attachmentDataUrl);
                const lightboxImageUrl =
                  resolvedMap[`cert-${raw.id}`] ??
                  raw.previewImageUrl ??
                  (!isPdf ? safeAttachmentUrl || undefined : undefined);

                return (
                  <motion.article
                    key={raw.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.25, delay: idx * 0.03 }}
                    className="group flex flex-col justify-between rounded-2xl border border-[#111A32]/10 bg-[#FFFFFF] p-4 transition-all duration-300 hover:border-[#9565E8]/45 hover:shadow-md"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#111A32]/8 bg-[#FFFFFF]">
                        <button
                          type="button"
                          onClick={() => {
                            if (!lightboxImageUrl) return;
                            setLightbox({
                              title: localized.title,
                              subtitle: `${localized.issuerOrContext} · ${localized.dateLabel}`,
                              imageUrl: lightboxImageUrl,
                              originalUrl: raw.originalUrl,
                              downloadUrl: isPdf ? safeAttachmentUrl || undefined : undefined,
                              downloadName: raw.attachmentName || `${raw.id}.png`,
                              externalUrl: safeCredentialUrl || undefined,
                            });
                          }}
                          aria-label={`${t.inspectCertificate}: ${localized.title}`}
                          className="block h-full w-full p-3 focus:outline-none"
                        >
                          <DocumentPreviewImage
                            src={raw.attachmentDataUrl}
                            previewImageUrl={raw.previewImageUrl}
                            fileName={raw.attachmentName}
                            previewType={raw.previewType}
                            cropHint={raw.cropHint}
                            alt={localized.title}
                            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                            onResolvedImage={(url) => registerResolved(`cert-${raw.id}`, url)}
                          />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#202B4A]/70">
                        <span className="font-semibold text-[#9565E8]">
                          {localized.issuerOrContext}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{localized.dateLabel}</span>
                      </div>

                      <h4 className="mt-1.5 font-display text-base sm:text-lg font-semibold text-[#111A32] leading-snug">
                        {localized.title}
                      </h4>

                      {localized.hoursOrGrade && (
                        <p className="mt-1 text-xs font-medium text-[#289690]">
                          {localized.hoursOrGrade}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#111A32]/10 flex items-center justify-between gap-2 text-xs">
                      {lightboxImageUrl ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              title: localized.title,
                              subtitle: `${localized.issuerOrContext} · ${localized.dateLabel}`,
                              imageUrl: lightboxImageUrl,
                              originalUrl: raw.originalUrl,
                              downloadUrl: isPdf ? safeAttachmentUrl || undefined : undefined,
                              downloadName: raw.attachmentName || `${raw.id}.png`,
                              externalUrl: safeCredentialUrl || undefined,
                            })
                          }
                          className="inline-flex items-center gap-1.5 font-semibold text-[#111A32] hover:text-[#9565E8] transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#9565E8]" />
                          <span>{t.viewLarger}</span>
                        </button>
                      ) : (
                        <span className="text-[#202B4A]/55">{t.renderingPreview}</span>
                      )}

                      {safeCredentialUrl && (
                        <a
                          href={safeCredentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#202B4A]/75 hover:text-[#111A32] transition-colors"
                        >
                          <span>{t.verify}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#38C9C3]" />
                        </a>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* EXPERIENCE & TEAM 4 COLLABORATIVE BOOTCAMP */}
      {showExperience && (
        <div
          className={`space-y-10 ${
            viewMode === 'all' ? 'pt-10 border-t border-[#111A32]/10' : ''
          }`}
        >
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#111A32] pb-4">
              {t.practicalExperience}
            </h3>

            <div className="divide-y divide-[#111A32]/10 border-t border-[#111A32]/10">
              {experience.map((exp) => (
                <div
                  key={exp.id}
                  className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-start"
                >
                  <div className="md:col-span-4 space-y-0.5">
                    <div className="text-xs font-semibold text-[#9565E8]">
                      {exp.contextLabel}
                    </div>
                    <div className="text-sm font-medium text-[#202B4A]/75">
                      {exp.organization}
                    </div>
                  </div>
                  <div className="md:col-span-8 space-y-1.5 max-w-2xl">
                    <h4 className="font-display text-base sm:text-lg font-semibold text-[#111A32]">
                      {exp.role}
                    </h4>
                    <p className="text-sm leading-relaxed text-[#202B4A]/80">
                      {exp.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Collaborative Sustainability Innovation Bootcamp — Team 4 SPPM */}
          <div className="rounded-2xl border border-[#D8C8FA]/80 bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#111A32]/10 pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#202B4A]/70">
                <span className="font-semibold text-[#38C9C3]">{t.teamCollaboration}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#111A32]">{bootcamp.title}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{bootcamp.dates}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#9565E8]">{bootcamp.teamName}</span>
              </div>

              <h4 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-[#111A32]">
                {bootcamp.projectTitle}
              </h4>

              <p className="mt-1 text-xs text-[#202B4A]/65">{bootcamp.hostAndPartners}</p>

              <p className="mt-3 text-sm leading-relaxed text-[#202B4A]/82 max-w-3xl">
                {bootcamp.projectSummary}
              </p>

              <p className="mt-2.5 text-xs text-[#202B4A]/70">
                <span className="font-semibold text-[#111A32]">{bootcamp.teamName}: </span>
                {bootcamp.teamMembers.join(' · ')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bootcamp.photos.map((photo) => {
                const isCertPhoto = photo.kind === 'certificate';
                return (
                  <figure key={photo.id} className="group flex flex-col">
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          title: bootcamp.title,
                          subtitle: photo.caption,
                          imageUrl: photo.url,
                          originalUrl: photo.originalUrl,
                          downloadName: `${photo.id}.png`,
                        })
                      }
                      className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#111A32]/10 focus:outline-none ${
                        isCertPhoto ? 'bg-[#FFFFFF] p-2.5' : 'bg-[#F0EDFA]/60'
                      }`}
                    >
                      <SafeImage
                        src={photo.url}
                        alt={photo.caption}
                        className={`h-full w-full transition-transform duration-300 ${
                          isCertPhoto
                            ? 'object-contain group-hover:scale-[1.02]'
                            : 'object-cover object-center group-hover:scale-[1.03]'
                        }`}
                        fallbackTitle={bootcamp.title}
                        aspectClass="aspect-[4/3]"
                      />
                    </button>
                    <figcaption className="mt-2.5 text-xs text-[#202B4A]/80 leading-snug">
                      {photo.caption}
                    </figcaption>
                  </figure>
                );
              })}

              {bootcamp.presentationPdfUrl && (
                <figure className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => {
                      const resolvedDeck =
                        resolvedMap['bootcamp-deck'] ?? bootcamp.presentationPreviewUrl;
                      if (!resolvedDeck) return;
                      setLightbox({
                        title: bootcamp.projectTitle,
                        subtitle: `${bootcamp.title} · ${bootcamp.teamName}`,
                        imageUrl: resolvedDeck,
                        downloadUrl:
                          sanitizeMediaOrDownloadUrl(bootcamp.presentationPdfUrl) || undefined,
                        downloadName: 'Team4-SPPM-Presentation.pdf',
                      });
                    }}
                    className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#111A32]/10 bg-[#FFFFFF] p-2 focus:outline-none"
                  >
                    <DocumentPreviewImage
                      src={bootcamp.presentationPdfUrl}
                      previewImageUrl={bootcamp.presentationPreviewUrl}
                      previewType="pdf"
                      alt={bootcamp.projectTitle}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      onResolvedImage={(url) => registerResolved('bootcamp-deck', url)}
                    />
                  </button>
                  <figcaption className="mt-2.5 flex items-center justify-between gap-2 text-xs text-[#202B4A]/80">
                    <span className="truncate">
                      {bootcamp.presentationPdfLabel || bootcamp.projectTitle}
                    </span>
                    <Eye className="h-3.5 w-3.5 shrink-0 text-[#9565E8]" />
                  </figcaption>
                </figure>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#202B4A]/68 pt-2 border-t border-[#111A32]/8">
              {bootcamp.disclaimer}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return (
      <>
        {innerContent}
        <ImageLightbox item={lightbox} onClose={() => setLightbox(null)} />
      </>
    );
  }

  return (
    <section
      id="education-certifications"
      className="border-b border-[#111A32]/8 bg-[#F0EDFA]/65 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">{innerContent}</div>
      <ImageLightbox item={lightbox} onClose={() => setLightbox(null)} />
    </section>
  );
};
