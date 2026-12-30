import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { PermissionKey, User, UserRole } from './types.js';

// Signing secret comes from environment or an ephemeral per-process CSPRNG fallback.
const SIGNING_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const ACCESS_TOKEN_TTL_SECONDS = 60 * 30; // 30 minutes
export const REFRESH_COOKIE_NAME = 'dyeoths_rt';
export const REFRESH_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  districtId: string;
  exp: number;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

function base64UrlDecode(input: string): string {
  const padded = input + '==='.slice((input.length + 3) % 4);
  return Buffer.from(padded.replaceAll('-', '+').replaceAll('_', '/'), 'base64').toString('utf8');
}

export function signAccessToken(user: Pick<User, 'id' | 'role' | 'districtId'>): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: AccessTokenPayload = {
    sub: user.id,
    role: user.role,
    districtId: user.districtId,
    exp: Math.floor(Date.now() / 1000) + ACCESS_TOKEN_TTL_SECONDS,
  };
  const body = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(`${header}.${body}`)
    .digest();
  return `${header}.${body}.${base64UrlEncode(sig)}`;
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = base64UrlEncode(
      crypto.createHmac('sha256', SIGNING_SECRET).update(`${header}.${body}`).digest()
    );
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(base64UrlDecode(body)) as AccessTokenPayload;
    if (!payload.sub || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    result[k] = decodeURIComponent(v);
  }
  return result;
}

function shouldUseSecureCookie(res: Response): boolean {
  const req = res.req;
  if (!req) return true;
  if (process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)) return true;
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.includes('https')) return true;
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.startsWith('https://')) return true;
  return false;
}

export function setRefreshCookie(res: Response, token: string): void {
  const maxAge = Math.floor(REFRESH_TTL_MS / 1000);
  const secure = shouldUseSecureCookie(res);
  const attrs = secure
    ? 'HttpOnly; Secure; SameSite=None; Partitioned'
    : 'HttpOnly; SameSite=Lax';
  res.setHeader(
    'Set-Cookie',
    `${REFRESH_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/api/v1/auth; ${attrs}; Max-Age=${maxAge}`
  );
}

export function clearRefreshCookie(res: Response): void {
  const secure = shouldUseSecureCookie(res);
  const attrs = secure
    ? 'HttpOnly; Secure; SameSite=None; Partitioned'
    : 'HttpOnly; SameSite=Lax';
  res.setHeader(
    'Set-Cookie',
    `${REFRESH_COOKIE_NAME}=; Path=/api/v1/auth; ${attrs}; Max-Age=0`
  );
}

export function verifyCsrfForCookieRoute(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith === 'DYEOTHS-App') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }
  res.status(403).json({ success: false, message: 'Invalid request origin.' });
}

export function sanitizeUser(user: User) {
  const { passwordHash: _ph, ...safe } = user;
  return safe;
}

export function hasPermission(user: User, perm: PermissionKey): boolean {
  if (user.role === 'DISTRICT_SUPER_ADMIN') return true;
  if (user.role !== 'SECTOR_ADMIN') return false;
  return user.permissions.includes(perm);
}

export function canAccessSector(user: User, sectorId?: string): boolean {
  if (user.role === 'DISTRICT_SUPER_ADMIN') return true;
  if (user.role !== 'SECTOR_ADMIN') return false;
  if (!sectorId) return false;
  return user.assignedSectorIds.includes(sectorId);
}

export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replaceAll('"', '""')}"`;
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return true;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function generateReference(prefix: string): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomInt(10000, 99999);
  return `${prefix}-${year}-${rand}`;
}

export function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}
