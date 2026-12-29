"""Export one character as a standalone, uncompressed BeatSoul v1 archive."""
import argparse
import json
import re
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZIP_STORED, ZipFile

APP = Path(__file__).resolve().parents[1]
PUBLIC = APP / 'public'
LOCAL = APP / '.local'


def export(source, out=LOCAL / 'character-packs'):
    # Project characters share public/stages. A new character can live entirely in .local.
    project = bool(re.fullmatch(r'[a-z0-9-]+', source))
    root = ((PUBLIC / 'characters' / source) if project else Path(source)).resolve()
    parent = PUBLIC / 'characters' if project else LOCAL
    if not root.is_relative_to(parent) or not re.fullmatch(r'[a-z0-9-]+', root.name):
        raise ValueError('Expected a project id or a character folder under app/.local/')
    manifest = json.loads((root / 'character.json').read_text(encoding='utf-8'))
    manifest.update(formatVersion=1, id=root.name, version=manifest.get('version', '1.0.0'))
    stage = manifest['background']
    if not re.fullmatch(r'stages/[a-zA-Z0-9_-]+\.webp', stage):
        raise ValueError('Invalid stage path')
    files = {stage: (PUBLIC if project else root) / stage}
    for frame in manifest['frames'].values():
        name = frame['file']
        if not re.fullmatch(r'frames/[a-zA-Z0-9_-]+\.webp', name) or name in files:
            raise ValueError('Invalid or duplicate drawing: ' + name)
        files[name] = root / name

    if not out.resolve().is_relative_to(LOCAL):
        raise ValueError('Staging directory must be under app/.local/')
    out.mkdir(parents=True, exist_ok=True)
    target = out / (root.name + '.beatsoul')
    with NamedTemporaryFile(dir=out, delete=False) as tmp:
        temp = Path(tmp.name)
    try:
        with ZipFile(temp, 'w', compression=ZIP_STORED, allowZip64=False) as archive:
            archive.writestr('character.json', json.dumps(manifest, ensure_ascii=False))
            for name, path in files.items():
                if not path.resolve().is_relative_to(PUBLIC if project else root):
                    raise ValueError('Asset outside character source: ' + name)
                archive.write(path, name)
        if temp.stat().st_size > 64 * 1024 ** 2:
            raise ValueError('Pack exceeds 64 MiB')
        temp.replace(target)
    finally:
        temp.unlink(missing_ok=True)
    return target


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', help='Project id (gemini) or folder (app/.local/my-dj)')
    parser.add_argument('--stage', type=Path, help='Build staging directory under app/.local/')
    args = parser.parse_args()
    if args.stage:
        export(args.source, args.stage)
    else:
        pack = export(args.source)
        print(f'{pack} ({pack.stat().st_size / 1024 ** 2:.2f} MiB)')
