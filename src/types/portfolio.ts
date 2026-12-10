export type JourneyCategory =
  | 'Learning Milestone'
  | 'Course'
  | 'Certification'
  | 'New Technology'
  | 'Practical Experience'
  | 'Achievement';

export interface JourneyArabicFields {
  title?: string;
  timeframe?: string;
  organizationOrSource?: string;
  description?: string;
  keyTakeaways?: string[];
}

export interface JourneyItem {
  id: string;
  title: string;
  category: JourneyCategory;
  timeframe: string;
  organizationOrSource: string;
  description: string;
  keyTakeaways: string[];
  linkedProjectId?: string;
  hidden?: boolean;
  ar?: JourneyArabicFields;
}

export type SkillCategory =
  | 'Data & Analytics'
  | 'Artificial Intelligence'
  | 'Programming & Data Processing'
  | 'Digital Solutions & Automation'
  | 'Innovation & Problem Solving';

export interface SkillArabicFields {
  name?: string;
  manualLevel?: string;
  notes?: string;
  tools?: string[];
}

export interface SkillNode {
  id: string;
  name: string;
  category: SkillCategory;
  manualLevel: string; // Empty or user-defined; never invented
  notes: string;
  tools?: string[];
  connectedTo: string[];
  relatedProjectIds: string[];
  ar?: SkillArabicFields;
}

export type ProjectStatus =
  | 'Concept'
  | 'In Progress'
  | 'Prototype'
  | 'Completed'
  | 'Deployed';

export type ProjectTier = 'featured' | 'other';

export interface ProjectImage {
  id: string;
  url: string;
  caption: string;
  captionAr?: string;
}

export interface ProjectArabicFields {
  title?: string;
  subtitle?: string;
  kindLabel?: string;
  category?: string;
  domain?: string;
  overview?: string;
  businessProblem?: string;
  proposedSolution?: string;
  myContribution?: string;
  plannedFeatures?: string[];
  implementedFeatures?: string[];
  outcomesAndLessons?: string;
  highlights?: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  kindLabel?: string; // Explicitly distinguishes: Enterprise System | SaaS Concept | Website | Concept
  category: string;
  domain: string;
  tier: ProjectTier;
  priority: number;
  status: ProjectStatus | string;
  heroImage: string;
  overview: string;
  businessProblem: string;
  proposedSolution: string;
  myContribution: string;
  technologies: string[];
  linkedSkillIds?: string[];
  plannedFeatures?: string[];
  implementedFeatures?: string[];
  screenshots: ProjectImage[];
  projectUrl?: string;
  outcomesAndLessons: string;
  highlights: string[];
  ar?: ProjectArabicFields;
}

export type LibraryItemType =
  | 'Note'
  | 'Course Summary'
  | 'Code Snippet'
  | 'PDF Resource'
  | 'Learning Link'
  | 'Certificate'
  | 'Personal Observation';

export type LearningStatus = 'Planned' | 'In Progress' | 'Completed' | 'Reference';

export interface LibraryArabicFields {
  title?: string;
  subject?: string;
  technology?: string;
  course?: string;
  date?: string;
  summary?: string;
}

export interface LibraryEntry {
  id: string;
  title: string;
  type: LibraryItemType;
  subject: string;
  technology: string;
  course: string;
  status: LearningStatus;
  date: string;
  relatedProjectId?: string;
  summary: string;
  codeSnippet?: string;
  codeLanguage?: string;
  externalUrl?: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  previewImageUrl?: string;
  tags: string[];
  hidden?: boolean;
  ar?: LibraryArabicFields;
}

export type ExperimentKind =
  | 'reconciliation-sandbox'
  | 'bi-chart-studio'
  | 'predictive-threshold'
  | 'yard-optimizer'
  | 'custom-notebook';

export interface ExperimentArabicFields {
  title?: string;
  domain?: string;
  summary?: string;
  hypothesis?: string;
  observations?: string;
  dateLabel?: string;
}

export interface ExperimentItem {
  id: string;
  title: string;
  domain: string;
  kind: ExperimentKind;
  summary: string;
  hypothesis: string;
  pythonCode: string;
  technologies: string[];
  observations: string;
  dateLabel: string;
  relatedProjectId?: string;
  hidden?: boolean;
  ar?: ExperimentArabicFields;
}

export type AchievementCategory =
  | 'Certificate'
  | 'Completed Course'
  | 'Project Milestone'
  | 'Technical Accomplishment'
  | 'Learning Achievement';

export interface AchievementArabicFields {
  title?: string;
  issuerOrContext?: string;
  dateLabel?: string;
  description?: string;
  hoursOrGrade?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: AchievementCategory;
  issuerOrContext: string;
  dateLabel: string;
  description: string;
  hoursOrGrade?: string;
  credentialUrl?: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  originalUrl?: string;
  previewImageUrl?: string;
  previewType?: 'image' | 'pdf';
  cropHint?: 'screenshot-bars' | 'clean';
  isPlaceholder?: boolean;
  hidden?: boolean;
  ar?: AchievementArabicFields;
}

export interface EducationArabicFields {
  degree?: string;
  institution?: string;
  departmentOrField?: string;
  statusOrDate?: string;
  gradeOrGpa?: string;
  description?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  departmentOrField?: string;
  statusOrDate: string;
  gradeOrGpa?: string;
  description: string;
  certificateUrl?: string;
  originalUrl?: string;
  certificateCropHint?: 'screenshot-bars' | 'clean';
  ar?: EducationArabicFields;
}

export interface ExperienceArabicFields {
  role?: string;
  organization?: string;
  contextLabel?: string;
  description?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  contextLabel: string;
  description: string;
  ar?: ExperienceArabicFields;
}

export interface BootcampPhoto {
  id: string;
  url: string;
  originalUrl?: string;
  caption: string;
  captionAr?: string;
  kind?: 'stage' | 'certificate' | 'custom';
}

export interface BootcampArabicFields {
  title?: string;
  dates?: string;
  hostAndPartners?: string;
  teamName?: string;
  projectTitle?: string;
  projectSummary?: string;
  teamMembers?: string[];
  disclaimer?: string;
  presentationPdfLabel?: string;
}

export interface BootcampInfo {
  title: string;
  dates: string;
  hostAndPartners: string;
  teamName: string;
  projectTitle: string;
  projectSummary: string;
  teamMembers: string[];
  disclaimer: string;
  presentationPdfUrl?: string;
  presentationPdfLabel?: string;
  presentationPreviewUrl?: string;
  photos: BootcampPhoto[];
  ar?: BootcampArabicFields;
}

export interface ProfileArabicFields {
  fullName?: string;
  headline?: string;
  heroShortIntro?: string;
  aboutIntro?: string;
  aboutBio?: string;
  aboutFocusAreas?: string[];
  locationLabel?: string;
}

export interface ProfileInfo {
  fullName: string;
  brandMark: string;
  tagline: string;
  headline: string;
  heroDescription: string;
  heroShortIntro: string;
  aboutIntro: string;
  aboutBio: string;
  aboutFocusAreas: string[];
  photoUrl: string;
  locationLabel: string;
  ar?: ProfileArabicFields;
}

export interface ContactLinks {
  linkedin: string;
  github: string;
  whatsappPhone?: string;
  email?: string;
  cvUrl: string;
  cvFileName?: string;
  cvDataUrl?: string;
  showCv?: boolean;
}

export interface PortfolioData {
  version: number;
  updatedAt: string;
  profile: ProfileInfo;
  contact: ContactLinks;
  education: EducationItem[];
  experience: ExperienceItem[];
  bootcamp: BootcampInfo;
  journey: JourneyItem[];
  skills: SkillNode[];
  projects: ProjectItem[];
  library: LibraryEntry[];
  experiments: ExperimentItem[];
  achievements: AchievementItem[];
}

export type PortfolioTab =
  | 'all'
  | 'projects'
  | 'education'
  | 'certificates'
  | 'learning'
  | 'experience';
