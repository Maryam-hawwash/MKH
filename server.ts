import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

const DATA_DIR = path.resolve(__dirname, '.mkh-server-data');

function resolveSafeDataFile(filename: string): string {
  const safeBase = path.basename(filename);
  const resolved = path.resolve(DATA_DIR, safeBase);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid server data file path');
  }
  return resolved;
}

const ADMIN_AUTH_FILE = resolveSafeDataFile('admin-auth.json');
const PORTFOLIO_FILE = resolveSafeDataFile('portfolio.json');

// Session signing key stays strictly in memory if env secret is not set
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 10;

interface StoredAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

interface SessionPayload {
  sub: 'mkh-admin';
  jti: string;
  iat: number;
  exp: number;
}

const revokedTokenIds = new Map<string, number>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function getEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() ?? '';
}

function readStoredCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasswordScrypt(password: string, saltHex: string): Buffer {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64);
}

function verifyPasswordConstantTime(candidate: string, saltHex: string, expectedHashHex: string): boolean {
  try {
    const derived = hashPasswordScrypt(candidate, saltHex);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyEnvPasscode(candidate: string, configuredPasscode: string): boolean {
  const fixedSalt = crypto.createHash('sha256').update('mkh-env-passcode-salt').digest('hex');
  const candidateHash = hashPasswordScrypt(candidate, fixedSalt);
  const expectedHash = hashPasswordScrypt(configuredPasscode, fixedSalt);
  return (
    candidateHash.length === expectedHash.length &&
    crypto.timingSafeEqual(candidateHash, expectedHash)
  );
}

function getAuthState() {
  const envPasscode = getEnvPasscode();
  const stored = readStoredCredential();
  const configuredByEnv = Boolean(envPasscode);
  const claimed = Boolean(stored);
  return {
    configuredByEnv,
    claimed,
    requiresSetup: !configuredByEnv && !claimed,
  };
}

function issueAdminToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: 'mkh-admin',
    jti: crypto.randomBytes(16).toString('hex'),
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return { token: `${encoded}.${signature}`, expiresAt: payload.exp };
}

function pruneRevokedTokens() {
  const now = Date.now();
  for (const [jti, exp] of revokedTokenIds.entries()) {
    if (exp <= now) revokedTokenIds.delete(jti);
  }
}

function verifyBearerToken(authHeader?: string): SessionPayload | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const rawToken = authHeader.slice(7).trim();
  const dotIdx = rawToken.indexOf('.');
  if (dotIdx <= 0) return null;

  const encoded = rawToken.slice(0, dotIdx);
  const providedSig = rawToken.slice(dotIdx + 1);
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (
      payload.sub !== 'mkh-admin' ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (payload.exp <= Date.now()) return null;
    pruneRevokedTokens();
    if (revokedTokenIds.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true };
}

function recordFailedAttempt(clientKey: string) {
  const now = Date.now();
  const existing = loginAttempts.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function clearAttempts(clientKey: string) {
  loginAttempts.delete(clientKey);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = verifyBearerToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ error: 'Administrator sign-in required.' });
    return;
  }
  (req as Request & { adminSession?: SessionPayload }).adminSession = session;
  next();
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function sanitizeServerExternalUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const raw = val.trim();
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function sanitizeServerMediaUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const raw = val.trim();
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  if (/^data:(image\/(png|jpe?g|webp|gif|svg\+xml)|application\/pdf);base64,/i.test(raw)) {
    return raw;
  }
  return sanitizeServerExternalUrl(raw);
}

function sanitizePortfolioPayload(candidate: Record<string, unknown>): Record<string, unknown> {
  const sanitizedProfile = isPlainRecord(candidate.profile)
    ? {
        ...candidate.profile,
        photoUrl: sanitizeServerMediaUrl(candidate.profile.photoUrl),
      }
    : candidate.profile;

  const sanitizedContact = isPlainRecord(candidate.contact)
    ? {
        ...candidate.contact,
        email: '',
        linkedin: sanitizeServerExternalUrl(candidate.contact.linkedin),
        github: sanitizeServerExternalUrl(candidate.contact.github),
        cvUrl: sanitizeServerMediaUrl(candidate.contact.cvUrl),
        cvDataUrl: candidate.contact.cvDataUrl
          ? sanitizeServerMediaUrl(candidate.contact.cvDataUrl)
          : undefined,
      }
    : { linkedin: '', github: '', cvUrl: '', email: '' };

  const sanitizedProjects = Array.isArray(candidate.projects)
    ? candidate.projects.map((p) => {
        if (!isPlainRecord(p)) return p;
        const screenshots = Array.isArray(p.screenshots)
          ? p.screenshots.map((s) =>
              isPlainRecord(s) ? { ...s, url: sanitizeServerMediaUrl(s.url) } : s
            )
          : [];
        return {
          ...p,
          heroImage: sanitizeServerMediaUrl(p.heroImage),
          projectUrl: p.projectUrl ? sanitizeServerExternalUrl(p.projectUrl) || undefined : undefined,
          screenshots,
        };
      })
    : [];

  const sanitizedEducation = Array.isArray(candidate.education)
    ? candidate.education.map((e) =>
        isPlainRecord(e)
          ? {
              ...e,
              certificateUrl:
                e.certificateUrl !== undefined
                  ? sanitizeServerMediaUrl(e.certificateUrl) || undefined
                  : undefined,
              originalUrl:
                e.originalUrl !== undefined
                  ? sanitizeServerMediaUrl(e.originalUrl) || undefined
                  : undefined,
            }
          : e
      )
    : candidate.education;

  const sanitizedLibrary = Array.isArray(candidate.library)
    ? candidate.library.map((l) =>
        isPlainRecord(l)
          ? {
              ...l,
              externalUrl: l.externalUrl ? sanitizeServerExternalUrl(l.externalUrl) || undefined : undefined,
              attachmentDataUrl: l.attachmentDataUrl
                ? sanitizeServerMediaUrl(l.attachmentDataUrl) || undefined
                : undefined,
              previewImageUrl: l.previewImageUrl
                ? sanitizeServerMediaUrl(l.previewImageUrl) || undefined
                : undefined,
            }
          : l
      )
    : candidate.library;

  const sanitizedAchievements = Array.isArray(candidate.achievements)
    ? candidate.achievements.map((a) =>
        isPlainRecord(a)
          ? {
              ...a,
              credentialUrl: a.credentialUrl
                ? sanitizeServerExternalUrl(a.credentialUrl) || undefined
                : undefined,
              attachmentDataUrl: a.attachmentDataUrl
                ? sanitizeServerMediaUrl(a.attachmentDataUrl) || undefined
                : undefined,
              originalUrl: a.originalUrl
                ? sanitizeServerMediaUrl(a.originalUrl) || undefined
                : undefined,
              previewImageUrl: a.previewImageUrl
                ? sanitizeServerMediaUrl(a.previewImageUrl) || undefined
                : undefined,
            }
          : a
      )
    : candidate.achievements;

  const sanitizedBootcamp = isPlainRecord(candidate.bootcamp)
    ? {
        ...candidate.bootcamp,
        presentationPdfUrl: candidate.bootcamp.presentationPdfUrl
          ? sanitizeServerMediaUrl(candidate.bootcamp.presentationPdfUrl) || undefined
          : undefined,
        presentationPreviewUrl: candidate.bootcamp.presentationPreviewUrl
          ? sanitizeServerMediaUrl(candidate.bootcamp.presentationPreviewUrl) || undefined
          : undefined,
        photos: Array.isArray(candidate.bootcamp.photos)
          ? candidate.bootcamp.photos.map((ph) =>
              isPlainRecord(ph)
                ? {
                    ...ph,
                    url: sanitizeServerMediaUrl(ph.url),
                    originalUrl: ph.originalUrl
                      ? sanitizeServerMediaUrl(ph.originalUrl) || undefined
                      : undefined,
                  }
                : ph
            )
          : [],
      }
    : candidate.bootcamp;

  return {
    ...candidate,
    profile: sanitizedProfile,
    contact: sanitizedContact,
    projects: sanitizedProjects,
    education: sanitizedEducation,
    library: sanitizedLibrary,
    achievements: sanitizedAchievements,
    bootcamp: sanitizedBootcamp,
    updatedAt:
      typeof candidate.updatedAt === 'string'
        ? candidate.updatedAt
        : new Date().toISOString(),
  };
}

function readStoredPortfolio(): Record<string, unknown> | null {
  try {
    if (!fs.existsSync(PORTFOLIO_FILE)) return null;
    const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return isPlainRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writePortfolioAtomic(data: Record<string, unknown>) {
  ensureDataDir();
  const tmpFile = resolveSafeDataFile(`portfolio.tmp.${process.pid}.${Date.now()}.json`);
  fs.writeFileSync(tmpFile, JSON.stringify(data), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, PORTFOLIO_FILE);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '15mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // --- ADMIN AUTHENTICATION ROUTES ---
  app.get('/api/admin/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const state = getAuthState();
    const session = verifyBearerToken(req.headers.authorization);
    res.json({
      serverAuthAvailable: true,
      authenticated: Boolean(session),
      requiresSetup: state.requiresSetup,
    });
  });

  app.get('/api/admin/session', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const state = getAuthState();
    const session = verifyBearerToken(req.headers.authorization);
    if (!session) {
      res.status(401).json({
        serverAuthAvailable: true,
        authenticated: false,
        requiresSetup: state.requiresSetup,
      });
      return;
    }
    res.json({
      serverAuthAvailable: true,
      authenticated: true,
      requiresSetup: false,
      expiresAt: session.exp,
    });
  });

  // First-run one-time admin password claim (locked once env passcode is set or file claimed)
  app.post('/api/admin/claim', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const state = getAuthState();
    if (!state.requiresSetup) {
      res.status(409).json({
        error: 'Administrator access has already been configured.',
      });
      return;
    }

    const body = req.body as { passcode?: unknown };
    const passcode = typeof body?.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        error: 'Passcode must be between 8 and 128 characters.',
      });
      return;
    }

    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(passcode, salt).toString('hex');
    const record: StoredAdminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(record), {
        encoding: 'utf8',
        mode: 0o600,
        flag: 'wx',
      });
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'EEXIST') {
        res.status(409).json({ error: 'Administrator access has already been configured.' });
        return;
      }
      res.status(500).json({ error: 'Could not initialize administrator credentials.' });
      return;
    }

    const issued = issueAdminToken();
    res.status(201).json({
      authenticated: true,
      token: issued.token,
      expiresAt: issued.expiresAt,
    });
  });

  app.post('/api/admin/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientKey = getClientKey(req);
    const rate = checkRateLimit(clientKey);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many sign-in attempts. Please wait ${rate.retryAfterSec} seconds.`,
      });
      return;
    }

    const state = getAuthState();
    if (state.requiresSetup) {
      res.status(409).json({
        error: 'Administrator access requires initial setup first.',
        requiresSetup: true,
      });
      return;
    }

    const body = req.body as { passcode?: unknown };
    const candidate = typeof body?.passcode === 'string' ? body.passcode.trim() : '';
    if (!candidate) {
      recordFailedAttempt(clientKey);
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    let valid = false;
    if (envPasscode) {
      valid = verifyEnvPasscode(candidate, envPasscode);
    } else {
      const stored = readStoredCredential();
      valid = Boolean(stored && verifyPasswordConstantTime(candidate, stored.salt, stored.hash));
    }

    if (!valid) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }

    clearAttempts(clientKey);
    const issued = issueAdminToken();
    res.json({
      authenticated: true,
      token: issued.token,
      expiresAt: issued.expiresAt,
    });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const session = (req as Request & { adminSession?: SessionPayload }).adminSession;
    if (session) {
      revokedTokenIds.set(session.jti, session.exp);
    }
    res.json({ ok: true });
  });

  // --- PORTFOLIO DATA ROUTES ---
  app.get('/api/portfolio', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const portfolio = readStoredPortfolio();
    res.json({ portfolio });
  });

  app.put('/api/portfolio', requireAdmin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const body = req.body as { portfolio?: unknown };
    const candidate = isPlainRecord(body?.portfolio)
      ? body.portfolio
      : isPlainRecord(req.body) && 'profile' in req.body
      ? (req.body as Record<string, unknown>)
      : null;

    if (
      !candidate ||
      !isPlainRecord(candidate.profile) ||
      !Array.isArray(candidate.projects) ||
      !Array.isArray(candidate.skills)
    ) {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }

    const normalized = sanitizePortfolioPayload(candidate);

    try {
      writePortfolioAtomic(normalized);
      res.json({ ok: true, updatedAt: normalized.updatedAt });
    } catch {
      res.status(500).json({ error: 'Failed to persist portfolio snapshot on server.' });
    }
  });

  app.post('/api/portfolio/reset', requireAdmin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const body = req.body as { portfolio?: unknown };
      if (isPlainRecord(body?.portfolio)) {
        writePortfolioAtomic(sanitizePortfolioPayload(body.portfolio));
      } else if (fs.existsSync(PORTFOLIO_FILE)) {
        fs.unlinkSync(PORTFOLIO_FILE);
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to reset server portfolio snapshot.' });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MKH Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
