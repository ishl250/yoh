import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSchema, PermissionKey } from './types.js';
import { hashPassword, makeId } from './security.js';

const SEED_DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const SEED_DB_FILE = path.join(SEED_DATA_DIR, 'dyeoths_db.json');
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL ? '/tmp' : SEED_DATA_DIR;
const DB_FILE = IS_VERCEL ? path.join('/tmp', 'dyeoths_db.json') : SEED_DB_FILE;

export const DEMO_EMAILS = {
  districtAdmin: 'demo.admin@dyeoths.rw',
  sectorMurambi: 'murambi.admin@dyeoths.rw',
  sectorMuhoza: 'muhoza.admin@dyeoths.rw',
  memberEmmanuel: 'emmanuel.u@example.rw',
  memberSolange: 'solange.n@example.rw',
} as const;

export function isDemoModeEnabled(): boolean {
  return process.env.DEMO_MODE !== 'false';
}

export function getDemoPasswords() {
  return {
    districtAdmin: process.env.DEMO_ADMIN_PASSWORD?.trim() || 'Admin@Demo2026!',
    sectorAdmin: process.env.DEMO_SECTOR_PASSWORD?.trim() || 'Sector@Demo2026!',
    member: process.env.DEMO_MEMBER_PASSWORD?.trim() || 'Member@Demo2026!',
  };
}

export const ALL_PERMISSIONS: Array<{
  key: PermissionKey;
  label: string;
  description: string;
}> = [
  { key: 'view_sector_dashboard', label: 'View Sector Dashboard', description: 'Access assigned sector KPIs and charts.' },
  { key: 'manage_sector_members', label: 'Manage Sector Members', description: 'View, filter, and manage youth in assigned sectors.' },
  { key: 'approve_members', label: 'Approve Member Profiles', description: 'Verify youth member profile details.' },
  { key: 'publish_opportunities', label: 'Publish Opportunities', description: 'Create and edit sector opportunities.' },
  { key: 'manage_applications', label: 'Manage Applications', description: 'Review and update applicant status.' },
  { key: 'review_cvs', label: 'Review CVs', description: 'Inspect CVs submitted to assigned sector roles.' },
  { key: 'manage_trainings', label: 'Manage Sector Training', description: 'Create trainings and track attendance.' },
  { key: 'manage_mentorship', label: 'Manage Mentorship', description: 'Approve mentorship requests and schedule sessions.' },
  { key: 'manage_announcements', label: 'Manage Announcements', description: 'Post announcements for assigned sectors.' },
  { key: 'review_employer_requests', label: 'Review Employer Requests', description: 'Review local hiring requests in assigned sectors.' },
  { key: 'view_reports', label: 'View Sector Reports', description: 'View analytics reports scoped to assigned sectors.' },
  { key: 'export_reports', label: 'Export Reports', description: 'Export authorized sector CSV and PDF reports.' },
];

const HERO_IMG = '/src/assets/images/hero_rwanda_youth_1798620882733.jpg';
const TRAINING_IMG = '/src/assets/images/training_digital_skills_1798620883173.jpg';
const MENTOR_IMG = '/src/assets/images/mentorship_session_1798620882788.jpg';
const ENTREP_IMG = '/src/assets/images/youth_entrepreneurship_1798620883152.jpg';
const AVATAR_EMMANUEL = '/src/assets/images/avatar_emmanuel_1798620883356.jpg';

function createInitialSeed(): DatabaseSchema {
  const districtId = 'dist_musanze';
  const now = new Date().toISOString();
  const configuredAdminPw = process.env.ADMIN_SETUP_PASSWORD?.trim();

  return {
    adminClaimed: Boolean(configuredAdminPw),
    districts: [
      {
        id: districtId,
        name: 'Musanze District',
        province: 'Northern Province',
        networkName: 'Murambi Youth Opportunity Network',
        email: 'info@dyeoths.rw',
        phone: '+250 788 000 142',
        address: 'Musanze District Office, Muhoza Sector, Northern Province, Rwanda',
        website: 'https://dyeoths.rw',
        tagline: 'Connecting youth across Musanze sectors with verified careers, skills, and mentorship.',
        createdAt: '2026-01-10T08:00:00.000Z',
      },
    ],
    sectors: [
      {
        id: 'sec_murambi',
        districtId,
        name: 'Murambi',
        code: 'MSZ-01',
        coordinatorName: 'Jean Baptiste Habimana',
        email: 'murambi@dyeoths.rw',
        phone: '+250 788 112 201',
        active: true,
        baselineYouthCount: 1254,
        createdAt: '2026-01-12T08:00:00.000Z',
      },
      {
        id: 'sec_muhoza',
        districtId,
        name: 'Muhoza',
        code: 'MSZ-02',
        coordinatorName: 'Claudine Uwimana',
        email: 'muhoza@dyeoths.rw',
        phone: '+250 788 112 202',
        active: true,
        baselineYouthCount: 3180,
        createdAt: '2026-01-12T08:00:00.000Z',
      },
      {
        id: 'sec_cyuve',
        districtId,
        name: 'Cyuve',
        code: 'MSZ-03',
        coordinatorName: 'Patrick Niyonsenga',
        email: 'cyuve@dyeoths.rw',
        phone: '+250 788 112 203',
        active: true,
        baselineYouthCount: 2450,
        createdAt: '2026-01-12T08:00:00.000Z',
      },
      {
        id: 'sec_kinigi',
        districtId,
        name: 'Kinigi',
        code: 'MSZ-04',
        coordinatorName: 'Marie Claire Mukamana',
        email: 'kinigi@dyeoths.rw',
        phone: '+250 788 112 204',
        active: true,
        baselineYouthCount: 1920,
        createdAt: '2026-01-12T08:00:00.000Z',
      },
      {
        id: 'sec_busogo',
        districtId,
        name: 'Busogo',
        code: 'MSZ-05',
        coordinatorName: 'Eric Tuyishime',
        email: 'busogo@dyeoths.rw',
        phone: '+250 788 112 205',
        active: true,
        baselineYouthCount: 2110,
        createdAt: '2026-01-12T08:00:00.000Z',
      },
    ],
    users: [
      {
        id: 'usr_super_admin',
        fullName: 'Dr. Alice Mukarugwiza',
        email: 'admin@dyeoths.rw',
        phone: '+250 788 200 001',
        passwordHash: configuredAdminPw ? hashPassword(configuredAdminPw) : '',
        role: 'DISTRICT_SUPER_ADMIN',
        districtId,
        assignedSectorIds: [],
        permissions: ALL_PERMISSIONS.map((p) => p.key),
        status: 'active',
        verified: true,
        emailVerified: true,
        createdAt: '2026-01-10T09:00:00.000Z',
      },
      ...(isDemoModeEnabled()
        ? [
            {
              id: 'usr_demo_admin',
              fullName: 'Dr. Alice Mukarugwiza (Demo)',
              email: DEMO_EMAILS.districtAdmin,
              phone: '+250 788 200 099',
              passwordHash: hashPassword(getDemoPasswords().districtAdmin),
              role: 'DISTRICT_SUPER_ADMIN' as const,
              districtId,
              assignedSectorIds: [],
              permissions: ALL_PERMISSIONS.map((p) => p.key),
              status: 'active' as const,
              verified: true,
              emailVerified: true,
              isDemoData: true,
              createdAt: '2026-01-10T09:05:00.000Z',
            },
          ]
        : []),
      {
        id: 'usr_sec_murambi',
        fullName: 'Jean Baptiste Habimana',
        email: 'murambi.admin@dyeoths.rw',
        phone: '+250 788 112 201',
        passwordHash: '',
        role: 'SECTOR_ADMIN',
        districtId,
        sectorId: 'sec_murambi',
        assignedSectorIds: ['sec_murambi'],
        permissions: [
          'view_sector_dashboard',
          'manage_sector_members',
          'approve_members',
          'publish_opportunities',
          'manage_applications',
          'review_cvs',
          'manage_trainings',
          'manage_mentorship',
          'manage_announcements',
          'review_employer_requests',
          'view_reports',
          'export_reports',
        ],
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-01-15T09:00:00.000Z',
      },
      {
        id: 'usr_sec_muhoza',
        fullName: 'Claudine Uwimana',
        email: 'muhoza.admin@dyeoths.rw',
        phone: '+250 788 112 202',
        passwordHash: '',
        role: 'SECTOR_ADMIN',
        districtId,
        sectorId: 'sec_muhoza',
        assignedSectorIds: ['sec_muhoza'],
        permissions: [
          'view_sector_dashboard',
          'manage_sector_members',
          'approve_members',
          'publish_opportunities',
          'manage_applications',
          'review_cvs',
          'manage_trainings',
          'manage_mentorship',
          'manage_announcements',
          'review_employer_requests',
          'view_reports',
        ],
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-01-16T09:00:00.000Z',
      },
      {
        id: 'usr_emmanuel',
        fullName: 'Uwingabire Emmanuel',
        email: 'emmanuel.u@example.rw',
        phone: '+250 788 456 789',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_murambi',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: true,
        emailVerified: true,
        avatarUrl: AVATAR_EMMANUEL,
        isDemoData: true,
        createdAt: '2026-02-04T10:30:00.000Z',
      },
      {
        id: 'usr_solange',
        fullName: 'Nyirahabimana Solange',
        email: 'solange.n@example.rw',
        phone: '+250 788 456 790',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_muhoza',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-02-11T10:30:00.000Z',
      },
      {
        id: 'usr_pacifique',
        fullName: 'Nsabimana Pacifique',
        email: 'pacifique.n@example.rw',
        phone: '+250 788 456 791',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_murambi',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-03-01T10:30:00.000Z',
      },
      {
        id: 'usr_grace',
        fullName: 'Uwase Grace',
        email: 'grace.u@example.rw',
        phone: '+250 788 456 792',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_cyuve',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: false,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-03-18T10:30:00.000Z',
      },
      {
        id: 'usr_theogene',
        fullName: 'Hakizimana Theogene',
        email: 'theogene.h@example.rw',
        phone: '+250 788 456 793',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_kinigi',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-04-02T10:30:00.000Z',
      },
      {
        id: 'usr_diane',
        fullName: 'Iradukunda Diane',
        email: 'diane.i@example.rw',
        phone: '+250 788 456 794',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_busogo',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-04-12T10:30:00.000Z',
      },
      {
        id: 'usr_claude',
        fullName: 'Mugisha Jean Claude',
        email: 'claude.m@example.rw',
        phone: '+250 788 456 795',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_murambi',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-05-05T10:30:00.000Z',
      },
      {
        id: 'usr_aline',
        fullName: 'Mukandayisenga Aline',
        email: 'aline.m@example.rw',
        phone: '+250 788 456 796',
        passwordHash: '',
        role: 'MEMBER',
        districtId,
        sectorId: 'sec_muhoza',
        assignedSectorIds: [],
        permissions: [],
        status: 'active',
        verified: false,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-06-14T10:30:00.000Z',
      },
    ],
    profiles: [
      {
        userId: 'usr_emmanuel',
        professionalTitle: 'IT Support Specialist',
        summary: 'Detail-oriented IT Support Specialist and TVET Software Development graduate based in Musanze, experienced in workstation troubleshooting, local area networking, and full-stack web maintenance.',
        location: 'Murambi, Musanze, Rwanda',
        gender: 'Male',
        ageGroup: '21-25',
        educationLevel: 'TVET',
        employmentStatus: 'Seeking Employment',
        linkedIn: 'https://linkedin.com/in/emmanuel-uwingabire',
        github: 'https://github.com/emmanuel-rw',
        avatarUrl: AVATAR_EMMANUEL,
        education: [
          {
            id: 'edu_1',
            institution: 'IPRC Musanze',
            qualification: 'Advanced Diploma (TVET)',
            fieldOfStudy: 'Software Development',
            startYear: '2022',
            endYear: '2025',
            description: 'Focused on web technologies, networking, and Linux system administration.',
          },
        ],
        experience: [
          {
            id: 'exp_1',
            organization: 'Northern Innovation Hub',
            position: 'IT Support Intern',
            employmentType: 'Internship',
            startDate: '2024-06',
            endDate: '2025-01',
            responsibilities: 'Maintained 40 lab workstations, managed Wi-Fi access points, and assisted trainees with software setups.',
            achievements: 'Reduced workstation downtime by 35% through scheduled preventive maintenance.',
          },
        ],
        skills: [
          { id: 'sk_1', name: 'Network Troubleshooting', level: 'Advanced' },
          { id: 'sk_2', name: 'TypeScript & React', level: 'Intermediate' },
          { id: 'sk_3', name: 'Linux Administration', level: 'Intermediate' },
        ],
        certifications: [
          { id: 'cert_1', name: 'Google IT Support Certificate', issuer: 'Coursera / RDB Skills', year: '2025' },
        ],
        languages: [
          { id: 'lang_1', name: 'Kinyarwanda', proficiency: 'Native' },
          { id: 'lang_2', name: 'English', proficiency: 'Professional' },
          { id: 'lang_3', name: 'French', proficiency: 'Conversational' },
        ],
        updatedAt: now,
      },
      {
        userId: 'usr_solange',
        professionalTitle: 'Agricultural Economist',
        summary: 'Passionate about youth-led agribusiness value chains and cooperative digitalization in Northern Province.',
        location: 'Muhoza, Musanze, Rwanda',
        gender: 'Female',
        ageGroup: '21-25',
        educationLevel: "Bachelor's",
        employmentStatus: 'Employed',
        education: [],
        experience: [],
        skills: [{ id: 'sk_s1', name: 'Market Analysis', level: 'Advanced' }],
        certifications: [],
        languages: [{ id: 'lang_s1', name: 'Kinyarwanda', proficiency: 'Native' }],
        updatedAt: now,
      },
      {
        userId: 'usr_pacifique',
        professionalTitle: 'Electrical Technician',
        summary: 'Certified solar installation and residential wiring technician.',
        location: 'Murambi, Musanze, Rwanda',
        gender: 'Male',
        ageGroup: '26-30',
        educationLevel: 'Diploma',
        employmentStatus: 'Self-Employed',
        education: [],
        experience: [],
        skills: [{ id: 'sk_p1', name: 'Solar PV Systems', level: 'Advanced' }],
        certifications: [],
        languages: [],
        updatedAt: now,
      },
      {
        userId: 'usr_grace',
        professionalTitle: 'Hospitality Coordinator',
        summary: 'Ecotourism and hospitality graduate ready to support Volcanoes National Park tourism enterprises.',
        location: 'Cyuve, Musanze, Rwanda',
        gender: 'Female',
        ageGroup: '18-20',
        educationLevel: 'Secondary',
        employmentStatus: 'Seeking Employment',
        education: [],
        experience: [],
        skills: [],
        certifications: [],
        languages: [],
        updatedAt: now,
      },
      {
        userId: 'usr_theogene',
        professionalTitle: 'Tourism Operations Officer',
        summary: 'Experienced tour logistics planner fluent in English and French.',
        location: 'Kinigi, Musanze, Rwanda',
        gender: 'Male',
        ageGroup: '26-30',
        educationLevel: "Bachelor's",
        employmentStatus: 'Employed',
        education: [],
        experience: [],
        skills: [],
        certifications: [],
        languages: [],
        updatedAt: now,
      },
      {
        userId: 'usr_diane',
        professionalTitle: 'Agronomy Research Assistant',
        summary: 'Master candidate supporting climate-resilient potato seed multiplication.',
        location: 'Busogo, Musanze, Rwanda',
        gender: 'Female',
        ageGroup: '26-30',
        educationLevel: "Master's+",
        employmentStatus: 'Intern',
        education: [],
        experience: [],
        skills: [],
        certifications: [],
        languages: [],
        updatedAt: now,
      },
      {
        userId: 'usr_claude',
        professionalTitle: 'Junior Accounting Clerk',
        summary: 'Secondary accounting graduate eager to contribute to cooperative bookkeeping.',
        location: 'Murambi, Musanze, Rwanda',
        gender: 'Male',
        ageGroup: '18-20',
        educationLevel: 'Secondary',
        employmentStatus: 'Student',
        education: [],
        experience: [],
        skills: [],
        certifications: [],
        languages: [],
        updatedAt: now,
      },
      {
        userId: 'usr_aline',
        professionalTitle: 'Data Entry & Digital Clerk',
        summary: 'TVET graduate skilled in spreadsheet automation and office productivity tools.',
        location: 'Muhoza, Musanze, Rwanda',
        gender: 'Female',
        ageGroup: '21-25',
        educationLevel: 'TVET',
        employmentStatus: 'Seeking Employment',
        education: [],
        experience: [],
        skills: [],
        certifications: [],
        languages: [],
        updatedAt: now,
      },
    ],
    opportunities: [
      {
        id: 'opp_ict_officer',
        title: 'ICT Officer',
        organization: 'Rwanda Tech Solutions',
        category: 'Jobs',
        districtId,
        sectorId: 'sec_murambi',
        sectorName: 'Murambi',
        location: 'Musanze District',
        educationLevel: 'TVET',
        qualification: 'Diploma or Bachelor in IT, Software Development, or Computer Science',
        experience: '1–2 years',
        employmentType: 'Full-Time',
        deadline: '2027-01-20',
        publishedAt: '2026-12-01',
        status: 'Open',
        featured: true,
        description: 'Lead day-to-day IT infrastructure support, software troubleshooting, and digital literacy guidance across regional branch operations in Musanze District.',
        responsibilities: [
          'Maintain desktop hardware, local networks, and cloud productivity accounts.',
          'Provide responsive first-line technical support to 45+ staff members.',
          'Document security updates, backup schedules, and software inventories.',
          'Train junior staff on digital record-keeping tools.',
        ],
        requirements: [
          'Diploma, TVET A1, or Bachelor degree in ICT or related field.',
          'Strong diagnostic skills in Windows, Linux, and LAN/Wi-Fi networking.',
          'Working proficiency in English and Kinyarwanda.',
        ],
        benefits: [
          'Competitive monthly salary with Mutuelle / RSSB benefits.',
          'Annual technical certification sponsorship.',
          'Hybrid flexibility for regional field visits.',
        ],
        instructions: 'Submit your updated DYEOTHS CV along with a brief motivation note highlighting hands-on IT support projects.',
        organizationInfo: 'Rwanda Tech Solutions partners with Northern Province businesses to modernize office infrastructure and digital workflows.',
        createdBy: 'usr_super_admin',
        isDemoData: true,
      },
      {
        id: 'opp_agribusiness_intern',
        title: 'Agribusiness Digital Intern',
        organization: 'Virunga Highlands Cooperative',
        category: 'Internships',
        districtId,
        sectorId: 'sec_busogo',
        sectorName: 'Busogo',
        location: 'Busogo, Musanze',
        educationLevel: "Bachelor's",
        qualification: 'Ongoing or recent graduate in Agribusiness, Economics, or IT',
        experience: 'Entry Level',
        employmentType: 'Internship (6 Months)',
        deadline: '2027-01-28',
        publishedAt: '2026-12-05',
        status: 'Open',
        featured: true,
        description: 'Support digital farmer registration, harvest tracking spreadsheets, and market-price SMS bulletins for 600 smallholder farmers in Busogo.',
        responsibilities: [
          'Digitialize cooperative member records and weekly harvest logs.',
          'Prepare monthly supply analytics briefs for cooperative managers.',
          'Assist with tablet-based field data collection.',
        ],
        requirements: [
          'Comfort with spreadsheets and mobile data collection tools.',
          'Fluent in Kinyarwanda and English.',
          'Interest in rural enterprise development.',
        ],
        benefits: ['Monthly transport and lunch stipend.', 'Certificate of completion and mentorship.'],
        instructions: 'Apply with your DYEOTHS CV and mention any cooperative or data entry experience.',
        organizationInfo: 'Virunga Highlands Cooperative aggregates specialty Irish potato and coffee harvests across Northern Rwanda.',
        createdBy: 'usr_super_admin',
        isDemoData: true,
      },
      {
        id: 'opp_stem_scholarship',
        title: 'Northern Province Youth STEM Scholarship 2027',
        organization: 'Rwanda Education Empowerment Fund',
        category: 'Scholarships',
        districtId,
        sectorId: 'sec_muhoza',
        sectorName: 'Muhoza',
        location: 'Musanze / Kigali',
        educationLevel: 'Secondary',
        qualification: 'Senior 6 certificate with Principal passes in Math, Physics, or ICT',
        experience: 'None Required',
        employmentType: 'Full Tuition Award',
        deadline: '2027-02-15',
        publishedAt: '2026-12-10',
        status: 'Open',
        featured: true,
        description: 'Merit-and-need scholarship supporting ambitious young graduates from Musanze District pursuing TVET A1 or Bachelor degrees in software engineering, renewable energy, or civil engineering.',
        responsibilities: [
          'Maintain strong academic standing each semester.',
          'Volunteer 20 hours annually mentoring secondary school students.',
        ],
        requirements: [
          'Resident of Musanze District aged 18–25.',
          'National exam certificate or admission letter.',
          'Clear career impact statement.',
        ],
        benefits: ['100% tuition coverage.', 'Laptop stipend and career coaching.'],
        instructions: 'Attach your CV and write a concise motivation note inside your application.',
        organizationInfo: 'A non-profit partnership expanding technical education access for Northern Province youth.',
        createdBy: 'usr_super_admin',
        isDemoData: true,
      },
      {
        id: 'opp_solar_fellow',
        title: 'Clean Energy Field Fellow',
        organization: 'GreenHills Energy Rwanda',
        category: 'Fellowships',
        districtId,
        sectorId: 'sec_kinigi',
        sectorName: 'Kinigi',
        location: 'Kinigi, Musanze',
        educationLevel: 'Diploma',
        qualification: 'TVET or Diploma in Electrical Engineering or Renewable Energy',
        experience: '0–1 year',
        employmentType: 'Fellowship (12 Months)',
        deadline: '2027-01-31',
        publishedAt: '2026-12-12',
        status: 'Open',
        featured: false,
        description: 'Join a 12-month practical fellowship installing and maintaining off-grid solar micro-systems for community schools and health posts.',
        responsibilities: ['Assist lead engineers with PV panel sizing and wiring.', 'Log maintenance readings via mobile app.'],
        requirements: ['Electrical safety training certificate preferred.', 'Willingness to travel across rural sectors.'],
        benefits: ['Monthly fellowship allowance.', 'Full safety gear and hands-on engineering supervision.'],
        instructions: 'Submit CV detailing practical electrical or technical lab projects.',
        organizationInfo: 'Social enterprise accelerating productive renewable energy adoption in rural Rwanda.',
        createdBy: 'usr_super_admin',
        isDemoData: true,
      },
      {
        id: 'opp_youth_grant',
        title: 'Murambi Youth Micro-Enterprise Grant',
        organization: 'Musanze Youth Entrepreneurship Fund',
        category: 'Business Grants',
        districtId,
        sectorId: 'sec_murambi',
        sectorName: 'Murambi',
        location: 'Murambi, Musanze',
        educationLevel: 'Any',
        qualification: 'Youth-led startup or cooperative operating or launching in Musanze',
        experience: 'Early-Stage Founder',
        employmentType: 'Seed Grant (RWF 2,000,000)',
        deadline: '2027-02-28',
        publishedAt: '2026-12-14',
        status: 'Open',
        featured: true,
        description: 'Non-dilutive seed funding and 8 weeks of business mentorship for promising youth-led ventures in agribusiness, eco-tourism, digital services, or crafts.',
        responsibilities: ['Complete the 8-week enterprise readiness workshop.', 'Submit quarterly impact and revenue updates.'],
        requirements: ['Founder aged 18–35 residing in Musanze District.', 'Clear 1-page business concept and budget.'],
        benefits: ['Up to RWF 2,000,000 grant funding.', 'Direct mentorship from local business leaders.'],
        instructions: 'Submit your CV and briefly describe your venture idea and funding need.',
        organizationInfo: 'District-supported initiative catalyzing sustainable youth employment through entrepreneurship.',
        createdBy: 'usr_sec_murambi',
        isDemoData: true,
      },
      {
        id: 'opp_hospitality_associate',
        title: 'Eco-Lodge Guest Relations Associate',
        organization: 'Sabyinyo Foothills Lodge',
        category: 'Jobs',
        districtId,
        sectorId: 'sec_kinigi',
        sectorName: 'Kinigi',
        location: 'Kinigi, Musanze',
        educationLevel: 'Diploma',
        qualification: 'Diploma in Hospitality, Tourism, or Languages',
        experience: '1 year',
        employmentType: 'Full-Time',
        deadline: '2027-01-12',
        publishedAt: '2026-12-03',
        status: 'Closing Soon',
        featured: false,
        description: 'Welcome international guests visiting Volcanoes National Park, coordinate cultural community excursions, and manage booking communications.',
        responsibilities: ['Check in guests and coordinate tour schedules.', 'Handle email and phone reservation inquiries.'],
        requirements: ['Fluency in English; French is a strong advantage.', 'Warm customer-first communication skills.'],
        benefits: ['Competitive salary plus service charge.', 'Staff housing allowance and language training.'],
        instructions: 'Apply with a CV formatted cleanly for hospitality roles.',
        organizationInfo: 'Award-winning sustainable eco-lodge supporting conservation and local community employment.',
        createdBy: 'usr_super_admin',
        isDemoData: true,
      },
      {
        id: 'opp_web_bootcamp',
        title: 'Full-Stack Web Development Cohort',
        organization: 'Musanze Digital Academy',
        category: 'Professional Training',
        districtId,
        sectorId: 'sec_muhoza',
        sectorName: 'Muhoza',
        location: 'Muhoza Innovation Center',
        educationLevel: 'Secondary',
        qualification: 'Basic computer literacy and strong motivation to code',
        experience: 'Beginner Friendly',
        employmentType: '12-Week Intensive',
        deadline: '2027-01-25',
        publishedAt: '2026-12-16',
        status: 'Open',
        featured: false,
        description: 'Hands-on training covering HTML, CSS, TypeScript, React, Node.js, and employer-ready portfolio projects.',
        responsibilities: ['Attend weekday lab sessions.', 'Build and present a capstone web application.'],
        requirements: ['Commitment to 100% attendance over 12 weeks.', 'Access to a laptop (loaner devices available for top applicants).'],
        benefits: ['Recognized completion certificate.', 'Direct interview introductions with partner tech firms.'],
        instructions: 'Apply via DYEOTHS to reserve an assessment slot.',
        organizationInfo: 'Partner training center equipping Northern Province youth for modern digital careers.',
        createdBy: 'usr_super_admin',
        isDemoData: true,
      },
      {
        id: 'opp_community_volunteer',
        title: 'Digital Literacy Community Mentor',
        organization: 'Murambi Youth Opportunity Network',
        category: 'Volunteering',
        districtId,
        sectorId: 'sec_murambi',
        sectorName: 'Murambi',
        location: 'Murambi Youth Center',
        educationLevel: 'Secondary',
        qualification: 'Confident using smartphones, email, and Irembo services',
        experience: 'None Required',
        employmentType: 'Part-Time Volunteer',
        deadline: '2027-02-05',
        publishedAt: '2026-12-18',
        status: 'Open',
        featured: false,
        description: 'Help peers and elders in Murambi Sector navigate online job portals, CV creation, and digital public services.',
        responsibilities: ['Facilitate two 3-hour clinics weekly.', 'Guide youth on creating strong digital profiles.'],
        requirements: ['Patience, clarity, and community spirit.', 'Kinyarwanda fluency.'],
        benefits: ['Official district service recommendation letter.', 'Priority access to leadership workshops.'],
        instructions: 'Submit your CV or profile summary describing your community involvement.',
        organizationInfo: 'Grassroots youth network anchoring the DYEOTHS pilot in Murambi Sector.',
        createdBy: 'usr_sec_murambi',
        isDemoData: true,
      },
    ],
    applications: [
      {
        id: 'app_demo_1',
        opportunityId: 'opp_ict_officer',
        userId: 'usr_emmanuel',
        cvId: 'cv_demo_1',
        cvTitle: 'IT Support Specialist CV',
        supportingDocName: 'IPRC_Transcript_Emmanuel.pdf',
        message: 'I bring hands-on lab support experience from Northern Innovation Hub and would be honored to contribute to Rwanda Tech Solutions in Musanze.',
        status: 'Shortlisted',
        reviewNotes: 'Strong TVET background and measurable internship results.',
        submittedAt: '2026-12-08T11:20:00.000Z',
        updatedAt: '2026-12-19T14:10:00.000Z',
        statusHistory: [
          { status: 'Submitted', date: '2026-12-08T11:20:00.000Z', note: 'Application received.' },
          { status: 'Under Review', date: '2026-12-12T09:00:00.000Z', note: 'Forwarded to hiring panel.' },
          { status: 'Shortlisted', date: '2026-12-19T14:10:00.000Z', note: 'Shortlisted for technical interview.' },
        ],
      },
      {
        id: 'app_demo_2',
        opportunityId: 'opp_community_volunteer',
        userId: 'usr_emmanuel',
        cvId: 'cv_demo_1',
        cvTitle: 'IT Support Specialist CV',
        message: 'Excited to support digital literacy workshops in my home sector Murambi.',
        status: 'Under Review',
        submittedAt: '2026-12-19T08:40:00.000Z',
        updatedAt: '2026-12-20T10:15:00.000Z',
        statusHistory: [
          { status: 'Submitted', date: '2026-12-19T08:40:00.000Z' },
          { status: 'Under Review', date: '2026-12-20T10:15:00.000Z' },
        ],
      },
      {
        id: 'app_demo_3',
        opportunityId: 'opp_agribusiness_intern',
        userId: 'usr_solange',
        cvTitle: 'Solange Agribusiness CV',
        status: 'Submitted',
        submittedAt: '2026-12-21T09:00:00.000Z',
        updatedAt: '2026-12-21T09:00:00.000Z',
        statusHistory: [{ status: 'Submitted', date: '2026-12-21T09:00:00.000Z' }],
      },
      {
        id: 'app_demo_4',
        opportunityId: 'opp_youth_grant',
        userId: 'usr_pacifique',
        cvTitle: 'Pacifique Technical CV',
        status: 'Interview',
        submittedAt: '2026-12-15T15:30:00.000Z',
        updatedAt: '2026-12-22T11:00:00.000Z',
        statusHistory: [
          { status: 'Submitted', date: '2026-12-15T15:30:00.000Z' },
          { status: 'Interview', date: '2026-12-22T11:00:00.000Z', note: 'Pitch scheduled for Jan 8.' },
        ],
      },
    ],
    cvs: [
      {
        id: 'cv_demo_1',
        userId: 'usr_emmanuel',
        title: 'IT Support Specialist CV',
        template: 'modern',
        personalInfo: {
          fullName: 'Uwingabire Emmanuel',
          professionalTitle: 'IT Support Specialist',
          phone: '+250 788 456 789',
          email: 'emmanuel.u@example.rw',
          location: 'Murambi, Musanze, Rwanda',
          photoUrl: AVATAR_EMMANUEL,
          linkedIn: 'linkedin.com/in/emmanuel-uwingabire',
          portfolio: 'emmanuel.rw',
          github: 'github.com/emmanuel-rw',
          website: '',
        },
        summary: 'Resourceful IT Support Specialist and TVET Software Development graduate with hands-on experience maintaining workstation fleets, diagnosing local area networks, and supporting digital literacy initiatives in Musanze District.',
        education: [
          {
            id: 'edu_1',
            institution: 'IPRC Musanze',
            qualification: 'Advanced Diploma (TVET)',
            fieldOfStudy: 'Software Development',
            startYear: '2022',
            endYear: '2025',
            description: 'Graduated with Distinction. Capstone project: Cooperative Stock Management Web Portal.',
          },
        ],
        experience: [
          {
            id: 'exp_1',
            organization: 'Northern Innovation Hub',
            position: 'IT Support Intern',
            employmentType: 'Internship',
            startDate: 'June 2024',
            endDate: 'Jan 2025',
            responsibilities: 'Installed operating systems, managed Wi-Fi networks, and resolved hardware tickets for 40+ lab computers.',
            achievements: 'Reduced weekly support downtime by 35% through proactive maintenance checklists.',
          },
        ],
        skills: [
          { id: 'sk_1', name: 'Network Troubleshooting', level: 'Advanced' },
          { id: 'sk_2', name: 'Linux & Windows Support', level: 'Advanced' },
          { id: 'sk_3', name: 'React & TypeScript', level: 'Intermediate' },
          { id: 'sk_4', name: 'Database Basics (SQL)', level: 'Intermediate' },
        ],
        certifications: [
          { id: 'cert_1', name: 'Google IT Support Professional Certificate', issuer: 'Coursera / RDB', year: '2025' },
        ],
        languages: [
          { id: 'l_1', name: 'Kinyarwanda', proficiency: 'Native' },
          { id: 'l_2', name: 'English', proficiency: 'Professional' },
          { id: 'l_3', name: 'French', proficiency: 'Basic' },
        ],
        projects: [
          {
            id: 'pr_1',
            title: 'Murambi Cooperative Inventory Tool',
            role: 'Lead Developer',
            link: 'github.com/emmanuel-rw/coop-stock',
            description: 'Lightweight web ledger enabling local farmers to track harvest bags and payments offline.',
          },
        ],
        references: [
          {
            id: 'ref_1',
            name: 'Eng. Patrick Nkurunziza',
            title: 'Lab Coordinator',
            organization: 'IPRC Musanze',
            contact: 'p.nkurunziza@iprcmusanze.rw',
          },
        ],
        createdAt: '2026-11-20T09:00:00.000Z',
        updatedAt: '2026-12-08T10:00:00.000Z',
      },
    ],
    coverLetters: [
      {
        id: 'cl_demo_1',
        userId: 'usr_emmanuel',
        title: 'ICT Officer — Rwanda Tech Solutions',
        cvId: 'cv_demo_1',
        recipientName: 'Hiring Committee',
        recipientTitle: 'Human Resources Department',
        organizationName: 'Rwanda Tech Solutions',
        organizationAddress: 'Musanze District, Rwanda',
        jobTitle: 'ICT Officer',
        opportunityDescription: 'IT infrastructure support, LAN troubleshooting, and staff digital literacy coaching.',
        template: 'formal',
        content: `Dear Hiring Committee,\n\nI am writing to express my strong interest in the ICT Officer position at Rwanda Tech Solutions in Musanze District. As a TVET Software Development graduate from IPRC Musanze with hands-on IT support experience, I am eager to help keep your regional operations reliable and efficient.\n\nDuring my internship at Northern Innovation Hub, I maintained over 40 workstations, diagnosed Wi-Fi and LAN connectivity issues, and guided trainees through software troubleshooting. Through structured maintenance checklists, I helped reduce weekly downtime by 35%.\n\nThank you for considering my application. I look forward to the opportunity to discuss how my practical technical skills can support Rwanda Tech Solutions.\n\nSincerely,\nUwingabire Emmanuel`,
        createdAt: '2026-12-07T14:00:00.000Z',
        updatedAt: '2026-12-07T14:00:00.000Z',
      },
    ],
    employerRequests: [
      {
        id: 'er_demo_1',
        referenceNumber: 'EMP-2026-48120',
        contactName: 'David Nzabonimpa',
        organizationName: 'Virunga Agro-Logistics Ltd',
        organizationType: 'Private Company',
        phone: '+250 788 331 004',
        email: 'hr@virungalogistics.rw',
        jobTitle: 'Dispatch & Data Clerk',
        positionsNeeded: 2,
        qualifications: 'TVET Diploma or Bachelor in Logistics, Business, or IT',
        skills: 'Excel, Inventory Software, Communication',
        description: 'Coordinate daily produce dispatch logs and verify cold-chain transport records between Musanze and Kigali.',
        employmentType: 'Full-Time',
        location: 'Muhoza, Musanze',
        sectorId: 'sec_muhoza',
        deadline: '2027-02-10',
        status: 'Pending',
        createdAt: '2026-12-22T09:15:00.000Z',
      },
      {
        id: 'er_demo_2',
        referenceNumber: 'EMP-2026-48195',
        contactName: 'Chantal Mukeshimana',
        organizationName: 'Highland Care Clinic',
        organizationType: 'Private Healthcare',
        phone: '+250 788 331 118',
        email: 'admin@highlandcare.rw',
        jobTitle: 'Patient Records Assistant',
        positionsNeeded: 1,
        qualifications: 'Secondary A2 or Diploma in Computer Science / Administration',
        skills: 'Typing, Confidentiality, Digital Filing',
        description: 'Support patient check-in and electronic medical record indexing at our Murambi clinic.',
        employmentType: 'Full-Time',
        location: 'Murambi, Musanze',
        sectorId: 'sec_murambi',
        deadline: '2027-01-30',
        status: 'Pending',
        createdAt: '2026-12-26T13:40:00.000Z',
      },
    ],
    partnershipRequests: [
      {
        id: 'pr_demo_1',
        referenceNumber: 'PRT-2026-30914',
        organizationName: 'Rwanda Coding & Makers Alliance',
        contactPerson: 'Grace Ingabire',
        organizationType: 'NGO Partner',
        website: 'https://rcma-example.rw',
        email: 'partnerships@rcma-example.rw',
        phone: '+250 788 701 234',
        category: 'Training Institution',
        message: 'We propose co-hosting quarterly weekend hardware and web workshops at the Murambi Youth Center.',
        supportingDocName: 'RCMA_MOU_Draft.pdf',
        status: 'Pending',
        createdAt: '2026-12-23T11:10:00.000Z',
      },
    ],
    advertisementRequests: [
      {
        id: 'adr_demo_1',
        referenceNumber: 'ADV-2026-77210',
        advertiserName: 'Innocent Karemera',
        organization: 'Kigali Skills Academy',
        email: 'info@kigaliskills.rw',
        phone: '+250 788 900 441',
        category: 'Training Advertisement',
        title: 'Weekend Digital Marketing Workshop — Jan 2027',
        description: 'Hands-on 2-day workshop covering social media storytelling, local SEO, and analytics for Rwandan small businesses.',
        imageUrl: TRAINING_IMG,
        startDate: '2026-12-20',
        endDate: '2027-02-15',
        status: 'Pending',
        createdAt: '2026-12-24T16:00:00.000Z',
      },
    ],
    advertisements: [
      {
        id: 'ad_live_1',
        title: 'Musanze Career Fair 2027 — Employer Booths Open',
        organization: 'Northern Chamber of Youth Enterprise',
        category: 'Event Advertisement',
        description: 'Meet 30+ hiring employers, NGOs, and TVET scholarship counselors on February 18, 2027 in Muhoza Sector.',
        imageUrl: HERO_IMG,
        ctaLabel: 'Register Now',
        ctaUrl: '/register',
        contactPhone: '+250 788 000 142',
        startDate: '2026-12-01',
        endDate: '2027-02-20',
        active: true,
        createdAt: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'ad_live_2',
        title: 'Free Digital Skills Bootcamp — Apply Today',
        organization: 'Musanze Innovation Hub',
        category: 'Training Advertisement',
        description: 'Hands-on web development, data analysis, and workplace digital tools for youth aged 18–30 across all 15 sectors.',
        imageUrl: TRAINING_IMG,
        ctaLabel: 'Explore Training',
        ctaUrl: '/training',
        contactPhone: '+250 788 000 142',
        startDate: '2026-12-10',
        endDate: '2027-03-15',
        active: true,
        createdAt: '2026-12-10T09:00:00.000Z',
      },
      {
        id: 'ad_live_3',
        title: 'Youth Startup Micro-Grants Window Open',
        organization: 'MYON Enterprise Desk',
        category: 'Business Advertisement',
        description: 'Submit your agribusiness, hospitality, or tech business plan to qualify for mentorship and seed funding support.',
        imageUrl: ENTREP_IMG,
        ctaLabel: 'View Grants',
        ctaUrl: '/entrepreneurship',
        contactPhone: '+250 788 000 142',
        startDate: '2026-12-15',
        endDate: '2027-03-31',
        active: true,
        createdAt: '2026-12-15T10:30:00.000Z',
      },
    ],
    partners: [
      {
        id: 'pt_1',
        name: 'Musanze District Local Gov',
        category: 'Government Institution',
        description: 'Strategic district coordination for youth employment, sector offices, and public accountability.',
        website: 'https://musanze.gov.rw',
        districtId,
        featured: true,
        createdAt: '2026-01-10T08:00:00.000Z',
      },
      {
        id: 'pt_2',
        name: 'IPRC Musanze',
        category: 'University / School',
        description: 'Technical and vocational education partner supporting software, civil, and renewable energy talent.',
        website: 'https://iprcmusanze.rp.ac.rw',
        districtId,
        featured: true,
        createdAt: '2026-01-14T08:00:00.000Z',
      },
      {
        id: 'pt_3',
        name: 'Rwanda Tech Solutions',
        category: 'Private Company',
        description: 'Regional technology employer hiring IT support specialists, junior developers, and field technicians.',
        website: 'https://rwandatech.example.rw',
        districtId,
        featured: true,
        createdAt: '2026-01-20T08:00:00.000Z',
      },
      {
        id: 'pt_4',
        name: 'Virunga Highlands Cooperative',
        category: 'Community Organization',
        description: 'Youth-inclusive agribusiness partner creating internships and digital cooperative roles.',
        website: 'https://virungahighlands.example.rw',
        districtId,
        featured: true,
        createdAt: '2026-02-01T08:00:00.000Z',
      },
      {
        id: 'pt_5',
        name: 'Northern Youth Empowerment NGO',
        category: 'NGO Partner',
        description: 'Supports mentorship stipends, entrepreneurship bootcamps, and career readiness clinics.',
        website: 'https://nyengo.example.rw',
        districtId,
        featured: true,
        createdAt: '2026-02-10T08:00:00.000Z',
      },
      {
        id: 'pt_6',
        name: 'GreenHills Energy Rwanda',
        category: 'Development Partner',
        description: 'Provides clean energy fellowships and technical certification for rural technicians.',
        website: 'https://greenhillsenergy.example.rw',
        districtId,
        featured: true,
        createdAt: '2026-02-15T08:00:00.000Z',
      },
    ],
    trainings: [
      {
        id: 'trn_1',
        title: 'Applied Software & Web Development Bootcamp',
        provider: 'Musanze Digital Academy',
        category: 'Software Development',
        districtId,
        sectorIds: ['sec_murambi', 'sec_muhoza'],
        format: 'Hybrid',
        location: 'Muhoza Innovation Center',
        startDate: '2027-01-18',
        endDate: '2027-03-14',
        schedule: 'Mon, Wed, Fri · 09:00 – 13:00',
        capacity: 40,
        enrolledCount: 28,
        description: 'Build real web applications using HTML, CSS, TypeScript, React, and REST APIs with weekly code reviews and employer demo day.',
        imageUrl: TRAINING_IMG,
        certificateAvailable: true,
        status: 'Upcoming',
        createdAt: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'trn_2',
        title: 'Youth Agribusiness & Cooperative Entrepreneurship',
        provider: 'Virunga Enterprise Hub',
        category: 'Entrepreneurship',
        districtId,
        sectorIds: ['sec_busogo', 'sec_cyuve', 'sec_murambi'],
        format: 'In-Person',
        location: 'Busogo Agribusiness Center',
        startDate: '2027-01-27',
        endDate: '2027-02-20',
        schedule: 'Tue & Thu · 14:00 – 17:00',
        capacity: 50,
        enrolledCount: 34,
        description: 'Practical business modeling, digital bookkeeping, cooperative governance, and grant pitch preparation for young founders.',
        imageUrl: ENTREP_IMG,
        certificateAvailable: true,
        status: 'Upcoming',
        createdAt: '2026-12-05T08:00:00.000Z',
      },
      {
        id: 'trn_3',
        title: 'Career Readiness, CV & Interview Mastery',
        provider: 'Murambi Youth Opportunity Network',
        category: 'Professional Development',
        districtId,
        sectorIds: ['sec_murambi', 'sec_kinigi', 'sec_muhoza'],
        format: 'In-Person',
        location: 'Murambi Youth Center',
        startDate: '2027-01-11',
        endDate: '2027-01-16',
        schedule: 'Sat · 09:30 – 15:00',
        capacity: 60,
        enrolledCount: 41,
        description: 'Hands-on workshops polishing CVs, crafting tailored cover letters, and running mock panel interviews with HR professionals.',
        imageUrl: MENTOR_IMG,
        certificateAvailable: true,
        status: 'Upcoming',
        createdAt: '2026-12-09T08:00:00.000Z',
      },
      {
        id: 'trn_4',
        title: 'Digital Skills & Financial Literacy Essentials',
        provider: 'Rwanda Skills Coalition',
        category: 'Financial Literacy',
        districtId,
        sectorIds: ['sec_murambi', 'sec_muhoza', 'sec_cyuve', 'sec_kinigi', 'sec_busogo'],
        format: 'Online',
        location: 'Live Online Classroom',
        startDate: '2027-02-02',
        endDate: '2027-02-26',
        schedule: 'Wed · 18:00 – 20:00',
        capacity: 120,
        enrolledCount: 64,
        description: 'Master personal budgeting, mobile financial tools, spreadsheets, and safe online professional communication.',
        certificateAvailable: true,
        status: 'Upcoming',
        createdAt: '2026-12-12T08:00:00.000Z',
      },
    ],
    trainingRegistrations: [
      {
        id: 'tr_demo_1',
        trainingId: 'trn_1',
        userId: 'usr_emmanuel',
        status: 'Registered',
        registeredAt: '2026-12-10T10:00:00.000Z',
      },
    ],
    mentors: [
      {
        id: 'mnt_1',
        name: 'Eng. Aline Mukamwiza',
        title: 'Senior Systems Architect',
        organization: 'Kigali Digital Systems',
        category: 'Technology',
        expertise: ['Software Careers', 'Technical Interviews', 'Cloud Infrastructure'],
        bio: '10 years guiding junior Rwandan engineers into software, IT support, and product roles across East Africa.',
        availability: 'Tue & Thu evenings (Online / Musanze monthly)',
        sectorName: 'Muhoza',
        avatarUrl: MENTOR_IMG,
        active: true,
      },
      {
        id: 'mnt_2',
        name: 'Jean Paul Niyitegeka',
        title: 'Founder & Managing Director',
        organization: 'Highland Coffee Ventures',
        category: 'Entrepreneurship',
        expertise: ['Business Planning', 'Export Readiness', 'Grant Applications'],
        bio: 'Built a youth-run specialty coffee cooperative employing 35 full-time staff in Musanze District.',
        availability: 'Saturdays 10:00 – 13:00',
        sectorName: 'Murambi',
        avatarUrl: ENTREP_IMG,
        active: true,
      },
      {
        id: 'mnt_3',
        name: 'Beatrice Uwamahoro',
        title: 'People & Talent Lead',
        organization: 'Northern Development Partners',
        category: 'Career Guidance',
        expertise: ['CV Strategy', 'NGO Applications', 'Leadership Coaching'],
        bio: 'Former recruiter who has reviewed over 4,000 youth applications and coached scholarship finalists.',
        availability: 'Wednesdays 15:00 – 18:00',
        sectorName: 'Cyuve',
        active: true,
      },
      {
        id: 'mnt_4',
        name: 'Dr. Olivier Bizimana',
        title: 'Academic Research Advisor',
        organization: 'University of Rwanda — Busogo',
        category: 'Education',
        expertise: ['Scholarship Essays', 'Agronomy Research', 'Postgraduate Admissions'],
        bio: 'Supports Northern Province graduates preparing competitive national and international scholarship applications.',
        availability: 'Fridays 14:00 – 17:00',
        sectorName: 'Busogo',
        active: true,
      },
    ],
    mentorshipRequests: [
      {
        id: 'mr_demo_1',
        mentorId: 'mnt_1',
        userId: 'usr_emmanuel',
        category: 'Technology',
        goal: 'Prepare for ICT Officer technical interviews and strengthen Linux networking skills.',
        preferredSchedule: 'Thursday 18:30',
        status: 'Approved',
        mentorFeedback: 'Looking forward to our mock interview review session.',
        createdAt: '2026-12-14T09:00:00.000Z',
      },
    ],
    mentorshipSessions: [
      {
        id: 'ms_demo_1',
        requestId: 'mr_demo_1',
        mentorId: 'mnt_1',
        userId: 'usr_emmanuel',
        date: '2027-01-09T18:30:00.000Z',
        topic: 'Mock Technical Interview & CV Feedback',
        mode: 'Video Call',
        notes: 'Bring updated CV and one troubleshooting case study from IPRC Musanze.',
        status: 'Scheduled',
      },
    ],
    notifications: [
      {
        id: 'ntf_1',
        userId: 'usr_emmanuel',
        type: 'application',
        title: 'Application Shortlisted',
        message: 'Your application for ICT Officer at Rwanda Tech Solutions has been shortlisted.',
        link: '/member/applications',
        read: false,
        createdAt: '2026-12-19T14:12:00.000Z',
      },
      {
        id: 'ntf_2',
        userId: 'usr_emmanuel',
        type: 'mentorship',
        title: 'Mentorship Session Confirmed',
        message: 'Eng. Aline Mukamwiza confirmed your session for January 9, 2027 at 18:30.',
        link: '/member/mentorship',
        read: false,
        createdAt: '2026-12-18T11:00:00.000Z',
      },
      {
        id: 'ntf_3',
        userId: 'usr_super_admin',
        type: 'admin_request',
        title: 'New Employer Request Pending',
        message: 'Virunga Agro-Logistics Ltd submitted request EMP-2026-48120 for 2 Dispatch Clerks.',
        link: '/district-admin/requests',
        read: false,
        createdAt: '2026-12-22T09:20:00.000Z',
      },
    ],
    announcements: [
      {
        id: 'ann_1',
        title: 'Musanze Youth Career Fair 2027 Registration Opens',
        summary: 'Over 30 employers, TVET institutions, and scholarship foundations will gather at Muhoza Youth Center on February 18, 2027.',
        body: 'Bring at least two printed copies of your DYEOTHS CV. On-site career counselors from Murambi Youth Opportunity Network will also offer rapid CV reviews throughout the day.',
        districtId,
        publishedAt: '2026-12-20',
        authorName: 'Musanze District Office',
        pinned: true,
      },
      {
        id: 'ann_2',
        title: 'Murambi Sector Digital Skills Clinic Every Saturday',
        summary: 'Free hands-on help for youth creating professional profiles, CVs, and online job applications.',
        body: 'Visit the Murambi Youth Center every Saturday from 09:00 to 13:00. Laptops and internet access are provided free of charge for registered DYEOTHS members.',
        districtId,
        sectorId: 'sec_murambi',
        publishedAt: '2026-12-17',
        authorName: 'Jean Baptiste Habimana',
      },
      {
        id: 'ann_3',
        title: 'Application Window Extended for Micro-Enterprise Grants',
        summary: 'Youth-led cooperatives and early-stage ventures now have until February 28, 2027 to submit proposals.',
        body: 'Make sure your business budget clearly outlines expected youth jobs created within Musanze District.',
        districtId,
        publishedAt: '2026-12-14',
        authorName: 'District Youth Employment Unit',
      },
    ],
    auditLogs: [
      {
        id: 'aud_1',
        actorId: 'usr_super_admin',
        actorName: 'Dr. Alice Mukarugwiza',
        actorRole: 'DISTRICT_SUPER_ADMIN',
        action: 'SYSTEM_SEEDED',
        resource: 'district',
        resourceId: districtId,
        details: 'Initialized Musanze District environment with 5 demonstration sectors.',
        createdAt: '2026-01-10T09:05:00.000Z',
      },
      {
        id: 'aud_2',
        actorId: 'usr_sec_murambi',
        actorName: 'Jean Baptiste Habimana',
        actorRole: 'SECTOR_ADMIN',
        action: 'OPPORTUNITY_PUBLISHED',
        resource: 'opportunity',
        resourceId: 'opp_youth_grant',
        details: 'Published Murambi Youth Micro-Enterprise Grant.',
        sectorId: 'sec_murambi',
        createdAt: '2026-12-14T10:00:00.000Z',
      },
    ],
    settings: {
      heroHeadline: 'Empowering Youth Through Opportunities',
      heroDescription: 'Discover jobs, internships, scholarships, training, mentorship and career development opportunities across our district.',
      heroImageUrl: HERO_IMG,
      showDemoBaseline: true,
      baselineStats: {
        registeredYouth: 12680,
        opportunities: 2340,
        sectors: 15,
        trainings: 86,
        partners: 32,
      },
      contactEmail: 'info@dyeoths.rw',
      contactPhone: '+250 788 000 142',
      contactAddress: 'Musanze District Office, Muhoza Sector, Northern Province, Rwanda',
      officeHours: 'Mon – Fri · 08:00 – 17:00 CAT',
      footerSummary: 'District Youth Employment, Opportunities & Talent Management System — launched with Murambi Youth Opportunity Network in Musanze District, Rwanda.',
      seoTitle: 'Youth Opportunities Hub — DYEOTHS',
      seoDescription: 'Connect with jobs, internships, scholarships, training, CV tools, and mentorship across Musanze District.',
      updatedAt: now,
    },
    refreshTokens: [],
  };
}

class DataStore {
  private data: DatabaseSchema;

  constructor() {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch {
      // Ignore directory creation errors on read-only serverless filesystems
    }

    const loadCandidate = IS_VERCEL
      ? (fs.existsSync(DB_FILE) ? DB_FILE : fs.existsSync(SEED_DB_FILE) ? SEED_DB_FILE : null)
      : (fs.existsSync(DB_FILE) ? DB_FILE : null);

    let changed = false;

    if (loadCandidate) {
      try {
        const raw = fs.readFileSync(loadCandidate, 'utf8');
        this.data = JSON.parse(raw) as DatabaseSchema;
        if (IS_VERCEL && loadCandidate === SEED_DB_FILE) {
          changed = true;
        }
      } catch {
        this.data = createInitialSeed();
        changed = true;
      }
    } else {
      this.data = createInitialSeed();
      changed = true;
    }

    // If env passcode is configured, ensure primary super admin hash matches it
    const configuredAdminPw = process.env.ADMIN_SETUP_PASSWORD?.trim();
    if (configuredAdminPw) {
      const admin =
        this.data.users.find((u) => u.id === 'usr_super_admin') ||
        this.data.users.find((u) => u.role === 'DISTRICT_SUPER_ADMIN' && !u.isDemoData);
      if (admin) {
        admin.passwordHash = hashPassword(configuredAdminPw);
        this.data.adminClaimed = true;
        changed = true;
      }
    }

    // Ensure demo accounts have scrypt-hashed login credentials when DEMO_MODE is active
    if (this.ensureDemoCredentials()) {
      changed = true;
    }

    if (changed) {
      this.persist();
    }
  }

  private ensureDemoCredentials(): boolean {
    if (!isDemoModeEnabled()) return false;
    const demoPws = getDemoPasswords();
    const districtId = this.data.districts[0]?.id || 'dist_musanze';
    let dirty = false;

    let demoAdmin = this.data.users.find(
      (u) => u.id === 'usr_demo_admin' || u.email.toLowerCase() === DEMO_EMAILS.districtAdmin
    );
    if (!demoAdmin) {
      demoAdmin = {
        id: 'usr_demo_admin',
        fullName: 'Dr. Alice Mukarugwiza (Demo)',
        email: DEMO_EMAILS.districtAdmin,
        phone: '+250 788 200 099',
        passwordHash: hashPassword(demoPws.districtAdmin),
        role: 'DISTRICT_SUPER_ADMIN',
        districtId,
        assignedSectorIds: [],
        permissions: ALL_PERMISSIONS.map((p) => p.key),
        status: 'active',
        verified: true,
        emailVerified: true,
        isDemoData: true,
        createdAt: '2026-01-10T09:05:00.000Z',
      };
      this.data.users.push(demoAdmin);
      dirty = true;
    } else if (!demoAdmin.passwordHash) {
      demoAdmin.passwordHash = hashPassword(demoPws.districtAdmin);
      dirty = true;
    }

    for (const user of this.data.users) {
      if (!user.isDemoData || user.passwordHash) continue;
      if (user.role === 'DISTRICT_SUPER_ADMIN') {
        user.passwordHash = hashPassword(demoPws.districtAdmin);
      } else if (user.role === 'SECTOR_ADMIN') {
        user.passwordHash = hashPassword(demoPws.sectorAdmin);
      } else {
        user.passwordHash = hashPassword(demoPws.member);
      }
      dirty = true;
    }

    return dirty;
  }

  get db(): DatabaseSchema {
    return this.data;
  }

  persist(): void {
    try {
      const tmpFile = `${DB_FILE}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(this.data, null, 2), 'utf8');
      fs.renameSync(tmpFile, DB_FILE);
    } catch (err) {
      if (!IS_VERCEL) {
        console.error('Failed to persist database:', err);
      }
    }
  }

  logAudit(entry: {
    actorId: string;
    actorName: string;
    actorRole: DatabaseSchema['users'][number]['role'];
    action: string;
    resource: string;
    resourceId?: string;
    details: string;
    sectorId?: string;
  }): void {
    this.data.auditLogs.unshift({
      id: makeId('aud'),
      ...entry,
      createdAt: new Date().toISOString(),
    });
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 500);
    }
  }

  notify(entry: {
    userId: string;
    type: DatabaseSchema['notifications'][number]['type'];
    title: string;
    message: string;
    link?: string;
  }): void {
    this.data.notifications.unshift({
      id: makeId('ntf'),
      ...entry,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  deactivateExpiredAds(): number {
    const today = new Date().toISOString().slice(0, 10);
    let count = 0;
    for (const ad of this.data.advertisements) {
      if (ad.active && ad.endDate < today) {
        ad.active = false;
        count += 1;
      }
    }
    if (count > 0) this.persist();
    return count;
  }
}

export const store = new DataStore();
