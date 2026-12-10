export interface AdminStatusResponse {
  serverAuthAvailable: boolean;
  authenticated: boolean;
  requiresSetup: boolean;
}

export interface AdminLoginResponse {
  authenticated: boolean;
  token: string;
  expiresAt: number;
}

// Keep administrator Bearer token strictly in JavaScript memory (never localStorage/sessionStorage).
let inMemoryAdminToken: string | null = null;

export function getAdminToken(): string | null {
  return inMemoryAdminToken;
}

export function setAdminToken(token: string | null): void {
  inMemoryAdminToken = token;
}

export async function fetchAdminStatus(): Promise<AdminStatusResponse> {
  const headers: HeadersInit = {};
  if (inMemoryAdminToken) {
    headers.Authorization = `Bearer ${inMemoryAdminToken}`;
  }
  try {
    const res = await fetch('/api/admin/status', { headers, cache: 'no-store' });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !contentType.includes('application/json')) {
      inMemoryAdminToken = null;
      return { serverAuthAvailable: false, authenticated: false, requiresSetup: false };
    }
    const data = (await res.json()) as Partial<AdminStatusResponse>;
    if (data.serverAuthAvailable !== true) {
      inMemoryAdminToken = null;
      return { serverAuthAvailable: false, authenticated: false, requiresSetup: false };
    }
    if (!data.authenticated) {
      inMemoryAdminToken = null;
    }
    return {
      serverAuthAvailable: true,
      authenticated: Boolean(data.authenticated),
      requiresSetup: Boolean(data.requiresSetup),
    };
  } catch {
    inMemoryAdminToken = null;
    return { serverAuthAvailable: false, authenticated: false, requiresSetup: false };
  }
}

export async function claimInitialAdminPasscode(passcode: string): Promise<AdminLoginResponse> {
  const res = await fetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const payload = (await res.json().catch(() => ({}))) as Partial<AdminLoginResponse> & {
    error?: string;
  };
  if (!res.ok || !payload.token) {
    throw new Error(payload.error || 'Could not initialize administrator access.');
  }
  inMemoryAdminToken = payload.token;
  return {
    authenticated: true,
    token: payload.token,
    expiresAt: payload.expiresAt ?? 0,
  };
}

export async function loginAdmin(passcode: string): Promise<AdminLoginResponse> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const payload = (await res.json().catch(() => ({}))) as Partial<AdminLoginResponse> & {
    error?: string;
  };
  if (!res.ok || !payload.token) {
    throw new Error(payload.error || 'Invalid administrator passcode.');
  }
  inMemoryAdminToken = payload.token;
  return {
    authenticated: true,
    token: payload.token,
    expiresAt: payload.expiresAt ?? 0,
  };
}

export async function logoutAdmin(): Promise<void> {
  const token = inMemoryAdminToken;
  inMemoryAdminToken = null;
  if (!token) return;
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // Token already cleared from client memory
  }
}
