"""Tidal Bloom. E major, 56 bars in 4/4. Run directly to rebuild tidal.mp3."""

from synth import Session

# Root, fifth and upper voicing. The top note often stays put over a bass change.
HARMONY = {
    "A": ("A1","E2","E3 G#3 B3 C#4"),
    "B": ("B1","F#2","F#3 B3 D#4 F#4"),
    "G#m": ("G#1","D#2","F#3 B3 D#4 G#4"),
    "C#m": ("C#2","G#2","E3 G#3 B3 E4"),
    "F#m": ("F#1","C#2","E3 A3 C#4 G#4"),
    "E/G#": ("G#1","E2","E3 G#3 B3 F#4"),
    "Bsus": ("B1","F#2","F#3 A3 B3 E4"),
    "G#7": ("G#1","D#2","F#3 G#3 C4 D#4"),
    "E": ("E2","B1","E3 G#3 B3 F#4"),
}
CHORUS = "A B G#m C#m A B C#m E/G#".split()
RISE = "F#m G#m A B C#m E/G# A Bsus".split()
BREAK = "F#m E/G# A G#7 C#m B A Bsus".split()

# Each bar carries its own rhythm. The last phrase anticipates the first downbeat.
HOOK = (
    "E5:0:.59 C#5:.75:.39 B4:1.25:.33 G#4:1.75:.6 B4:2.5:.32 C#5:3:.73",
    "D#5:0:.61 F#5:.75:.38 D#5:1.25:.31 B4:1.75:.95 G#4:3:.29 B4:3.5:.31",
    "D#5:0:.68 B4:.75:.32 F#4:1.25:.38 G#4:1.75:1.02 B4:3:.3 G#4:3.5:.38",
    "E4:0:.29 G#4:.5:.24 B4:1:1.1 C#5:2.5:.36 D#5:3:.27 E5:3.5:.4",
    "E5:0:.59 C#5:.75:.39 B4:1.25:.33 G#4:1.75:.47 C#5:2.5:.3 E5:3:.72",
    "F#5:0:.54 G#5:.75:.34 F#5:1.25:.32 D#5:1.75:.9 B4:3:.32 D#5:3.5:.27",
    "E5:0:1.21 D#5:1.5:.31 C#5:2:.73 G#4:3:.36 B4:3.5:.24",
    "F#4:0:.44 G#4:.75:.37 B4:1.25:1.07 E4:3:.23 F#4:3.25:.11 G#4:3.5:.39",
)
LIFT = (
    "A4:0:1.28 G#4:1.5:.39 E4:2:.66 C#4:3:.66",
    "B4:0:1.7 G#4:2:.43 B4:2.75:.44 D#5:3.5:.4",
    "E5:0:1.4 C#5:1.5:.32 B4:2:.71 A4:3:.54",
    "F#4:0:.87 G#4:1:.4 B4:1.5:1.8",
    "E5:.5:.67 G#4:1.5:.3 B4:2:.39 C#5:2.5:.8",
    "D#5:.5:.61 F#4:1.5:.31 G#4:2:.43 B4:2.5:.76",
    "C#5:0:.66 B4:.75:.39 G#4:1.5:.37 A4:2:.61 C#5:3:.47",
    "B4:0:.71 C#5:.75:.44 E5:1.5:.34 F#5:2:.74",
)
BRIDGE = (
    "C#5:0:1.64 A4:2:.88 E4:3.5:.41",
    "B4:0:1.71 G#4:2:.76 F#4:3:.74",
    "E4:0:.67 A4:.75:1.4 B4:2.5:.33 C#5:3:.5",
    "C5:0:1.6 G#4:2:.5 D#5:3:1.0",
)
ANSWER = (
    "B4:0:.38 C#5:.5:.3 E5:1:.41 G#5:1.75:.71 E5:2.75:.36 C#5:3.5:.27",
    "B4:0:.62 F#5:1:.65 D#5:1.75:.71 B4:3:.45",
    "G#4:0:.69 B4:.75:.25 D#5:1.25:.39 F#5:2:.65 B4:3:.52",
    "C#5:0:1.27 B4:1.5:.25 G#4:2:.41 E4:2.75:.74",
)


def rhythm(s, bar, drop, build):
    t = bar*4
    stop = bar in (15,39)
    if 32 <= bar < 36 or bar >= 54:
        return
    for j in range(4):
        if stop and j >= 2:
            break
        if j == 3 and bar in (7,31,51,53):
            break
        s.hit("kick",t+j, .95 if drop else .83)
        if j%2:
            s.hit("clap",t+j+.006,.39 if drop else .32,.04,.24)
            if drop:
                s.hit("snare",t+j,.175,-.07,.19)
        s.hit("open",t+j+.5,.094 if drop else .066,.27,.15)
        if drop or build or bar>=4:
            s.hit("hat",t+j,.047,-.21,.07)
            s.hit("shaker",t+j+.264,.035 if j%2 else .022,-.45)
            s.hit("hat",t+j+.769,.048 if j%2 else .033,-.25)
    if bar in (3,7,11,19,23,27,31,43,47,51):
        s.hit("snare",t+3.48,.25,.12,.22)
        s.hit("snare",t+3.756,.17,-.25,.25)
        if bar%8 == 7:
            s.hit("kick",t+3.25,.66)
    if build:
        part = bar%4
        n = (4,8,8,16)[part]
        for i in range(n-3 if stop else n):
            s.hit("snare",t+i*4/n,.087+.056*part+.024*(i%2),.23*(-1)**i,.26)


def harmony(s,bar,name,drop,build):
    t = bar*4
    root, fifth, keys = HARMONY[name]
    rest = bar in (15,39)
    quiet = 32<=bar<36 or bar>=52
    duration = 2.72 if rest else 3.79
    s.chord("strings",keys,t,duration,.035 if quiet else .029,.33)
    if quiet:
        s.chord("ep",keys,t,3.71,.053,.51,.029)
        s.note("wood",root,t,3.41,.121)
        return
    # Offbeat bass and short chord chops push against the four-on-the-floor kick.
    upper = root[:-1]+str(int(root[-1])+1)
    for j in range(3 if rest else 4):
        tail = (j==3 and bar%2==1) or (drop and j==1 and bar%2==0)
        s.note("bass",root,t+j+.34,.38 if tail else .59,.267 if drop else .22)
        if tail:
            s.note("bass",fifth if j==3 else upper,t+j+.769,.19,.17)
    accents = (0,.75,1.5,2.5,3.25) if bar%2==0 else (0,.75,1.5,2.25,3,3.5)
    for i,step in enumerate(accents):
        if (rest and step>=2.5) or (not drop and not build and i in (1,3)):
            continue
        s.chord("pluck",keys,t+step,.38 if i%2 else .46,.071 if drop else .049,.24)
    if build or bar in (*range(8,12), *range(24,32), *range(44,52)):
        for j in range(12 if rest else 16):
            key = keys.split()[(0,2,1,3,2,1,3,1)[j%8]]
            key = key[:-1]+str(int(key[-1])+1)
            s.note("glass",key,t+j*.25,.18,.023 if j%2 else .031,
                   (-.52,.43,.28,-.32)[j%4],.34,.14)


def main():
    s = Session(126,56)
    progression = CHORUS + RISE + CHORUS*2 + BREAK + CHORUS + CHORUS[:4] + ["A","B","E"]
    for bar, name in enumerate(progression):
        t = bar*4
        drop = 16<=bar<32 or 40<=bar<52
        build = 12<=bar<16 or 36<=bar<40
        rhythm(s,bar,drop,build)
        harmony(s,bar,name,drop,build)
        if bar<8 or drop:
            phrase = ANSWER[bar%4] if 24<=bar<28 or bar>=48 else HOOK[bar%8]
            s.line("lead" if drop else "glass",t,phrase,.134 if drop else .132,.27,.22)
            if bar>=40 or 4<=bar<8:
                s.line("glass" if drop else "air",t,phrase,.051 if drop else .067,.42,.18,-.16)
        elif bar<16 or build:
            s.line("air",t,LIFT[bar%8],.108,.47,.25)
        elif bar<36:
            s.line("bell",t,BRIDGE[bar%4],.096,.52,.32)
        else:
            phrase = ("E5:0:.6 C#5:.75:.33 B4:1.25:.32 G#4:1.75:1.48",
                      "F#4:0:.52 B4:.75:.83 D#5:2:1.73",
                      "E5:0:2.8")[bar-52]
            s.line("glass",t,phrase,.106,.65,.34)
        if bar in (0,8,16,24,32,40,48,54):
            s.hit("wash",t,.074 if drop else .043,-.19,.31)
            s.sweep(t,5,.062 if drop else .038,False)
    for bar in (8,16,24,32,40,48,54):
        full = bar in (16,40)
        length = 13 if full else 3.5
        s.sweep(bar*4-length-(.56 if full else .04),length,.095 if full else .057,True)
    s.write("tidal.mp3","Tidal Bloom")


if __name__ == "__main__":
    main()

