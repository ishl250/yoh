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

export type OpportunityCategory =
  | 'Jobs'
  | 'Internships'
  | 'Scholarships'
  | 'Professional Training'
  | 'Fellowships'
  | 'Volunteering'
  | 'Entrepreneurship'
  | 'Business Grants'
  | 'Competitions'
  | 'Career Events';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn';

export type EducationLevel =
  | 'Secondary'
  | 'TVET'
  | 'Diploma'
  | "Bachelor's"
  | "Master's+";

export type EmploymentStatus =
  | 'Employed'
  | 'Self-Employed'
  | 'Seeking Employment'
  | 'Student'
  | 'Intern';

export type RequestStatus =
  | 'Pending'
  | 'Needs Info'
  | 'Approved'
  | 'Rejected';

export type CvTemplateId = 'modern' | 'minimalist' | 'academic' | 'technical';

export interface District {
  id: string;
  name: string;
  province: string;
  networkName: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  tagline: string;
  createdAt: string;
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
  createdAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  districtId: string;
  sectorId?: string;
  assignedSectorIds: string[];
  permissions: PermissionKey[];
  status: 'active' | 'suspended';
  verified: boolean;
  emailVerified: boolean;
  avatarUrl?: string;
  isDemoData?: boolean;
  createdAt: string;
  lastLoginAt?: string;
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
  educationLevel: EducationLevel;
  employmentStatus: EmploymentStatus;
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
  userId: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface CoverLetter {
  id: string;
  userId: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  districtId: string;
  sectorId?: string;
  sectorName: string;
  location: string;
  educationLevel: EducationLevel | 'Any';
  qualification: string;
  experience: string;
  employmentType: string;
  deadline: string;
  publishedAt: string;
  status: 'Open' | 'Closing Soon' | 'Closed';
  featured?: boolean;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  instructions: string;
  organizationInfo: string;
  createdBy: string;
  sourceEmployerRequestId?: string;
  allowResubmission?: boolean;
  isDemoData?: boolean;
}

export interface Application {
  id: string;
  opportunityId: string;
  userId: string;
  cvId?: string;
  cvTitle?: string;
  coverLetterId?: string;
  supportingDocName?: string;
  message?: string;
  status: ApplicationStatus;
  reviewNotes?: string;
  submittedAt: string;
  updatedAt: string;
  statusHistory: Array<{
    status: ApplicationStatus;
    date: string;
    note?: string;
    updatedBy?: string;
  }>;
}

export interface EmployerRequest {
  id: string;
  referenceNumber: string;
  contactName: string;
  organizationName: string;
  organizationType: string;
  phone: string;
  email: string;
  jobTitle: string;
  positionsNeeded: number;
  qualifications: string;
  skills: string;
  description: string;
  employmentType: string;
  location: string;
  sectorId?: string;
  deadline: string;
  status: RequestStatus;
  adminNote?: string;
  convertedOpportunityId?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface PartnershipRequest {
  id: string;
  referenceNumber: string;
  organizationName: string;
  contactPerson: string;
  organizationType: string;
  website: string;
  email: string;
  phone: string;
  category: string;
  message: string;
  supportingDocName?: string;
  status: RequestStatus;
  adminNote?: string;
  partnerId?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface AdvertisementRequest {
  id: string;
  referenceNumber: string;
  advertiserName: string;
  organization: string;
  email: string;
  phone: string;
  category: string;
  title: string;
  description: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  startDate: string;
  endDate: string;
  status: RequestStatus;
  adminNote?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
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
  createdAt: string;
}

export interface Partner {
  id: string;
  name: string;
  category: string;
  description: string;
  website: string;
  districtId: string;
  featured?: boolean;
  createdAt: string;
}

export interface Training {
  id: string;
  title: string;
  provider: string;
  category: string;
  districtId: string;
  sectorIds: string[];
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
  status: 'Upcoming' | 'Ongoing' | 'Completed';
  createdAt: string;
}

export interface TrainingRegistration {
  id: string;
  trainingId: string;
  userId: string;
  status: 'Registered' | 'Attended' | 'Completed' | 'Cancelled';
  certificateCode?: string;
  registeredAt: string;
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
  active: boolean;
}

export interface MentorshipRequest {
  id: string;
  mentorId: string;
  userId: string;
  category: string;
  goal: string;
  preferredSchedule: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed';
  mentorFeedback?: string;
  createdAt: string;
}

export interface MentorshipSession {
  id: string;
  requestId: string;
  mentorId: string;
  userId: string;
  date: string;
  topic: string;
  mode: 'In-Person' | 'Video Call' | 'Phone';
  notes: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface NotificationItem {
  id: string;
  userId: string;
  type:
    | 'account'
    | 'profile'
    | 'application'
    | 'opportunity'
    | 'training'
    | 'mentorship'
    | 'announcement'
    | 'admin_request';
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  body: string;
  districtId: string;
  sectorId?: string;
  publishedAt: string;
  authorName: string;
  pinned?: boolean;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  resource: string;
  resourceId?: string;
  details: string;
  sectorId?: string;
  createdAt: string;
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

export interface RefreshTokenRecord {
  tokenHash: string;
  userId: string;
  expiresAt: number;
}

export interface DatabaseSchema {
  adminClaimed: boolean;
  districts: District[];
  sectors: Sector[];
  users: User[];
  profiles: MemberProfile[];
  opportunities: Opportunity[];
  applications: Application[];
  cvs: CVDocument[];
  coverLetters: CoverLetter[];
  employerRequests: EmployerRequest[];
  partnershipRequests: PartnershipRequest[];
  advertisementRequests: AdvertisementRequest[];
  advertisements: Advertisement[];
  partners: Partner[];
  trainings: Training[];
  trainingRegistrations: TrainingRegistration[];
  mentors: Mentor[];
  mentorshipRequests: MentorshipRequest[];
  mentorshipSessions: MentorshipSession[];
  notifications: NotificationItem[];
  announcements: Announcement[];
  auditLogs: AuditLog[];
  settings: WebsiteSettings;
  refreshTokens: RefreshTokenRecord[];
}
