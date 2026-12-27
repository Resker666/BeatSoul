"""Velvet Orbit. D major, 36 bars in swung 4/4. Run to rebuild orbit.mp3."""

import numpy as np

from synth import RATE, Session, attack, clock, exp, noise, sin, TAU

# Each tuple gives the main and alternate bass note and the pianist's voicing.
VOICES = {
    "G9": ("G1","D2","B3 D4 F#4 A4"),
    "F#7": ("F#1","C#2","A#3 D4 E4 G#4"),
    "Bm": ("B1","F#2","A3 C#4 D4 F#4"),
    "D/A": ("A1","D2","F#3 C4 E4 A4"),
    "F#m": ("F#1","C#2","A3 C#4 E4 G#4"),
    "Em": ("E2","B1","G3 B3 D4 F#4"),
    "Asus": ("A1","E2","G3 B3 D4 F#4"),
    "A13": ("A1","E2","G3 B3 C#4 F#4"),
    "D": ("D2","A1","F#3 A3 C#4 E4"),
    "D/F#": ("F#1","A1","A3 C#4 D4 E4"),
    "C#m": ("C#2","G1","G3 B3 E4 G4"),
    "Am": ("A1","E2","G3 B3 C4 E4"),
    "D9": ("D2","A1","F#3 C4 E4 A4"),
    "C9": ("C2","G1","E3 Bb3 D4 G4"),
    "B7": ("B1","F#2","A3 C4 D#4 F#4"),
}
INTRO = ["G9","D/F#","Em","Asus A13"]
THEME = ["G9","F#7","Bm","D/A","G9","F#m","Em","Asus A13"]
MIDDLE = ["D","C#m F#7","Bm","Am D9","G9","C9","F#m B7","Em A13"]
SCORE = INTRO + THEME + MIDDLE + ["Em","F#m","G9","Asus A13"] + THEME + ["G9","Em A13","D"]

# The winds start just behind the beat. The electric piano answers in the gaps.
HEAD = (
    "B4:.54:1.01 A4:1.77:.53 F#4:2.55:.39 D4:3:.69",
    "E4:.06:.38 F#4:.55:.63 A#4:1.32:.36 C#5:1.81:1.37",
    "D5:.04:1.08 C#5:1.34:.35 B4:1.79:.6 A4:2.59:.34 F#4:3:.59",
    "E4:.54:.41 F#4:1.04:1.41 A4:3.29:.24 C5:3.56:.41",
    "B4:.06:1.48 A4:1.82:.61 F#4:2.55:.31 D4:3:.69",
    "C#4:.03:.47 E4:.55:.51 F#4:1.3:1.71",
    "B3:.31:.41 D4:.8:.48 E4:1.5:.47 G4:2.08:1.08 F#4:3.54:.33",
    "E4:.03:1.13 D4:1.57:.59 C#4:2.31:.93",
)
COUNTER = (
    "F#4:.01:.67 A4:.81:.32 C#5:1.3:1.23 E5:2.82:.78",
    "G4:.08:.65 B4:1:.78 A#4:2.03:.81 G#4:3.3:.54",
    "F#4:.03:1.46 E4:1.8:.39 D4:2.34:.76 A3:3.3:.38",
    "C4:.03:.87 B3:1.03:.39 E4:1.52:.61 F#4:2.3:.96",
    "B4:.53:.72 A4:1.35:.37 F#4:1.83:.87 D4:2.85:.46 G4:3.5:.38",
    "Bb4:.06:1.47 G4:1.84:.63 E4:2.58:.28 D4:3.06:.71",
    "C#4:.04:.69 E4:.82:.44 F#4:1.3:.5 D#4:2.1:.8 B3:3.29:.46",
    "E4:.05:1.1 F#4:1.38:.38 G4:1.88:.61 A4:2.61:1.12",
)
TAG = (
    "B4:.55:1.02 A4:1.79:.44 F#4:2.51:.47 D4:3.05:.72",
    "B3:.07:.63 E4:.86:.31 G4:1.31:.79 F#4:2.53:.38 E4:3.07:.61",
    "D4:.09:2.5",
)


def kit(s, bar):
    t = bar*4
    simple = bar<4 or bar>=32
    if 20<=bar<22 or bar==34:
        return
    kicks = ((0,2.0), (0,2.0,3.54), (0,1.54,2), (0,2.0))[bar%4]
    if not simple:
        kicks = ((0,1.54,2), (0,2.0,2.81), (0,1.82,2.55), (0,2.0,3.54))[bar%4]
    for k in kicks:
        s.hit("kick", t+k, (.76 if not simple else .61) * (1 if k%1==0 else .76))
    for i in (1,3):
        s.hit("rim", t+i+.026,.179 if simple else .14,.13,.26)
        if not simple:
            s.hit("snare", t+i+.022,.312,-.12,.33)
    if bar%4==3:
        s.hit("rim",t+3.8,.085,.36,.37)
        s.hit("snare",t+2.85,.073,-.3,.2)
    for i in range(8):
        human = s.rng.uniform(-.012,.012)
        tick = t + (.54 if i%2 else 0) + i//2 + .014 + human
        kind = "open" if i==7 and bar%2 else "hat"
        s.hit(kind,tick,.062 if i%2==0 else .041,.29,.16)
        if not simple and i in (0,2,5,6):
            s.hit("shaker",tick+.285,.029,-.45,.3)


def keys(s, bar, symbols):
    t = 4 * bar
    quiet = 20<=bar<24 or bar<4 or bar>=32
    for i,name in enumerate(symbols):
        start = t+i*2
        root, fifth, chord = VOICES[name]
        split = len(symbols)==2
        final = bar==34
        if final or quiet or bar%4==0:
            s.chord("strings",chord,start,1.73 if split else 3.63,.019,.64)
        if final:
            s.chord("ep",chord,start,4.9,.071,.48,.07)
            s.note("wood",root,start,3.21,.167)
            s.line("bell",t,"F#5:.31:.72 E5:.86:.56 A4:1.35:1.4",.048,.61,.24,.32)
            return
        offset = s.rng.uniform(.022,.045)
        s.chord("ep",chord,start+offset,1.59 if split else 1.86,.062,.28,.018)
        if not split:
            step = (2.51,2.05,2.78,2.53)[bar%4]
            s.chord("ep",chord,t+step,.91,.043,.4,.011)
            if bar%4 in (1,2):
                s.note("ep",chord.split()[-1],t+1.84,.31,.063,.32,.29,.19)
            s.note("wood",root,t+.019,1.97 if quiet else 1.22,.192)
            if bar%2==0 and not quiet:
                s.note("wood",fifth,t+1.54,.33,.138)
            s.note("wood",root if bar%2 else fifth,t+2.06,1.22,.165)
            if not quiet:
                s.note("wood",fifth if bar%2 else root,t+3.54,.36,.131)
        else:
            s.note("wood",root,start+.025,1.48,.187)
            s.note("wood",fifth,start+1.53,.33,.115)


def tape(s):
    """Gentle wow on the harmonic instruments and a quiet bed of surface noise."""
    t = clock(s.n/RATE)
    position = np.arange(s.n) + 15*sin(TAU*.41*t) + 2.75*sin(TAU*3.24*t)
    bed = noise(s.rng,t,470,5120) * .0023
    for _ in range(640):
        j = s.rng.integers(s.n-120)
        bed[j:j+120] += s.rng.normal(0,.023)*exp(-np.arange(120)/16)*s.rng.normal(size=120)
    for ch in (0,1):
        s.music[:,ch] = np.interp(position, np.arange(s.n), s.music[:,ch])
        s.music[:,ch] += bed * attack(t,.14)


def main():
    s = Session(90,36,soft=True)
    for bar, symbol in enumerate(SCORE):
        t = bar*4
        kit(s,bar)
        keys(s,bar,symbol.split())
        if bar<4:
            s.line("bell",t,HEAD[(0,2,6,7)[bar]],.079,.55,.24,.09)
        elif bar<12 or 24<=bar<32:
            phrase = (bar-4)%8
            s.line("flute",t,HEAD[phrase],.103,.43,.25,-.08)
            if phrase in (1,3,5,7) or bar>=24:
                notes = ("F#5:2.84:.43 D5:3.54:.38","E5:3.28:.43 G#5:3.81:.24",
                         "A4:2.8:.33 F#4:3.57:.36","A4:2.55:.44 E4:3.09:.41",
                         "D5:2.84:.33 B4:3.56:.4","C#5:3.06:.25 A4:3.58:.31",
                         "B4:2.84:.43 G4:3.54:.38","B4:3.08:.33 C#5:3.54:.41")
                s.line("bell",t,notes[phrase],.063,.56,.19,.38)
        elif bar<20:
            s.line("ep",t,COUNTER[bar-12],.113,.45,.26,.15)
            s.line("bell",t,COUNTER[bar-12],.041,.55,.31,-.37)
        elif bar<24:
            s.line("air",t,HEAD[(6,5,4,7)[bar-20]],.071,.68,.37,-.21)
        else:
            s.line("flute",t,TAG[bar-32],.083,.54,.26)
        if bar in (4,12,20,24,32):
            s.hit("wash",t,.034,-.27,.45)
            s.sweep(t-2,2,.033,True)
    tape(s)
    s.write("orbit.mp3","Velvet Orbit")


if __name__ == "__main__":
    main()

