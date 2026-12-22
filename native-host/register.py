"""Generate a single-browser, single-extension native host registration for this user."""
import argparse
import json
from pathlib import Path
import re
import sys

NAME = 'com.drxendria.aegis'
parser = argparse.ArgumentParser()
parser.add_argument('browser', choices=['firefox', 'chrome', 'chromium', 'edge', 'brave'])
parser.add_argument('binary', type=Path)
parser.add_argument('--id', help='Installed Chromium extension ID')
parser.add_argument('--install', action='store_true', help='Write user registration instead of preview')
args = parser.parse_args()
binary = args.binary.resolve(strict=True)
if not binary.is_file():
    parser.error('Expected an installed executable')
manifest = dict(name=NAME, description='Aegis local vault bridge', path=str(binary), type='stdio')
if args.browser == 'firefox':
    manifest['allowed_extensions'] = ['aegis-vault@drxendria.com']
elif not re.fullmatch('[a-p]{32}', args.id or ''):
    parser.error('Pass the exact extension ID using --id')
else:
    manifest['allowed_origins'] = [f'chrome-extension://{args.id}/']
if sys.platform == 'win32':
    import winreg
    root = Path.home() / 'AppData/Local/Aegis/NativeMessaging' / args.browser
    vendor = dict(firefox='Mozilla', chrome='Google/Chrome', edge='Microsoft/Edge',
                  brave='BraveSoftware/Brave-Browser', chromium='Chromium')[args.browser]
    registry = f'Software/{vendor}/NativeMessagingHosts/{NAME}'.replace('/', chr(92))
elif sys.platform == 'darwin':
    vendor = dict(firefox='Mozilla', chrome='Google/Chrome', edge='Microsoft Edge',
                  brave='BraveSoftware/Brave-Browser', chromium='Chromium')[args.browser]
    root = Path.home() / 'Library/Application Support' / vendor / 'NativeMessagingHosts'
else:
    vendor = dict(firefox='.mozilla/native-messaging-hosts', chrome='.config/google-chrome/NativeMessagingHosts',
                  edge='.config/microsoft-edge/NativeMessagingHosts', chromium='.config/chromium/NativeMessagingHosts',
                  brave='.config/BraveSoftware/Brave-Browser/NativeMessagingHosts')[args.browser]
    root = Path.home() / vendor
target = root / (NAME + '.json')
text = json.dumps(manifest, indent=2)
if args.install:
    root.mkdir(parents=True, exist_ok=True)
    with target.open('x', encoding='utf-8') as f:
        f.write(text)
    if sys.platform == 'win32':
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, registry) as key:
            winreg.SetValueEx(key, '', 0, winreg.REG_SZ, str(target))
    print(target)
else:
    print(text)
