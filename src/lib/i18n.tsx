import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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
  ProfileInfo,
  ProjectItem,
  SkillCategory,
  SkillNode,
} from '../types/portfolio';

export type Language = 'en' | 'ar';

const LANG_STORAGE_KEY = 'mkh_language';

interface LanguageContextValue {
  lang: Language;
  isRtl: boolean;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isRtl: false,
  setLang: () => {},
  toggleLang: () => {},
});

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    const isRtl = lang === 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.title = isRtl
      ? 'MKH | مريم خالد هواش'
      : 'MKH | Maryam Khalid Hawwash';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isRtl: lang === 'ar',
        setLang,
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

// ============================================================================
// UI TRANSLATION STRINGS (EN / AR)
// ============================================================================

export const UI_COPY = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Me',
      portfolio: 'Portfolio',
      skills: 'Skills & Technologies',
      journey: 'My Journey',
      lab: 'Innovation Lab',
      connect: "Let's Connect",
      studioCms: 'Studio CMS',
      openStudioCms: 'Open Studio CMS',
      signOut: 'Sign Out',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      switchToAr: 'العربية',
      switchToEn: 'EN',
      primaryNavAria: 'Primary navigation',
      mobileNavAria: 'Mobile navigation',
      footerNavAria: 'Footer navigation',
      languageSwitcherAria: 'Language switcher',
    },
    hero: {
      line1: 'My Knowledge.',
      line2: 'My Vision.',
      line3: 'My Creations.',
      intro:
        'Exploring Data Science, Artificial Intelligence, and Technology — turning knowledge into practical digital solutions.',
      pillarsLine:
        'Data Science · Artificial Intelligence · Data Analytics · Digital Innovation',
      explorePortfolio: 'Explore Portfolio',
      discoverJourney: 'Discover My Journey',
      downloadCv: 'Download My CV',
      downloadingCv: 'Preparing CV...',
      downloadError: 'Could not download the CV PDF. Please check Studio CMS or try again.',
      whatsapp: 'WhatsApp',
      linkedin: 'LinkedIn',
      constellation: ['Data', 'AI', 'Technology', 'Innovation'],
      atAGlance: 'At a Glance',
      statProjects: 'Projects',
      statCertificates: 'Certificates',
      statExperiments: 'Experiments',
      statLearning: 'Courses & Notes',
      viewPortraitAria: 'View portrait of',
    },
    about: {
      kicker: '',
      title: 'About Me',
      readMore: 'Read More',
      showLess: 'Show Less',
      educationTitle: 'Education',
      experienceTitle: 'Experience & Training',
      interestsTitle: 'Areas of Interest',
      linkEducation: 'View education',
      linkExperience: 'View experience',
      linkSkills: 'Explore capabilities',
    },
    portfolio: {
      kicker: '',
      title: 'Portfolio',
      tabs: {
        all: 'All',
        projects: 'Projects',
        education: 'Education',
        certificates: 'Certificates',
        learning: 'Courses & Learning',
        experience: 'Experience & Achievements',
      },
      filterAllTypes: 'All',
      viewCaseStudy: 'View Details',
      viewProject: 'View Details',
      inspectCertificate: 'Inspect Certificate',
      viewLarger: 'View Larger',
      verify: 'Verify',
      renderingPreview: 'Rendering preview…',
      academicEducation: 'Academic Education',
      certificatesGallery: 'Verified Certificates',
      practicalExperience: 'Practical Experience',
      teamCollaboration: 'Collaborative Achievement',
      allLearningBuckets: {
        All: 'All',
        Notes: 'Notes',
        Courses: 'Courses',
        'Code & Resources': 'Code & Resources',
        'Personal Observation': 'Insights',
      },
      searchLearningPlaceholder: 'Search notes, courses, Python or SQL snippets...',
      searchCertificatesPlaceholder: 'Search certificates by title or issuer...',
      allSubjects: 'All Subjects',
      reset: 'Reset',
      noLearningResults: 'No learning resources match your current filters.',
      noCertResults: 'No certificates match your current filter.',
      expandDetails: 'Show details',
      hideDetails: 'Hide details',
      relatedCapabilities: 'Related Capabilities',
      downloadFile: 'Download File',
      openLink: 'Open Link',
      copy: 'Copy',
      copied: 'Copied',
      kindFilters: {
        all: 'All',
        enterprise: 'Enterprise Systems',
        saas: 'SaaS Concepts',
        website: 'Websites',
        concept: 'Concepts',
      },
      certFilters: {
        all: 'All',
        certificates: 'Certificates',
        achievements: 'Achievements',
      },
    },
    skills: {
      kicker: '',
      title: 'Skills & Technologies',
      allDomains: 'All',
      allAreasLabel: 'All Capabilities',
      showAllDomains: 'Show all',
      areaSingular: 'skill',
      areaPlural: 'skills',
      relatedTools: 'Related Tools & Coursework',
      connectedProjects: 'Connected Projects',
      noProjectsYet: 'Applied across ongoing coursework and technical studies.',
      libraryLabel: 'Courses & Notes',
      labLabel: 'Experiments',
      journeyLabel: 'Journey Milestones',
      noneLinkedYet: 'None linked yet',
      connectedCapabilities: 'Connected Capabilities',
      selectPrompt: 'Select a capability to inspect related tools, projects, and experiments.',
    },
    journey: {
      kicker: '',
      title: 'My Journey',
      allCategories: 'All',
      emptyFilter: 'No milestones recorded under this category yet.',
      viewInPortfolio: 'View in Portfolio',
    },
    lab: {
      kicker: '',
      title: 'Innovation Lab',
      launchSandbox: 'Launch Sandbox',
      closeSandbox: 'Close',
      hypothesis: 'Hypothesis',
      observations: 'Observations',
      focus: 'Focus',
      copyCode: 'Copy Code',
      copied: 'Copied',
      reconcileTolerance: 'Contract Variance Tolerance',
      reconcileHint: 'Interactive unit & contract reconciliation sample.',
      flaggedLabel: 'Flagged',
      unitId: 'Unit ID',
      capacity: 'Capacity',
      occupied: 'Occupied',
      contract: 'Contract',
      variance: 'Variance %',
      auditCheck: 'Status',
      reviewRequired: 'Review Required',
      aligned: 'Aligned',
      statusActive: 'Active',
      statusPending: 'Pending Renewal',
      occupancyDataset: 'Occupancy',
      manpowerDataset: 'Manpower',
      yardDataset: 'Yard Load',
      barsMode: 'Bars',
      profileMode: 'Profile',
      targetBaseline: 'Target Baseline',
      decisionCutoff: 'Decision Cutoff Threshold',
      cutoffHint: 'Slide to inspect live precision and recall trade-offs.',
      precision: 'Precision',
      recall: 'Recall',
      truePositives: 'True Positives',
      falsePositives: 'False Positives',
      yardInstruction: 'Click any container bay to cycle priority tier (Standard → Priority → Urgent)',
      yardHint: 'Row 1 borders the exit gate. Deeper urgent bays raise re-handle cost.',
      rehandleIndex: 'Re-handle Index',
      reset: 'Reset',
      gateCorridor: 'Dispatch Gate Corridor (Row 1 — Lowest Travel)',
      urgentBays: 'Urgent Bays',
      bay: 'Bay',
      tierStandard: 'Standard',
      tierPriority: 'Priority',
      tierUrgent: 'Urgent',
      previewUnitCheck: 'UNIT / CONTRACT CHECK',
      previewTolerance: 'TOLERANCE',
    },
    connect: {
      kicker: '',
      line1: 'Have an idea?',
      line2: "Let's connect.",
      linkedin: 'LinkedIn',
      whatsapp: 'WhatsApp',
      github: 'GitHub',
      viewCv: 'Download My CV',
      copyright: '© 2026 Maryam Khalid Hawwash',
    },
    caseStudy: {
      backToPortfolio: 'Back to Portfolio',
      coreScope: 'Core Highlights',
      linkedCapabilities: 'Technologies & Capabilities',
      overview: 'Overview',
      problem: 'Context & Challenge',
      solution: 'Direction & Solution',
      implementedScope: 'Implemented Scope',
      plannedRoadmap: 'Future Roadmap',
      planningStage: 'Currently in concept and design stage.',
      noPlannedExtensions: 'No additional extensions listed.',
      myContribution: 'My Contribution',
      outcomes: 'Outcomes & Takeaways',
      visuals: 'Visuals',
      exploreRelated: 'Explore Related Work',
      relatedProject: 'Related Project',
      labModule: 'Innovation Lab',
      learningNote: 'Learning Note',
      visitProjectLink: 'Visit Project Link',
    },
    lightbox: {
      downloadSource: 'Download Source',
      openOriginal: 'Open Original',
      close: 'Close',
    },
    confirm: {
      confirmDelete: 'Confirm Delete',
      cancel: 'Cancel',
      closeAria: 'Close confirmation dialog',
    },
    admin: {
      badge: 'Private Access',
      setupTitle: 'Set Up Studio Administrator Access',
      setupSubtitle:
        'Choose an administrator passcode (at least 8 characters) to unlock Studio CMS and protect portfolio updates on the server.',
      loginTitle: 'Sign In to Studio CMS',
      loginSubtitle:
        'Enter the administrator passcode to manage projects, certificates, CV, and portfolio settings.',
      passcodeLabel: 'Administrator Passcode',
      confirmPasscodeLabel: 'Confirm Passcode',
      passcodePlaceholder: 'Enter passcode...',
      setupSubmit: 'Save Passcode & Open Studio',
      loginSubmit: 'Sign In',
      verifying: 'Verifying...',
      cancel: 'Cancel',
      closeAria: 'Close sign-in dialog',
      mismatchError: 'Passcodes do not match.',
      lengthError: 'Passcode must be at least 8 characters.',
      authFailed: 'Authentication failed.',
    },
    cms: {
      title: 'Studio Content Manager',
      subtitle: 'Changes sync across browser storage and the protected server snapshot.',
      subtitleLocal:
        'Browser-local editing mode (IndexedDB / localStorage). No server-side authentication is active on this static host.',
      closeAria: 'Close Studio CMS',
      signOut: 'Sign Out',
      tabs: {
        projects: 'Projects',
        skills: 'Skills & Technologies',
        education: 'Education & Roles',
        bootcamp: 'Bootcamp & Gallery',
        achievements: 'Certificates',
        journey: 'My Journey',
        library: 'Learning Library',
        experiments: 'Innovation Lab',
        about: 'Homepage & Profile',
        contact: "Let's Connect & CV",
        storage: 'Backup & Storage',
      },
      common: {
        edit: 'Edit',
        delete: 'Delete',
        cancel: 'Cancel',
        save: 'Save',
        backToList: 'Back to list',
        hidden: 'Hidden',
        visible: 'Visible',
        none: 'None',
        requiredHint: 'Required fields cannot be empty.',
        uploadFailed: 'Upload failed',
        activeFile: 'Active',
        attached: 'Attached',
        download: 'Download',
        remove: 'Remove',
        toggleShowHint: 'Show on public portfolio',
        toggleHideHint: 'Hide from public portfolio',
        importSuccess: 'Backup imported successfully.',
        importInvalid: 'Invalid MKH portfolio JSON structure.',
        importFailed: 'Could not import JSON file.',
        bilingualHeading: 'Bilingual Content (English & Arabic)',
        enFieldBadge: 'English (EN)',
        arFieldBadge: 'Arabic (العربية)',
        bilingualHelper: 'Fill in both English and Arabic so every item updates cleanly when switching languages.',
      },
      projectsTab: {
        heading: 'Project Management',
        subheading: 'Reorder priority, change status manually, or edit full case-study details.',
        newProject: 'New Project',
        editing: 'Editing:',
        backToProjects: 'Back to project list',
        featuredWork: 'Featured Work',
        otherWork: 'Other Work & Experiments',
        moveHigherAria: 'Move higher:',
        moveLowerAria: 'Move lower:',
        statusAria: 'Status for:',
        deleteTitle: 'Delete Project',
        deleteConfirm: 'Are you sure you want to delete this project? This cannot be undone.',
        savedOrder: 'Project priority order updated.',
        savedStatus: 'Project status updated.',
        savedProject: 'Project saved.',
        deletedProject: 'Project deleted.',
        requiredError: 'Project title and overview are required.',
        fields: {
          title: 'Title *',
          tier: 'Section Placement',
          status: 'Status',
          kindLabel: 'Work Distinction (e.g. Enterprise System, SaaS Concept, Website, Concept)',
          kindPlaceholder: 'Enterprise System / SaaS Concept / Website / Concept',
          category: 'Category',
          priority: 'Priority Order',
          domain: 'Domain',
          subtitle: 'Subtitle',
          coverVisual: 'Cover Visual (Upload image or enter path)',
          uploadCover: 'Upload Cover',
          overview: 'Overview *',
          problem: 'Business Problem',
          solution: 'Proposed Solution',
          implementedFeatures: 'Implemented / Active Features (one per line)',
          plannedFeatures: 'Planned / Concept Roadmap (one per line)',
          contribution: 'My Contribution',
          outcomes: 'Outcomes & Lessons Learned',
          linkSkillsTitle: 'Link Project with Skills & Technologies',
          technologiesList: 'Technologies List (comma-separated, editable)',
          projectUrl: 'External Project / Demo Link (Optional)',
          screenshotsTitle: 'Screenshots & Visual Evidence',
          uploadScreenshot: 'Upload Screenshot',
          screenshotCaption: 'Screenshot caption',
          removeShotTitle: 'Remove Screenshot',
          removeShotMsg: 'Remove this visual evidence from the project?',
          saveBtn: 'Save Project',
        },
      },
      skillsTab: {
        heading: 'Capabilities & Skills',
        addBtn: 'Add Capability',
        newSkill: 'New Skill',
        editingSkill: 'Editing:',
        deleteTitle: 'Delete Skill',
        deleteMsg: 'Remove this capability from your skills list?',
        saved: 'Skill saved.',
        removed: 'Skill removed.',
        requiredError: 'Skill name is required.',
        fields: {
          name: 'Name *',
          category: 'Category',
          manualLevel: 'Manual Focus Label (Optional)',
          manualPlaceholder: 'Leave blank or set manually',
          notes: 'What I Analyze, Build & Solve',
          tools: 'Supporting Tools & Technologies (comma-separated)',
          toolsPlaceholder: 'e.g. Python, SQL, Pandas',
          saveBtn: 'Save Skill',
        },
      },
      journeyTab: {
        heading: 'Journey Milestones',
        addBtn: 'Add Milestone',
        editTitle: 'Edit Milestone',
        newTitle: 'New Milestone',
        deleteTitle: 'Delete Milestone',
        deleteMsg: 'Delete this milestone from My Journey?',
        saved: 'Milestone saved.',
        deleted: 'Milestone deleted.',
        visibleToast: 'Milestone visible.',
        hiddenToast: 'Milestone hidden.',
        requiredError: 'Milestone title and description are required.',
        fields: {
          title: 'Title *',
          category: 'Category',
          timeframe: 'Timeframe',
          timeframePlaceholder: 'e.g. 2026',
          org: 'Organization / Source',
          description: 'Description *',
          takeaways: 'Key Takeaways (one per line)',
          saveBtn: 'Save Milestone',
        },
      },
      libraryTab: {
        heading: 'Knowledge Library',
        addBtn: 'Add Learning Resource',
        editTitle: 'Edit Library Entry',
        newTitle: 'New Library Entry',
        deleteTitle: 'Delete Learning Entry',
        deleteMsg: 'Delete this entry from your Learning Library?',
        saved: 'Learning resource saved.',
        deleted: 'Library entry deleted.',
        visibleToast: 'Resource visible.',
        hiddenToast: 'Resource hidden.',
        requiredError: 'Entry title and summary are required.',
        fields: {
          title: 'Title *',
          type: 'Type',
          subject: 'Subject',
          technology: 'Technology',
          course: 'Course',
          status: 'Status',
          date: 'Date',
          relatedProject: 'Related Project',
          summary: 'Summary *',
          codeSnippet: 'Code Snippet (Optional)',
          externalUrl: 'External Link (Optional)',
          tags: 'Tags (comma-separated)',
          uploadLabel: 'Upload PDF / Resource File (Max 4MB)',
          uploadBtn: 'Upload File',
          saveBtn: 'Save Entry',
        },
      },
      experimentsTab: {
        heading: 'Innovation Lab Experiments',
        addBtn: 'Add Experiment',
        editTitle: 'Edit Experiment',
        newTitle: 'New Experiment',
        deleteTitle: 'Delete Experiment',
        deleteMsg: 'Delete this experiment from Innovation Lab?',
        saved: 'Experiment saved.',
        deleted: 'Experiment deleted.',
        visibleToast: 'Experiment visible.',
        hiddenToast: 'Experiment hidden.',
        requiredError: 'Experiment title and summary are required.',
        fields: {
          title: 'Title *',
          domain: 'Domain',
          summary: 'Summary *',
          hypothesis: 'Hypothesis',
          observations: 'Observations',
          technologies: 'Technologies (comma-separated)',
          relatedProject: 'Related Project',
          pythonCode: 'Python Code',
          saveBtn: 'Save Experiment',
        },
      },
      achievementsTab: {
        heading: 'Certificates & Achievements',
        addBtn: 'Add Certificate / Achievement',
        editTitle: 'Edit Achievement',
        newTitle: 'New Achievement',
        deleteTitle: 'Delete Achievement',
        deleteMsg: 'Delete this item from Certificates & Achievements?',
        saved: 'Certificate / Achievement saved.',
        deleted: 'Achievement deleted.',
        visibleToast: 'Certificate visible.',
        hiddenToast: 'Certificate hidden.',
        requiredError: 'Achievement title and description are required.',
        fields: {
          title: 'Title *',
          category: 'Category',
          issuer: 'Issuer / Context',
          date: 'Date',
          description: 'Description *',
          hoursOrGrade: 'Hours / Grade / Verified Detail (Optional)',
          hoursPlaceholder: 'e.g. 48 learning hours · OUTSTANDING',
          attachmentType: 'Attachment Type',
          imageType: 'Image',
          pdfType: 'PDF Document',
          credentialUrl: 'Credential URL (Optional)',
          uploadLabel: 'Upload Certificate File (PDF or Image)',
          uploadBtn: 'Upload Certificate',
          saveBtn: 'Save Achievement',
        },
      },
      aboutTab: {
        saved: 'Homepage & profile content updated.',
        requiredError: 'Full name and headline cannot be empty.',
        fullName: 'Full Name *',
        tagline: 'Tagline',
        headline: 'Hero Headline *',
        heroDesc: 'Hero Supporting Description',
        heroShortIntro: 'Hero Short Personal Introduction',
        aboutIntro: 'Homepage Short Introduction',
        aboutBio: 'Complete About Me Biography',
        focusAreas: 'Focus Areas (one per line)',
        locationLabel: 'Location / Studio Label',
        portraitLabel: 'Personal Portrait Upload (3:4 Recommended)',
        uploadPortrait: 'Upload Portrait',
        restorePortrait: 'Restore Original Portrait',
        saveBtn: 'Save Homepage & Profile',
      },
      educationTab: {
        eduHeading: 'Academic Education',
        eduSubheading: 'Academic degrees are maintained separately from short-course certificates.',
        addEdu: 'Add Education',
        deleteEduTitle: 'Delete Education Record',
        deleteEduMsg: 'Remove this education entry?',
        savedEdu: 'Education record saved.',
        deletedEdu: 'Education entry deleted.',
        requiredEduError: 'Degree and institution are required.',
        degree: 'Degree / Diploma *',
        institution: 'Institution *',
        statusOrDate: 'Status / Date',
        gradeOrGpa: 'GPA / Grade (Optional)',
        description: 'Description',
        uploadCertImg: 'Upload Graduation Certificate Image',
        saveEduBtn: 'Save Education',
        expHeading: 'Experience & Roles',
        addRole: 'Add Role',
        deleteRoleTitle: 'Delete Experience Role',
        deleteRoleMsg: 'Remove this role entry?',
        savedRole: 'Experience role saved.',
        deletedRole: 'Experience role deleted.',
        requiredRoleError: 'Role and organization are required.',
        roleTitle: 'Role Title *',
        organization: 'Organization *',
        contextPeriod: 'Context / Period',
        saveRoleBtn: 'Save Role',
      },
      bootcampTab: {
        saved: 'Bootcamp showcase & photo gallery updated.',
        title: 'Bootcamp Title',
        dates: 'Dates',
        projectTitle: 'Team Project Title',
        hostAndPartners: 'Host & Partners',
        summary: 'Team Concept Summary',
        disclaimer: 'Collaborative Attribution Note',
        galleryHeading: 'Bootcamp Photo Gallery',
        uploadPhoto: 'Upload Bootcamp Photo',
        deckHeading: 'Team Presentation Deck (PDF — Previewed as Image)',
        noDeck: 'No presentation file uploaded',
        replaceDeck: 'Replace Presentation PDF',
        saveBtn: 'Save Bootcamp & Gallery',
      },
      contactTab: {
        saved: 'Contact links & CV settings saved.',
        notice:
          "Contact links and CV settings configured below power the Hero contact buttons and Let's Connect. Email addresses are intentionally omitted from the public site.",
        whatsappLabel: 'WhatsApp Phone Number',
        directLink: 'Direct link:',
        linkedinLabel: 'LinkedIn Profile URL',
        githubLabel: 'GitHub URL (Optional)',
        cvSectionTitle: 'Official CV PDF & Public Display Toggle',
        uploadCv: 'Upload Replacement CV PDF',
        restoreCv: 'Restore Uploaded Official CV',
        activeCv: 'Active CV:',
        showCvToggle: "Display Download CV button publicly in Hero and Let's Connect",
        saveBtn: 'Save Contact & CV Settings',
      },
      storageInfo: {
        heading: 'Persistent Storage & Backup Architecture',
        body: 'Your portfolio edits, project order, statuses, uploaded photos, and PDFs are stored across browser IndexedDB with localStorage fallback and synced to the protected server snapshot while signed in.',
        bodyLocal:
          'Your portfolio edits, project order, statuses, uploaded photos, and PDFs are saved locally in this browser via IndexedDB with localStorage fallback. Export a JSON backup to transfer changes across devices.',
        exportJson: 'Export JSON Backup',
        importJson: 'Import JSON Backup',
        resetDefaults: 'Reset to Defaults',
        resetTitle: 'Reset Portfolio to Initial Defaults',
        resetMessage:
          'This restores all projects, skills, notes, and profile fields to their initial defaults. Export a JSON backup first if you want to keep custom edits.',
        resetDone: 'Portfolio restored to initial defaults.',
        deployTitle: 'Hosting & Protection',
        deployBody:
          'Public visitors view a read-only portfolio with Studio CMS hidden. Administrative updates require server-verified administrator sign-in. For Cloudflare static hosting, Cloudflare Access or Cloudflare Pages Functions + D1/KV are required for server-side protection.',
        deployTitleLocal: 'Browser-Local Persistence vs. Shared Cloud Publishing',
        deployBodyLocal:
          'No backend authentication server is active on this static Cloudflare host. Edits saved here stay only in this browser (IndexedDB / localStorage) and are NOT shared with public visitors. Do not expect browser-local updates to appear across devices unless exported as JSON or published via Cloudflare Pages Functions + D1 + R2 + Cloudflare Access.',
        localModeBadge: 'Local Browser Mode (Not Shared Publicly)',
        cloudReadyTitle: 'Cloudflare D1 / R2 Publishing Readiness',
        cloudReadyBody:
          'Storage adapter interfaces are prepared for future Cloudflare D1 (bilingual portfolio records) and Cloudflare R2 (CV PDF, certificates, and project visuals) behind Cloudflare Access authentication. No client-side fake passwords are used.',
      },
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      about: 'نبذة عني',
      portfolio: 'معرض أعمالي',
      skills: 'المهارات والتقنيات',
      journey: 'رحلتي',
      lab: 'مختبر الابتكار',
      connect: 'تواصل معي',
      studioCms: 'إدارة المحتوى',
      openStudioCms: 'فتح إدارة المحتوى',
      signOut: 'تسجيل الخروج',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      switchToAr: 'العربية',
      switchToEn: 'EN',
      primaryNavAria: 'التنقل الرئيسي',
      mobileNavAria: 'قائمة الجوال',
      footerNavAria: 'روابط التذييل',
      languageSwitcherAria: 'تبديل اللغة',
    },
    hero: {
      line1: 'معرفتي.',
      line2: 'رؤيتي.',
      line3: 'إبداعاتي.',
      intro:
        'أستكشف علوم البيانات والذكاء الاصطناعي والتقنية، وأحوّل المعرفة إلى أفكار وحلول رقمية عملية.',
      pillarsLine:
        'علوم البيانات · الذكاء الاصطناعي · تحليل البيانات · الابتكار الرقمي',
      explorePortfolio: 'استكشف أعمالي',
      discoverJourney: 'اكتشف رحلتي',
      downloadCv: 'تحميل سيرتي الذاتية',
      downloadingCv: 'جارٍ تجهيز السيرة الذاتية...',
      downloadError: 'تعذّر تحميل ملف السيرة الذاتية. يرجى المحاولة مرة أخرى أو مراجعة الملف في إدارة المحتوى.',
      whatsapp: 'واتساب',
      linkedin: 'لينكدإن',
      constellation: ['البيانات', 'الذكاء الاصطناعي', 'التقنية', 'الابتكار'],
      atAGlance: 'نظرة سريعة',
      statProjects: 'المشاريع',
      statCertificates: 'الشهادات',
      statExperiments: 'التجارب',
      statLearning: 'الدورات والملاحظات',
      viewPortraitAria: 'عرض صورة',
    },
    about: {
      kicker: '',
      title: 'نبذة عني',
      readMore: 'اقرأ المزيد',
      showLess: 'إظهار أقل',
      educationTitle: 'التعليم',
      experienceTitle: 'الخبرات والتدريب',
      interestsTitle: 'مجالات الاهتمام',
      linkEducation: 'عرض التعليم',
      linkExperience: 'عرض الخبرات',
      linkSkills: 'استكشف المهارات',
    },
    portfolio: {
      kicker: '',
      title: 'معرض أعمالي',
      tabs: {
        all: 'الكل',
        projects: 'المشاريع',
        education: 'التعليم',
        certificates: 'الشهادات',
        learning: 'الدورات والتعلم',
        experience: 'الخبرات والإنجازات',
      },
      filterAllTypes: 'الكل',
      viewCaseStudy: 'عرض التفاصيل',
      viewProject: 'عرض التفاصيل',
      inspectCertificate: 'معاينة الشهادة',
      viewLarger: 'عرض بالحجم الكامل',
      verify: 'التحقق',
      renderingPreview: 'جارٍ تجهيز المعاينة…',
      academicEducation: 'المسار الأكاديمي',
      certificatesGallery: 'الشهادات المعتمدة',
      practicalExperience: 'الخبرات العملية والتدريب',
      teamCollaboration: 'مشاركة وإنجاز جماعي',
      allLearningBuckets: {
        All: 'الكل',
        Notes: 'ملاحظات دراسية',
        Courses: 'ملخصات الدورات',
        'Code & Resources': 'أكواد ومصادر',
        'Personal Observation': 'أفكار وتجارب',
      },
      searchLearningPlaceholder: 'ابحث في الملاحظات والدورات وأكواد Python و SQL...',
      searchCertificatesPlaceholder: 'ابحث في الشهادات بالاسم أو الجهة المانحة...',
      allSubjects: 'جميع المجالات',
      reset: 'إعادة ضبط',
      noLearningResults: 'لا توجد نتائج مطابقة لخيارات البحث الحالية.',
      noCertResults: 'لا توجد شهادات مطابقة للتصفية الحالية.',
      expandDetails: 'عرض التفاصيل',
      hideDetails: 'إخفاء التفاصيل',
      relatedCapabilities: 'المهارات المرتبطة',
      downloadFile: 'تحميل الملف',
      openLink: 'فتح الرابط',
      copy: 'نسخ',
      copied: 'تم النسخ',
      kindFilters: {
        all: 'الكل',
        enterprise: 'أنظمة مؤسسية',
        saas: 'مفاهيم SaaS',
        website: 'مواقع ويب',
        concept: 'مفاهيم ابتكارية',
      },
      certFilters: {
        all: 'الكل',
        certificates: 'شهادات مهنية وتقنية',
        achievements: 'إنجازات ومشاركات',
      },
    },
    skills: {
      kicker: '',
      title: 'المهارات والتقنيات',
      allDomains: 'الكل',
      allAreasLabel: 'جميع المهارات',
      showAllDomains: 'عرض الكل',
      areaSingular: 'مهارة',
      areaPlural: 'مهارات',
      relatedTools: 'الأدوات والمقررات المرتبطة',
      connectedProjects: 'المشاريع المرتبطة',
      noProjectsYet: 'مطبقة ضمن الدراسة العملية والمشاريع التقنية.',
      libraryLabel: 'الدورات والملاحظات',
      labLabel: 'التجارب',
      journeyLabel: 'محطات الرحلة',
      noneLinkedYet: 'لا توجد عناصر مرتبطة حالياً',
      connectedCapabilities: 'مهارات مترابطة',
      selectPrompt: 'اختر أي مهارة لاستعراض الأدوات والمشاريع والموارد المرتبطة بها.',
    },
    journey: {
      kicker: '',
      title: 'رحلتي',
      allCategories: 'الكل',
      emptyFilter: 'لا توجد محطات مسجلة تحت هذا التصنيف بعد.',
      viewInPortfolio: 'عرض في معرض أعمالي',
    },
    lab: {
      kicker: '',
      title: 'مختبر الابتكار',
      launchSandbox: 'تشغيل التجربة',
      closeSandbox: 'إغلاق',
      hypothesis: 'الفرضية',
      observations: 'الملاحظات',
      focus: 'التركيز',
      copyCode: 'نسخ الكود',
      copied: 'تم النسخ',
      reconcileTolerance: 'هامش مطابقة العقود المسموح',
      reconcileHint: 'عينة تفاعلية لمطابقة بيانات الوحدات السكنية والعقود.',
      flaggedLabel: 'حالات للمراجعة',
      unitId: 'رقم الوحدة',
      capacity: 'السعة',
      occupied: 'المشغول',
      contract: 'العقد',
      variance: 'نسبة الاختلاف',
      auditCheck: 'حالة المطابقة',
      reviewRequired: 'تتطلب مراجعة',
      aligned: 'متطابقة',
      statusActive: 'نشط',
      statusPending: 'قيد التجديد',
      occupancyDataset: 'نسبة الإشغال',
      manpowerDataset: 'توزيع القوى العاملة',
      yardDataset: 'حمل الساحة',
      barsMode: 'أعمدة',
      profileMode: 'منحنى',
      targetBaseline: 'المستهدف',
      decisionCutoff: 'عتبة التصنيف (Threshold)',
      cutoffHint: 'حرّك المؤشر لملاحظة التغير الفوري بين الدقة والاستدعاء.',
      precision: 'الدقة (Precision)',
      recall: 'الاستدعاء (Recall)',
      truePositives: 'توقع صحيح موجب',
      falsePositives: 'توقع موجب خاطئ',
      yardInstruction: 'اضغط على أي موقع حاوية لتبديل الأولوية (عادي ← أولوية ← عاجل)',
      yardHint: 'الصف الأول أقرب لبوابة الخروج؛ وضع الحالات العاجلة في العمق يزيد إعادة المناولة.',
      rehandleIndex: 'مؤشر إعادة المناولة',
      reset: 'إعادة ضبط',
      gateCorridor: 'ممر بوابة الخروج (الصف الأول — الأقل مسافة)',
      urgentBays: 'المواقع العاجلة',
      bay: 'موقع',
      tierStandard: 'عادي',
      tierPriority: 'أولوية',
      tierUrgent: 'عاجل',
      previewUnitCheck: 'فحص الوحدات والعقود',
      previewTolerance: 'هامش السماح',
    },
    connect: {
      kicker: '',
      line1: 'عندك فكرة؟',
      line2: 'يسعدني نتواصل.',
      linkedin: 'لينكدإن',
      whatsapp: 'واتساب',
      github: 'GitHub',
      viewCv: 'تحميل سيرتي الذاتية',
      copyright: '© 2026 مريم خالد هواش',
    },
    caseStudy: {
      backToPortfolio: 'العودة إلى معرض أعمالي',
      coreScope: 'أبرز النقاط',
      linkedCapabilities: 'التقنيات والمهارات المرتبطة',
      overview: 'نظرة عامة',
      problem: 'الفكرة والتحدي',
      solution: 'التوجه والحل المقترح',
      implementedScope: 'النطاق الحالي',
      plannedRoadmap: 'التطوير المستقبلي',
      planningStage: 'حاليًا في مرحلة التصميم وبناء المفهوم.',
      noPlannedExtensions: 'لا توجد إضافات مدرجة حاليًا.',
      myContribution: 'دوري في العمل',
      outcomes: 'الدروس والنتائج المستفادة',
      visuals: 'الوسائط والصور',
      exploreRelated: 'استكشف أعمالاً ذات صلة',
      relatedProject: 'مشروع ذو صلة',
      labModule: 'مختبر الابتكار',
      learningNote: 'ملاحظة تعليمية',
      visitProjectLink: 'فتح رابط المشروع',
    },
    lightbox: {
      downloadSource: 'تحميل الملف الأصلي',
      openOriginal: 'عرض الملف الأصلي',
      close: 'إغلاق',
    },
    confirm: {
      confirmDelete: 'تأكيد الحذف',
      cancel: 'إلغاء',
      closeAria: 'إغلاق نافذة التأكيد',
    },
    admin: {
      badge: 'دخول خاص',
      setupTitle: 'إعداد رمز إدارة الاستوديو',
      setupSubtitle:
        'اختر رمز مرور للإدارة (8 أحرف على الأقل) لتفعيل لوحة Studio CMS وحماية تعديلات الموقع على الخادم.',
      loginTitle: 'تسجيل الدخول إلى Studio CMS',
      loginSubtitle:
        'أدخل رمز مرور الإدارة لتعديل المشاريع والشهادات والسيرة الذاتية وإعدادات الموقع.',
      passcodeLabel: 'رمز مرور الإدارة',
      confirmPasscodeLabel: 'تأكيد رمز المرور',
      passcodePlaceholder: 'أدخل رمز المرور...',
      setupSubmit: 'حفظ الرمز وفتح الإدارة',
      loginSubmit: 'تسجيل الدخول',
      verifying: 'جارٍ التحقق...',
      cancel: 'إلغاء',
      closeAria: 'إغلاق نافذة الدخول',
      mismatchError: 'رمز المرور وتأكيده غير متطابقين.',
      lengthError: 'يجب أن يتكون رمز المرور من 8 أحرف على الأقل.',
      authFailed: 'تعذّر التحقق من رمز المرور.',
    },
    cms: {
      title: 'إدارة محتوى الاستوديو (Studio CMS)',
      subtitle: 'تُحفظ التعديلات في المتصفح وتُزامن بأمان مع الخادم بعد التحقق من الجلسة.',
      subtitleLocal:
        'وضع التحرير المحلي في المتصفح (IndexedDB / localStorage). لا توجد مصادقة خادم مفعّلة على هذه الاستضافة الثابتة.',
      closeAria: 'إغلاق إدارة المحتوى',
      signOut: 'تسجيل الخروج',
      tabs: {
        projects: 'المشاريع',
        skills: 'المهارات والتقنيات',
        education: 'التعليم والخبرات',
        bootcamp: 'المعسكر والمعرض',
        achievements: 'الشهادات',
        journey: 'رحلتي',
        library: 'مكتبة التعلم',
        experiments: 'مختبر الابتكار',
        about: 'الصفحة الرئيسية والملف',
        contact: 'التواصل والسيرة الذاتية',
        storage: 'النسخ الاحتياطي والتخزين',
      },
      common: {
        edit: 'تعديل',
        delete: 'حذف',
        cancel: 'إلغاء',
        save: 'حفظ',
        backToList: 'العودة للقائمة',
        hidden: 'مخفي',
        visible: 'ظاهر',
        none: 'بدون',
        requiredHint: 'يرجى تعبئة الحقول المطلوبة.',
        uploadFailed: 'تعذّر رفع الملف',
        activeFile: 'الملف النشط',
        attached: 'مرفق',
        download: 'تحميل',
        remove: 'إزالة',
        toggleShowHint: 'إظهار في الموقع العام',
        toggleHideHint: 'إخفاء من الموقع العام',
        importSuccess: 'تم استيراد النسخة الاحتياطية بنجاح.',
        importInvalid: 'صيغة ملف JSON غير صالحة لبيانات الموقع.',
        importFailed: 'تعذّرت قراءة ملف JSON.',
        bilingualHeading: 'المحتوى ثنائي اللغة (العربية والإنجليزية)',
        enFieldBadge: 'المحتوى الإنجليزي (EN)',
        arFieldBadge: 'المحتوى العربي (AR)',
        bilingualHelper: 'أدخلي النص الإنجليزي والعربي معاً ليظهر كل عنصر بصورة متكاملة عند تبديل اللغة.',
      },
      projectsTab: {
        heading: 'إدارة المشاريع',
        subheading: 'رتّبي أولوية العرض، وحدّثي حالة كل مشروع، أو عدّلي تفاصيل دراسة الحالة.',
        newProject: 'مشروع جديد',
        editing: 'تعديل:',
        backToProjects: 'العودة لقائمة المشاريع',
        featuredWork: 'أعمال مميزة',
        otherWork: 'أعمال وتجارب إضافية',
        moveHigherAria: 'تقديم الترتيب:',
        moveLowerAria: 'تأخير الترتيب:',
        statusAria: 'حالة المشروع:',
        deleteTitle: 'حذف المشروع',
        deleteConfirm: 'هل أنتِ متأكدة من حذف هذا المشروع؟ لا يمكن التراجع عن هذا الإجراء.',
        savedOrder: 'تم تحديث ترتيب أولوية المشاريع.',
        savedStatus: 'تم تحديث حالة المشروع.',
        savedProject: 'تم حفظ المشروع بنجاح.',
        deletedProject: 'تم حذف المشروع.',
        requiredError: 'عنوان المشروع والنظرة العامة مطلوبان.',
        fields: {
          title: 'العنوان *',
          tier: 'القسم',
          status: 'الحالة',
          kindLabel: 'نوع العمل (مثال: نظام مؤسسي، مفهوم SaaS، موقع ويب، مفهوم ابتكاري)',
          kindPlaceholder: 'نظام مؤسسي / مفهوم SaaS / موقع ويب',
          category: 'التصنيف',
          priority: 'ترتيب الأولوية',
          domain: 'المجال',
          subtitle: 'الوصف المختصر',
          coverVisual: 'صورة الغلاف (رفع صورة أو إدخال مسار)',
          uploadCover: 'رفع غلاف',
          overview: 'نظرة عامة *',
          problem: 'التحدي / المشكلة',
          solution: 'الحل المقترح',
          implementedFeatures: 'المزايا المنفذة (سطر لكل بند)',
          plannedFeatures: 'التطوير المستقبلي (سطر لكل بند)',
          contribution: 'دوري في العمل',
          outcomes: 'النتائج والدروس المستفادة',
          linkSkillsTitle: 'ربط المشروع بالمهارات والتقنيات',
          technologiesList: 'قائمة التقنيات (مفصولة بفاصلة)',
          projectUrl: 'رابط المشروع أو العرض المباشر (اختياري)',
          screenshotsTitle: 'لقطات الشاشة والوسائط',
          uploadScreenshot: 'رفع لقطة شاشة',
          screenshotCaption: 'وصف الصورة',
          removeShotTitle: 'إزالة الصورة',
          removeShotMsg: 'هل تريدين إزالة هذه الصورة من المشروع؟',
          saveBtn: 'حفظ المشروع',
        },
      },
      skillsTab: {
        heading: 'المهارات والتقنيات',
        addBtn: 'إضافة مهارة',
        newSkill: 'مهارة جديدة',
        editingSkill: 'تعديل:',
        deleteTitle: 'حذف المهارة',
        deleteMsg: 'هل تريدين إزالة هذه المهارة من قائمة المهارات؟',
        saved: 'تم حفظ المهارة.',
        removed: 'تمت إزالة المهارة.',
        requiredError: 'اسم المهارة مطلوب.',
        fields: {
          name: 'الاسم *',
          category: 'المجال',
          manualLevel: 'تصنيف التركيز (اختياري)',
          manualPlaceholder: 'اتركيه فارغاً أو حدديه يدوياً',
          notes: 'ماذا أحلل وأبني وأحل بهذه المهارة',
          tools: 'الأدوات والتقنيات الداعمة (مفصولة بفاصلة)',
          toolsPlaceholder: 'مثال: Python, SQL, Pandas',
          saveBtn: 'حفظ المهارة',
        },
      },
      journeyTab: {
        heading: 'محطات الرحلة',
        addBtn: 'إضافة محطة',
        editTitle: 'تعديل المحطة',
        newTitle: 'محطة جديدة',
        deleteTitle: 'حذف المحطة',
        deleteMsg: 'هل تريدين حذف هذه المحطة من مسار الرحلة؟',
        saved: 'تم حفظ المحطة.',
        deleted: 'تم حذف المحطة.',
        visibleToast: 'أصبحت المحطة ظاهرة في الموقع.',
        hiddenToast: 'تم إخفاء المحطة من الموقع.',
        requiredError: 'عنوان المحطة ووصفها مطلوبان.',
        fields: {
          title: 'العنوان *',
          category: 'التصنيف',
          timeframe: 'الفترة الزمنية',
          timeframePlaceholder: 'مثال: 2026',
          org: 'الجهة / المصدر',
          description: 'الوصف *',
          takeaways: 'أهم الدروس المستفادة (سطر لكل نقطة)',
          saveBtn: 'حفظ المحطة',
        },
      },
      libraryTab: {
        heading: 'مكتبة التعلم',
        addBtn: 'إضافة مورد تعليمي',
        editTitle: 'تعديل المورد',
        newTitle: 'مورد تعليمي جديد',
        deleteTitle: 'حذف المورد',
        deleteMsg: 'هل تريدين حذف هذا المورد من مكتبة التعلم؟',
        saved: 'تم حفظ المورد التعليمي.',
        deleted: 'تم حذف المورد.',
        visibleToast: 'أصبح المورد ظاهراً في الموقع.',
        hiddenToast: 'تم إخفاء المورد من الموقع.',
        requiredError: 'عنوان المورد والملخص مطلوبان.',
        fields: {
          title: 'العنوان *',
          type: 'النوع',
          subject: 'الموضوع',
          technology: 'التقنية',
          course: 'الدورة / المصدر',
          status: 'الحالة',
          date: 'التاريخ',
          relatedProject: 'المشروع المرتبط',
          summary: 'الملخص *',
          codeSnippet: 'مقتطف كود (اختياري)',
          externalUrl: 'رابط خارجي (اختياري)',
          tags: 'الوسوم (مفصولة بفاصلة)',
          uploadLabel: 'رفع ملف PDF أو مورد تعليمي (الحد الأقصى 4MB)',
          uploadBtn: 'رفع ملف',
          saveBtn: 'حفظ المورد',
        },
      },
      experimentsTab: {
        heading: 'تجارب مختبر الابتكار',
        addBtn: 'إضافة تجربة',
        editTitle: 'تعديل التجربة',
        newTitle: 'تجربة جديدة',
        deleteTitle: 'حذف التجربة',
        deleteMsg: 'هل تريدين حذف هذه التجربة من مختبر الابتكار؟',
        saved: 'تم حفظ التجربة.',
        deleted: 'تم حذف التجربة.',
        visibleToast: 'أصبحت التجربة ظاهرة في الموقع.',
        hiddenToast: 'تم إخفاء التجربة من الموقع.',
        requiredError: 'عنوان التجربة والملخص مطلوبان.',
        fields: {
          title: 'العنوان *',
          domain: 'المجال',
          summary: 'الملخص *',
          hypothesis: 'الفرضية',
          observations: 'الملاحظات',
          technologies: 'التقنيات (مفصولة بفاصلة)',
          relatedProject: 'المشروع المرتبط',
          pythonCode: 'كود Python',
          saveBtn: 'حفظ التجربة',
        },
      },
      achievementsTab: {
        heading: 'الشهادات والإنجازات',
        addBtn: 'إضافة شهادة / إنجاز',
        editTitle: 'تعديل الشهادة أو الإنجاز',
        newTitle: 'شهادة / إنجاز جديد',
        deleteTitle: 'حذف الشهادة',
        deleteMsg: 'هل تريدين حذف هذا العنصر من الشهادات والإنجازات؟',
        saved: 'تم حفظ الشهادة / الإنجاز.',
        deleted: 'تم الحذف بنجاح.',
        visibleToast: 'أصبحت الشهادة ظاهرة في الموقع.',
        hiddenToast: 'تم إخفاء الشهادة من الموقع.',
        requiredError: 'العنوان والوصف مطلوبان.',
        fields: {
          title: 'العنوان *',
          category: 'التصنيف',
          issuer: 'الجهة المانحة / السياق',
          date: 'التاريخ',
          description: 'الوصف *',
          hoursOrGrade: 'الساعات / التقدير / تفاصيل التحقق (اختياري)',
          hoursPlaceholder: 'مثال: 48 ساعة تدريبية · امتياز',
          attachmentType: 'نوع المرفق',
          imageType: 'صورة',
          pdfType: 'ملف PDF',
          credentialUrl: 'رابط التحقق من الشهادة (اختياري)',
          uploadLabel: 'رفع ملف الشهادة (PDF أو صورة)',
          uploadBtn: 'رفع الشهادة',
          saveBtn: 'حفظ الشهادة',
        },
      },
      aboutTab: {
        saved: 'تم تحديث بيانات الصفحة الرئيسية والملف الشخصي.',
        requiredError: 'الاسم الكامل والعنوان الرئيسي مطلوبان.',
        fullName: 'الاسم الكامل *',
        tagline: 'الشعار اللفظي',
        headline: 'العنوان الرئيسي *',
        heroDesc: 'الوصف الداعم في الواجهة',
        heroShortIntro: 'التعريف الشخصي المختصر',
        aboutIntro: 'المقدمة التعريفية',
        aboutBio: 'النبذة التفصيلية في قسم نبذة عني',
        focusAreas: 'مجالات الاهتمام (سطر لكل مجال)',
        locationLabel: 'الموقع / التسمية',
        portraitLabel: 'رفع الصورة الشخصية (نسبة 3:4 موصى بها)',
        uploadPortrait: 'رفع صورة شخصية',
        restorePortrait: 'استعادة الصورة الأساسية',
        saveBtn: 'حفظ بيانات الواجهة والملف',
      },
      educationTab: {
        eduHeading: 'المسار الأكاديمي',
        eduSubheading: 'يُدار المسار الأكاديمي بشكل منفصل عن شهادات الدورات القصيرة.',
        addEdu: 'إضافة مؤهل',
        deleteEduTitle: 'حذف سجل التعليم',
        deleteEduMsg: 'هل تريدين إزالة هذا السجل التعليمي؟',
        savedEdu: 'تم حفظ سجل التعليم.',
        deletedEdu: 'تم حذف سجل التعليم.',
        requiredEduError: 'المؤهل والجهة التعليمية مطلوبان.',
        degree: 'الشهادة / الدبلوم *',
        institution: 'الجهة التعليمية *',
        statusOrDate: 'الحالة / التاريخ',
        gradeOrGpa: 'المعدل / التقدير (اختياري)',
        description: 'الوصف',
        uploadCertImg: 'رفع صورة وثيقة التخرج',
        saveEduBtn: 'حفظ المؤهل',
        expHeading: 'الخبرات والأدوار العملية',
        addRole: 'إضافة خبرة',
        deleteRoleTitle: 'حذف الخبرة',
        deleteRoleMsg: 'هل تريدين إزالة هذه الخبرة؟',
        savedRole: 'تم حفظ الخبرة العملية.',
        deletedRole: 'تم حذف الخبرة العملية.',
        requiredRoleError: 'المسمى والجهة مطلوبان.',
        roleTitle: 'المسمى / الدور *',
        organization: 'الجهة / المؤسسة *',
        contextPeriod: 'السياق / الفترة',
        saveRoleBtn: 'حفظ الخبرة',
      },
      bootcampTab: {
        saved: 'تم تحديث بيانات المعسكر ومعرض الصور.',
        title: 'عنوان المعسكر',
        dates: 'التواريخ',
        projectTitle: 'عنوان مشروع الفريق',
        hostAndPartners: 'الجهة المستضيفة والشركاء',
        summary: 'ملخص فكرة الفريق',
        disclaimer: 'ملاحظة التوثيق الجماعي',
        galleryHeading: 'معرض صور المعسكر',
        uploadPhoto: 'رفع صورة من المعسكر',
        deckHeading: 'عرض الفريق التقديمي (PDF — يُعاين كصورة)',
        noDeck: 'لا يوجد ملف عرض مرفوع',
        replaceDeck: 'استبدال ملف العرض PDF',
        saveBtn: 'حفظ المعسكر والمعرض',
      },
      contactTab: {
        saved: 'تم حفظ روابط التواصل وإعدادات السيرة الذاتية.',
        notice:
          'تُغذي روابط التواصل وإعدادات السيرة الذاتية أدناه أزرار الواجهة وقسم تواصل معي، مع إخفاء البريد الإلكتروني عن العرض العام.',
        whatsappLabel: 'رقم واتساب',
        directLink: 'الرابط المباشر:',
        linkedinLabel: 'رابط ملف LinkedIn',
        githubLabel: 'رابط GitHub (اختياري)',
        cvSectionTitle: 'ملف السيرة الذاتية الرسمي وخيار العرض العام',
        uploadCv: 'رفع ملف سيرة ذاتية بديل (PDF)',
        restoreCv: 'استعادة السيرة الذاتية الرسمية المرفوعة',
        activeCv: 'الملف النشط:',
        showCvToggle: 'إظهار زر تحميل السيرة الذاتية للزوار في الواجهة وقسم التواصل',
        saveBtn: 'حفظ روابط التواصل والسيرة الذاتية',
      },
      storageInfo: {
        heading: 'بنية التخزين والنسخ الاحتياطي',
        body: 'يتم حفظ تعديلاتك وترتيب المشاريع والصور وملفات PDF تلقائياً في متصفحك (IndexedDB و localStorage) مع مزامنتها مع النسخة المحمية على الخادم عند تسجيل الدخول.',
        bodyLocal:
          'يتم حفظ تعديلاتك وترتيب المشاريع والصور وملفات PDF محلياً في هذا المتصفح عبر IndexedDB مع نسخة احتياطية في localStorage. صدّري نسخة JSON لنقل التعديلات بين الأجهزة.',
        exportJson: 'تصدير نسخة JSON',
        importJson: 'استيراد نسخة JSON',
        resetDefaults: 'استعادة الإعدادات الافتراضية',
        resetTitle: 'استعادة المحتوى الافتراضي',
        resetMessage:
          'سيتم إرجاع جميع المشاريع والمهارات والملاحظات والملف الشخصي إلى الوضع الافتراضي. يُنصح بتصدير نسخة احتياطية أولاً للاحتفاظ بتعديلاتك.',
        resetDone: 'تمت استعادة الإعدادات الافتراضية.',
        deployTitle: 'الاستضافة والحماية',
        deployBody:
          'يتصفح الزوار الموقع بصلاحية قراءة فقط مع إخفاء أدوات إدارة المحتوى، ولا يُسمح بأي تعديل على الخادم إلا بعد التحقق من جلسة المسؤول. وعند النشر الثابت على Cloudflare يلزم استخدام Cloudflare Access أو Cloudflare Pages Functions مع D1/KV.',
        deployTitleLocal: 'التحرير المحلي في المتصفح مقابل النشر السحابي المشترك',
        deployBodyLocal:
          'لا يوجد خادم مصادقة خلفي مفعّل على هذه الاستضافة الثابتة (Cloudflare Pages). التعديلات المحفوظة هنا تبقى في متصفحك الحالي فقط (IndexedDB / localStorage) ولا تظهر للزوار الآخرين، ولا توجد كلمة مرور وهمية في الواجهة. لمشاركة التعديلات مع جميع الزوار وحماية إدارة المحتوى، يلزم تفعيل Cloudflare Access مع Cloudflare Pages Functions وقاعدة Cloudflare D1 وتخزين R2.',
        localModeBadge: 'وضع المتصفح المحلي (غير منشور للزوار)',
        cloudReadyTitle: 'جاهزية التكامل المستقبلي مع Cloudflare D1 و R2',
        cloudReadyBody:
          'بنية محوّل التخزين (Storage Adapter) جاهزة للربط المستقبلي مع Cloudflare D1 (لبيانات المعرض ثنائية اللغة) و Cloudflare R2 (لملف السيرة الذاتية وصور الشهادات والمشاريع) تحت حماية Cloudflare Access.',
      },
    },
  },
} as const;

// ============================================================================
// BILINGUAL SEED DATA TRANSLATIONS (NON-DESTRUCTIVE OVERLAY)
// ============================================================================

const PROJECT_STATUS_AR: Record<string, string> = {
  Concept: 'مفهوم',
  'In Progress': 'قيد التطوير',
  Prototype: 'نموذج أولي',
  Completed: 'مكتمل',
  Deployed: 'قيد التشغيل',
};

const SKILL_CATEGORY_LABEL_EN: Record<SkillCategory, string> = {
  'Data & Analytics': 'Data & Analytics',
  'Artificial Intelligence': 'Artificial Intelligence & Machine Learning',
  'Programming & Data Processing': 'Programming & Data Processing',
  'Digital Solutions & Automation': 'Digital Solutions & Automation',
  'Innovation & Problem Solving': 'Innovation & Problem Solving',
};

const SKILL_CATEGORY_LABEL_AR: Record<SkillCategory, string> = {
  'Data & Analytics': 'البيانات والتحليلات',
  'Artificial Intelligence': 'الذكاء الاصطناعي وتعلم الآلة',
  'Programming & Data Processing': 'البرمجة ومعالجة البيانات',
  'Digital Solutions & Automation': 'الحلول الرقمية والأتمتة',
  'Innovation & Problem Solving': 'الابتكار وحل المشكلات',
};

const JOURNEY_CATEGORY_AR: Record<JourneyCategory, string> = {
  'Learning Milestone': 'محطة تعليمية',
  Course: 'دورة تدريبية',
  Certification: 'شهادة مهنية',
  'New Technology': 'تقنية واستكشاف',
  'Practical Experience': 'خبرة عملية',
  Achievement: 'إنجاز ومشاركة',
};

const LIBRARY_TYPE_AR: Record<LibraryItemType, string> = {
  Note: 'ملاحظة دراسية',
  'Course Summary': 'ملخص دورة',
  'Code Snippet': 'نموذج برمجي',
  'PDF Resource': 'ملف معرفي',
  'Learning Link': 'مرجع تعليمي',
  Certificate: 'شهادة',
  'Personal Observation': 'فكرة وتجربة',
};

const ACHIEVEMENT_CATEGORY_AR: Record<AchievementCategory, string> = {
  Certificate: 'شهادة',
  'Completed Course': 'دورة مكتملة',
  'Project Milestone': 'إنجاز مشروع',
  'Technical Accomplishment': 'إنجاز تقني',
  'Learning Achievement': 'مشاركة وإنجاز',
};

const LEARNING_STATUS_AR: Record<LearningStatus, string> = {
  Planned: 'مخطط له',
  'In Progress': 'قيد التعلم',
  Completed: 'مكتمل',
  Reference: 'مرجع',
};

const TECHNOLOGY_TAG_AR: Record<string, string> = {
  'data analysis': 'تحليل البيانات',
  'machine learning': 'تعلم الآلة',
  'artificial intelligence': 'الذكاء الاصطناعي',
  'data-driven applications': 'التطبيقات المعتمدة على البيانات',
  'web requests': 'طلبات الويب',
  'web scraping': 'استخلاص بيانات الويب',
  'web scraping fundamentals': 'أساسيات استخلاص بيانات الويب',
  'data science': 'علوم البيانات',
  'operational systems & data organization': 'الأنظمة التشغيلية وتنظيم البيانات',
  optimization: 'التحسين التشغيلي',
};

export function localizeLearningStatus(status: LearningStatus | string, lang: Language): string {
  if (lang === 'en') return status;
  return LEARNING_STATUS_AR[status as LearningStatus] ?? status;
}

export function localizeTechnologyTag(tag: string, lang: Language): string {
  if (lang === 'en') return tag;
  return TECHNOLOGY_TAG_AR[tag.trim().toLowerCase()] ?? tag;
}

export function localizeSkillCategory(cat: SkillCategory, lang: Language): string {
  return lang === 'ar' ? SKILL_CATEGORY_LABEL_AR[cat] ?? cat : SKILL_CATEGORY_LABEL_EN[cat] ?? cat;
}

export function localizeJourneyCategory(cat: JourneyCategory, lang: Language): string {
  return lang === 'ar' ? JOURNEY_CATEGORY_AR[cat] ?? cat : cat;
}

export function localizeLibraryType(type: LibraryItemType, lang: Language): string {
  return lang === 'ar' ? LIBRARY_TYPE_AR[type] ?? type : type;
}

export function localizeAchievementCategory(cat: AchievementCategory, lang: Language): string {
  return lang === 'ar' ? ACHIEVEMENT_CATEGORY_AR[cat] ?? cat : cat;
}

export function localizeProjectStatus(status: string, lang: Language): string {
  if (lang === 'en') return status;
  return PROJECT_STATUS_AR[status] ?? status;
}

// Seed Arabic records keyed by stable ID
const PROFILE_AR = {
  fullName: 'مريم خالد هواش',
  tagline: 'معرفتي. رؤيتي. إبداعاتي.',
  heroShortIntro:
    'أستكشف علوم البيانات والذكاء الاصطناعي والتقنية، وأحوّل المعرفة إلى أفكار وحلول رقمية عملية.',
  aboutIntro:
    'أهتم بعلوم البيانات والذكاء الاصطناعي والتقنية. أحب التعلّم واستكشاف الأفكار الجديدة وتحويل المعرفة إلى حلول رقمية وتطبيقات عملية.',
  aboutBio:
    'يربط مساري بين جانبين متكاملين: الإدارة التنظيمية من جهة، وتقنيات البيانات والذكاء الاصطناعي من جهة أخرى. بعد تخرجي بدبلوم مشارك في إدارة الموارد البشرية من أكاديمية التعلم بمعدل 4.00 من 5 (تقدير جيد جداً) وخوضي تجربة التدريب التعاوني في bluesky coffee، توسعت في مجال الذكاء الاصطناعي وعلوم البيانات عبر برامج مبادرة سماي من SDAIA، ودورة Python وطلبات الويب من CodeSignal، والتدريب التخصصي في الذكاء الاصطناعي لدى البواني، ودبلوم الذكاء الاصطناعي الحالي في الأكاديمية الوطنية لتقنية المعلومات (NITA).\n\nوبالتوازي مع الدراسة، أعمل على تصميم وتطوير مفاهيم ومشاريع رقمية متنوعة تشمل الأنظمة التشغيلية لإدارة السكن والعقارات، ومفهوم أنظمة الأعمال الذكية، والمواقع العقارية، وتحسين توزيع الساحات، إلى جانب المشاركات الجماعية في المعسكرات الابتكارية.',
  aboutFocusAreas: [
    'الذكاء الاصطناعي وتعلم الآلة',
    'تحليل البيانات و Python و SQL',
    'بناء الحلول الرقمية المعتمدة على البيانات',
    'طلبات الويب وأساسيات استخلاص البيانات',
  ],
  locationLabel: 'MKH | مريم خالد هواش',
};

const PROJECTS_AR: Record<string, Partial<ProjectItem>> = {
  'proj-albawani-property': {
    title: 'AL BAWANI — إدارة السكن والعقارات',
    subtitle:
      'نظام لإدارة السكن والعقارات والمباني والوحدات والإشغال والعقود، مع تنظيم البيانات ومطابقة السجلات والإجراءات التشغيلية.',
    kindLabel: 'نظام مؤسسي',
    category: 'نظام مؤسسي · إدارة العقارات والعقود',
    domain: 'الأنظمة التشغيلية وتنظيم البيانات',
    overview:
      'نظام تشغيلي مؤسسي يجمع بين ركيزتين منفصلتين ومتكاملتين: إدارة السكن (متابعة السعات الاستيعابية وتسكين الوحدات ونسب الإشغال) وإدارة العقارات والعقود (تنظيم سجلات المباني والوحدات والعقود ومطابقة السجلات والإجراءات التشغيلية).',
    businessProblem:
      'عند إدارة بيانات الإشغال السكني بشكل منفصل عن سجلات العقود والمباني، قد تظهر تكرارات في البيانات وصعوبة في مطابقة السجلات ومتابعة حالة الوحدات بدقة.',
    proposedSolution:
      'تنظيم هيكل البيانات ليفصل بين العمليات اليومية لإدارة السكن وبين الحوكمة الإدارية للعقارات والعقود، مع ربطهما عبر معرفات موحدة للمباني والوحدات.',
    myContribution:
      'المشاركة ضمن مسار التدريب التخصصي في الذكاء الاصطناعي في صياغة أفكار تنظيم البيانات، ومطابقة الجداول، وتوضيح الفصل بين عمليات إدارة السكن وإدارة العقود والمباني.',
    highlights: [
      'فصل واضح بين إدارة السكن اليومية وإدارة العقارات والعقود',
      'تنظيم سجلات المباني والوحدات وحالة الإشغال',
      'تدقيق ومطابقة السجلات بين العقود والطاقة الاستيعابية',
      'دعم وضوح الإجراءات التشغيلية وتقليل التضارب',
    ],
    implementedFeatures: [
      'هيكلة واضحة تفصل عمليات السكن عن سجلات العقود والممتلكات',
      'توحيد مراجع المباني والوحدات في الجداول',
    ],
    plannedFeatures: [
      'توسيع قواعد المطابقة التلقائية وعرض المؤشرات الملخصة',
    ],
    outcomesAndLessons:
      'أكد هذا العمل أن وضوح نموذج البيانات وفصل الصلاحيات والسجلات يسهّل أي تحليل أو تقارير لاحقة.',
  },
  'proj-beyyin': {
    title: 'BEYYIN (بَيِّن) — نظام تشغيل للأعمال',
    subtitle:
      'مفهوم نظام تشغيلي للأعمال يربط بين الوحدات والإجراءات والمهام والموظف الرقمي.',
    kindLabel: 'مفهوم SaaS',
    category: 'مفهوم SaaS · أنظمة الأعمال والذكاء التشغيلي',
    domain: 'أنظمة تشغيل الأعمال الذكية',
    overview:
      'مفهوم نظام تشغيلي للأعمال (BEYYIN / بَيِّن) يهدف إلى ربط وحدات العمل والإجراءات اليومية والمهام في منصة موحدة، مع تصور لموظف رقمي يساعد في توجيه الطلبات وتقليل الاعتماد المباشر على صاحب العمل.',
    businessProblem:
      'في كثير من المنشآت، تمر الرسائل والاعتمادات والمتابعات عبر صاحب العمل يدوياً، مما يصعّب تتبع المهام ويبطئ سرعة الإنجاز.',
    proposedSolution:
      'تصميم تصور معياري يربط الأقسام وسير العمل والأحداث التشغيلية مع قنوات التواصل والموظف الرقمي لتنفيذ المهام المتكررة بانتظام.',
    myContribution:
      'تصميم الفكرة الأساسية للمنتج وبناء تصور الوحدات المترابطة ومسارات العمل المعتمدة على الأحداث.',
    highlights: [
      'مفهوم منصة SaaS تربط وحدات العمل اليومية بسير عمل واضح',
      'ربط المهام والاعتمادات وتدفقات البريد و WhatsApp',
      'تصور الموظف الرقمي لدعم التوجيه والمتابعة التلقائية',
    ],
    implementedFeatures: [
      'تصور البنية العامة للنظام وخريطة الوحدات المترابطة',
      'نموذج أولي لتوجيه المهام والموظف الرقمي',
    ],
    plannedFeatures: [
      'بناء نموذج تفاعلي لمساحة العمل متعددة الأقسام',
      'ربط فعلي لقنوات استقبال الطلبات',
    ],
    outcomesAndLessons:
      'ساعدني المشروع في ربط فهمي الإداري لإجراءات العمل مع تصميم المنتجات الرقمية المدعومة بالذكاء الاصطناعي.',
  },
  'proj-darrem': {
    title: 'DARREM — مشروع تقني عقاري',
    subtitle:
      'مشروع تقني في المجال العقاري يركز على تقديم العقارات وتجربة عرض رقمية واضحة.',
    kindLabel: 'موقع ويب',
    category: 'موقع ويب · التقنية العقارية',
    domain: 'الواجهات الرقمية والعرض العقاري',
    overview:
      'مشروع تقني في المجال العقاري يركز على تقديم واجهة ويب منظمة وواضحة لعرض العقارات والمعلومات الأساسية بطريقة مريحة للمستخدم.',
    businessProblem:
      'كثير من المواقع العقارية تعرض التفاصيل في مساحات مزدحمة تجعل تصفح الخيارات العقارية مرهقاً للمستخدم.',
    proposedSolution:
      'بناء واجهة عرض هادئة ومنظمة تبرز وضوح التصميم وسهولة التصفح على مختلف الشاشات.',
    myContribution:
      'المشاركة في تصميم تجربة الواجهة وتنظيم طريقة العرض الرقمي للعقارات.',
    highlights: [
      'تجربة ويب مصممة لتقديم المحتوى العقاري بوضوح',
      'التركيز على بساطة التصفح وتنظيم العناصر البصرية',
    ],
    implementedFeatures: [
      'تصميم الواجهة المتجاوبة وبنية عرض العقارات',
    ],
    plannedFeatures: [
      'إضافة خيارات بحث وتصفية موسعة مستقبلاً',
    ],
    outcomesAndLessons:
      'تجربة عملية في تحويل وضوح الترتيب البصري وتناسق المسافات إلى واجهة ويب سهلة الاستخدام.',
  },
  'proj-rasu': {
    title: 'RASU — تحسين توزيع الحاويات',
    subtitle:
      'مفهوم لتحسين توزيع الحاويات داخل الساحات من خلال التوزيع المكاني وتقليل عمليات إعادة المناولة.',
    kindLabel: 'مفهوم ابتكاري',
    category: 'مفهوم · الذكاء الاصطناعي والتحسين التشغيلي',
    domain: 'التوزيع المكاني واللوجستيات',
    overview:
      'مفهوم لتحسين توزيع الحاويات داخل الساحات بالاعتماد على التوزيع المكاني وأولوية الخروج، بهدف تقليل عمليات إعادة المناولة غير الضرورية وحركة المعدات. يُعرض المشروع كمفهوم تحليلي ومحاكاة تفاعلية.',
    businessProblem:
      'عدم مراعاة أولوية الخروج عند ترتيب الحاويات يؤدي أحياناً إلى حجب الحاويات العاجلة خلف حاويات متأخرة، مما يضاعف حركات الرفع وإعادة الترتيب.',
    proposedSolution:
      'اقتراح منطق توزيع مكاني يوازن بين القرب من البوابة ومستوى الأولوية، مع وحدة محاكاة تفاعلية في مختبر الابتكار لتجربة السيناريوهات.',
    myContribution:
      'تطوير الفكرة ومنطق التقييم المكاني وبناء المحاكي التفاعلي المصاحب لها.',
    highlights: [
      'مفهوم للتحسين المكاني وتقليل إعادة المناولة في الساحات',
      'الربط بين أولوية المغادرة والموقع الأقرب للبوابة',
      'متاح للتجربة عبر محاكي تفاعلي في مختبر الابتكار',
    ],
    implementedFeatures: [
      'نموذج حساب أثر إعادة المناولة حسب الأولوية والعمق',
      'محاكي توزيع الساحة التفاعلي في مختبر الابتكار',
    ],
    plannedFeatures: [
      'اختبار الخوارزميات على سيناريوهات ساحات متعددة أوسع',
    ],
    outcomesAndLessons:
      'أوضح المشروع كيف يمكن لقواعد مكانية بسيطة أن تجعل المفاضلات التشغيلية مرئية وقابلة للاختبار بوضوح.',
  },
};

const EDUCATION_AR: Record<string, Partial<EducationItem>> = {
  'edu-nita': {
    degree: 'دبلوم الذكاء الاصطناعي',
    institution: 'الأكاديمية الوطنية لتقنية المعلومات (NITA)',
    departmentOrField: 'الذكاء الاصطناعي وتطبيقات البيانات',
    statusOrDate: 'قيد الدراسة حالياً',
    description:
      'دراسة تقنية تطبيقية تركّز على البرمجة بلغة Python، وقواعد البيانات SQL، وتحليل البيانات، وتعلم الآلة، وتطوير تطبيقات معتمدة على البيانات.',
  },
  'edu-aol': {
    degree: 'دبلوم مشارك في إدارة الموارد البشرية',
    institution: 'أكاديمية التعلم',
    departmentOrField: 'قسم التقنية الإدارية',
    statusOrDate: 'تخرجت في 4 مارس 2025',
    gradeOrGpa: 'المعدل 4.00 / 5.00 · جيد جداً',
    description:
      'إتمام درجة الدبلوم المشارك في التقنية الإدارية — تخصص إدارة الموارد البشرية (العام التدريبي 2024/2025)، مما أسس قاعدة متينة في التنظيم الإداري وسير العمل.',
  },
};

const EXPERIENCE_AR: Record<string, Partial<ExperienceItem>> = {
  'exp-role-nita': {
    role: 'طالبة دبلوم الذكاء الاصطناعي',
    organization: 'الأكاديمية الوطنية لتقنية المعلومات (NITA)',
    contextLabel: 'الدراسة الحالية',
    description:
      'تطوير المهارات التطبيقية في Python و SQL وتحليل البيانات وتعلم الآلة وبناء الحلول الرقمية المعتمدة على البيانات.',
  },
  'exp-role-albawani': {
    role: 'متدربة — أخصائية ذكاء اصطناعي',
    organization: 'البواني (Al Bawani)',
    contextLabel: 'تدريب تطبيقي',
    description:
      'المشاركة في التدريب العملي في مجال الذكاء الاصطناعي والأنظمة المنظمة، والعمل على تنظيم البيانات وفهم متطلبات السكن والعقارات والعمليات التشغيلية.',
  },
  'exp-role-bluesky': {
    role: 'متدربة موارد بشرية',
    organization: 'bluesky coffee',
    contextLabel: 'تدريب عملي',
    description:
      'تطبيق مفاهيم الموارد البشرية في بيئة عمل فعلية، ودعم تنظيم سجلات الموظفين والتنسيق الإداري وإجراءات العمل اليومية.',
  },
  'exp-role-aol': {
    role: 'خريجة إدارة الموارد البشرية',
    organization: 'أكاديمية التعلم',
    contextLabel: 'خريجة · مارس 2025',
    description:
      'التخرج بدرجة دبلوم مشارك في إدارة الموارد البشرية بمعدل 4.00 من 5 (جيد جداً)، وبناء أساس تنظيمي مهّد الانتقال نحو الذكاء الاصطناعي والبيانات.',
  },
};

const BOOTCAMP_AR: Partial<BootcampInfo> = {
  title: 'معسكر ابتكار الاستدامة (Sustainability Innovation Bootcamp)',
  dates: '20 – 23 يوليو 2026',
  hostAndPartners:
    'الأكاديمية الوطنية للطاقة (NPA) · الشركاء: NITI، الهيئة السعودية للمهندسين (SCE)، منشآت',
  teamName: 'الفريق الرابع (Team 4)',
  projectTitle: 'نظام الصيانة التنبؤية الذكية للمضخات (SPPM)',
  projectSummary:
    'مفهوم جماعي طوّره الفريق الرابع يعتمد على وحدة استشعار خارجية (لقياس الاهتزاز والحرارة) مقترنة بتحليل الذكاء الاصطناعي لتقييم حالة المضخات الصناعية ودعم قرارات الصيانة التنبؤية قبل حدوث الأعطال المفاجئة.',
  teamMembers: [
    'مريم هواش',
    'منصور الغامدي',
    'وجدان العمري',
    'الوليد الغامدي',
    'عمر طارق',
    'أحمد الزهراني',
    'سارة السالم',
  ],
  disclaimer:
    'عمل جماعي مشترك قدّمه الفريق الرابع خلال معسكر ابتكار الاستدامة (20–23 يوليو 2026) كمفهوم ابتكاري مبني على بيانات الحساسات وتحليل الذكاء الاصطناعي، وليس نظاماً فردياً أو منتجاً منشوراً.',
  presentationPdfLabel: 'العرض التقديمي النهائي للفريق الرابع (PDF)',
  photos: [
    {
      id: 'bc-photo-stage',
      url: '/assets/aistudio/image_b53aa39f.png',
      caption: 'تقديم محور تكامل الذكاء الاصطناعي لمشروع الفريق الرابع (SPPM) على مسرح الأكاديمية الوطنية للطاقة.',
      kind: 'stage',
    },
    {
      id: 'bc-photo-cert',
      url: '/assets/certificates/bootcamp-certificate.png',
      originalUrl: '/assets/aistudio/image_2add3a60.png',
      caption: 'شهادة المشاركة في معسكر ابتكار الاستدامة (20–23 يوليو 2026).',
      kind: 'certificate',
    },
  ],
};

const JOURNEY_AR: Record<string, Partial<JourneyItem>> = {
  'j-transition-hr-tech': {
    title: 'من إدارة الموارد البشرية إلى البيانات والتقنية',
    timeframe: '2025',
    organizationOrSource: 'أكاديمية التعلم · bluesky coffee',
    description:
      'بعد التخرج في إدارة الموارد البشرية واكتساب خبرة عملية في التنسيق الإداري، اتجه فضولي نحو كيفية تبسيط الإجراءات التشغيلية عبر البيانات المنظمة والبرمجيات.',
    keyTakeaways: [],
  },
  'j-entering-ai': {
    title: 'بداية المسار في علوم البيانات والذكاء الاصطناعي',
    timeframe: 'أواخر 2025',
    organizationOrSource: 'سدايا (SDAIA) · CodeSignal',
    description:
      'تأسيس قاعدة معرفية في مفاهيم الذكاء الاصطناعي وأساسيات Python وطلبات الويب، للانتقال من العمل الإداري إلى حل المشكلات تحليلياً وتقنياً.',
    keyTakeaways: [],
  },
  'j-nita-albawani': {
    title: 'دراسة دبلوم الذكاء الاصطناعي والتدريب التطبيقي',
    timeframe: '2025 – مستمر',
    organizationOrSource: 'الأكاديمية الوطنية لتقنية المعلومات (NITA) والبواني',
    description:
      'الجمع بين الدراسة التقنية في دبلوم الذكاء الاصطناعي والتدريب التخصصي في بيئة العمل، لربط نمذجة البيانات العلائقية بعمليات إدارة السكن والعقارات.',
    keyTakeaways: [
      'تطبيق SQL وتنظيم البيانات للفصل بين عمليات السكن اليومية وإدارة العقود والممتلكات',
    ],
  },
  'j-bootcamp': {
    title: 'العمل الجماعي في معسكر ابتكار الاستدامة',
    timeframe: 'يوليو 2026',
    organizationOrSource: 'الأكاديمية الوطنية للطاقة (NPA) · الفريق الرابع',
    description:
      'التعاون ضمن فريق من 7 أعضاء لتصميم مفهوم نظام الصيانة التنبؤية الذكية للمضخات (SPPM) وتقديم محور تكامل الذكاء الاصطناعي على المسرح.',
    keyTakeaways: [
      'ربط قراءات الاهتزاز والحرارة بتنبؤات الصيانة الاستباقية',
    ],
  },
  'j-creations': {
    title: 'تحويل الأفكار إلى مشاريع وتجارب رقمية',
    timeframe: 'مسار مستمر',
    organizationOrSource: 'MKH',
    description:
      'تطوير وصقل مفاهيم رقمية متعددة تشمل BEYYIN و DARREM و RASU مع الاستمرار في تطبيق Python و SQL والنماذج التحليلية التفاعلية.',
    keyTakeaways: [],
  },
};

const SKILLS_AR: Record<string, Partial<SkillNode>> = {
  'sk-python': {
    name: 'Python',
    notes:
      'اللغة الأساسية في تجهيز البيانات وكتابة السكربتات وتجربة طلبات الويب والمنطق التحليلي ضمن دراسة NITA و CodeSignal.',
    tools: ['CodeSignal Python', 'معالجة البيانات', 'أساسيات Pandas'],
  },
  'sk-sql': {
    name: 'SQL',
    notes:
      'كتابة الاستعلامات العلائقية وتنظيم الجداول للحفاظ على اتساق بيانات الوحدات والمباني وسجلات العقود.',
    tools: ['هيكلة الجداول', 'الربط والتجميع', 'جودة وسلامة البيانات'],
  },
  'sk-data-analysis': {
    name: 'تحليل البيانات',
    notes:
      'فحص الجداول المنظمة، واكتشاف التضارب في السجلات، وتلخيص البيانات التشغيلية لدعم اتخاذ القرار.',
    tools: ['الجداول المنظمة', 'قواعد التحقق', 'التحليل الاستكشافي'],
  },
  'sk-ml': {
    name: 'تعلم الآلة',
    notes:
      'دراسة مفاهيم التصنيف، واكتشاف الشذوذ، وكيفية توظيف المؤشرات التشغيلية وبيانات الحساسات في التنبؤ.',
    tools: ['مفاهيم التصنيف', 'عتبات القرار', 'دبلوم NITA'],
  },
  'sk-ai': {
    name: 'الذكاء الاصطناعي',
    notes:
      'مبني على دورات SDAIA SAMAI ودبلوم الذكاء الاصطناعي في NITA، مع تطبيقات في توجيه سير العمل (BEYYIN) والصيانة التنبؤية (SPPM).',
    tools: ['SDAIA SAMAI', 'أتمتة التدفقات', 'التفكير التنبؤي'],
  },
  'sk-data-apps': {
    name: 'التطبيقات المعتمدة على البيانات',
    notes:
      'ربط البيانات المنظمة بواجهات رقمية واضحة تجمع بين سير العمل التشغيلي وسهولة العرض والتفاعل.',
    tools: ['واجهات الويب', 'هيكلة الإجراءات', 'نماذج تفاعلية'],
  },
  'sk-web-requests': {
    name: 'طلبات الويب (Web Requests)',
    notes:
      'تطبيق طلبات HTTP والتعامل مع استجابات الخوادم بلغة Python لجلب البيانات المنظمة بشكل موثوق.',
    tools: ['HTTP Requests', 'مكتبة Requests', 'معتمد من CodeSignal'],
  },
  'sk-web-scraping': {
    name: 'أساسيات استخلاص بيانات الويب',
    notes:
      'تعلم قراءة بنية HTML واستخراج البيانات المنظمة ضمن مسار Beautiful Soup و Python.',
    tools: ['مسار Beautiful Soup', 'بنية HTML', 'الاستخلاص المنظم'],
  },
};

const LIBRARY_AR: Record<string, Partial<LibraryEntry>> = {
  'lib-1': {
    title: 'نمذجة بيانات السكن مقابل العقارات والعقود',
    subject: 'تحليل البيانات',
    course: 'هيكلة البيانات التشغيلية',
    date: 'ملاحظة دراسية',
    summary:
      'فصل سجلات الإشغال اليومي عن جداول المباني والعقود الرسمية مع ربطها عبر معرفات الوحدات الموحدة.',
  },
  'lib-2': {
    title: 'أنماط طلبات الويب في Python',
    subject: 'طلبات الويب',
    course: 'CodeSignal — Basic Python and Web Requests',
    date: 'يوليو 2026',
    summary:
      'التدرب على التحقق من حالة الاستجابة، وإرسال المعاملات، وقراءة البيانات المرجعة بصيغة JSON باستخدام Python.',
  },
  'lib-3': {
    title: 'سير العمل المعتمد على الأحداث والموظف الرقمي',
    subject: 'الذكاء الاصطناعي',
    course: 'ملاحظات تصميم BEYYIN',
    date: 'ملاحظة مفاهيمية',
    summary:
      'تصميم مسارات تربط مصدر الطلب بالتصنيف والتوجيه التلقائي للمهام لتقليل الاختناقات التشغيلية.',
  },
  'lib-4': {
    title: 'نموذج تقليل إعادة مناولة الحاويات (RASU)',
    subject: 'تعلم الآلة',
    course: 'استكشاف تحسين الساحات — RASU',
    date: 'ملاحظة مفاهيمية',
    summary:
      'تمثيل كلفة الوصول عندما توضع الحاويات ذات المغادرة المبكرة أسفل حاويات تغادر في وقت لاحق.',
  },
};

const EXPERIMENTS_AR: Record<string, Partial<ExperimentItem>> = {
  'exp-reconcile': {
    title: 'تجربة مطابقة بيانات العقارات والإشغال',
    domain: 'تحليل البيانات و SQL',
    summary:
      'اختبر المطابقة التلقائية بين سعة الوحدات ونسبة الإشغال وحالة العقود مع ضبط هامش السماح.',
    hypothesis:
      'تطبيق قواعد مطابقة آلية مع هامش سماح محدد يكشف التضارب بين الإشغال والعقود بشكل فوري.',
    observations:
      'حرّك شريط هامش الاختلاف لملاحظة تغيّر السجلات التي تتطلب مراجعة عبر الوحدات الافتراضية.',
    dateLabel: 'تجربة تفاعلية',
  },
  'exp-bi-viz': {
    title: 'استوديو العرض المرئي للتوزيع التشغيلي',
    domain: 'التطبيقات المعتمدة على البيانات',
    summary:
      'بدّل بين عينات بيانات توضيحية (الإشغال، القوى العاملة، حمل الساحة) وأساليب التمثيل البصري.',
    hypothesis:
      'اختيار التمثيل البصري المناسب لطبيعة المؤشر يساعد على اكتشاف الفجوات عن خط الأساس بسرعة.',
    observations:
      'عينات توضيحية تفاعلية لمقارنة الأعمدة البيانية مع منحنيات التوزيع.',
    dateLabel: 'تجربة تفاعلية',
  },
  'exp-predictive': {
    title: 'مستكشف عتبة التصنيف التنبؤي',
    domain: 'تعلم الآلة والذكاء الاصطناعي',
    summary:
      'استكشف كيف يؤثر تغيير عتبة الاحتمالية على الدقة (Precision) والاستدعاء (Recall) وحجم الحالات المرصودة.',
    hypothesis:
      'ضبط عتبة القرار يتيح موازنة حساسية الأتمتة مع دقة المراجعة البشرية.',
    observations:
      'محاكاة تعليمية تفاعلية توضح العلاقة العكسية بين الدقة والاستدعاء.',
    dateLabel: 'تجربة تفاعلية',
  },
  'exp-rasu-yard': {
    title: 'محاكي التوزيع المكاني للحاويات (RASU)',
    domain: 'مفهوم التحسين المكاني',
    summary:
      'اضغط على مواقع الساحة لتبديل مستويات الأولوية ومراقبة مؤشر إعادة المناولة قرب بوابة الخروج.',
    hypothesis:
      'ترتيب الحاويات ذات المغادرة العاجلة قرب مسار البوابة يقلل عمليات إعادة الترتيب وحركة المعدات.',
    observations:
      'نموذج مكاني تفاعلي يدعم الفكرة الأساسية لمشروع RASU.',
    dateLabel: 'تجربة تفاعلية',
  },
};

const ACHIEVEMENTS_AR: Record<string, Partial<AchievementItem>> = {
  'cert-cehrm': {
    title: 'شهادة التميز في إدارة الموارد البشرية (CEHRM)',
    issuerOrContext: 'SHRM / CEHRM',
    dateLabel: '20 أغسطس 2025',
    hoursOrGrade: '48 ساعة تدريبية · تقدير امتياز (OUTSTANDING)',
    description:
      'مُنحت لإتمام 48 ساعة تدريبية في برنامج شهادة التميز في إدارة الموارد البشرية بتقدير امتياز.',
  },
  'cert-sdaia-adv': {
    title: 'مفاهيم الذكاء الاصطناعي وتطبيقاته المتقدمة',
    issuerOrContext: 'سدايا (SDAIA) · مبادرة سماي',
    dateLabel: '27 سبتمبر 2025',
    description:
      'شهادة اجتياز صادرة عن الهيئة السعودية للبيانات والذكاء الاصطناعي ضمن مبادرة مليون سعودي للذكاء الاصطناعي.',
  },
  'cert-sdaia-fund': {
    title: 'أساسيات الذكاء الاصطناعي',
    issuerOrContext: 'سدايا (SDAIA) · مبادرة سماي',
    dateLabel: '27 سبتمبر 2025',
    description:
      'شهادة اجتياز صادرة عن الهيئة السعودية للبيانات والذكاء الاصطناعي في مبادئ وأساسيات الذكاء الاصطناعي.',
  },
  'cert-codesignal-python': {
    title: 'أساسيات Python وطلبات الويب (Basic Python and Web Requests)',
    issuerOrContext: 'CodeSignal',
    dateLabel: '20 يوليو 2026',
    hoursOrGrade: 'مسار: Mastering Web Scraping with Python & Beautiful Soup',
    description:
      'شهادة إتمام معتمدة من CodeSignal في أساسيات Python والتعامل مع طلبات الويب.',
  },
  'cert-bootcamp-npa': {
    title: 'شهادة مشاركة — معسكر ابتكار الاستدامة',
    issuerOrContext: 'الأكاديمية الوطنية للطاقة (NPA) · NITI · SCE · منشآت',
    dateLabel: '20 – 23 يوليو 2026',
    hoursOrGrade: 'الفريق الرابع · مشروع نظام الصيانة التنبؤية للمضخات (SPPM)',
    description:
      'شهادة مشاركة من معسكر ابتكار الاستدامة بالأكاديمية الوطنية للطاقة ضمن الفريق الرابع لمشروع SPPM.',
  },
};

const SHOT_CAPTION_AR: Record<string, string> = {
  'img-prop-1': 'تصور مرئي يمثل هيكلة إدارة السكن والعقارات وتنظيم البيانات',
  'img-beyyin-1': 'BEYYIN (بَيِّن) — تصور مرئي لمنصة تشغيل الأعمال والوحدات المترابطة',
  'img-darrem-1': 'DARREM — تصور مرئي لواجهة العرض العقاري والتصميم الهادئ',
  'img-rasu-1': 'RASU — تصور مرئي لتحسين التوزيع المكاني للحاويات في الساحات',
};

function pickArString(
  customVal: string | undefined,
  seedVal: string | undefined,
  baseVal: string
): string {
  if (customVal && customVal.trim()) return customVal;
  if (seedVal && seedVal.trim()) return seedVal;
  return baseVal;
}

function pickArList(
  customList: string[] | undefined,
  seedList: string[] | undefined,
  baseList: string[] | undefined
): string[] | undefined {
  if (customList && customList.length > 0) return customList;
  if (seedList && seedList.length > 0) return seedList;
  return baseList;
}

export function localizeProfile(profile: ProfileInfo, lang: Language): ProfileInfo {
  const cleanBrand = (profile.brandMark || 'MKH').replace(/\.$/, '') || 'MKH';
  if (lang === 'en') return { ...profile, brandMark: cleanBrand };

  const customAr = profile.ar;
  const isDefaultName = profile.fullName === 'Maryam Khalid Hawwash';
  const isKnownEnglishIntro =
    !profile.aboutIntro ||
    profile.aboutIntro.includes('Data Science') ||
    profile.aboutIntro.includes('Artificial Intelligence') ||
    profile.aboutIntro.includes('practical solutions') ||
    profile.aboutIntro.includes('technology studio');
  const isKnownEnglishHeroIntro =
    !profile.heroShortIntro ||
    profile.heroShortIntro.includes('Exploring Data Science') ||
    profile.heroShortIntro.includes('Artificial Intelligence');
  const isKnownEnglishBio =
    !profile.aboutBio ||
    profile.aboutBio.includes('My path connects') ||
    profile.aboutBio.includes('Academy of Learning') ||
    profile.aboutBio.includes('Artificial Intelligence');
  const isKnownEnglishFocusAreas =
    profile.aboutFocusAreas.length === 0 ||
    profile.aboutFocusAreas.every((area) => !/[\u0600-\u06FF]/.test(area));

  return {
    ...profile,
    brandMark: cleanBrand,
    fullName: pickArString(
      customAr?.fullName,
      isDefaultName ? PROFILE_AR.fullName : undefined,
      profile.fullName
    ),
    tagline: PROFILE_AR.tagline,
    heroShortIntro: pickArString(
      customAr?.heroShortIntro,
      isKnownEnglishHeroIntro ? PROFILE_AR.heroShortIntro : undefined,
      profile.heroShortIntro
    ),
    aboutIntro: pickArString(
      customAr?.aboutIntro,
      isKnownEnglishIntro ? PROFILE_AR.aboutIntro : undefined,
      profile.aboutIntro
    ),
    aboutBio: pickArString(
      customAr?.aboutBio,
      isKnownEnglishBio ? PROFILE_AR.aboutBio : undefined,
      profile.aboutBio
    ),
    locationLabel: pickArString(
      customAr?.locationLabel,
      PROFILE_AR.locationLabel,
      profile.locationLabel
    ),
    aboutFocusAreas:
      pickArList(
        customAr?.aboutFocusAreas,
        isKnownEnglishFocusAreas ? PROFILE_AR.aboutFocusAreas : undefined,
        profile.aboutFocusAreas
      ) ?? PROFILE_AR.aboutFocusAreas,
  };
}

export function localizeProject(project: ProjectItem, lang: Language): ProjectItem {
  if (lang === 'en') return project;
  const seed = PROJECTS_AR[project.id];
  const ar = project.ar;
  return {
    ...project,
    title: pickArString(ar?.title, seed?.title, project.title),
    subtitle: pickArString(ar?.subtitle, seed?.subtitle, project.subtitle),
    kindLabel: pickArString(ar?.kindLabel, seed?.kindLabel, project.kindLabel ?? ''),
    category: pickArString(ar?.category, seed?.category, project.category),
    domain: pickArString(ar?.domain, seed?.domain, project.domain),
    status: localizeProjectStatus(project.status, lang),
    overview: pickArString(ar?.overview, seed?.overview, project.overview),
    businessProblem: pickArString(
      ar?.businessProblem,
      seed?.businessProblem,
      project.businessProblem
    ),
    proposedSolution: pickArString(
      ar?.proposedSolution,
      seed?.proposedSolution,
      project.proposedSolution
    ),
    myContribution: pickArString(ar?.myContribution, seed?.myContribution, project.myContribution),
    outcomesAndLessons: pickArString(
      ar?.outcomesAndLessons,
      seed?.outcomesAndLessons,
      project.outcomesAndLessons
    ),
    highlights: pickArList(ar?.highlights, seed?.highlights, project.highlights) ?? [],
    implementedFeatures: pickArList(
      ar?.implementedFeatures,
      seed?.implementedFeatures,
      project.implementedFeatures
    ),
    plannedFeatures: pickArList(
      ar?.plannedFeatures,
      seed?.plannedFeatures,
      project.plannedFeatures
    ),
    screenshots: project.screenshots.map((s) => ({
      ...s,
      caption: pickArString(s.captionAr, SHOT_CAPTION_AR[s.id], s.caption),
    })),
  };
}

export function localizeEducation(edu: EducationItem, lang: Language): EducationItem {
  if (lang === 'en') return edu;
  const seed = EDUCATION_AR[edu.id];
  const ar = edu.ar;
  return {
    ...edu,
    degree: pickArString(ar?.degree, seed?.degree, edu.degree),
    institution: pickArString(ar?.institution, seed?.institution, edu.institution),
    departmentOrField: pickArString(
      ar?.departmentOrField,
      seed?.departmentOrField,
      edu.departmentOrField ?? ''
    ),
    statusOrDate: pickArString(ar?.statusOrDate, seed?.statusOrDate, edu.statusOrDate),
    gradeOrGpa: pickArString(ar?.gradeOrGpa, seed?.gradeOrGpa, edu.gradeOrGpa ?? ''),
    description: pickArString(ar?.description, seed?.description, edu.description),
  };
}

export function localizeExperience(exp: ExperienceItem, lang: Language): ExperienceItem {
  if (lang === 'en') return exp;
  const seed = EXPERIENCE_AR[exp.id];
  const ar = exp.ar;
  return {
    ...exp,
    role: pickArString(ar?.role, seed?.role, exp.role),
    organization: pickArString(ar?.organization, seed?.organization, exp.organization),
    contextLabel: pickArString(ar?.contextLabel, seed?.contextLabel, exp.contextLabel),
    description: pickArString(ar?.description, seed?.description, exp.description),
  };
}

export function localizeBootcamp(bootcamp: BootcampInfo, lang: Language): BootcampInfo {
  if (lang === 'en') return bootcamp;
  const ar = bootcamp.ar;
  return {
    ...bootcamp,
    title: pickArString(ar?.title, BOOTCAMP_AR.title, bootcamp.title),
    dates: pickArString(ar?.dates, BOOTCAMP_AR.dates, bootcamp.dates),
    hostAndPartners: pickArString(
      ar?.hostAndPartners,
      BOOTCAMP_AR.hostAndPartners,
      bootcamp.hostAndPartners
    ),
    teamName: pickArString(ar?.teamName, BOOTCAMP_AR.teamName, bootcamp.teamName),
    projectTitle: pickArString(ar?.projectTitle, BOOTCAMP_AR.projectTitle, bootcamp.projectTitle),
    projectSummary: pickArString(
      ar?.projectSummary,
      BOOTCAMP_AR.projectSummary,
      bootcamp.projectSummary
    ),
    teamMembers: pickArList(ar?.teamMembers, BOOTCAMP_AR.teamMembers, bootcamp.teamMembers) ?? [],
    disclaimer: pickArString(ar?.disclaimer, BOOTCAMP_AR.disclaimer, bootcamp.disclaimer),
    presentationPdfLabel: pickArString(
      ar?.presentationPdfLabel,
      BOOTCAMP_AR.presentationPdfLabel,
      bootcamp.presentationPdfLabel ?? ''
    ),
    photos: bootcamp.photos.map((ph) => {
      const seedPhoto = BOOTCAMP_AR.photos?.find((sp) => sp.id === ph.id);
      return {
        ...ph,
        caption: pickArString(ph.captionAr, seedPhoto?.caption, ph.caption),
      };
    }),
  };
}

export function localizeJourneyItem(item: JourneyItem, lang: Language): JourneyItem {
  if (lang === 'en') return item;
  const seed = JOURNEY_AR[item.id];
  const ar = item.ar;
  return {
    ...item,
    title: pickArString(ar?.title, seed?.title, item.title),
    timeframe: pickArString(ar?.timeframe, seed?.timeframe, item.timeframe),
    organizationOrSource: pickArString(
      ar?.organizationOrSource,
      seed?.organizationOrSource,
      item.organizationOrSource
    ),
    description: pickArString(ar?.description, seed?.description, item.description),
    keyTakeaways: pickArList(ar?.keyTakeaways, seed?.keyTakeaways, item.keyTakeaways) ?? [],
  };
}

export function localizeSkill(skill: SkillNode, lang: Language): SkillNode {
  if (lang === 'en') return skill;
  const seed = SKILLS_AR[skill.id];
  const ar = skill.ar;
  return {
    ...skill,
    name: pickArString(ar?.name, seed?.name, skill.name),
    manualLevel: pickArString(ar?.manualLevel, seed?.manualLevel, skill.manualLevel),
    notes: pickArString(ar?.notes, seed?.notes, skill.notes),
    tools: pickArList(ar?.tools, seed?.tools, skill.tools),
  };
}

export function localizeLibraryEntry(entry: LibraryEntry, lang: Language): LibraryEntry {
  if (lang === 'en') return entry;
  const seed = LIBRARY_AR[entry.id];
  const ar = entry.ar;
  return {
    ...entry,
    title: pickArString(ar?.title, seed?.title, entry.title),
    subject: pickArString(ar?.subject, seed?.subject, entry.subject),
    technology: localizeTechnologyTag(
      pickArString(ar?.technology, seed?.technology, entry.technology),
      lang
    ),
    course: pickArString(ar?.course, seed?.course, entry.course),
    date: pickArString(ar?.date, seed?.date, entry.date),
    summary: pickArString(ar?.summary, seed?.summary, entry.summary),
  };
}

export function localizeExperiment(exp: ExperimentItem, lang: Language): ExperimentItem {
  if (lang === 'en') return exp;
  const seed = EXPERIMENTS_AR[exp.id];
  const ar = exp.ar;
  return {
    ...exp,
    title: pickArString(ar?.title, seed?.title, exp.title),
    domain: pickArString(ar?.domain, seed?.domain, exp.domain),
    summary: pickArString(ar?.summary, seed?.summary, exp.summary),
    hypothesis: pickArString(ar?.hypothesis, seed?.hypothesis, exp.hypothesis),
    observations: pickArString(ar?.observations, seed?.observations, exp.observations),
    dateLabel: pickArString(ar?.dateLabel, seed?.dateLabel, exp.dateLabel),
  };
}

export function localizeAchievement(item: AchievementItem, lang: Language): AchievementItem {
  if (lang === 'en') return item;
  const seed = ACHIEVEMENTS_AR[item.id];
  const ar = item.ar;
  return {
    ...item,
    title: pickArString(ar?.title, seed?.title, item.title),
    issuerOrContext: pickArString(
      ar?.issuerOrContext,
      seed?.issuerOrContext,
      item.issuerOrContext
    ),
    dateLabel: pickArString(ar?.dateLabel, seed?.dateLabel, item.dateLabel),
    description: pickArString(ar?.description, seed?.description, item.description),
    hoursOrGrade: pickArString(
      ar?.hoursOrGrade,
      seed?.hoursOrGrade,
      item.hoursOrGrade ?? ''
    ),
  };
}

