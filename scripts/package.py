"""Build the same store archives from the same sources on any platform."""
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'extension'
FILES = ('LICENSE', 'manifest.json', 'mount.js', 'orbit.png', 'panel.html',
         'panel.js', 'sky.js')


def build(firefox=False):
    version = json.loads((SRC / 'manifest.json').read_text())['version']
    platform = 'firefox' if firefox else 'chromium'
    output = ROOT / 'dist' / f'orbit-{platform}-{version}.zip'
    output.parent.mkdir(exist_ok=True)
    if (SRC / 'LICENSE').read_bytes() != (ROOT / 'LICENSE').read_bytes():
        raise ValueError('Extension license must match project license')
    with ZipFile(output, 'w') as archive:
        for name in FILES:
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            data = (SRC / name).read_bytes()
            if firefox and name == 'manifest.json':
                manifest = json.loads(data)
                manifest['browser_specific_settings'] = {'gecko': {
                    'id': 'orbit-chatgpt@dayan-ai.github.io',
                    'strict_min_version': '142.0',
                    'data_collection_permissions': {'required': ['none']},
                }}
                data = json.dumps(manifest, indent=2).encode()
            archive.writestr(info, data)
    with ZipFile(output) as archive:
        assert archive.testzip() is None
        assert tuple(archive.namelist()) == FILES
    print(output)


if __name__ == '__main__':
    build()
    build(firefox=True)
