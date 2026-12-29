"""Files and click-track fixtures shared by the browser tests."""
import io
import math
from pathlib import Path
import struct
import wave

APP = Path(__file__).resolve().parents[1]
RELEASE = APP.parent / 'release' / 'BeatSoul.html'
PACKS = RELEASE.parent / 'characters'
OUT = APP / '.local'
OUT.mkdir(exist_ok=True)


def import_character(page, role):
    page.set_input_files('#pack-file', str(PACKS / (role + '.beatsoul')))
    page.wait_for_selector(f'[data-character="pack:{role}"][aria-pressed=true]', timeout=45000)


def pulse(bpm=120, duration=14, rate=44100):
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as wav:
        wav.setparams((1, 2, rate, 0, 'NONE', 'NONE'))
        def sample(i):
            t = i/rate
            x = (t-.25) % (60/bpm)
            return int(26000 * math.sin(2*math.pi*95*x) * math.exp(-x*26)) if x<.16 and t>=.25 else 0
        wav.writeframes(b''.join(struct.pack('<h', sample(i)) for i in range(int(rate*duration))))
    return dict(name=f'{bpm} BPM.wav', mimeType='audio/wav', buffer=buf.getvalue())
