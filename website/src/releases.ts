export const GITHUB_REPO = 'DrXendria/Aegis';
export const FALLBACK_VERSION = '0.6.0';


export interface ReleaseAsset {
  platform: 'windows' | 'macos' | 'linux';
  label: string;
  format: string;
  filename: string;
  url: string;
}

export interface ReleaseInfo {
  version: string;
  tag: string;
  publishedAt: string;
  releaseUrl: string;
  source: 'github' | 'fallback';
  assets: ReleaseAsset[];
}

export function buildFallbackRelease(version = FALLBACK_VERSION): ReleaseInfo {
  const tag = `v${version}`;
  const base = `https://github.com/${GITHUB_REPO}/releases/download/${tag}`;
  return {
    version,
    tag,
    publishedAt: '',
    releaseUrl: `https://github.com/${GITHUB_REPO}/releases/tag/${tag}`,
    source: 'fallback',
    assets: [
      {
        platform: 'windows',
        label: 'Windows Installer',
        format: '.exe',
        filename: `Aegis_${version}_x64-setup.exe`,
        url: `${base}/Aegis_${version}_x64-setup.exe`,
      },
      {
        platform: 'windows',
        label: 'Windows MSI',
        format: '.msi',
        filename: `Aegis_${version}_x64_en-US.msi`,
        url: `${base}/Aegis_${version}_x64_en-US.msi`,
      },
      {
        platform: 'macos',
        label: 'macOS (Apple Silicon)',
        format: 'GitHub',
        filename: 'macOS',
        url: `https://github.com/${GITHUB_REPO}/releases`,
      },
      {
        platform: 'linux',
        label: 'Linux Portable',
        format: '.AppImage',
        filename: `Aegis_${version}_amd64.AppImage`,
        url: `${base}/Aegis_${version}_amd64.AppImage`,
      },
      {
        platform: 'linux',
        label: 'Debian / Ubuntu',
        format: '.deb',
        filename: `Aegis_${version}_amd64.deb`,
        url: `${base}/Aegis_${version}_amd64.deb`,
      },
      {
        platform: 'linux',
        label: 'Fedora / RHEL',
        format: '.rpm',
        filename: `Aegis-${version}-1.x86_64.rpm`,
        url: `${base}/Aegis-${version}-1.x86_64.rpm`,
      },
    ],
  };
}
export const desktopTag = /^v\d+\.\d+\.\d+$/;
export const extensionVersion = '0.4.0';
export const extensionZip = `https://github.com/${GITHUB_REPO}/releases/download/ext-v${extensionVersion}/Aegis_v${extensionVersion}_browser-extension.zip`;
