import { INITIAL_PORTFOLIO_DATA } from '../data/initialPortfolio';
import { getAdminToken } from './adminAuth';
import {
  AchievementItem,
  BootcampInfo,
  ContactLinks,
  EducationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
  SkillCategory,
  SkillNode,
} from '../types/portfolio';

const DB_NAME = 'mkh_portfolio_db';
const DB_VERSION = 1;
const STORE_NAME = 'portfolio_state';
const RECORD_KEY = 'mkh_primary';
const LS_FALLBACK_KEY = 'mkh_portfolio_backup_v1';
const CURRENT_DATA_VERSION = 10;

const OLD_ABOUT_INTRO_V1 =
  'MKH. is my personal creative technology studio and living archive — a space designed to connect continuous learning with practical system building. Across Data Science, Artificial Intelligence, Python, Business Intelligence, Cloud Computing, and Digital Solutions, I document what I study alongside real systems like AL BAWANI Accommodation & Property Management, BEYYIN, DARREM, and RASU. You can edit this biography anytime in Studio CMS and upload your portrait.';

const OLD_ABOUT_INTRO_V4 =
  'I explore Data Science, Artificial Intelligence, and Technology, transforming knowledge into practical ideas and digital solutions.';

const OLD_ABOUT_INTRO_V6 =
  "I'm interested in how technology can turn ideas and information into practical solutions. My journey started with Human Resources Management and gradually grew toward Artificial Intelligence, Data Science, and digital technologies. I enjoy learning, exploring new tools, solving problems, and building ideas into meaningful projects.";

const OLD_V7_SEED_JOURNEY_IDS = new Set([
  'j-aol-grad',
  'j-bluesky-hr',
  'j-cehrm',
  'j-sdaia',
  'j-nita-albawani',
  'j-codesignal',
  'j-bootcamp',
  'j-creations',
]);

const LEGACY_CATEGORY_MAP: Record<string, SkillCategory> = {
  'Programming & Data': 'Programming & Data Processing',
  'Artificial Intelligence': 'Artificial Intelligence',
  'Data & Visualization': 'Data & Analytics',
  'Cloud & Technology': 'Digital Solutions & Automation',
  Automation: 'Digital Solutions & Automation',
  'Data & Analytics': 'Data & Analytics',
  'Programming & Data Processing': 'Programming & Data Processing',
  'Digital Solutions & Automation': 'Digital Solutions & Automation',
  'Innovation & Problem Solving': 'Innovation & Problem Solving',
};

const LEGACY_V3_SKILL_IDS = new Set([
  'cap-data-analysis',
  'cap-reconciliation',
  'cap-bi-modeling',
  'cap-ai-workflows',
  'cap-spatial-opt',
  'cap-predictive',
  'cap-python-processing',
  'cap-sql-modeling',
  'cap-workflow-automation',
  'cap-web-engineering',
  'cap-systems-framing',
  'cap-product-design',
  'sk-pandas',
  'sk-numpy',
  'sk-predictive',
  'sk-ocr',
  'sk-powerbi',
  'sk-streamlit',
  'sk-dataviz',
  'sk-aws',
  'sk-cloud',
  'sk-github',
  'sk-deployment',
  'sk-pyauto',
  'sk-workflow',
  'sk-powerauto',
]);

const LEGACY_OTHER_SEED_PROJECT_IDS = new Set([
  'proj-albawani-procurement',
  'proj-manpower',
  'proj-adbat',
]);

const DEFAULT_HERO_MOTIF_V3 = '/src/assets/images/mkh_about_studio_motif_1796499351064.jpg';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function fetchServerPortfolio(): Promise<Partial<PortfolioData> | null> {
  try {
    const res = await fetch('/api/portfolio', { cache: 'no-store' });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !contentType.includes('application/json')) return null;
    const payload = (await res.json()) as { portfolio?: Partial<PortfolioData> | null };
    if (payload && payload.portfolio && typeof payload.portfolio === 'object' && payload.portfolio.profile) {
      return payload.portfolio;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveLocalPortfolioOnly(payload: PortfolioData): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload, RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Continue to localStorage fallback
  }

  try {
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors on localStorage if large binary blobs are in IndexedDB
  }
}

export async function loadPortfolioData(): Promise<PortfolioData> {
  let localSaved: PortfolioData | null = null;

  try {
    const db = await openDatabase();
    const result = await new Promise<PortfolioData | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as PortfolioData | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (result && typeof result === 'object' && result.profile) {
      localSaved = result;
    }
  } catch {
    // Fall back to localStorage below
  }

  if (!localSaved) {
    try {
      const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PortfolioData;
        if (parsed && parsed.profile) {
          localSaved = parsed;
        }
      }
    } catch {
      // Ignore parse errors
    }
  }

  const serverSaved = await fetchServerPortfolio();
  if (serverSaved) {
    const serverTime = Date.parse(serverSaved.updatedAt ?? '') || 0;
    const localTime = localSaved ? Date.parse(localSaved.updatedAt ?? '') || 0 : 0;
    if (!localSaved || serverTime > localTime) {
      const migratedServer = mergeWithDefaults(serverSaved);
      void saveLocalPortfolioOnly(migratedServer);
      return migratedServer;
    }
  }

  if (localSaved) {
    const migrated = mergeWithDefaults(localSaved);
    if ((localSaved.version ?? 1) < CURRENT_DATA_VERSION) {
      void saveLocalPortfolioOnly(migrated);
    }
    return migrated;
  }

  return INITIAL_PORTFOLIO_DATA;
}

export async function savePortfolioData(data: PortfolioData): Promise<void> {
  const payload: PortfolioData = {
    ...data,
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
  };

  await saveLocalPortfolioOnly(payload);

  const token = getAdminToken();
  if (token) {
    try {
      await fetch('/api/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ portfolio: payload }),
      });
    } catch {
      // IndexedDB/localStorage already preserved; server sync retried on next save
    }
  }
}

export async function resetPortfolioData(): Promise<PortfolioData> {
  const fresh: PortfolioData = {
    ...INITIAL_PORTFOLIO_DATA,
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
  };
  await saveLocalPortfolioOnly(fresh);

  const token = getAdminToken();
  if (token) {
    try {
      await fetch('/api/portfolio/reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
    } catch {
      // Local reset already complete
    }
  }

  return fresh;
}

function normalizeProject(p: Partial<ProjectItem>, fallbackIdx: number): ProjectItem {
  const seedMatch = INITIAL_PORTFOLIO_DATA.projects.find((sp) => sp.id === p.id);
  return {
    id: p.id || `proj-${fallbackIdx}`,
    title: p.title || 'Untitled Project',
    subtitle: p.subtitle || '',
    kindLabel: p.kindLabel || seedMatch?.kindLabel || 'Project',
    category: p.category || p.domain || 'Technology',
    domain: p.domain || p.category || 'Technology',
    tier: p.tier ?? 'featured',
    priority: typeof p.priority === 'number' ? p.priority : fallbackIdx + 1,
    status: p.status || 'Concept',
    heroImage: p.heroImage ?? '',
    overview: p.overview || '',
    businessProblem: p.businessProblem || '',
    proposedSolution: p.proposedSolution || '',
    myContribution: p.myContribution || '',
    technologies: Array.isArray(p.technologies) ? p.technologies : [],
    linkedSkillIds: Array.isArray(p.linkedSkillIds) ? p.linkedSkillIds : [],
    plannedFeatures: Array.isArray(p.plannedFeatures) ? p.plannedFeatures : undefined,
    implementedFeatures: Array.isArray(p.implementedFeatures) ? p.implementedFeatures : undefined,
    screenshots: Array.isArray(p.screenshots) ? p.screenshots : [],
    projectUrl: p.projectUrl,
    outcomesAndLessons: p.outcomesAndLessons || '',
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    ar: p.ar,
  };
}

function normalizeSkill(sk: Partial<SkillNode>, fallbackIdx: number): SkillNode {
  const mappedCategory =
    LEGACY_CATEGORY_MAP[sk.category ?? ''] ?? 'Innovation & Problem Solving';
  return {
    id: sk.id || `sk-${fallbackIdx}`,
    name: sk.name || 'Capability',
    category: mappedCategory,
    manualLevel: sk.manualLevel ?? '',
    notes: sk.notes ?? '',
    tools: Array.isArray(sk.tools) ? sk.tools : [],
    connectedTo: Array.isArray(sk.connectedTo) ? sk.connectedTo : [],
    relatedProjectIds: Array.isArray(sk.relatedProjectIds) ? sk.relatedProjectIds : [],
    ar: sk.ar,
  };
}

/**
 * Non-destructively preserves all user uploads, custom projects, custom notes,
 * manual proficiency labels, uploaded portrait photos, and custom certificates
 * while upgrading v1/v2/v3 data to Phase 1 (v4).
 */
function mergeWithDefaults(saved: Partial<PortfolioData>): PortfolioData {
  const savedVersion = saved.version ?? 1;

  // 1. Migrate projects safely (keep ONLY the 4 main projects + any user-created custom projects)
  let projects: ProjectItem[];
  if (Array.isArray(saved.projects)) {
    const cleaned = saved.projects
      .filter((p) => !LEGACY_OTHER_SEED_PROJECT_IDS.has(p.id))
      .map((p, idx) => {
        const seedMatch = INITIAL_PORTFOLIO_DATA.projects.find((sp) => sp.id === p.id);
        const next = normalizeProject(p, idx);

        if (savedVersion < 4 && seedMatch) {
          // Update default core 4 projects with refined framing while keeping user uploads & custom edits
          const hasCustomHero =
            Boolean(next.heroImage) &&
            next.heroImage.startsWith('data:');
          const hasCustomShots = (next.screenshots ?? []).some((s) =>
            s.url.startsWith('data:')
          );

          return {
            ...seedMatch,
            title: seedMatch.title,
            kindLabel: seedMatch.kindLabel,
            category: seedMatch.category,
            tier: 'featured' as const,
            priority: seedMatch.priority,
            heroImage: hasCustomHero ? next.heroImage : seedMatch.heroImage,
            screenshots: hasCustomShots ? next.screenshots : seedMatch.screenshots,
            // Preserve user's customized contribution/outcomes if they already edited away the old CMS bracket hint
            myContribution:
              next.myContribution && !next.myContribution.includes('[Editable in Studio CMS')
                ? next.myContribution
                : seedMatch.myContribution,
            outcomesAndLessons:
              next.outcomesAndLessons && !next.outcomesAndLessons.includes('[Editable in Studio CMS')
                ? next.outcomesAndLessons
                : seedMatch.outcomesAndLessons,
          };
        }

        if (savedVersion < 5 && seedMatch) {
          const oldTitles = new Set([
            'AL BAWANI — Accommodation & Property Management System',
            'BEYYIN — Business Operating System',
            'DARREM — Real Estate Website',
          ]);
          return {
            ...next,
            title: oldTitles.has(next.title) ? seedMatch.title : next.title,
          };
        }

        if (savedVersion < 6 && seedMatch) {
          const usesOldSeedHighlights = next.highlights.some(
            (h) =>
              h.includes('no confidential details') ||
              h.includes('private project specifications')
          );
          return {
            ...next,
            subtitle:
              next.id === 'proj-darrem' && next.subtitle.includes('structured discovery')
                ? seedMatch.subtitle
                : next.id === 'proj-albawani-property' &&
                  next.subtitle.startsWith('Enterprise system uniting')
                ? seedMatch.subtitle
                : next.subtitle,
            myContribution: next.myContribution.includes('Public descriptions remain')
              ? seedMatch.myContribution
              : next.myContribution.includes('Private implementation details')
              ? seedMatch.myContribution
              : next.myContribution,
            highlights: usesOldSeedHighlights ? seedMatch.highlights : next.highlights,
          };
        }

        return next;
      });

    const existingIds = new Set(cleaned.map((p) => p.id));
    for (const seedProj of INITIAL_PORTFOLIO_DATA.projects) {
      if (!existingIds.has(seedProj.id)) {
        cleaned.push(seedProj);
      }
    }
    projects = cleaned.sort((a, b) => a.priority - b.priority);
  } else {
    projects = INITIAL_PORTFOLIO_DATA.projects;
  }

  // 2. Migrate skills cleanly to the 8 verified skills (preserving any user-created custom skills)
  let skills: SkillNode[];
  if (Array.isArray(saved.skills)) {
    if (savedVersion < 4) {
      const verifiedSeedIds = new Set(INITIAL_PORTFOLIO_DATA.skills.map((s) => s.id));
      const customUserSkills = saved.skills
        .filter(
          (sk) =>
            !LEGACY_V3_SKILL_IDS.has(sk.id) &&
            !verifiedSeedIds.has(sk.id) &&
            sk.id !== 'sk-data-analysis'
        )
        .map((sk, idx) => normalizeSkill(sk, idx));

      skills = [...INITIAL_PORTFOLIO_DATA.skills, ...customUserSkills];
    } else {
      skills = saved.skills.map((sk, idx) => normalizeSkill(sk, idx));
    }
  } else {
    skills = INITIAL_PORTFOLIO_DATA.skills;
  }

  // 3. Migrate journey safely (streamline untouched legacy seeds while preserving custom milestones)
  let journey = INITIAL_PORTFOLIO_DATA.journey;
  if (Array.isArray(saved.journey)) {
    if (savedVersion < 4) {
      const legacySeedJourneyIds = new Set(['j-1', 'j-2', 'j-2-prop', 'j-3', 'j-4', 'j-5']);
      const customJourney = saved.journey.filter((j) => !legacySeedJourneyIds.has(j.id));
      journey = [...INITIAL_PORTFOLIO_DATA.journey, ...customJourney];
    } else if (savedVersion < 8) {
      const customJourney = saved.journey.filter((j) => !OLD_V7_SEED_JOURNEY_IDS.has(j.id));
      journey = [...INITIAL_PORTFOLIO_DATA.journey, ...customJourney];
    } else if (savedVersion < 9) {
      journey = saved.journey.map((j) =>
        j.id === 'j-creations' && (j.organizationOrSource === 'MKH. Studio' || j.organizationOrSource === 'MKH.')
          ? { ...j, organizationOrSource: 'MKH' }
          : j
      );
    } else {
      journey = saved.journey;
    }
  }

  // 4. Migrate library safely (preserve all custom notes/uploads, remove legacy manpower seed)
  let library = INITIAL_PORTFOLIO_DATA.library;
  if (Array.isArray(saved.library)) {
    if (savedVersion < 4) {
      const legacySeedLibIds = new Set(['lib-1', 'lib-2', 'lib-3', 'lib-4']);
      const customLib = saved.library.filter((l) => !legacySeedLibIds.has(l.id));
      library = [...INITIAL_PORTFOLIO_DATA.library, ...customLib];
    } else {
      library = saved.library;
    }
  }

  // 5. Migrate achievements / certificates safely (drop placeholder, upgrade seed display paths to clean standalone certificates while preserving originalUrl and user uploads)
  let achievements: AchievementItem[] = INITIAL_PORTFOLIO_DATA.achievements;
  if (Array.isArray(saved.achievements)) {
    const customAchievements = saved.achievements.filter(
      (a) => a.id !== 'ach-placeholder' && a.id !== 'ach-1' && !a.isPlaceholder
    );
    const seedAchMap = new Map(INITIAL_PORTFOLIO_DATA.achievements.map((a) => [a.id, a]));
    const userOnly = customAchievements.filter((a) => !seedAchMap.has(a.id));
    const baseList =
      savedVersion < 4
        ? [...INITIAL_PORTFOLIO_DATA.achievements, ...userOnly]
        : customAchievements.length > 0
        ? customAchievements
        : INITIAL_PORTFOLIO_DATA.achievements;

    achievements = baseList.map((a) => {
      const seedAch = seedAchMap.get(a.id);
      if (!seedAch) return a;
      const usesOldSeedPath =
        !a.attachmentDataUrl ||
        a.attachmentDataUrl === seedAch.originalUrl ||
        a.attachmentDataUrl.startsWith('/assets/aistudio/');
      return {
        ...a,
        attachmentDataUrl: usesOldSeedPath ? seedAch.attachmentDataUrl : a.attachmentDataUrl,
        originalUrl: a.originalUrl || seedAch.originalUrl,
        cropHint: usesOldSeedPath ? 'clean' : a.cropHint,
      };
    });
  }

  // 6. Migrate Education, Experience, Bootcamp safely (upgrade seed certificate URLs to clean standalone images)
  const seedEduMap = new Map(INITIAL_PORTFOLIO_DATA.education.map((e) => [e.id, e]));
  const education: EducationItem[] =
    Array.isArray(saved.education) && saved.education.length > 0
      ? saved.education.map((edu) => {
          const seedEdu = seedEduMap.get(edu.id);
          if (!seedEdu) return edu;
          const usesOldSeedCert =
            Boolean(seedEdu.originalUrl) &&
            (!edu.certificateUrl || edu.certificateUrl === seedEdu.originalUrl);
          return {
            ...edu,
            certificateUrl: usesOldSeedCert ? seedEdu.certificateUrl : edu.certificateUrl,
            originalUrl: edu.originalUrl || seedEdu.originalUrl,
            certificateCropHint: usesOldSeedCert ? 'clean' : edu.certificateCropHint,
          };
        })
      : INITIAL_PORTFOLIO_DATA.education;

  const experience: ExperienceItem[] =
    Array.isArray(saved.experience) && saved.experience.length > 0
      ? saved.experience
      : INITIAL_PORTFOLIO_DATA.experience;

  const rawPhotos =
    saved.bootcamp && Array.isArray(saved.bootcamp.photos) && saved.bootcamp.photos.length > 0
      ? saved.bootcamp.photos
      : INITIAL_PORTFOLIO_DATA.bootcamp.photos;

  const migratedPhotos = rawPhotos.map((ph) => {
    const seedPh = INITIAL_PORTFOLIO_DATA.bootcamp.photos.find((sp) => sp.id === ph.id);
    if (!seedPh) return ph;
    const usesOldCertPhoto =
      Boolean(seedPh.originalUrl) && (!ph.url || ph.url === seedPh.originalUrl);
    return {
      ...ph,
      url: usesOldCertPhoto ? seedPh.url : ph.url,
      originalUrl: ph.originalUrl || seedPh.originalUrl,
    };
  });

  const bootcamp: BootcampInfo = saved.bootcamp
    ? {
        ...INITIAL_PORTFOLIO_DATA.bootcamp,
        ...saved.bootcamp,
        photos: migratedPhotos,
      }
    : INITIAL_PORTFOLIO_DATA.bootcamp;

  // 7. Migrate profile safely without overwriting custom uploaded portrait photo!
  const savedPhoto = saved.profile?.photoUrl ?? '';
  const isCustomUploadedPhoto = Boolean(savedPhoto) && savedPhoto !== DEFAULT_HERO_MOTIF_V3;

  const mergedProfile = {
    ...INITIAL_PORTFOLIO_DATA.profile,
    ...(saved.profile ?? {}),
    photoUrl: isCustomUploadedPhoto ? savedPhoto : INITIAL_PORTFOLIO_DATA.profile.photoUrl,
    aboutBio: saved.profile?.aboutBio || INITIAL_PORTFOLIO_DATA.profile.aboutBio,
    aboutFocusAreas:
      savedVersion < 4 && (!saved.profile?.aboutFocusAreas || saved.profile.aboutFocusAreas.length === 0)
        ? INITIAL_PORTFOLIO_DATA.profile.aboutFocusAreas
        : saved.profile?.aboutFocusAreas ?? INITIAL_PORTFOLIO_DATA.profile.aboutFocusAreas,
  };
  if (
    savedVersion < 9 &&
    (!mergedProfile.brandMark || mergedProfile.brandMark.trim() === 'MKH.')
  ) {
    mergedProfile.brandMark = 'MKH';
  }
  if (
    savedVersion < 9 &&
    mergedProfile.locationLabel === 'MKH. Personal Studio · Maryam Khalid Hawwash'
  ) {
    mergedProfile.locationLabel = INITIAL_PORTFOLIO_DATA.profile.locationLabel;
  }
  if (
    savedVersion < 9 &&
    (!saved.profile?.aboutIntro ||
      saved.profile?.aboutIntro === OLD_ABOUT_INTRO_V1 ||
      saved.profile?.aboutIntro === OLD_ABOUT_INTRO_V4 ||
      saved.profile?.aboutIntro === OLD_ABOUT_INTRO_V6)
  ) {
    mergedProfile.aboutIntro = INITIAL_PORTFOLIO_DATA.profile.aboutIntro;
  }

  // 8. Migrate contact safely (preserve custom edits/uploads while repairing invalid relative CV paths)
  const savedContact: Partial<ContactLinks> = saved.contact ?? {};
  const rawCvSource = (savedContact.cvDataUrl?.trim() || savedContact.cvUrl?.trim() || '');
  const isCustomOrValidCv =
    rawCvSource.startsWith('data:application/pdf') ||
    rawCvSource.startsWith('https://') ||
    rawCvSource.startsWith('/assets/aistudio/');
  const resolvedCvUrl = isCustomOrValidCv
    ? savedContact.cvUrl?.trim() || INITIAL_PORTFOLIO_DATA.contact.cvUrl
    : INITIAL_PORTFOLIO_DATA.contact.cvUrl;
  const resolvedCvDataUrl = isCustomOrValidCv
    ? rawCvSource
    : INITIAL_PORTFOLIO_DATA.contact.cvDataUrl;
  const hasSavedCv = Boolean(resolvedCvDataUrl || resolvedCvUrl);

  const mergedContact =
    savedVersion < 7
      ? {
          ...INITIAL_PORTFOLIO_DATA.contact,
          ...savedContact,
          linkedin: savedContact.linkedin?.trim()
            ? savedContact.linkedin.trim()
            : INITIAL_PORTFOLIO_DATA.contact.linkedin,
          whatsappPhone: savedContact.whatsappPhone?.trim()
            ? savedContact.whatsappPhone.trim()
            : INITIAL_PORTFOLIO_DATA.contact.whatsappPhone,
          cvUrl: resolvedCvUrl,
          cvFileName:
            savedContact.cvFileName?.trim() || INITIAL_PORTFOLIO_DATA.contact.cvFileName,
          cvDataUrl: resolvedCvDataUrl,
          email: '',
          showCv: hasSavedCv
            ? savedContact.showCv !== false
            : Boolean(INITIAL_PORTFOLIO_DATA.contact.showCv),
        }
      : {
          ...INITIAL_PORTFOLIO_DATA.contact,
          ...savedContact,
          cvUrl: resolvedCvUrl,
          cvFileName:
            savedContact.cvFileName?.trim() || INITIAL_PORTFOLIO_DATA.contact.cvFileName,
          cvDataUrl: resolvedCvDataUrl,
          email: '',
          showCv: Boolean(
            (savedContact.showCv ?? true) && (resolvedCvDataUrl || resolvedCvUrl)
          ),
        };

  return {
    version: CURRENT_DATA_VERSION,
    updatedAt: saved.updatedAt ?? new Date().toISOString(),
    profile: mergedProfile,
    contact: mergedContact,
    education,
    experience,
    bootcamp,
    journey,
    skills,
    projects,
    library,
    experiments:
      Array.isArray(saved.experiments) && savedVersion >= 4
        ? saved.experiments
        : INITIAL_PORTFOLIO_DATA.experiments,
    achievements,
  };
}

export function readFileAsDataUrl(file: File, maxSizeMB = 5): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      reject(new Error(`File exceeds ${maxSizeMB}MB limit.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('File read error.'));
    reader.readAsDataURL(file);
  });
}

export function exportPortfolioJson(data: PortfolioData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mkh-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getWhatsAppUrl(phone?: string): string {
  const raw = (phone ?? '').trim();
  if (!raw) return '';
  if (/^https?:\/\/wa\.me\/\d+/i.test(raw)) return raw;
  const digits = raw.replace(/[^\d]/g, '');
  return digits ? `https://wa.me/${digits}` : '';
}
