import { Router, type Request, type Response, type NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { store, ALL_PERMISSIONS, DEMO_EMAILS, getDemoPasswords, isDemoModeEnabled } from '../store.js';
import {
  canAccessSector,
  clearRefreshCookie,
  generateOpaqueToken,
  generateReference,
  hashPassword,
  hashToken,
  hasPermission,
  isSafeHttpUrl,
  makeId,
  parseCookies,
  REFRESH_COOKIE_NAME,
  REFRESH_TTL_MS,
  sanitizeCsvCell,
  sanitizeUser,
  setRefreshCookie,
  signAccessToken,
  verifyAccessToken,
  verifyCsrfForCookieRoute,
  verifyPassword,
} from '../security.js';
import type {
  ApplicationStatus,
  EducationLevel,
  EmploymentStatus,
  OpportunityCategory,
  PermissionKey,
  User,
  UserRole,
} from '../types.js';

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export const apiRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions. Please try again in a few minutes.' },
});

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyAccessToken(token);
  if (!payload) {
    res.status(401).json({ success: false, message: 'Session expired or invalid.' });
    return;
  }
  const user = store.db.users.find((u) => u.id === payload.sub);
  if (!user || user.status !== 'active') {
    res.status(401).json({ success: false, message: 'Account unavailable or suspended.' });
    return;
  }
  req.user = user;
  next();
}

function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const payload = verifyAccessToken(authHeader.slice(7).trim());
    if (payload) {
      const user = store.db.users.find((u) => u.id === payload.sub && u.status === 'active');
      if (user) req.user = user;
    }
  }
  next();
}

function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Insufficient role permissions.' });
      return;
    }
    next();
  };
}

function requirePermission(perm: PermissionKey) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !hasPermission(req.user, perm)) {
      res.status(403).json({ success: false, message: `Missing required permission: ${perm}.` });
      return;
    }
    next();
  };
}

function issueSession(res: Response, user: User): { accessToken: string; user: ReturnType<typeof sanitizeUser> } {
  const accessToken = signAccessToken(user);
  const rawRefresh = generateOpaqueToken();
  store.db.refreshTokens = store.db.refreshTokens.filter(
    (rt) => rt.expiresAt > Date.now() && rt.userId !== user.id
  );
  store.db.refreshTokens.push({
    tokenHash: hashToken(rawRefresh),
    userId: user.id,
    expiresAt: Date.now() + REFRESH_TTL_MS,
  });
  store.persist();
  setRefreshCookie(res, rawRefresh);
  return { accessToken, user: sanitizeUser(user) };
}

function computeProfileCompletion(userId: string): number {
  const profile = store.db.profiles.find((p) => p.userId === userId);
  const user = store.db.users.find((u) => u.id === userId);
  if (!user || !profile) return 20;
  let score = 20; // name + email + sector
  if (user.phone) score += 5;
  if (profile.professionalTitle) score += 10;
  if (profile.summary && profile.summary.length > 20) score += 10;
  if (profile.location) score += 5;
  if (profile.education.length > 0) score += 15;
  if (profile.experience.length > 0) score += 15;
  if (profile.skills.length > 0) score += 10;
  if (profile.certifications.length > 0 || profile.languages.length > 0) score += 10;
  return Math.min(100, score);
}

// ============================================================
// PUBLIC STATS & SETTINGS
// ============================================================

apiRouter.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'dyeoths-api' });
});

apiRouter.get('/stats', (_req, res) => {
  store.deactivateExpiredAds();
  const s = store.db.settings;
  const realMembers = store.db.users.filter((u) => u.role === 'MEMBER').length;
  const realOpportunities = store.db.opportunities.length;
  const realSectors = store.db.sectors.filter((sec) => sec.active).length;
  const realTrainings = store.db.trainings.length;
  const realPartners = store.db.partners.length;
  res.json({
    success: true,
    data: {
      isBaselineDemo: s.showDemoBaseline,
      live: {
        registeredYouth: realMembers,
        opportunities: realOpportunities,
        sectors: realSectors,
        trainings: realTrainings,
        partners: realPartners,
      },
      display: s.showDemoBaseline
        ? s.baselineStats
        : {
            registeredYouth: realMembers,
            opportunities: realOpportunities,
            sectors: realSectors,
            trainings: realTrainings,
            partners: realPartners,
          },
    },
  });
});

apiRouter.get('/settings', (_req, res) => {
  res.json({ success: true, data: store.db.settings });
});

apiRouter.put('/settings', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const schema = z.object({
    heroHeadline: z.string().min(5).max(120).optional(),
    heroDescription: z.string().min(10).max(320).optional(),
    heroImageUrl: z.string().max(400).optional(),
    showDemoBaseline: z.boolean().optional(),
    contactEmail: z.string().email().optional(),
    contactPhone: z.string().min(5).max(40).optional(),
    contactAddress: z.string().min(5).max(200).optional(),
    officeHours: z.string().min(3).max(100).optional(),
    footerSummary: z.string().min(10).max(300).optional(),
    seoTitle: z.string().min(3).max(120).optional(),
    seoDescription: z.string().min(10).max(260).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid website settings.', errors: parsed.error.flatten() });
    return;
  }
  if (parsed.data.heroImageUrl && !isSafeHttpUrl(parsed.data.heroImageUrl)) {
    res.status(400).json({ success: false, message: 'Invalid hero image URL.' });
    return;
  }
  store.db.settings = {
    ...store.db.settings,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'SETTINGS_UPDATED',
    resource: 'settings',
    details: 'Updated public website CMS settings.',
  });
  store.persist();
  res.json({ success: true, data: store.db.settings });
});

// ============================================================
// AUTHENTICATION
// ============================================================

apiRouter.get('/auth/status', (_req, res) => {
  const district = store.db.districts[0];
  const superAdmin =
    store.db.users.find((u) => u.id === 'usr_super_admin') ||
    store.db.users.find((u) => u.role === 'DISTRICT_SUPER_ADMIN' && !u.isDemoData);
  const demoModeEnabled = isDemoModeEnabled();
  const demoPws = demoModeEnabled ? getDemoPasswords() : null;
  const demoAccounts = demoPws
    ? [
        {
          role: 'MEMBER' as const,
          label: 'Youth Member (Murambi)',
          name: 'Uwingabire Emmanuel',
          email: DEMO_EMAILS.memberEmmanuel,
          password: demoPws.member,
          scope: 'Murambi Sector',
        },
        {
          role: 'SECTOR_ADMIN' as const,
          label: 'Sector Admin (Murambi)',
          name: 'Jean Baptiste Habimana',
          email: DEMO_EMAILS.sectorMurambi,
          password: demoPws.sectorAdmin,
          scope: 'Murambi Sector',
        },
        {
          role: 'SECTOR_ADMIN' as const,
          label: 'Sector Admin (Muhoza)',
          name: 'Claudine Uwimana',
          email: DEMO_EMAILS.sectorMuhoza,
          password: demoPws.sectorAdmin,
          scope: 'Muhoza Sector',
        },
        {
          role: 'DISTRICT_SUPER_ADMIN' as const,
          label: 'District Super Admin',
          name: 'Dr. Alice Mukarugwiza (Demo)',
          email: DEMO_EMAILS.districtAdmin,
          password: demoPws.districtAdmin,
          scope: 'Musanze District',
        },
      ]
    : [];

  res.json({
    success: true,
    data: {
      adminClaimed: store.db.adminClaimed || Boolean(process.env.ADMIN_SETUP_PASSWORD?.trim()),
      adminEmailHint: superAdmin?.email || 'admin@dyeoths.rw',
      districtName: district?.name || 'Musanze District',
      networkName: district?.networkName || 'Murambi Youth Opportunity Network',
      demoModeEnabled,
      demoAccounts,
    },
  });
});

// One-click real authenticated demo session (disabled when DEMO_MODE=false)
apiRouter.post('/auth/demo-login', authLimiter, (req, res) => {
  if (!isDemoModeEnabled()) {
    res.status(403).json({ success: false, message: 'Demo sign-in is disabled.' });
    return;
  }
  const parsed = z
    .object({
      role: z.enum(['MEMBER', 'SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN']),
      email: z.string().email().optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid demo role.' });
    return;
  }
  const requestedEmail = parsed.data.email?.trim().toLowerCase();
  const preferredId =
    parsed.data.role === 'DISTRICT_SUPER_ADMIN'
      ? 'usr_demo_admin'
      : parsed.data.role === 'SECTOR_ADMIN'
      ? 'usr_sec_murambi'
      : 'usr_emmanuel';
  const user =
    (requestedEmail
      ? store.db.users.find(
          (u) =>
            u.email.toLowerCase() === requestedEmail &&
            u.role === parsed.data.role &&
            u.isDemoData &&
            u.status === 'active'
        )
      : undefined) ||
    store.db.users.find((u) => u.id === preferredId && u.status === 'active') ||
    store.db.users.find((u) => u.role === parsed.data.role && u.isDemoData && u.status === 'active') ||
    store.db.users.find((u) => u.role === parsed.data.role && u.status === 'active');

  if (!user) {
    res.status(404).json({ success: false, message: 'Demo account not found.' });
    return;
  }
  user.lastLoginAt = new Date().toISOString();
  store.logAudit({
    actorId: user.id,
    actorName: user.fullName,
    actorRole: user.role,
    action: 'DEMO_LOGIN',
    resource: 'auth',
    details: `Demo workspace opened as ${user.role} (${user.email}).`,
  });
  const session = issueSession(res, user);
  res.json({ success: true, data: session });
});

// First-run one-time District Super Admin claim (locks immediately after claiming or when env passcode is set)
apiRouter.post('/auth/bootstrap-admin', authLimiter, (req, res) => {
  if (store.db.adminClaimed || Boolean(process.env.ADMIN_SETUP_PASSWORD?.trim())) {
    res.status(403).json({ success: false, message: 'District Super Admin account is already configured.' });
    return;
  }
  const schema = z.object({
    fullName: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    password: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Please provide a password of at least 8 characters.' });
    return;
  }
  const admin = store.db.users.find((u) => u.role === 'DISTRICT_SUPER_ADMIN');
  if (!admin) {
    res.status(404).json({ success: false, message: 'Admin record missing.' });
    return;
  }
  if (parsed.data.fullName) admin.fullName = parsed.data.fullName.trim();
  if (parsed.data.email) admin.email = parsed.data.email.trim().toLowerCase();
  admin.passwordHash = hashPassword(parsed.data.password);
  admin.lastLoginAt = new Date().toISOString();
  store.db.adminClaimed = true;
  store.logAudit({
    actorId: admin.id,
    actorName: admin.fullName,
    actorRole: admin.role,
    action: 'ADMIN_CLAIMED',
    resource: 'user',
    resourceId: admin.id,
    details: 'Initial District Super Admin password claimed securely.',
  });
  const session = issueSession(res, admin);
  res.status(200).json({ success: true, data: session });
});

// Public registration — strictly creates MEMBER role only
apiRouter.post('/auth/register', authLimiter, (req, res) => {
  const schema = z.object({
    fullName: z.string().min(2).max(100),
    email: z.string().email(),
    phone: z.string().min(7).max(25),
    password: z.string().min(8).max(128),
    sectorId: z.string().min(1),
    educationLevel: z.enum(['Secondary', 'TVET', 'Diploma', "Bachelor's", "Master's+"]).optional(),
    professionalTitle: z.string().max(100).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid registration details.', errors: parsed.error.flatten() });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  if (store.db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    return;
  }
  const sector = store.db.sectors.find((s) => s.id === parsed.data.sectorId && s.active);
  if (!sector) {
    res.status(400).json({ success: false, message: 'Selected sector is unavailable.' });
    return;
  }
  const userId = makeId('usr');
  const now = new Date().toISOString();
  const user: User = {
    id: userId,
    fullName: parsed.data.fullName.trim(),
    email,
    phone: parsed.data.phone.trim(),
    passwordHash: hashPassword(parsed.data.password),
    role: 'MEMBER', // Strictly enforced server-side
    districtId: sector.districtId,
    sectorId: sector.id,
    assignedSectorIds: [],
    permissions: [],
    status: 'active',
    verified: false,
    emailVerified: false,
    createdAt: now,
    lastLoginAt: now,
  };
  store.db.users.push(user);
  store.db.profiles.push({
    userId,
    professionalTitle: parsed.data.professionalTitle?.trim() || 'Youth Member',
    summary: '',
    location: `${sector.name}, Musanze, Rwanda`,
    educationLevel: parsed.data.educationLevel || 'Secondary',
    employmentStatus: 'Seeking Employment',
    education: [],
    experience: [],
    skills: [],
    certifications: [],
    languages: [{ id: makeId('lang'), name: 'Kinyarwanda', proficiency: 'Native' }],
    updatedAt: now,
  });
  store.notify({
    userId,
    type: 'account',
    title: 'Welcome to Youth Opportunities Hub',
    message: 'Complete your profile and build your first CV to unlock faster job applications.',
    link: '/member/profile',
  });
  store.logAudit({
    actorId: userId,
    actorName: user.fullName,
    actorRole: 'MEMBER',
    action: 'MEMBER_REGISTERED',
    resource: 'user',
    resourceId: userId,
    sectorId: sector.id,
    details: `Registered new member in ${sector.name} Sector.`,
  });
  const session = issueSession(res, user);
  res.status(201).json({ success: true, data: session });
});

apiRouter.post('/auth/login', authLimiter, (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Enter a valid email and password.' });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  const user = store.db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
    res.status(401).json({ success: false, message: 'Invalid email or password.' });
    return;
  }
  if (user.status !== 'active') {
    res.status(403).json({ success: false, message: 'This account has been suspended. Contact your district administrator.' });
    return;
  }
  user.lastLoginAt = new Date().toISOString();
  const session = issueSession(res, user);
  res.json({ success: true, data: session });
});

apiRouter.post('/auth/refresh', verifyCsrfForCookieRoute, (req, res) => {
  const cookies = parseCookies(req);
  const rawToken = cookies[REFRESH_COOKIE_NAME];
  if (!rawToken) {
    res.status(401).json({ success: false, message: 'No active session.' });
    return;
  }
  const tokenHash = hashToken(rawToken);
  const record = store.db.refreshTokens.find((rt) => rt.tokenHash === tokenHash && rt.expiresAt > Date.now());
  if (!record) {
    clearRefreshCookie(res);
    res.status(401).json({ success: false, message: 'Session expired.' });
    return;
  }
  const user = store.db.users.find((u) => u.id === record.userId && u.status === 'active');
  if (!user) {
    clearRefreshCookie(res);
    res.status(401).json({ success: false, message: 'Account unavailable.' });
    return;
  }
  // Rotate refresh token
  store.db.refreshTokens = store.db.refreshTokens.filter((rt) => rt.tokenHash !== tokenHash);
  const session = issueSession(res, user);
  res.json({ success: true, data: session });
});

apiRouter.post('/auth/logout', verifyCsrfForCookieRoute, (req, res) => {
  const cookies = parseCookies(req);
  const rawToken = cookies[REFRESH_COOKIE_NAME];
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    store.db.refreshTokens = store.db.refreshTokens.filter((rt) => rt.tokenHash !== tokenHash);
    store.persist();
  }
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Signed out.' });
});

apiRouter.get('/auth/me', requireAuth, (req, res) => {
  const profile = store.db.profiles.find((p) => p.userId === req.user!.id);
  const unreadNotifications = store.db.notifications.filter((n) => n.userId === req.user!.id && !n.read).length;
  res.json({
    success: true,
    data: {
      user: sanitizeUser(req.user!),
      profile: profile || null,
      profileCompletion: computeProfileCompletion(req.user!.id),
      unreadNotifications,
    },
  });
});

apiRouter.post('/auth/change-password', requireAuth, (req, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
    return;
  }
  if (!verifyPassword(parsed.data.currentPassword, req.user!.passwordHash)) {
    res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    return;
  }
  req.user!.passwordHash = hashPassword(parsed.data.newPassword);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'PASSWORD_CHANGED',
    resource: 'user',
    resourceId: req.user!.id,
    details: 'User updated account password.',
  });
  store.persist();
  res.json({ success: true, message: 'Password updated successfully.' });
});

apiRouter.post('/auth/forgot-password', authLimiter, (req, res) => {
  const parsed = z.object({ email: z.string().email() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    return;
  }
  // Always return generic response to prevent account enumeration
  res.json({
    success: true,
    message: 'If an account matches that email address, reset instructions have been queued via email. Configure SMTP_* environment variables to send live emails.',
  });
});

// ============================================================
// DISTRICTS, SECTORS, PERMISSIONS & ADMINISTRATORS
// ============================================================

apiRouter.get('/districts', (_req, res) => {
  res.json({ success: true, data: store.db.districts });
});

apiRouter.put('/districts/:id', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const district = store.db.districts.find((d) => d.id === req.params.id);
  if (!district) {
    res.status(404).json({ success: false, message: 'District not found.' });
    return;
  }
  const schema = z.object({
    name: z.string().min(2).max(100).optional(),
    province: z.string().min(2).max(100).optional(),
    networkName: z.string().min(2).max(150).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(5).max(40).optional(),
    address: z.string().min(5).max(200).optional(),
    tagline: z.string().max(240).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid district fields.' });
    return;
  }
  Object.assign(district, parsed.data);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'DISTRICT_UPDATED',
    resource: 'district',
    resourceId: district.id,
    details: `Updated district metadata for ${district.name}.`,
  });
  store.persist();
  res.json({ success: true, data: district });
});

apiRouter.get('/permissions', requireAuth, (_req, res) => {
  res.json({ success: true, data: ALL_PERMISSIONS });
});

apiRouter.get('/sectors', (_req, res) => {
  const sectors = store.db.sectors.map((sec) => {
    const memberCount = store.db.users.filter((u) => u.role === 'MEMBER' && u.sectorId === sec.id).length;
    const opportunityCount = store.db.opportunities.filter((o) => o.sectorId === sec.id).length;
    const adminCount = store.db.users.filter(
      (u) => u.role === 'SECTOR_ADMIN' && u.assignedSectorIds.includes(sec.id)
    ).length;
    return {
      ...sec,
      memberCount,
      opportunityCount,
      adminCount,
    };
  });
  res.json({ success: true, data: sectors });
});

apiRouter.post('/sectors', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const schema = z.object({
    name: z.string().min(2).max(80),
    code: z.string().min(2).max(20),
    coordinatorName: z.string().min(2).max(100),
    email: z.string().email(),
    phone: z.string().min(5).max(30),
    baselineYouthCount: z.number().int().min(0).max(500000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid sector details.', errors: parsed.error.flatten() });
    return;
  }
  const district = store.db.districts[0];
  const sector = {
    id: makeId('sec'),
    districtId: district.id,
    name: parsed.data.name.trim(),
    code: parsed.data.code.trim().toUpperCase(),
    coordinatorName: parsed.data.coordinatorName.trim(),
    email: parsed.data.email.trim().toLowerCase(),
    phone: parsed.data.phone.trim(),
    active: true,
    baselineYouthCount: parsed.data.baselineYouthCount ?? 0,
    createdAt: new Date().toISOString(),
  };
  store.db.sectors.push(sector);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'SECTOR_CREATED',
    resource: 'sector',
    resourceId: sector.id,
    details: `Created sector ${sector.name} (${sector.code}).`,
  });
  store.persist();
  res.status(201).json({ success: true, data: sector });
});

apiRouter.put('/sectors/:id', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const sector = store.db.sectors.find((s) => s.id === req.params.id);
  if (!sector) {
    res.status(404).json({ success: false, message: 'Sector not found.' });
    return;
  }
  const schema = z.object({
    name: z.string().min(2).max(80).optional(),
    code: z.string().min(2).max(20).optional(),
    coordinatorName: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(5).max(30).optional(),
    active: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid sector fields.' });
    return;
  }
  Object.assign(sector, parsed.data);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'SECTOR_UPDATED',
    resource: 'sector',
    resourceId: sector.id,
    details: `Updated sector ${sector.name}.`,
  });
  store.persist();
  res.json({ success: true, data: sector });
});

apiRouter.get('/administrators', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (_req, res) => {
  const admins = store.db.users
    .filter((u) => u.role === 'SECTOR_ADMIN' || u.role === 'DISTRICT_SUPER_ADMIN')
    .map(sanitizeUser);
  res.json({ success: true, data: admins });
});

apiRouter.post('/administrators', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const schema = z.object({
    fullName: z.string().min(2).max(100),
    email: z.string().email(),
    phone: z.string().min(5).max(30),
    password: z.string().min(8).max(128),
    assignedSectorIds: z.array(z.string()).min(1),
    permissions: z.array(z.string()),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid administrator fields.', errors: parsed.error.flatten() });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  if (store.db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    return;
  }
  const validSectorIds = parsed.data.assignedSectorIds.filter((sid) =>
    store.db.sectors.some((s) => s.id === sid)
  );
  if (validSectorIds.length === 0) {
    res.status(400).json({ success: false, message: 'Assign at least one valid sector.' });
    return;
  }
  const validPermKeys = new Set(ALL_PERMISSIONS.map((p) => p.key));
  const perms = parsed.data.permissions.filter((p): p is PermissionKey =>
    validPermKeys.has(p as PermissionKey)
  );
  const adminUser: User = {
    id: makeId('usr'),
    fullName: parsed.data.fullName.trim(),
    email,
    phone: parsed.data.phone.trim(),
    passwordHash: hashPassword(parsed.data.password),
    role: 'SECTOR_ADMIN',
    districtId: req.user!.districtId,
    sectorId: validSectorIds[0],
    assignedSectorIds: validSectorIds,
    permissions: perms,
    status: 'active',
    verified: true,
    emailVerified: true,
    createdAt: new Date().toISOString(),
  };
  store.db.users.push(adminUser);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'SECTOR_ADMIN_CREATED',
    resource: 'user',
    resourceId: adminUser.id,
    details: `Created Sector Administrator ${adminUser.fullName} assigned to ${validSectorIds.length} sector(s).`,
  });
  store.persist();
  res.status(201).json({ success: true, data: sanitizeUser(adminUser) });
});

apiRouter.put('/administrators/:id', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const target = store.db.users.find((u) => u.id === req.params.id && u.role === 'SECTOR_ADMIN');
  if (!target) {
    res.status(404).json({ success: false, message: 'Sector Administrator not found.' });
    return;
  }
  const schema = z.object({
    fullName: z.string().min(2).max(100).optional(),
    phone: z.string().min(5).max(30).optional(),
    assignedSectorIds: z.array(z.string()).min(1).optional(),
    permissions: z.array(z.string()).optional(),
    status: z.enum(['active', 'suspended']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid administrator update.' });
    return;
  }
  if (parsed.data.fullName) target.fullName = parsed.data.fullName.trim();
  if (parsed.data.phone) target.phone = parsed.data.phone.trim();
  if (parsed.data.status) target.status = parsed.data.status;
  if (parsed.data.assignedSectorIds) {
    target.assignedSectorIds = parsed.data.assignedSectorIds.filter((sid) =>
      store.db.sectors.some((s) => s.id === sid)
    );
    target.sectorId = target.assignedSectorIds[0];
  }
  if (parsed.data.permissions) {
    const validPermKeys = new Set(ALL_PERMISSIONS.map((p) => p.key));
    target.permissions = parsed.data.permissions.filter((p): p is PermissionKey =>
      validPermKeys.has(p as PermissionKey)
    );
  }
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'SECTOR_ADMIN_UPDATED',
    resource: 'user',
    resourceId: target.id,
    details: `Updated Sector Administrator ${target.fullName}.`,
  });
  store.persist();
  res.json({ success: true, data: sanitizeUser(target) });
});

apiRouter.post('/administrators/:id/reset-password', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const target = store.db.users.find((u) => u.id === req.params.id && u.role === 'SECTOR_ADMIN');
  if (!target) {
    res.status(404).json({ success: false, message: 'Sector Administrator not found.' });
    return;
  }
  const parsed = z.object({ newPassword: z.string().min(8).max(128) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    return;
  }
  target.passwordHash = hashPassword(parsed.data.newPassword);
  store.db.refreshTokens = store.db.refreshTokens.filter((rt) => rt.userId !== target.id);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'ADMIN_PASSWORD_RESET',
    resource: 'user',
    resourceId: target.id,
    details: `Reset access credentials for ${target.fullName}.`,
  });
  store.persist();
  res.json({ success: true, message: 'Administrator password reset successfully.' });
});

// ============================================================
// PROFILES & MEMBERS (WITH SECTOR ISOLATION)
// ============================================================

apiRouter.get('/profiles/me', requireAuth, (req, res) => {
  const profile = store.db.profiles.find((p) => p.userId === req.user!.id);
  res.json({
    success: true,
    data: profile || null,
    completion: computeProfileCompletion(req.user!.id),
  });
});

apiRouter.put('/profiles/me', requireAuth, (req, res) => {
  const schema = z.object({
    fullName: z.string().min(2).max(100).optional(),
    phone: z.string().min(5).max(30).optional(),
    sectorId: z.string().optional(),
    professionalTitle: z.string().max(120).optional(),
    summary: z.string().max(1500).optional(),
    location: z.string().max(150).optional(),
    gender: z.string().max(40).optional(),
    ageGroup: z.string().max(40).optional(),
    educationLevel: z.enum(['Secondary', 'TVET', 'Diploma', "Bachelor's", "Master's+"]).optional(),
    employmentStatus: z.enum(['Employed', 'Self-Employed', 'Seeking Employment', 'Student', 'Intern']).optional(),
    linkedIn: z.string().max(240).optional(),
    portfolio: z.string().max(240).optional(),
    github: z.string().max(240).optional(),
    website: z.string().max(240).optional(),
    avatarUrl: z.string().max(500).optional(),
    education: z.array(z.any()).optional(),
    experience: z.array(z.any()).optional(),
    skills: z.array(z.any()).optional(),
    certifications: z.array(z.any()).optional(),
    languages: z.array(z.any()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid profile data.' });
    return;
  }
  const data = parsed.data;
  if (data.fullName) req.user!.fullName = data.fullName.trim();
  if (data.phone) req.user!.phone = data.phone.trim();
  if (data.sectorId && store.db.sectors.some((s) => s.id === data.sectorId)) {
    req.user!.sectorId = data.sectorId;
  }
  if (data.avatarUrl && !isSafeHttpUrl(data.avatarUrl)) {
    res.status(400).json({ success: false, message: 'Invalid photo URL.' });
    return;
  }
  let profile = store.db.profiles.find((p) => p.userId === req.user!.id);
  const { fullName: _f, phone: _p, sectorId: _s, ...profileFields } = data;
  if (!profile) {
    profile = {
      userId: req.user!.id,
      professionalTitle: profileFields.professionalTitle || '',
      summary: profileFields.summary || '',
      location: profileFields.location || 'Musanze, Rwanda',
      educationLevel: (profileFields.educationLevel as EducationLevel) || 'Secondary',
      employmentStatus: (profileFields.employmentStatus as EmploymentStatus) || 'Seeking Employment',
      education: [],
      experience: [],
      skills: [],
      certifications: [],
      languages: [],
      updatedAt: new Date().toISOString(),
    };
    store.db.profiles.push(profile);
  }
  Object.assign(profile, profileFields, { updatedAt: new Date().toISOString() });
  store.persist();
  res.json({
    success: true,
    data: {
      user: sanitizeUser(req.user!),
      profile,
      completion: computeProfileCompletion(req.user!.id),
    },
  });
});

apiRouter.get(
  '/members',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('manage_sector_members'),
  (req, res) => {
    const search = String(req.query.search || '').trim().toLowerCase();
    const sectorFilter = String(req.query.sectorId || '').trim();
    const members = store.db.users
      .filter((u) => u.role === 'MEMBER')
      .filter((u) => (req.user!.role === 'DISTRICT_SUPER_ADMIN' ? true : canAccessSector(req.user!, u.sectorId)))
      .filter((u) => (sectorFilter ? u.sectorId === sectorFilter : true))
      .map((u) => {
        const profile = store.db.profiles.find((p) => p.userId === u.id);
        const sector = store.db.sectors.find((s) => s.id === u.sectorId);
        return {
          ...sanitizeUser(u),
          sectorName: sector?.name || 'Unassigned',
          professionalTitle: profile?.professionalTitle || 'Youth Member',
          educationLevel: profile?.educationLevel || 'Secondary',
          employmentStatus: profile?.employmentStatus || 'Seeking Employment',
          cvCount: store.db.cvs.filter((c) => c.userId === u.id).length,
          applicationCount: store.db.applications.filter((a) => a.userId === u.id).length,
          completion: computeProfileCompletion(u.id),
        };
      })
      .filter((m) =>
        search
          ? m.fullName.toLowerCase().includes(search) ||
            m.email.toLowerCase().includes(search) ||
            m.professionalTitle.toLowerCase().includes(search) ||
            m.sectorName.toLowerCase().includes(search)
          : true
      );
    res.json({ success: true, data: members });
  }
);

apiRouter.patch(
  '/members/:id/status',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  (req, res) => {
    const target = store.db.users.find((u) => u.id === req.params.id && u.role === 'MEMBER');
    if (!target) {
      res.status(404).json({ success: false, message: 'Member not found.' });
      return;
    }
    if (req.user!.role === 'SECTOR_ADMIN' && !canAccessSector(req.user!, target.sectorId)) {
      res.status(403).json({ success: false, message: 'Access denied outside assigned sector.' });
      return;
    }
    const parsed = z
      .object({
        status: z.enum(['active', 'suspended']).optional(),
        verified: z.boolean().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid status update.' });
      return;
    }
    if (parsed.data.status !== undefined) target.status = parsed.data.status;
    if (parsed.data.verified !== undefined) target.verified = parsed.data.verified;
    store.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.fullName,
      actorRole: req.user!.role,
      action: 'MEMBER_STATUS_UPDATED',
      resource: 'user',
      resourceId: target.id,
      sectorId: target.sectorId,
      details: `Updated ${target.fullName} (status: ${target.status}, verified: ${target.verified}).`,
    });
    store.persist();
    res.json({ success: true, data: sanitizeUser(target) });
  }
);

// ============================================================
// OPPORTUNITIES
// ============================================================

apiRouter.get('/opportunities', optionalAuth, (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();
  const sectorId = String(req.query.sectorId || '').trim();
  const education = String(req.query.education || '').trim();
  const employmentType = String(req.query.employmentType || '').trim();
  const featured = req.query.featured === 'true';

  const list = store.db.opportunities
    .filter((o) => (featured ? o.featured : true))
    .filter((o) => {
      if (!category || category === 'All') return true;
      if (category === 'Trainings') return o.category === 'Professional Training';
      return o.category === category;
    })
    .filter((o) => (sectorId ? o.sectorId === sectorId : true))
    .filter((o) => (education ? o.educationLevel === education || o.educationLevel === 'Any' : true))
    .filter((o) => (employmentType ? o.employmentType.toLowerCase().includes(employmentType.toLowerCase()) : true))
    .filter((o) =>
      search
        ? o.title.toLowerCase().includes(search) ||
          o.organization.toLowerCase().includes(search) ||
          o.description.toLowerCase().includes(search) ||
          o.sectorName.toLowerCase().includes(search) ||
          o.category.toLowerCase().includes(search)
        : true
    )
    .map((o) => {
      const userApp = req.user
        ? store.db.applications.find((a) => a.opportunityId === o.id && a.userId === req.user!.id)
        : undefined;
      return {
        ...o,
        applicationCount: store.db.applications.filter((a) => a.opportunityId === o.id).length,
        hasApplied: Boolean(userApp),
        userApplicationStatus: userApp?.status || null,
      };
    });

  res.json({ success: true, data: list });
});

apiRouter.get('/opportunities/:id', optionalAuth, (req, res) => {
  const opp = store.db.opportunities.find((o) => o.id === req.params.id);
  if (!opp) {
    res.status(404).json({ success: false, message: 'Opportunity not found.' });
    return;
  }
  const userApp = req.user
    ? store.db.applications.find((a) => a.opportunityId === opp.id && a.userId === req.user!.id)
    : undefined;
  const related = store.db.opportunities
    .filter((o) => o.id !== opp.id && (o.category === opp.category || o.sectorId === opp.sectorId))
    .slice(0, 3);
  res.json({
    success: true,
    data: {
      ...opp,
      hasApplied: Boolean(userApp),
      userApplication: userApp || null,
      related,
    },
  });
});

apiRouter.post(
  '/opportunities',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('publish_opportunities'),
  (req, res) => {
    const schema = z.object({
      title: z.string().min(3).max(140),
      organization: z.string().min(2).max(140),
      category: z.enum([
        'Jobs',
        'Internships',
        'Scholarships',
        'Professional Training',
        'Fellowships',
        'Volunteering',
        'Entrepreneurship',
        'Business Grants',
        'Competitions',
        'Career Events',
      ]),
      sectorId: z.string().optional(),
      location: z.string().min(2).max(140),
      educationLevel: z.enum(['Secondary', 'TVET', 'Diploma', "Bachelor's", "Master's+", 'Any']).optional(),
      qualification: z.string().min(2).max(240),
      experience: z.string().max(100).optional(),
      employmentType: z.string().min(2).max(80),
      deadline: z.string().min(6).max(30),
      featured: z.boolean().optional(),
      description: z.string().min(10).max(3000),
      responsibilities: z.array(z.string()).optional(),
      requirements: z.array(z.string()).optional(),
      benefits: z.array(z.string()).optional(),
      instructions: z.string().max(1000).optional(),
      organizationInfo: z.string().max(1000).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid opportunity details.', errors: parsed.error.flatten() });
      return;
    }
    const targetSectorId =
      req.user!.role === 'SECTOR_ADMIN'
        ? parsed.data.sectorId && canAccessSector(req.user!, parsed.data.sectorId)
          ? parsed.data.sectorId
          : req.user!.assignedSectorIds[0]
        : parsed.data.sectorId;
    const sector = store.db.sectors.find((s) => s.id === targetSectorId);
    const opp = {
      id: makeId('opp'),
      title: parsed.data.title.trim(),
      organization: parsed.data.organization.trim(),
      category: parsed.data.category as OpportunityCategory,
      districtId: req.user!.districtId,
      sectorId: sector?.id,
      sectorName: sector?.name || 'District-Wide',
      location: parsed.data.location.trim(),
      educationLevel: (parsed.data.educationLevel || 'Any') as EducationLevel | 'Any',
      qualification: parsed.data.qualification.trim(),
      experience: parsed.data.experience?.trim() || 'Entry Level',
      employmentType: parsed.data.employmentType.trim(),
      deadline: parsed.data.deadline,
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'Open' as const,
      featured: Boolean(parsed.data.featured),
      description: parsed.data.description.trim(),
      responsibilities: parsed.data.responsibilities?.filter(Boolean) || [],
      requirements: parsed.data.requirements?.filter(Boolean) || [],
      benefits: parsed.data.benefits?.filter(Boolean) || [],
      instructions: parsed.data.instructions?.trim() || 'Submit your updated DYEOTHS CV and brief motivation note.',
      organizationInfo: parsed.data.organizationInfo?.trim() || `${parsed.data.organization} is a verified employer partner in Musanze District.`,
      createdBy: req.user!.id,
    };
    store.db.opportunities.unshift(opp);
    store.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.fullName,
      actorRole: req.user!.role,
      action: 'OPPORTUNITY_PUBLISHED',
      resource: 'opportunity',
      resourceId: opp.id,
      sectorId: opp.sectorId,
      details: `Published "${opp.title}" (${opp.organization}).`,
    });
    store.persist();
    res.status(201).json({ success: true, data: opp });
  }
);

apiRouter.delete(
  '/opportunities/:id',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('publish_opportunities'),
  (req, res) => {
    const opp = store.db.opportunities.find((o) => o.id === req.params.id);
    if (!opp) {
      res.status(404).json({ success: false, message: 'Opportunity not found.' });
      return;
    }
    if (req.user!.role === 'SECTOR_ADMIN' && !canAccessSector(req.user!, opp.sectorId)) {
      res.status(403).json({ success: false, message: 'Cannot delete opportunities outside assigned sector.' });
      return;
    }
    store.db.opportunities = store.db.opportunities.filter((o) => o.id !== opp.id);
    store.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.fullName,
      actorRole: req.user!.role,
      action: 'OPPORTUNITY_DELETED',
      resource: 'opportunity',
      resourceId: opp.id,
      sectorId: opp.sectorId,
      details: `Removed opportunity "${opp.title}".`,
    });
    store.persist();
    res.json({ success: true, message: 'Opportunity removed.' });
  }
);

// ============================================================
// CVs & COVER LETTERS (STRICT OWNERSHIP)
// ============================================================

apiRouter.get('/cvs', requireAuth, (req, res) => {
  const cvs = store.db.cvs.filter((c) => c.userId === req.user!.id);
  res.json({ success: true, data: cvs });
});

apiRouter.post('/cvs', requireAuth, (req, res) => {
  const schema = z.object({
    title: z.string().min(2).max(120),
    template: z.enum(['modern', 'minimalist', 'academic', 'technical']),
    personalInfo: z.object({
      fullName: z.string().min(1).max(120),
      professionalTitle: z.string().max(120),
      phone: z.string().max(40),
      email: z.string().max(120),
      location: z.string().max(140),
      photoUrl: z.string().max(500).optional(),
      linkedIn: z.string().max(240).optional(),
      portfolio: z.string().max(240).optional(),
      github: z.string().max(240).optional(),
      website: z.string().max(240).optional(),
    }),
    summary: z.string().max(2500),
    education: z.array(z.any()),
    experience: z.array(z.any()),
    skills: z.array(z.any()),
    certifications: z.array(z.any()),
    languages: z.array(z.any()),
    projects: z.array(z.any()),
    references: z.array(z.any()),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid CV data.', errors: parsed.error.flatten() });
    return;
  }
  const now = new Date().toISOString();
  const cv = {
    id: makeId('cv'),
    userId: req.user!.id,
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };
  store.db.cvs.unshift(cv);
  store.persist();
  res.status(201).json({ success: true, data: cv });
});

apiRouter.put('/cvs/:id', requireAuth, (req, res) => {
  const cv = store.db.cvs.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (!cv) {
    res.status(404).json({ success: false, message: 'CV not found.' });
    return;
  }
  const allowedKeys = [
    'title',
    'template',
    'personalInfo',
    'summary',
    'education',
    'experience',
    'skills',
    'certifications',
    'languages',
    'projects',
    'references',
  ] as const;
  for (const key of allowedKeys) {
    if (req.body[key] !== undefined) {
      (cv as unknown as Record<string, unknown>)[key] = req.body[key];
    }
  }
  cv.updatedAt = new Date().toISOString();
  store.persist();
  res.json({ success: true, data: cv });
});

apiRouter.post('/cvs/:id/duplicate', requireAuth, (req, res) => {
  const orig = store.db.cvs.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (!orig) {
    res.status(404).json({ success: false, message: 'CV not found.' });
    return;
  }
  const now = new Date().toISOString();
  const copy = {
    ...JSON.parse(JSON.stringify(orig)),
    id: makeId('cv'),
    title: `${orig.title} (Copy)`,
    createdAt: now,
    updatedAt: now,
  };
  store.db.cvs.unshift(copy);
  store.persist();
  res.status(201).json({ success: true, data: copy });
});

apiRouter.delete('/cvs/:id', requireAuth, (req, res) => {
  const before = store.db.cvs.length;
  store.db.cvs = store.db.cvs.filter((c) => !(c.id === req.params.id && c.userId === req.user!.id));
  if (store.db.cvs.length === before) {
    res.status(404).json({ success: false, message: 'CV not found.' });
    return;
  }
  store.persist();
  res.json({ success: true, message: 'CV deleted.' });
});

apiRouter.get('/cover-letters', requireAuth, (req, res) => {
  const letters = store.db.coverLetters.filter((cl) => cl.userId === req.user!.id);
  res.json({ success: true, data: letters });
});

apiRouter.post('/cover-letters', requireAuth, (req, res) => {
  const schema = z.object({
    title: z.string().min(2).max(140),
    cvId: z.string().optional(),
    recipientName: z.string().max(120),
    recipientTitle: z.string().max(120),
    organizationName: z.string().min(1).max(140),
    organizationAddress: z.string().max(200),
    jobTitle: z.string().min(1).max(140),
    opportunityDescription: z.string().max(1000),
    template: z.enum(['formal', 'modern', 'entry-level']),
    content: z.string().min(10).max(8000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid cover letter data.' });
    return;
  }
  const now = new Date().toISOString();
  const letter = {
    id: makeId('cl'),
    userId: req.user!.id,
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };
  store.db.coverLetters.unshift(letter);
  store.persist();
  res.status(201).json({ success: true, data: letter });
});

apiRouter.put('/cover-letters/:id', requireAuth, (req, res) => {
  const cl = store.db.coverLetters.find((l) => l.id === req.params.id && l.userId === req.user!.id);
  if (!cl) {
    res.status(404).json({ success: false, message: 'Cover letter not found.' });
    return;
  }
  const fields = ['title', 'cvId', 'recipientName', 'recipientTitle', 'organizationName', 'organizationAddress', 'jobTitle', 'opportunityDescription', 'template', 'content'] as const;
  for (const f of fields) {
    if (req.body[f] !== undefined) (cl as unknown as Record<string, unknown>)[f] = req.body[f];
  }
  cl.updatedAt = new Date().toISOString();
  store.persist();
  res.json({ success: true, data: cl });
});

apiRouter.delete('/cover-letters/:id', requireAuth, (req, res) => {
  store.db.coverLetters = store.db.coverLetters.filter((l) => !(l.id === req.params.id && l.userId === req.user!.id));
  store.persist();
  res.json({ success: true, message: 'Cover letter deleted.' });
});

// ============================================================
// APPLICATIONS
// ============================================================

apiRouter.get('/applications', requireAuth, (req, res) => {
  let apps = store.db.applications;
  if (req.user!.role === 'MEMBER') {
    apps = apps.filter((a) => a.userId === req.user!.id);
  } else if (req.user!.role === 'SECTOR_ADMIN') {
    apps = apps.filter((a) => {
      const opp = store.db.opportunities.find((o) => o.id === a.opportunityId);
      return opp ? canAccessSector(req.user!, opp.sectorId) : false;
    });
  }
  const enriched = apps.map((a) => {
    const opp = store.db.opportunities.find((o) => o.id === a.opportunityId);
    const applicant = store.db.users.find((u) => u.id === a.userId);
    const cv = a.cvId ? store.db.cvs.find((c) => c.id === a.cvId) : undefined;
    return {
      ...a,
      opportunityTitle: opp?.title || 'Opportunity',
      organization: opp?.organization || 'Organization',
      sectorName: opp?.sectorName || 'District-Wide',
      category: opp?.category || 'Jobs',
      deadline: opp?.deadline || '',
      applicantName: applicant?.fullName || 'Member',
      applicantEmail: applicant?.email || '',
      cvSnapshot: cv ? { title: cv.title, template: cv.template, summary: cv.summary, skills: cv.skills, education: cv.education, experience: cv.experience } : null,
    };
  });
  res.json({ success: true, data: enriched });
});

apiRouter.post('/applications', requireAuth, (req, res) => {
  const schema = z.object({
    opportunityId: z.string().min(1),
    cvId: z.string().optional(),
    coverLetterId: z.string().optional(),
    supportingDocName: z.string().max(180).optional(),
    message: z.string().max(2000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid application submission.' });
    return;
  }
  const opp = store.db.opportunities.find((o) => o.id === parsed.data.opportunityId);
  if (!opp) {
    res.status(404).json({ success: false, message: 'Opportunity not found.' });
    return;
  }
  const duplicate = store.db.applications.find(
    (a) => a.opportunityId === opp.id && a.userId === req.user!.id && a.status !== 'Withdrawn'
  );
  if (duplicate && !opp.allowResubmission) {
    res.status(409).json({ success: false, message: 'You have already applied for this opportunity.' });
    return;
  }
  const cv = parsed.data.cvId
    ? store.db.cvs.find((c) => c.id === parsed.data.cvId && c.userId === req.user!.id)
    : undefined;
  const now = new Date().toISOString();
  const app = {
    id: makeId('app'),
    opportunityId: opp.id,
    userId: req.user!.id,
    cvId: cv?.id,
    cvTitle: cv?.title || 'Profile Summary',
    coverLetterId: parsed.data.coverLetterId,
    supportingDocName: parsed.data.supportingDocName?.trim() || undefined,
    message: parsed.data.message?.trim() || undefined,
    status: 'Submitted' as ApplicationStatus,
    submittedAt: now,
    updatedAt: now,
    statusHistory: [{ status: 'Submitted' as ApplicationStatus, date: now, note: 'Application submitted.' }],
  };
  store.db.applications.unshift(app);
  store.notify({
    userId: req.user!.id,
    type: 'application',
    title: 'Application Submitted',
    message: `Your application for ${opp.title} at ${opp.organization} was received.`,
    link: '/member/applications',
  });
  store.persist();
  res.status(201).json({ success: true, data: app });
});

apiRouter.post('/applications/:id/withdraw', requireAuth, (req, res) => {
  const app = store.db.applications.find((a) => a.id === req.params.id && a.userId === req.user!.id);
  if (!app) {
    res.status(404).json({ success: false, message: 'Application not found.' });
    return;
  }
  const now = new Date().toISOString();
  app.status = 'Withdrawn';
  app.updatedAt = now;
  app.statusHistory.push({ status: 'Withdrawn', date: now, note: 'Withdrawn by applicant.' });
  store.persist();
  res.json({ success: true, data: app });
});

apiRouter.patch(
  '/applications/:id/status',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('manage_applications'),
  (req, res) => {
    const app = store.db.applications.find((a) => a.id === req.params.id);
    if (!app) {
      res.status(404).json({ success: false, message: 'Application not found.' });
      return;
    }
    const opp = store.db.opportunities.find((o) => o.id === app.opportunityId);
    if (req.user!.role === 'SECTOR_ADMIN' && (!opp || !canAccessSector(req.user!, opp.sectorId))) {
      res.status(403).json({ success: false, message: 'Cannot update applications outside assigned sector.' });
      return;
    }
    const parsed = z
      .object({
        status: z.enum(['Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Accepted', 'Rejected']),
        note: z.string().max(600).optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid status value.' });
      return;
    }
    const now = new Date().toISOString();
    app.status = parsed.data.status;
    app.reviewNotes = parsed.data.note?.trim() || app.reviewNotes;
    app.updatedAt = now;
    app.statusHistory.push({
      status: parsed.data.status,
      date: now,
      note: parsed.data.note?.trim(),
      updatedBy: req.user!.fullName,
    });
    store.notify({
      userId: app.userId,
      type: 'application',
      title: `Application ${parsed.data.status}`,
      message: `Your application for ${opp?.title || 'an opportunity'} is now ${parsed.data.status}.`,
      link: '/member/applications',
    });
    store.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.fullName,
      actorRole: req.user!.role,
      action: 'APPLICATION_STATUS_CHANGED',
      resource: 'application',
      resourceId: app.id,
      sectorId: opp?.sectorId,
      details: `Set application status to ${parsed.data.status} for ${opp?.title || app.opportunityId}.`,
    });
    store.persist();
    res.json({ success: true, data: app });
  }
);

// ============================================================
// PUBLIC REQUESTS (EMPLOYER, PARTNERSHIP, ADVERTISEMENT)
// ============================================================

apiRouter.post('/employer-requests', publicFormLimiter, (req, res) => {
  const schema = z.object({
    contactName: z.string().min(2).max(120),
    organizationName: z.string().min(2).max(160),
    organizationType: z.string().min(2).max(80),
    phone: z.string().min(6).max(30),
    email: z.string().email(),
    jobTitle: z.string().min(2).max(140),
    positionsNeeded: z.coerce.number().int().min(1).max(200),
    qualifications: z.string().min(2).max(300),
    skills: z.string().min(2).max(300),
    description: z.string().min(10).max(2500),
    employmentType: z.string().min(2).max(80),
    location: z.string().min(2).max(140),
    sectorId: z.string().optional(),
    deadline: z.string().min(6).max(30),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Please complete all required employer request fields.', errors: parsed.error.flatten() });
    return;
  }
  const request = {
    id: makeId('er'),
    referenceNumber: generateReference('EMP'),
    ...parsed.data,
    status: 'Pending' as const,
    createdAt: new Date().toISOString(),
  };
  store.db.employerRequests.unshift(request);
  const superAdmins = store.db.users.filter((u) => u.role === 'DISTRICT_SUPER_ADMIN');
  for (const admin of superAdmins) {
    store.notify({
      userId: admin.id,
      type: 'admin_request',
      title: 'New Employer Request',
      message: `${request.organizationName} submitted ${request.referenceNumber} for ${request.jobTitle}.`,
      link: '/district-admin/requests',
    });
  }
  store.persist();
  res.status(201).json({ success: true, data: request });
});

apiRouter.get(
  '/employer-requests',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  (req, res) => {
    const items = store.db.employerRequests.filter((r) =>
      req.user!.role === 'DISTRICT_SUPER_ADMIN'
        ? true
        : hasPermission(req.user!, 'review_employer_requests') && (!r.sectorId || canAccessSector(req.user!, r.sectorId))
    );
    res.json({ success: true, data: items });
  }
);

apiRouter.patch(
  '/employer-requests/:id/review',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  (req, res) => {
    const item = store.db.employerRequests.find((r) => r.id === req.params.id);
    if (!item) {
      res.status(404).json({ success: false, message: 'Employer request not found.' });
      return;
    }
    const parsed = z
      .object({
        status: z.enum(['Approved', 'Rejected', 'Needs Info']),
        adminNote: z.string().max(600).optional(),
        convertToOpportunity: z.boolean().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid review decision.' });
      return;
    }
    item.status = parsed.data.status;
    item.adminNote = parsed.data.adminNote?.trim();
    item.reviewedAt = new Date().toISOString();
    item.reviewedBy = req.user!.fullName;

    let createdOpp = null;
    if (parsed.data.status === 'Approved' && parsed.data.convertToOpportunity && !item.convertedOpportunityId) {
      const sector = store.db.sectors.find((s) => s.id === item.sectorId);
      createdOpp = {
        id: makeId('opp'),
        title: item.jobTitle,
        organization: item.organizationName,
        category: 'Jobs' as OpportunityCategory,
        districtId: req.user!.districtId,
        sectorId: sector?.id,
        sectorName: sector?.name || 'District-Wide',
        location: item.location,
        educationLevel: 'Any' as const,
        qualification: item.qualifications,
        experience: 'See requirements',
        employmentType: item.employmentType,
        deadline: item.deadline,
        publishedAt: new Date().toISOString().slice(0, 10),
        status: 'Open' as const,
        featured: false,
        description: item.description,
        responsibilities: [`Positions available: ${item.positionsNeeded}`],
        requirements: [item.qualifications, `Required skills: ${item.skills}`],
        benefits: ['Direct hiring via verified employer partner.'],
        instructions: 'Submit your DYEOTHS CV to be reviewed by the hiring organization.',
        organizationInfo: `${item.organizationName} (${item.organizationType}).`,
        createdBy: req.user!.id,
        sourceEmployerRequestId: item.id,
      };
      store.db.opportunities.unshift(createdOpp);
      item.convertedOpportunityId = createdOpp.id;
    }
    store.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.fullName,
      actorRole: req.user!.role,
      action: 'EMPLOYER_REQUEST_REVIEWED',
      resource: 'employer_request',
      resourceId: item.id,
      details: `${item.referenceNumber} marked ${item.status}${createdOpp ? ' and published as opportunity.' : '.'}`,
    });
    store.persist();
    res.json({ success: true, data: { request: item, opportunity: createdOpp } });
  }
);

apiRouter.post('/partnership-requests', publicFormLimiter, (req, res) => {
  const schema = z.object({
    organizationName: z.string().min(2).max(160),
    contactPerson: z.string().min(2).max(120),
    organizationType: z.string().min(2).max(80),
    website: z.string().max(240).optional(),
    email: z.string().email(),
    phone: z.string().min(6).max(30),
    category: z.string().min(2).max(80),
    message: z.string().min(10).max(2000),
    supportingDocName: z.string().max(180).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Please complete all required partnership fields.' });
    return;
  }
  const pr = {
    id: makeId('pr'),
    referenceNumber: generateReference('PRT'),
    ...parsed.data,
    website: parsed.data.website || '',
    status: 'Pending' as const,
    createdAt: new Date().toISOString(),
  };
  store.db.partnershipRequests.unshift(pr);
  store.persist();
  res.status(201).json({ success: true, data: pr });
});

apiRouter.get('/partnership-requests', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (_req, res) => {
  res.json({ success: true, data: store.db.partnershipRequests });
});

apiRouter.patch('/partnership-requests/:id/review', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const pr = store.db.partnershipRequests.find((r) => r.id === req.params.id);
  if (!pr) {
    res.status(404).json({ success: false, message: 'Partnership request not found.' });
    return;
  }
  const parsed = z
    .object({
      status: z.enum(['Approved', 'Rejected', 'Needs Info']),
      adminNote: z.string().max(600).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid review decision.' });
    return;
  }
  pr.status = parsed.data.status;
  pr.adminNote = parsed.data.adminNote?.trim();
  pr.reviewedAt = new Date().toISOString();
  pr.reviewedBy = req.user!.fullName;
  if (parsed.data.status === 'Approved' && !pr.partnerId) {
    const partner = {
      id: makeId('pt'),
      name: pr.organizationName,
      category: pr.category,
      description: pr.message.slice(0, 220),
      website: pr.website || '',
      districtId: req.user!.districtId,
      featured: false,
      createdAt: new Date().toISOString(),
    };
    store.db.partners.push(partner);
    pr.partnerId = partner.id;
  }
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'PARTNERSHIP_REQUEST_REVIEWED',
    resource: 'partnership_request',
    resourceId: pr.id,
    details: `${pr.referenceNumber} (${pr.organizationName}) marked ${pr.status}.`,
  });
  store.persist();
  res.json({ success: true, data: pr });
});

const isSafeActionUrl = (url: string) =>
  url.startsWith('/') && !url.startsWith('//') ? true : isSafeHttpUrl(url);

const isSafeMediaUrl = (url: string) =>
  (url.startsWith('/') && !url.startsWith('//')) || isSafeHttpUrl(url);

apiRouter.post('/advertisement-requests', publicFormLimiter, (req, res) => {
  const schema = z.object({
    advertiserName: z.string().min(2).max(120),
    organization: z.string().min(2).max(160),
    email: z.string().email(),
    phone: z.string().min(6).max(30),
    category: z.string().min(2).max(80),
    title: z.string().min(3).max(160),
    description: z.string().min(10).max(2000),
    imageUrl: z.string().max(400).optional(),
    ctaLabel: z.string().max(40).optional(),
    ctaUrl: z.string().max(400).optional(),
    startDate: z.string().min(6).max(30),
    endDate: z.string().min(6).max(30),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Please complete all required advertisement fields.' });
    return;
  }
  if (parsed.data.imageUrl && !isSafeMediaUrl(parsed.data.imageUrl)) {
    res.status(400).json({ success: false, message: 'Invalid image URL.' });
    return;
  }
  if (parsed.data.ctaUrl && !isSafeActionUrl(parsed.data.ctaUrl)) {
    res.status(400).json({ success: false, message: 'Invalid link URL. Use https:// or a site path starting with /.' });
    return;
  }
  const adr = {
    id: makeId('adr'),
    referenceNumber: generateReference('ADV'),
    ...parsed.data,
    status: 'Pending' as const,
    createdAt: new Date().toISOString(),
  };
  store.db.advertisementRequests.unshift(adr);
  store.persist();
  res.status(201).json({ success: true, data: adr });
});

apiRouter.get('/advertisement-requests', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (_req, res) => {
  res.json({ success: true, data: store.db.advertisementRequests });
});

apiRouter.patch('/advertisement-requests/:id/review', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const adr = store.db.advertisementRequests.find((r) => r.id === req.params.id);
  if (!adr) {
    res.status(404).json({ success: false, message: 'Advertisement request not found.' });
    return;
  }
  const parsed = z
    .object({
      status: z.enum(['Approved', 'Rejected', 'Needs Info']),
      adminNote: z.string().max(600).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid decision.' });
    return;
  }
  adr.status = parsed.data.status;
  adr.adminNote = parsed.data.adminNote?.trim();
  adr.reviewedAt = new Date().toISOString();
  adr.reviewedBy = req.user!.fullName;
  if (parsed.data.status === 'Approved') {
    const today = new Date().toISOString().slice(0, 10);
    store.db.advertisements.unshift({
      id: makeId('ad'),
      requestId: adr.id,
      title: adr.title,
      organization: adr.organization,
      category: adr.category,
      description: adr.description,
      imageUrl: adr.imageUrl,
      ctaLabel: adr.ctaLabel || 'Join Now',
      ctaUrl: adr.ctaUrl || '/register',
      contactPhone: adr.phone,
      startDate: adr.startDate,
      endDate: adr.endDate,
      active: adr.endDate >= today,
      createdAt: new Date().toISOString(),
    });
  }
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'AD_REQUEST_REVIEWED',
    resource: 'advertisement_request',
    resourceId: adr.id,
    details: `${adr.referenceNumber} (${adr.title}) marked ${adr.status}.`,
  });
  store.persist();
  res.json({ success: true, data: adr });
});

apiRouter.get('/advertisements', (_req, res) => {
  store.deactivateExpiredAds();
  const today = new Date().toISOString().slice(0, 10);
  res.json({
    success: true,
    data: store.db.advertisements.filter(
      (a) => a.active && (!a.startDate || a.startDate <= today) && (!a.endDate || a.endDate >= today)
    ),
  });
});

apiRouter.get('/advertisements/all', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (_req, res) => {
  store.deactivateExpiredAds();
  res.json({ success: true, data: store.db.advertisements });
});

const adminAdSchema = z.object({
  title: z.string().min(3).max(160),
  organization: z.string().min(2).max(160),
  category: z.string().min(2).max(80),
  description: z.string().min(10).max(2000),
  imageUrl: z.string().max(400).optional(),
  ctaLabel: z.string().max(40).optional(),
  ctaUrl: z.string().max(400).optional(),
  contactPhone: z.string().max(40).optional(),
  startDate: z.string().min(6).max(30),
  endDate: z.string().min(6).max(30),
  active: z.boolean().optional(),
});

apiRouter.post('/advertisements', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const parsed = adminAdSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Please fill all required advertisement fields.' });
    return;
  }
  if (parsed.data.imageUrl && !isSafeMediaUrl(parsed.data.imageUrl)) {
    res.status(400).json({ success: false, message: 'Invalid image URL.' });
    return;
  }
  if (parsed.data.ctaUrl && !isSafeActionUrl(parsed.data.ctaUrl)) {
    res.status(400).json({ success: false, message: 'Invalid action link URL.' });
    return;
  }
  const ad = {
    id: makeId('ad'),
    title: parsed.data.title.trim(),
    organization: parsed.data.organization.trim(),
    category: parsed.data.category.trim(),
    description: parsed.data.description.trim(),
    imageUrl: parsed.data.imageUrl?.trim() || undefined,
    ctaLabel: parsed.data.ctaLabel?.trim() || 'Join Now',
    ctaUrl: parsed.data.ctaUrl?.trim() || '/register',
    contactPhone: parsed.data.contactPhone?.trim() || undefined,
    startDate: parsed.data.startDate,
    endDate: parsed.data.endDate,
    active: parsed.data.active ?? true,
    createdAt: new Date().toISOString(),
  };
  store.db.advertisements.unshift(ad);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'AD_CREATED',
    resource: 'advertisement',
    resourceId: ad.id,
    details: `Created advertisement "${ad.title}" (${ad.organization}).`,
  });
  store.persist();
  res.status(201).json({ success: true, data: ad });
});

apiRouter.patch('/advertisements/:id', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const ad = store.db.advertisements.find((a) => a.id === req.params.id);
  if (!ad) {
    res.status(404).json({ success: false, message: 'Advertisement not found.' });
    return;
  }
  const parsed = adminAdSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid advertisement update.' });
    return;
  }
  if (parsed.data.imageUrl && !isSafeMediaUrl(parsed.data.imageUrl)) {
    res.status(400).json({ success: false, message: 'Invalid image URL.' });
    return;
  }
  if (parsed.data.ctaUrl && !isSafeActionUrl(parsed.data.ctaUrl)) {
    res.status(400).json({ success: false, message: 'Invalid action link URL.' });
    return;
  }
  if (parsed.data.title !== undefined) ad.title = parsed.data.title.trim();
  if (parsed.data.organization !== undefined) ad.organization = parsed.data.organization.trim();
  if (parsed.data.category !== undefined) ad.category = parsed.data.category.trim();
  if (parsed.data.description !== undefined) ad.description = parsed.data.description.trim();
  if (parsed.data.imageUrl !== undefined) ad.imageUrl = parsed.data.imageUrl.trim() || undefined;
  if (parsed.data.ctaLabel !== undefined) ad.ctaLabel = parsed.data.ctaLabel.trim() || 'Join Now';
  if (parsed.data.ctaUrl !== undefined) ad.ctaUrl = parsed.data.ctaUrl.trim() || '/register';
  if (parsed.data.contactPhone !== undefined) ad.contactPhone = parsed.data.contactPhone.trim() || undefined;
  if (parsed.data.startDate !== undefined) ad.startDate = parsed.data.startDate;
  if (parsed.data.endDate !== undefined) ad.endDate = parsed.data.endDate;
  if (parsed.data.active !== undefined) ad.active = parsed.data.active;

  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'AD_UPDATED',
    resource: 'advertisement',
    resourceId: ad.id,
    details: `Updated advertisement "${ad.title}" (active=${ad.active}).`,
  });
  store.persist();
  res.json({ success: true, data: ad });
});

apiRouter.delete('/advertisements/:id', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const idx = store.db.advertisements.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ success: false, message: 'Advertisement not found.' });
    return;
  }
  const [removed] = store.db.advertisements.splice(idx, 1);
  store.logAudit({
    actorId: req.user!.id,
    actorName: req.user!.fullName,
    actorRole: req.user!.role,
    action: 'AD_DELETED',
    resource: 'advertisement',
    resourceId: removed.id,
    details: `Deleted advertisement "${removed.title}".`,
  });
  store.persist();
  res.json({ success: true, data: { deleted: true } });
});

// ============================================================
// PARTNERS
// ============================================================

apiRouter.get('/partners', (_req, res) => {
  res.json({ success: true, data: store.db.partners });
});

apiRouter.post('/partners', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  const parsed = z
    .object({
      name: z.string().min(2).max(160),
      category: z.string().min(2).max(80),
      description: z.string().min(5).max(500),
      website: z.string().max(240).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Invalid partner details.' });
    return;
  }
  const partner = {
    id: makeId('pt'),
    name: parsed.data.name.trim(),
    category: parsed.data.category.trim(),
    description: parsed.data.description.trim(),
    website: parsed.data.website?.trim() || '',
    districtId: req.user!.districtId,
    featured: true,
    createdAt: new Date().toISOString(),
  };
  store.db.partners.push(partner);
  store.persist();
  res.status(201).json({ success: true, data: partner });
});

apiRouter.delete('/partners/:id', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  store.db.partners = store.db.partners.filter((p) => p.id !== req.params.id);
  store.persist();
  res.json({ success: true, message: 'Partner removed.' });
});

// ============================================================
// TRAININGS & REGISTRATIONS
// ============================================================

apiRouter.get('/trainings', optionalAuth, (req, res) => {
  const category = String(req.query.category || '').trim();
  const data = store.db.trainings
    .filter((t) => (!category || category === 'All' ? true : t.category === category))
    .map((t) => {
      const reg = req.user
        ? store.db.trainingRegistrations.find((r) => r.trainingId === t.id && r.userId === req.user!.id)
        : undefined;
      return { ...t, userRegistration: reg || null };
    });
  res.json({ success: true, data });
});

apiRouter.post(
  '/trainings',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('manage_trainings'),
  (req, res) => {
    const parsed = z
      .object({
        title: z.string().min(3).max(160),
        provider: z.string().min(2).max(140),
        category: z.string().min(2).max(80),
        format: z.enum(['In-Person', 'Online', 'Hybrid']),
        location: z.string().min(2).max(140),
        startDate: z.string().min(6).max(30),
        endDate: z.string().min(6).max(30),
        schedule: z.string().min(2).max(140),
        capacity: z.coerce.number().int().min(1).max(2000),
        description: z.string().min(10).max(2000),
        certificateAvailable: z.boolean().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid training details.' });
      return;
    }
    const training = {
      id: makeId('trn'),
      ...parsed.data,
      districtId: req.user!.districtId,
      sectorIds: req.user!.role === 'SECTOR_ADMIN' ? req.user!.assignedSectorIds : store.db.sectors.map((s) => s.id),
      enrolledCount: 0,
      certificateAvailable: Boolean(parsed.data.certificateAvailable ?? true),
      status: 'Upcoming' as const,
      createdAt: new Date().toISOString(),
    };
    store.db.trainings.unshift(training);
    store.logAudit({
      actorId: req.user!.id,
      actorName: req.user!.fullName,
      actorRole: req.user!.role,
      action: 'TRAINING_CREATED',
      resource: 'training',
      resourceId: training.id,
      details: `Created training programme "${training.title}".`,
    });
    store.persist();
    res.status(201).json({ success: true, data: training });
  }
);

apiRouter.post('/trainings/:id/register', requireAuth, (req, res) => {
  const training = store.db.trainings.find((t) => t.id === req.params.id);
  if (!training) {
    res.status(404).json({ success: false, message: 'Training not found.' });
    return;
  }
  const existing = store.db.trainingRegistrations.find(
    (r) => r.trainingId === training.id && r.userId === req.user!.id && r.status !== 'Cancelled'
  );
  if (existing) {
    res.status(409).json({ success: false, message: 'You are already registered for this training.' });
    return;
  }
  if (training.enrolledCount >= training.capacity) {
    res.status(400).json({ success: false, message: 'This training cohort has reached full capacity.' });
    return;
  }
  const reg = {
    id: makeId('tr'),
    trainingId: training.id,
    userId: req.user!.id,
    status: 'Registered' as const,
    registeredAt: new Date().toISOString(),
  };
  store.db.trainingRegistrations.unshift(reg);
  training.enrolledCount += 1;
  store.notify({
    userId: req.user!.id,
    type: 'training',
    title: 'Training Registration Confirmed',
    message: `You are registered for ${training.title} starting ${training.startDate}.`,
    link: '/member/trainings',
  });
  store.persist();
  res.status(201).json({ success: true, data: reg });
});

apiRouter.get('/training-registrations', requireAuth, (req, res) => {
  const regs =
    req.user!.role === 'MEMBER'
      ? store.db.trainingRegistrations.filter((r) => r.userId === req.user!.id)
      : store.db.trainingRegistrations;
  const enriched = regs.map((r) => {
    const training = store.db.trainings.find((t) => t.id === r.trainingId);
    const user = store.db.users.find((u) => u.id === r.userId);
    return {
      ...r,
      trainingTitle: training?.title || 'Training',
      provider: training?.provider || '',
      startDate: training?.startDate || '',
      schedule: training?.schedule || '',
      format: training?.format || '',
      location: training?.location || '',
      memberName: user?.fullName || 'Member',
    };
  });
  res.json({ success: true, data: enriched });
});

// ============================================================
// MENTORSHIP
// ============================================================

apiRouter.get('/mentorship/mentors', (_req, res) => {
  res.json({ success: true, data: store.db.mentors.filter((m) => m.active) });
});

apiRouter.get('/mentorship/requests', requireAuth, (req, res) => {
  const list =
    req.user!.role === 'MEMBER'
      ? store.db.mentorshipRequests.filter((r) => r.userId === req.user!.id)
      : store.db.mentorshipRequests;
  const enriched = list.map((r) => ({
    ...r,
    mentorName: store.db.mentors.find((m) => m.id === r.mentorId)?.name || 'Mentor',
    mentorTitle: store.db.mentors.find((m) => m.id === r.mentorId)?.title || '',
    memberName: store.db.users.find((u) => u.id === r.userId)?.fullName || 'Member',
  }));
  res.json({ success: true, data: enriched });
});

apiRouter.post('/mentorship/requests', requireAuth, (req, res) => {
  const parsed = z
    .object({
      mentorId: z.string().min(1),
      category: z.string().min(2).max(80),
      goal: z.string().min(10).max(1000),
      preferredSchedule: z.string().min(2).max(140),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: 'Please describe your mentorship goal and preferred schedule.' });
    return;
  }
  const mentor = store.db.mentors.find((m) => m.id === parsed.data.mentorId);
  if (!mentor) {
    res.status(404).json({ success: false, message: 'Mentor not found.' });
    return;
  }
  const mr = {
    id: makeId('mr'),
    mentorId: mentor.id,
    userId: req.user!.id,
    category: parsed.data.category,
    goal: parsed.data.goal.trim(),
    preferredSchedule: parsed.data.preferredSchedule.trim(),
    status: 'Pending' as const,
    createdAt: new Date().toISOString(),
  };
  store.db.mentorshipRequests.unshift(mr);
  store.notify({
    userId: req.user!.id,
    type: 'mentorship',
    title: 'Mentorship Request Sent',
    message: `Your request to connect with ${mentor.name} is pending review.`,
    link: '/member/mentorship',
  });
  store.persist();
  res.status(201).json({ success: true, data: mr });
});

apiRouter.patch(
  '/mentorship/requests/:id',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('manage_mentorship'),
  (req, res) => {
    const mr = store.db.mentorshipRequests.find((r) => r.id === req.params.id);
    if (!mr) {
      res.status(404).json({ success: false, message: 'Mentorship request not found.' });
      return;
    }
    const parsed = z
      .object({
        status: z.enum(['Approved', 'Rejected', 'Completed']),
        mentorFeedback: z.string().max(600).optional(),
        scheduleDate: z.string().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid mentorship update.' });
      return;
    }
    mr.status = parsed.data.status;
    if (parsed.data.mentorFeedback) mr.mentorFeedback = parsed.data.mentorFeedback.trim();
    if (parsed.data.status === 'Approved' && parsed.data.scheduleDate) {
      store.db.mentorshipSessions.unshift({
        id: makeId('ms'),
        requestId: mr.id,
        mentorId: mr.mentorId,
        userId: mr.userId,
        date: parsed.data.scheduleDate,
        topic: mr.goal.slice(0, 80),
        mode: 'Video Call',
        notes: parsed.data.mentorFeedback || 'Introductory mentorship session.',
        status: 'Scheduled',
      });
    }
    store.persist();
    res.json({ success: true, data: mr });
  }
);

apiRouter.get('/mentorship/sessions', requireAuth, (req, res) => {
  const sessions =
    req.user!.role === 'MEMBER'
      ? store.db.mentorshipSessions.filter((s) => s.userId === req.user!.id)
      : store.db.mentorshipSessions;
  const enriched = sessions.map((s) => ({
    ...s,
    mentorName: store.db.mentors.find((m) => m.id === s.mentorId)?.name || 'Mentor',
    memberName: store.db.users.find((u) => u.id === s.userId)?.fullName || 'Member',
  }));
  res.json({ success: true, data: enriched });
});

// ============================================================
// NOTIFICATIONS & ANNOUNCEMENTS
// ============================================================

apiRouter.get('/notifications', requireAuth, (req, res) => {
  const list = store.db.notifications.filter((n) => n.userId === req.user!.id);
  res.json({ success: true, data: list });
});

apiRouter.patch('/notifications/:id/read', requireAuth, (req, res) => {
  const item = store.db.notifications.find((n) => n.id === req.params.id && n.userId === req.user!.id);
  if (item) {
    item.read = true;
    store.persist();
  }
  res.json({ success: true });
});

apiRouter.post('/notifications/read-all', requireAuth, (req, res) => {
  for (const n of store.db.notifications) {
    if (n.userId === req.user!.id) n.read = true;
  }
  store.persist();
  res.json({ success: true });
});

apiRouter.get('/announcements', (_req, res) => {
  res.json({ success: true, data: store.db.announcements });
});

apiRouter.post(
  '/announcements',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('manage_announcements'),
  (req, res) => {
    const parsed = z
      .object({
        title: z.string().min(3).max(160),
        summary: z.string().min(5).max(320),
        body: z.string().min(10).max(2000),
        sectorId: z.string().optional(),
        pinned: z.boolean().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid announcement.' });
      return;
    }
    const ann = {
      id: makeId('ann'),
      title: parsed.data.title.trim(),
      summary: parsed.data.summary.trim(),
      body: parsed.data.body.trim(),
      districtId: req.user!.districtId,
      sectorId: parsed.data.sectorId,
      publishedAt: new Date().toISOString().slice(0, 10),
      authorName: req.user!.fullName,
      pinned: Boolean(parsed.data.pinned),
    };
    store.db.announcements.unshift(ann);
    store.persist();
    res.status(201).json({ success: true, data: ann });
  }
);

apiRouter.delete('/announcements/:id', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (req, res) => {
  store.db.announcements = store.db.announcements.filter((a) => a.id !== req.params.id);
  store.persist();
  res.json({ success: true });
});

// ============================================================
// REPORTS, ANALYTICS & AUDIT LOGS
// ============================================================

apiRouter.get(
  '/reports/overview',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('view_reports'),
  (req, res) => {
    const isSuper = req.user!.role === 'DISTRICT_SUPER_ADMIN';
    const sectorFilter = String(req.query.sectorId || '').trim();

    const scopedSectors = store.db.sectors.filter((s) => {
      if (!isSuper && !canAccessSector(req.user!, s.id)) return false;
      if (sectorFilter && s.id !== sectorFilter) return false;
      return true;
    });
    const scopedSectorIds = new Set(scopedSectors.map((s) => s.id));

    const scopedMembers = store.db.users.filter(
      (u) => u.role === 'MEMBER' && u.sectorId && scopedSectorIds.has(u.sectorId)
    );
    const scopedMemberIds = new Set(scopedMembers.map((u) => u.id));
    const scopedOpps = store.db.opportunities.filter((o) =>
      o.sectorId ? scopedSectorIds.has(o.sectorId) : isSuper
    );
    const scopedOppIds = new Set(scopedOpps.map((o) => o.id));
    const scopedApps = store.db.applications.filter((a) => scopedOppIds.has(a.opportunityId));

    const eduMap: Record<string, number> = {
      Secondary: 0,
      TVET: 0,
      Diploma: 0,
      "Bachelor's": 0,
      "Master's+": 0,
    };
    const empMap: Record<string, number> = {};
    const ageMap: Record<string, number> = { '18-20': 0, '21-25': 0, '26-30': 0, '31-35': 0 };

    for (const p of store.db.profiles) {
      if (!scopedMemberIds.has(p.userId)) continue;
      eduMap[p.educationLevel] = (eduMap[p.educationLevel] || 0) + 1;
      empMap[p.employmentStatus] = (empMap[p.employmentStatus] || 0) + 1;
      if (p.ageGroup) ageMap[p.ageGroup] = (ageMap[p.ageGroup] || 0) + 1;
    }

    const catMap: Record<string, number> = {};
    for (const o of scopedOpps) {
      catMap[o.category] = (catMap[o.category] || 0) + 1;
    }

    const bySector = scopedSectors.map((s) => ({
      id: s.id,
      name: s.name,
      members: store.db.users.filter((u) => u.role === 'MEMBER' && u.sectorId === s.id).length,
      baselineMembers: s.baselineYouthCount,
      opportunities: store.db.opportunities.filter((o) => o.sectorId === s.id).length,
      applications: store.db.applications.filter(
        (a) => store.db.opportunities.find((o) => o.id === a.opportunityId)?.sectorId === s.id
      ).length,
    }));

    res.json({
      success: true,
      data: {
        scope: isSuper ? 'district' : 'sector',
        totals: {
          members: scopedMembers.length,
          sectors: scopedSectors.length,
          sectorAdmins: store.db.users.filter((u) => u.role === 'SECTOR_ADMIN').length,
          opportunities: scopedOpps.length,
          applications: scopedApps.length,
          trainings: store.db.trainings.length,
          pendingEmployerRequests: store.db.employerRequests.filter((r) => r.status === 'Pending').length,
          pendingPartnershipRequests: store.db.partnershipRequests.filter((r) => r.status === 'Pending').length,
          pendingAdRequests: store.db.advertisementRequests.filter((r) => r.status === 'Pending').length,
          shortlistedOrAccepted: scopedApps.filter((a) =>
            ['Shortlisted', 'Interview', 'Accepted'].includes(a.status)
          ).length,
        },
        educationBreakdown: Object.entries(eduMap).map(([name, value]) => ({ name, value })),
        employmentBreakdown: Object.entries(empMap).map(([name, value]) => ({ name, value })),
        ageBreakdown: Object.entries(ageMap).map(([name, value]) => ({ name, value })),
        categoryBreakdown: Object.entries(catMap).map(([name, value]) => ({ name, value })),
        bySector,
        recentActivities: store.db.auditLogs
          .filter((log) => (isSuper ? true : !log.sectorId || scopedSectorIds.has(log.sectorId)))
          .slice(0, 12),
      },
    });
  }
);

apiRouter.get(
  '/reports/export-csv',
  requireAuth,
  requireRole('SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN'),
  requirePermission('export_reports'),
  (req, res) => {
    const isSuper = req.user!.role === 'DISTRICT_SUPER_ADMIN';
    const members = store.db.users.filter(
      (u) => u.role === 'MEMBER' && (isSuper || canAccessSector(req.user!, u.sectorId))
    );
    const header = ['Full Name', 'Email', 'Phone', 'Sector', 'Education Level', 'Employment Status', 'Verified', 'Status']
      .map(sanitizeCsvCell)
      .join(',');
    const rows = members.map((u) => {
      const profile = store.db.profiles.find((p) => p.userId === u.id);
      const sector = store.db.sectors.find((s) => s.id === u.sectorId);
      return [
        u.fullName,
        u.email,
        u.phone,
        sector?.name || '',
        profile?.educationLevel || '',
        profile?.employmentStatus || '',
        u.verified ? 'Yes' : 'No',
        u.status,
      ]
        .map(sanitizeCsvCell)
        .join(',');
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="dyeoths-members-report.csv"');
    res.send([header, ...rows].join('\n'));
  }
);

apiRouter.get('/audit-logs', requireAuth, requireRole('DISTRICT_SUPER_ADMIN'), (_req, res) => {
  res.json({ success: true, data: store.db.auditLogs });
});

// Centralized API error handler
apiRouter.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Error]', err.message);
  res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
});
