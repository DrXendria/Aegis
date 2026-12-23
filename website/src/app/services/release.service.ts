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
  readonly detectedOs = signal<OsPlatform>('windows');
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
    const assets = this.release().assets;
    return assets.find(a => a.platform === os) ?? DEFAULT_RELEASE.assets.find(a => a.platform === os)!;
  }

  private detectBrowserOs(): OsPlatform {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('mac os') || ua.includes('macintosh')) return 'macos';
    if (ua.includes('linux') && !ua.includes('android')) return 'linux';
    return 'windows';
  }
}
