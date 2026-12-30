export type UserRole = 'MEMBER' | 'SECTOR_ADMIN' | 'DISTRICT_SUPER_ADMIN' | 'ORGANIZATION_USER';

export type PermissionKey =
  | 'view_sector_dashboard'
  | 'manage_sector_members'
  | 'approve_members'
  | 'publish_opportunities'
  | 'manage_applications'
  | 'review_cvs'
  | 'manage_trainings'
  | 'manage_mentorship'
  | 'manage_announcements'
  | 'review_employer_requests'
  | 'view_reports'
  | 'export_reports';

export type CvTemplateId = 'modern' | 'minimalist' | 'academic' | 'technical';

export interface SafeUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  districtId: string;
  sectorId?: string;
  assignedSectorIds: string[];
  permissions: PermissionKey[];
  status: 'active' | 'suspended';
  verified: boolean;
  emailVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Sector {
  id: string;
  districtId: string;
  name: string;
  code: string;
  coordinatorName: string;
  email: string;
  phone: string;
  active: boolean;
  baselineYouthCount: number;
  memberCount?: number;
  opportunityCount?: number;
  adminCount?: number;
  createdAt: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  position: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  responsibilities: string;
  achievements: string;
}

export interface SkillItem {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  link: string;
  description: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  title: string;
  organization: string;
  contact: string;
}

export interface MemberProfile {
  userId: string;
  professionalTitle: string;
  summary: string;
  location: string;
  gender?: string;
  ageGroup?: string;
  educationLevel: 'Secondary' | 'TVET' | 'Diploma' | "Bachelor's" | "Master's+";
  employmentStatus: 'Employed' | 'Self-Employed' | 'Seeking Employment' | 'Student' | 'Intern';
  linkedIn?: string;
  portfolio?: string;
  github?: string;
  website?: string;
  avatarUrl?: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  updatedAt: string;
}

export interface CVDocument {
  id: string;
  userId?: string;
  title: string;
  template: CvTemplateId;
  personalInfo: {
    fullName: string;
    professionalTitle: string;
    phone: string;
    email: string;
    location: string;
    photoUrl?: string;
    linkedIn?: string;
    portfolio?: string;
    github?: string;
    website?: string;
  };
  summary: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  projects: ProjectItem[];
  references: ReferenceItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CoverLetter {
  id: string;
  title: string;
  cvId?: string;
  recipientName: string;
  recipientTitle: string;
  organizationName: string;
  organizationAddress: string;
  jobTitle: string;
  opportunityDescription: string;
  template: 'formal' | 'modern' | 'entry-level';
  content: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: string;
  districtId: string;
  sectorId?: string;
  sectorName: string;
  location: string;
  educationLevel: string;
  qualification: string;
  experience: string;
  employmentType: string;
  deadline: string;
  publishedAt: string;
  status: string;
  featured?: boolean;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  instructions: string;
  organizationInfo: string;
  applicationCount?: number;
  hasApplied?: boolean;
  userApplicationStatus?: string | null;
  related?: Opportunity[];
  isDemoData?: boolean;
}

export interface ApplicationRecord {
  id: string;
  opportunityId: string;
  opportunityTitle?: string;
  organization?: string;
  sectorName?: string;
  category?: string;
  deadline?: string;
  applicantName?: string;
  applicantEmail?: string;
  cvId?: string;
  cvTitle?: string;
  supportingDocName?: string;
  message?: string;
  status: string;
  reviewNotes?: string;
  submittedAt: string;
  updatedAt: string;
  statusHistory: Array<{ status: string; date: string; note?: string; updatedBy?: string }>;
  cvSnapshot?: {
    title: string;
    template: string;
    summary: string;
    skills: SkillItem[];
    education: EducationItem[];
    experience: ExperienceItem[];
  } | null;
}

export interface WebsiteSettings {
  heroHeadline: string;
  heroDescription: string;
  heroImageUrl: string;
  showDemoBaseline: boolean;
  baselineStats: {
    registeredYouth: number;
    opportunities: number;
    sectors: number;
    trainings: number;
    partners: number;
  };
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  officeHours: string;
  footerSummary: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface Training {
  id: string;
  title: string;
  provider: string;
  category: string;
  format: 'In-Person' | 'Online' | 'Hybrid';
  location: string;
  startDate: string;
  endDate: string;
  schedule: string;
  capacity: number;
  enrolledCount: number;
  description: string;
  imageUrl?: string;
  certificateAvailable: boolean;
  status: string;
  userRegistration?: { id: string; status: string } | null;
}

export interface Mentor {
  id: string;
  name: string;
  title: string;
  organization: string;
  category: string;
  expertise: string[];
  bio: string;
  availability: string;
  sectorName: string;
  avatarUrl?: string;
}

export interface Partner {
  id: string;
  name: string;
  category: string;
  description: string;
  website: string;
  featured?: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  body: string;
  publishedAt: string;
  authorName: string;
  pinned?: boolean;
}

export interface Advertisement {
  id: string;
  requestId?: string;
  title: string;
  organization: string;
  category: string;
  description: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  contactPhone?: string;
  startDate: string;
  endDate: string;
  active: boolean;
  createdAt?: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export const IMAGES = {
  hero: '/src/assets/images/hero_rwanda_youth_1798620882733.jpg',
  training: '/src/assets/images/training_digital_skills_1798620883173.jpg',
  mentorship: '/src/assets/images/mentorship_session_1798620882788.jpg',
  entrepreneurship: '/src/assets/images/youth_entrepreneurship_1798620883152.jpg',
  avatarEmmanuel: '/src/assets/images/avatar_emmanuel_1798620883356.jpg',
};
