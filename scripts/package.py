"""Build the same Chrome archive from the same sources on any platform."""
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'extension'
FILES = ('LICENSE', 'manifest.json', 'mount.js', 'orbit.png', 'panel.html',
         'panel.js', 'sky.js')


def build():
    version = json.loads((SRC / 'manifest.json').read_text())['version']
    output = ROOT / 'dist' / f'orbit-{version}.zip'
    output.parent.mkdir(exist_ok=True)
    if (SRC / 'LICENSE').read_bytes() != (ROOT / 'LICENSE').read_bytes():
        raise ValueError('Extension license must match project license')
    with ZipFile(output, 'w') as archive:
        for name in FILES:
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, (SRC / name).read_bytes())
    with ZipFile(output) as archive:
        assert archive.testzip() is None
        assert tuple(archive.namelist()) == FILES
    print(output)


if __name__ == '__main__':
    build()
