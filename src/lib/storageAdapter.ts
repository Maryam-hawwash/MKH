import { PortfolioData } from '../types/portfolio';

export type StorageBackendKind = 'browser-local' | 'node-server' | 'cloudflare-d1-r2';

export interface StorageCapabilities {
  activeBackend: StorageBackendKind;
  isSharedAcrossVisitors: boolean;
  authProtected: boolean;
  d1Ready: boolean;
  r2Ready: boolean;
}

export interface UploadedAssetRef {
  key: string;
  publicUrl: string;
  storage: 'inline-browser' | 'cloudflare-r2';
}

export interface PortfolioStorageAdapter {
  readonly kind: StorageBackendKind;
  load(): Promise<PortfolioData | null>;
  save(data: PortfolioData): Promise<void>;
  uploadMediaAsset?(file: File): Promise<UploadedAssetRef>;
}

/**
 * Future Cloudflare Pages Functions + D1 + R2 adapter contract.
 * When Cloudflare Pages Functions (/api/d1/portfolio, /api/r2/upload) and
 * Cloudflare Access are provisioned, this adapter enables shared cloud persistence
 * for public visitors alongside R2 object URLs for CVs, certificates, and project visuals.
 */
export interface CloudflareD1R2Config {
  portfolioEndpoint: string;
  mediaUploadEndpoint: string;
}

export const DEFAULT_CLOUDFLARE_D1_R2_CONFIG: CloudflareD1R2Config = {
  portfolioEndpoint: '/api/d1/portfolio',
  mediaUploadEndpoint: '/api/r2/upload',
};

export class CloudflareD1R2Adapter implements PortfolioStorageAdapter {
  readonly kind: StorageBackendKind = 'cloudflare-d1-r2';
  private readonly config: CloudflareD1R2Config;

  constructor(config: CloudflareD1R2Config = DEFAULT_CLOUDFLARE_D1_R2_CONFIG) {
    this.config = config;
  }

  async load(): Promise<PortfolioData | null> {
    const res = await fetch(this.config.portfolioEndpoint, { cache: 'no-store' });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) return null;
    const body = (await res.json()) as { portfolio?: PortfolioData | null };
    return body.portfolio ?? null;
  }

  async save(data: PortfolioData): Promise<void> {
    const res = await fetch(this.config.portfolioEndpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portfolio: data }),
    });
    if (!res.ok) {
      throw new Error(`Cloudflare D1 sync failed (${res.status}).`);
    }
  }

  async uploadMediaAsset(file: File): Promise<UploadedAssetRef> {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(this.config.mediaUploadEndpoint, {
      method: 'POST',
      body: form,
    });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) {
      throw new Error('Cloudflare R2 upload endpoint is not configured on this deployment.');
    }
    return (await res.json()) as UploadedAssetRef;
  }
}

export function describeStorageCapabilities(serverAuthAvailable: boolean): StorageCapabilities {
  if (serverAuthAvailable) {
    return {
      activeBackend: 'node-server',
      isSharedAcrossVisitors: true,
      authProtected: true,
      d1Ready: true,
      r2Ready: false,
    };
  }

  return {
    activeBackend: 'browser-local',
    isSharedAcrossVisitors: false,
    authProtected: false,
    d1Ready: true,
    r2Ready: true,
  };
}
