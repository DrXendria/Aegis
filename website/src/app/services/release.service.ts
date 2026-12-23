import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

import { buildFallbackRelease, type ReleaseInfo, type ReleaseAsset } from '../../releases';
export type { ReleaseInfo, ReleaseAsset } from '../../releases';
export type OsPlatform = ReleaseAsset['platform'];

const DEFAULT_RELEASE = buildFallbackRelease();

@Injectable({ providedIn: 'root' })
export class ReleaseService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  readonly release = signal<ReleaseInfo>(DEFAULT_RELEASE);
  readonly detectedOs = signal<OsPlatform | null>(null);
  private loaded = false;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.detectedOs.set(this.detectBrowserOs());
    }
  }

  loadLatest(): void {
    if (this.loaded || !isPlatformBrowser(this.platformId)) return;
    this.loaded = true;
    this.http.get<ReleaseInfo>('/api/latest-release').subscribe({
      next: (data) => {
        if (data && data.assets?.length) {
          this.release.set(data);
        }
      },
      error: () => {
        // Keep DEFAULT_RELEASE gracefully
      },
    });
  }

  primaryAssetFor(os: OsPlatform): ReleaseAsset {
    const assets = this.release().assets.filter(asset => asset.platform === os);
    const preferred = { windows: '.exe', linux: '.AppImage', macos: '.dmg' }[os];
    return assets.find(asset => asset.format === preferred)
      ?? assets[0]
      ?? DEFAULT_RELEASE.assets.find(asset => asset.platform === os)!;
  }

  private detectBrowserOs(): OsPlatform | null {
    const ua = navigator.userAgent.toLowerCase();
    if (/android|iphone|ipad|ipod|cros/.test(ua) || (navigator.maxTouchPoints > 1 && ua.includes('macintosh'))) return null;
    if (ua.includes('mac os') || ua.includes('macintosh')) return 'macos';
    if (ua.includes('linux')) return 'linux';
    return ua.includes('windows') ? 'windows' : null;
  }
}
