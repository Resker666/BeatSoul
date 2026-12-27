"""The offline instruments, mixer and MP3 writer used for both BeatSoul demos."""

from functools import lru_cache
from pathlib import Path
from subprocess import run

import numpy as np
from numpy import exp, sin, tanh

RATE = 44100
TAU = 2 * np.pi


def samples(seconds):
    return round(seconds * RATE)


def clock(seconds):
    return np.arange(samples(seconds), dtype=np.float32) / RATE


def hz(key):
    pitch = "C D EF G A B".index(key[0]) + key.count("#") - key.count("b")
    return 440 * 2 ** ((12 * int(key[-1]) + pitch - 57) / 12)


def attack(t, seconds):
    return np.minimum(1, t / seconds)


def band(sound, low, high):
    """Smoothly roll off both ends of a noise source or an effects return."""
    n = len(sound)
    f = np.fft.rfftfreq(n, 1 / RATE)
    curve = 1 / np.sqrt((1 + (low / (f + .01)) ** 6) * (1 + (f / high) ** 8))
    return np.fft.irfft(np.fft.rfft(sound) * curve, n).astype(np.float32)


def rms(x):
    return np.sqrt(np.mean(x * x))


def noise(rng, t, low, high):
    x = band(rng.standard_normal(len(t), dtype=np.float32), low, high)
    return x / rms(x)


@lru_cache(maxsize=32)
def drum(kind, soft, variation):
    """Different strikes of the same synthesized shells and cymbals."""
    rng = np.random.default_rng(815 + variation)
    if kind == "kick":
        t = clock(.44)
        f = 59 if soft else 54
        ph = TAU * (f*t - 2.28*exp(-42*t) - .78*exp(-350*t))
        x = sin(ph + .62) + .16*sin(2*ph)*exp(-13*t)
        x = tanh(1.85*x) * exp(-(t/(.126 if soft else .135))**1.45)
        x += (.09 if soft else .15) * noise(rng,t,850,3400)*exp(-180*t)
        return x * attack(t,.00065)
    if kind in ("clap", "snare", "rim"):
        t = clock(.47)
        if kind == "rim":
            ph = TAU * (488*t - .12*exp(-220*t))
            x = (.6*sin(ph) + sin(1.682*ph) + .4*sin(3.19*ph))*exp(-55*t)
            x += .36*noise(rng,t,1150,5500)*exp(-90*t)
        else:
            ph = TAU * ((182 + variation*3)*t - .43*exp(-126*t))
            body = (.69*sin(ph) + .35*sin(1.74*ph))*exp(-25*t)
            bursts = sum(np.where(t >= s, exp((s-t)*173), 0) for s in (0,.009,.018,.03))
            snap = noise(rng,t,1050,4100 if soft else 8300)
            air = noise(rng,t,330,1950)
            x = body * (.75 if kind == "clap" else 1.1)
            x += snap * (.47*exp(-17*t) + (.55 if kind == "clap" else .23)*bursts)
            x += air * .45*exp(-15*t)
        return tanh(x) * attack(t,.0004)
    length = {"hat":.035, "shaker":.049, "open":.098, "wash":.54}[kind]
    t = clock(length * 7)
    x = noise(rng,t,3800 if soft else 5600,8450 if soft else 13600)
    for ratio in (1,1.177,1.643,1.94,2.05):
        x += .19 * sin((TAU*ratio * (3700 + variation*15))*t)
    return x * exp(-t/length) * attack(t, .011 if kind == "shaker" else .0008)


def unison(t, phase, stack, harmonics, falloff, cutoff, timbre):
    """Detuned stereo oscillators with a shrinking harmonic spectrum."""
    stereo = np.zeros((len(t), 2), np.float32)
    for i, (cents, pan) in enumerate(stack):
        phi = phase * 2**(cents/1200) + i*1.47
        wave = 0
        for harmonic in range(1, harmonics + 1):
            amp = (1 if harmonic % 2 else timbre) / harmonic**falloff
            wave += amp * sin(harmonic*phi) * exp(-(harmonic-1)*t*cutoff)
        stereo[:,0] += wave * (1-pan)
        stereo[:,1] += wave * (1+pan)
    return stereo


@lru_cache(maxsize=256)
def tone(voice, key, length):
    """One note, with length in seconds. The score sets its attack level."""
    f = hz(key)
    release = {"strings":.68, "ep":.29, "bell":.48, "glass":.18, "flute":.14,
               "air":.26, "pluck":.09, "bass":.028, "wood":.08, "lead":.073}[voice]
    t = clock(length + release)
    phase = TAU*f*t
    onset, decay, sustain = .003, .6, .58

    if voice == "bass":
        phase -= .68*exp(-54*t)
        x = sin(phase) + .41*sin(2*phase)*exp(-3*t)
        x += .24*sin(3*phase)*exp(-4*t) + .20*sin(4*phase)*exp(-7*t)
        x += .17*sin(6*phase)*exp(-23*t)
        x = tanh(1.12*x)
    elif voice == "wood":
        phase -= 1.24*exp(-26*t)
        x = sin(phase) + .48*sin(2*phase + .51) * exp(-4.5*t)
        x += (.35*sin(3*phase) + .22*sin(5*phase))*exp(-14*t)
        x += .17*sin(10*phase + 3*sin(phase*1.77))*exp(-69*t)
        onset, decay, sustain = .006, .52, .22
    elif voice in ("glass", "bell", "ep"):
        # FM tine and slightly inharmonic struck overtones.
        phase += .12*sin(28*t) if voice == "ep" else 0
        strength = {"glass":1.7, "ep":.88, "bell":.51}[voice]
        x = sin(phase + strength*exp(-8*t)*sin(phase*2.005))
        x += .33*sin(2.003*phase + .25)*exp(-3*t)
        x += (.29 if voice == "bell" else .11)*sin(3.99*phase + .7)*exp(-6*t)
        x += .22*sin(6.78*phase)*exp(-35*t)
        if voice == "ep":
            x += .25*sin(1.0015*phase) + .084*sin(3.006*phase)*exp(-1.7*t)
            x *= 1+.11*sin(25*t)
        decay, sustain = {"glass":(.146,.08), "ep":(.51,.20), "bell":(.47,.07)}[voice]
    elif voice in ("flute", "air"):
        phase += .44*sin(32.57*t)*attack(t,.51) - 3.5*exp(-32*t)
        x = sin(phase) + .28*sin(2*phase+.21)*exp(-2.8*t) + .16*sin(3*phase)
        x += .13*sin(4.003*phase)*exp(-6*t)
        rng = np.random.default_rng(round(f))
        x += noise(rng,t,960,4200)*(.16*exp(-19*t)+.04)
        if voice == "air":
            x = .59*sin(phase*.5) + .72*x + .25*sin(phase*1.004)
        onset, decay, sustain = .032, .32, .53
    elif voice == "lead":
        phase += .45*sin(33.4*t)*attack(t,.34) - 2.05*exp(-68*t)
        stack = ((0,0), (-9,-.8), (8,.8))
        x = unison(t,phase,stack,10,1.18,1.01,.78)
        x += (1.05*sin(phase) + .75*sin(.5*phase) + .32*sin(phase*2)*exp(-12*t))[:,None]
        x = tanh(.42*x)
        onset, decay, sustain = .005,.11,.61
    elif voice == "strings":
        phase += .25*sin(9*t + f)+.22*sin(22*t)
        stack = ((-9,-.70), (4,.94), (12,.51), (0,-.75))
        x = unison(t,phase,stack,8,1.50,.06,.77)
        onset, decay, sustain = .22,.84,.65
    else:
        phase -= .57*exp(-90*t)
        stack = ((0,0), (-13,-.88), (11,.88))
        x = unison(t,phase,stack,16,1.02,2.52,1)
        x += (.87*sin(phase) + .95*sin(2.004*phase)*exp(-8*t))[:,None]
        onset, decay, sustain = .003,.132,.18

    env = attack(t,onset) * (sustain + (1-sustain)*exp(-t/decay))
    env *= 1-attack(np.maximum(0,t-length),release)**.65
    # Match the initial loudness across different patches and note registers.
    if x.ndim == 1:
        x = x[:,None]
    x *= env[:,None]
    return x / rms(x[:samples(max(.1,onset*1.5))])


class Session:
    def __init__(self, bpm, bars, soft=False):
        self.bpm, self.beat, self.soft = bpm, 60/bpm, soft
        self.n = samples(bars * 4 * self.beat)
        self.drums, self.low, self.music, self.room, self.echo = (
            np.zeros((self.n,2),np.float32) for _ in range(5))
        self.duck = np.zeros(self.n,np.float32)
        self.rng = np.random.default_rng(bpm)

    def add(self, bus, beat, x, level, pan=0, room=0, echo=0):
        start = samples(beat*self.beat)
        end = min(self.n, start+len(x))
        dry = x[:end-start].reshape(end-start,-1) * level
        dry = dry * np.sqrt(np.array([1-pan,1+pan], np.float32))
        bus[start:end] += dry
        if room:
            self.room[start:end] += room*dry
        if echo:
            self.echo[start:end] += echo*dry

    def hit(self, kind, beat, level, pan=0, room=0):
        x = drum(kind, self.soft, self.rng.integers(3))
        self.add(self.drums,beat,x,level,pan,room)
        if kind == "kick":
            t = clock(.235 if not self.soft else .185)
            gate = self.duck[samples(beat*self.beat):][:len(t)]
            depth = (1-attack(np.maximum(0,t-.036), t[-1]-.036)**1.57)**2
            np.maximum(gate, depth[:len(gate)] * min(1,level*1.3), out=gate)

    def note(self, voice, key, beat, duration, level, pan=0, room=0, echo=0):
        bass = voice in ("bass","wood")
        x = tone(voice,key,round(self.beat * duration, 5))
        self.add(self.low if bass else self.music,beat,x,level,pan,room,echo)

    def chord(self, voice, keys, beat, duration, level, room=.25, roll=0):
        for i, key in enumerate(keys.split()):
            self.note(voice,key,beat + i*roll,duration,level,(-.34,.22,.35,-.21,.12)[i],room)

    def line(self, voice, beat, phrase, level, room, echo, pan=0):
        """Phrase notation is pitch:start:length in quarter note beats."""
        for item in phrase.split():
            key, start, length = item.split(":")
            self.note(voice,key,beat+float(start),float(length),
                      level*self.rng.uniform(.90,1.03),pan,room,echo)

    def sweep(self, beat, length, level, up):
        t = clock(length * self.beat)
        u = t/t[-1] if up else 1-t/t[-1]
        x = noise(self.rng,t,450,2050) + u**3*noise(self.rng,t,2400,12600)
        self.add(self.music,beat,x*u**2*attack(t,.012)*attack(t[-1]-t,.012),
                 level,room=.55)

    def effects(self):
        # High-passed ping-pong repeats and a diffuse stereo room impulse.
        damp = 3150 if self.soft else 5300
        for channel in (0,1):
            wet = band(self.echo[:,channel],300,damp)
            for repeat in range(1,5):
                start = samples(.75*self.beat*repeat)
                self.music[start:,channel] += wet[:-start] * (
                    .62**(repeat-1) * (1.45 if repeat%2 == channel else .42))
            t = clock(2.7 if self.soft else 1.87)
            ir = noise(self.rng,t,340,damp) * attack(t,.062) * exp(-7*t/t[-1])
            ir /= np.linalg.norm(ir)
            direct = self.room[:,channel] + .38*wet
            n = self.n + len(t) + samples(.026)
            n = ((n+65535)//65536)*65536
            tail = np.fft.irfft(np.fft.rfft(ir,n)*np.fft.rfft(direct,n),n)
            start = samples(.018 if channel == 0 else .024)
            self.music[start:,channel] += tail[:self.n-start] * .84

    def write(self, filename, title, artist="BeatSoul"):
        self.effects()
        self.low *= (1-self.duck[:,None]*(.53 if self.soft else .88))
        self.music *= (1-self.duck[:,None]*(.16 if self.soft else .48))
        mix = self.music + self.low + self.drums
        if self.soft:
            for ch in (0,1):
                mix[:,ch] = band(mix[:,ch],28,10300)
        tail = clock(1.57)
        mix[-len(tail):] *= (1-tail/tail[-1])[:,None]
        print(title, len(mix)/RATE, "s. RMS drums, bass, synths, master",
              *(round(float(rms(x)),3) for x in (self.drums,self.low,self.music,mix)))
        mix = .91*tanh(mix*(.97 if self.soft else .84))
        target = Path(__file__).resolve().parents[2] / "public" / "music" / filename
        target.parent.mkdir(parents=True, exist_ok=True)
        run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(RATE),"-ac","2",
             "-i","pipe:0","-c:a","libmp3lame","-b:a","192k","-id3v2_version","3",
             "-metadata","title="+title,"-metadata","artist="+artist,
             "-metadata","album=BeatSoul","-metadata",f"TBPM={self.bpm}",str(target)],
            input=mix.astype("<f4",copy=False).tobytes(),check=True)

