# py -3.12 sound.py <music file> <cues.json> <out.wav>   the music (one cut) and every sound of the film, made here from the film's own cues
import json
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt

RATE, LENGTH = 48000, 65.75
BEAT = 60 / 132
SIXTEENTH = BEAT / 4
N = int(RATE * LENGTH)
rng = np.random.default_rng(8)


def bar(n, beat=1.0):
    return 0.435 + ((n - 1) * 4 + beat - 1) * BEAT


def secs(s):
    return np.arange(int(s * RATE)) / RATE


def band(x, lo, hi, order=1):
    return sosfilt(butter(order, [lo, hi], 'band', fs=RATE, output='sos'), x, axis=0)


def low(x, f, order=2):
    return sosfilt(butter(order, f, fs=RATE, output='sos'), x, axis=0)


def noise(s):
    return rng.standard_normal(int(s * RATE))


def unit(x):
    return x / np.abs(x).max()


def pitch(n):
    return 523.25 * 2 ** ((12 * (n // 5) + (0, 2, 4, 7, 9)[n % 5]) / 12)


def glide(f0, f1, s, curve=1.0):
    x = secs(s)
    return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** ((x / s) ** curve)) / RATE)


def sweep(shape, centre, width=0.55):
    """noise whose brightness follows `centre` (Hz) and whose loudness follows `shape`"""
    raw, out = rng.standard_normal(len(shape)), np.zeros(len(shape))
    for f in 110 * 2 ** np.arange(0, 5.6, 0.5):
        out += band(raw, f * 0.82, min(f * 1.22, 9000)) * np.exp(-((np.log2(centre / f) / width) ** 2)) * (300 / f) ** 0.12
    return out * shape


# ---------- the buses: dry sound, a small room, a large hall ----------
dry, room, hall = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
hits = np.zeros(N)


def put(x, at, gain, pan=0.0, near=0.25, far=0.0, hit=0.0):
    start = int(at * RATE)
    if start < 0:
        x, start = x[-start:], 0
    x = x[:max(0, N - start)] * gain
    if x.ndim == 1:
        x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.41
    end = start + len(x)
    dry[start:end] += x
    room[start:end] += x * near
    hall[start:end] += x * far
    if hit and len(x):
        hits[start] = max(hits[start], hit)


def echo(s, bright, seed):
    x, r = secs(s), np.random.default_rng(seed)
    tail = r.standard_normal((len(x), 2)) * np.exp(-6.9 * x / s)[:, None]
    tail = low(band(tail, 180, bright), bright)
    tail[:int(0.004 * RATE)] = 0
    return tail / np.sqrt((tail ** 2).sum(0))


# ---------- instruments ----------
def mallet(n, s=0.9):
    f, x = pitch(n), secs(s)
    tone = np.sin(2 * np.pi * f * x) * np.exp(-x * 6.5) + 0.32 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * 11) + 0.2 * np.sin(2 * np.pi * 3.93 * f * x) * np.exp(-x * 34)
    return (tone + 0.12 * low(noise(s), 2400)[:len(x)] * np.exp(-x * 190)) * np.clip(x * 900, 0, 1)


def pluck(f, s=1.6, damp=0.4982):
    p = int(RATE / f)
    out = np.zeros(int(s * RATE))
    out[:p] = unit(low(rng.standard_normal(p * 4), 1500)[-p:])
    for i in range(p, len(out)):
        out[i] = damp * (out[i - p] + (out[i - p - 1] if i > p else 0))
    return unit(out)


def boom(s=1.1, f0=105, f1=41):
    x = secs(s)
    body = np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-x * 20)) / RATE) * np.exp(-x * 4.6)
    return np.tanh(body * 1.7) * np.clip(x * 400, 0, 1) + low(noise(s), 700)[:len(x)] * np.exp(-x * 26) * 1.1


def thump(s=0.26, f=82):
    x = secs(s)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-x * 60))) / RATE) * np.exp(-x * 17) + band(noise(s), 220, 1300) * np.exp(-x * 48) * 0.55


def smack(s=0.3):
    x = secs(s)
    return band(noise(s), 260, 2600) * np.exp(-x * 40) + band(noise(s), 150, 420) * np.exp(-x * 18) * 1.4


def whoosh(s, at=0.5, deep=0, wide=0):
    x = secs(s) / s
    shape = np.where(x < at, (x / at) ** 2.2, np.clip((1 - x) / (1 - at), 0, 1) ** 1.8)
    centre = 260 + 1500 * shape ** 1.3
    side = np.linspace(-0.75, 0.75, len(x)) * (1 if wide else 0.35)
    out = np.stack([sweep(shape, centre) * np.cos((side + 1) * np.pi / 4), sweep(shape, centre * 1.08) * np.sin((side + 1) * np.pi / 4)], 1)
    if deep:
        out += (low(noise(s), 170)[:len(x)] * shape * 2.6)[:, None]
    return out


GRAINS = [unit(band(rng.standard_normal(1300), lo, lo * 2.6) * np.exp(-np.arange(1300) / fall) * np.clip(np.arange(1300) / 30, 0, 1)) for lo, fall in zip(rng.uniform(700, 2300, 48), rng.uniform(70, 260, 48))]


def scraps(s, count, at=0.4, spread=0.9):
    out = np.zeros((int(s * RATE) + 1400, 2))
    for q in rng.beta(1 + 4 * at, 1 + 4 * (1 - at), count):
        i, g, side = int(q * s * RATE), rng.random() ** 2.2, rng.uniform(-spread, spread)
        grain = GRAINS[rng.integers(len(GRAINS))] * g
        out[i:i + 1300] += np.stack([grain * np.cos((side + 1) * np.pi / 4), grain * np.sin((side + 1) * np.pi / 4)], 1)
    return out


def rip(s):
    out, i = np.zeros(int(s * RATE) + 1400), 0
    while i < s * RATE:
        q = i / (s * RATE)
        out[i:i + 1300] += GRAINS[rng.integers(len(GRAINS))] * (0.25 + rng.random() ** 2) * np.sin(np.pi * min(1, q * 0.92 + 0.08)) ** 0.7
        i += int(RATE * rng.exponential(0.0042) + 60)
    x = secs(s) / s
    bed = band(noise(s), 420, 2200) * np.sin(np.pi * x ** 0.7) * (0.6 + 0.4 * unit(low(noise(s), 45)))
    out[:len(bed)] += bed * 0.5
    return out * 0.6


def pencil(s, down, press):
    """one stroke: friction that follows the speed of the hand, heard through the paper and the desk"""
    x = secs(s) / s
    speed = np.sin(np.pi * x ** (0.72 if down else 0.95)) ** 1.35
    fibre = 0.62 + 0.38 * np.clip(low(noise(s), 130)[:len(x)] * 9, -1, 1)
    raw = noise(s)[:len(x)]
    body = band(raw, 230, 460) * 0.5 + band(raw, 700, 1200) * 0.8
    lead = band(raw, 1500, 2900) * speed * (1.0 if down else 1.35)
    out = low((body + lead) * speed * fibre, 4600)
    return out * press


def desk(f=165):
    x = secs(0.07)
    return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.3 * x)) * np.exp(-x * 75) * np.clip(x * 1500, 0, 1)


def marker(s, turns=0):
    x = secs(s) / s
    speed = np.sin(np.pi * np.clip(x * 0.94 + 0.03, 0, 1)) ** 0.6 * (1 - 0.35 * np.cos(2 * np.pi * turns * x) if turns else 1)
    return low(sweep(speed, 520 + 700 * speed, 0.7), 3200)


def voice(f, last):
    s = 0.17 if last else 0.085
    x = secs(s)
    tone = sum(np.sin(2 * np.pi * np.cumsum(f * k * (1 + (0.16 if last else 0.05) * x / s)) / RATE) / k ** 1.1 for k in range(1, 9))
    return (band(tone, 480, 900) * 1.2 + band(tone, 1000, 1500) * 0.5) * np.sin(np.pi * x / s) ** 0.6


def blip(f, s=0.09, up=1.55):
    return glide(f, f * up, s, 0.7) * np.exp(-secs(s) * 26) * np.clip(secs(s) * 500, 0, 1)


def click(f=900):
    x = secs(0.05)
    return np.sin(2 * np.pi * np.cumsum(f * (0.55 + 0.45 * np.exp(-x * 120))) / RATE) * np.exp(-x * 95) + band(noise(0.05), 900, 3200) * np.exp(-x * 320) * 0.5


# ---------- what each cue sounds like ----------
WRITING = [0, 2, 1, 3, 2, 4, 3, 5, 4, 2, 3, 5, 4, 6, 5, 7]
written = 0


def write(at, d, g, pan):
    """strokes sit on sixteenths, so the pencil plays along with the drums"""
    global written
    first = round((at - 0.435) / SIXTEENTH)
    count = max(2, round(d / SIXTEENTH))
    put(desk(rng.uniform(150, 185)), 0.435 + first * SIXTEENTH - 0.004, 0.26 * g, pan, 0.5)
    put(mallet(WRITING[written % len(WRITING)], 0.7), 0.435 + first * SIXTEENTH, 0.085 * g, pan, 0.2, 0.5)
    written += 1
    for i in range(count):
        accent = (1.0, 0.5, 0.74, 0.56)[(first + i) % 4] * rng.uniform(0.82, 1.12)
        put(pencil(rng.uniform(0.075, 0.105), i % 2 == 0, accent), 0.435 + (first + i) * SIXTEENTH + rng.uniform(-0.005, 0.005), 0.42 * g, pan + rng.uniform(-0.05, 0.05), 0.55, 0.04)


def play(c):
    at, g, pan, n, d = c['t'], c.get('g', 1), c.get('pan', 0), c.get('n', 0), c.get('d', 0.5)
    match c['name']:
        case 'note': put(mallet(n), at, 0.165 * g, pan, 0.2, 0.55)
        case 'write': write(at, d, g, pan)
        case 'boom': put(boom(), at, 0.62 * g, 0, 0.1, 0.12, 0.8)
        case 'slam':
            put(boom(1.5, 92, 40), at, 0.68 * g, 0, 0.1, 0.2, 0.8)
            put(low(smack(), 1500), at, 0.4 * g, 0, 0.8, 0.25)
        case 'page':
            put(whoosh(1.1, 0.45), at - 0.5, 0.3 * g, pan, 0.4, 0.1)
            put(scraps(0.9, 30, 0.5), at - 0.45, 0.26 * g, pan, 0.4)
        case 'stretch':
            x = secs(d) / d
            tone = sum(np.sin(2 * np.pi * np.cumsum(65.4 * k * 2 ** (x * 7 / 12)) / RATE + k) / k for k in range(1, 7))
            put(low(tone * (0.75 + 0.25 * np.sin(2 * np.pi * (7 + 9 * x) * secs(d))), 700) * x ** 1.6 * np.clip((1 - x) * 12, 0, 1), at, 0.24, pan, 0.3, 0.1)
        case 'string':
            put(pluck(130.8), at, 0.34 * g, pan, 0.3, 0.4, 0.35)
            put(pluck(261.6, 1.1), at + 0.006, 0.14 * g, pan, 0.3, 0.4)
        case 'rip': put(rip(d), at, 0.72 * g, pan, 0.5, 0.06)
        case 'riser':
            x = secs(d) / d
            out = sweep(x ** 2.4, 240 * 2 ** (x * 3.1), 0.7) * 0.5 + (glide(130.8, 523.25, d, 1.4) + 0.6 * glide(196, 784, d, 1.4)) * x ** 2.6 * 0.12
            put(out * np.clip((1 - x) * d * 9, 0, 1), at - d, 0.6 * g, 0, 0.2, 0.3)
        case 'scraps': put(scraps(d, n, c.get('at', 0.4)), at, 0.3 * g, pan, 0.4, 0.08)
        case 'whoosh': put(whoosh(d, c.get('at', 0.5), c.get('deep', 0), c.get('sweep', 0)), at - d * c.get('at', 0.5), 0.36 * g, pan, 0.2, 0.18, 0.25 * c.get('deep', 0))
        case 'thump': put(thump(), at, 0.42 * g, pan, 0.4, 0.04, 0.35 * g)
        case 'steps':
            for i in range(int(d / (BEAT / 2))):
                put(thump(0.14, 120), at + i * BEAT / 2, 0.12, pan + 0.3 * i * BEAT / 2 / d, 0.6)
        case 'comb':
            for i in range(9):
                put(blip(rng.uniform(900, 1300), 0.02, 0.8), at + i * 0.0125, 0.075 * g * np.sin(np.pi * (i + 1) / 10), pan, 0.5)
        case 'static':
            for q in rng.random(26) ** 0.7 * d:
                put(GRAINS[rng.integers(len(GRAINS))][:420], at + q, 0.2 * rng.random(), pan + rng.uniform(-0.3, 0.3), 0.4)
        case 'crumple': put(scraps(0.34, 46, 0.45, 0.3), at, 0.42, pan, 0.5)
        case 'throw':
            put(whoosh(0.34, 0.35), at - 0.12, 0.26 * g, pan, 0.2, 0.1)
            put(glide(330, 640, 0.26, 0.6) * np.hanning(int(0.26 * RATE)), at, 0.05 * g, pan, 0.2, 0.4)
        case 'slice': put(sweep(np.exp(-secs(0.16) * 26) * np.clip(secs(0.16) * 200, 0, 1), 900 + 9000 * secs(0.16)), at - 0.03, 0.34 * g, pan, 0.4, 0.08)
        case 'pop': put(blip(pitch(n) / 2), at, 0.3 * g, pan, 0.3, 0.15)
        case 'bubble': put(blip(392 if c.get('up') else 330, 0.13, 1.7), at, 0.4, pan, 0.3, 0.15)
        case 'murmur': put(voice(pitch(n) / 2, c.get('last')), at, 0.1, pan, 0.35, 0.05)
        case 'rain':
            x = secs(d) / d
            put(band(noise(d), 700, 3800) * np.interp(x, [0, 0.25, 0.85, 1], [0, 1, 1, 0]), at, 0.045, 0, 0.3, 0.1)
            for q in rng.random(46) * 0.9 * d + 0.06 * d:
                put(blip(rng.uniform(700, 1500), 0.04, 1.4), at + q, 0.075 * rng.random(), rng.uniform(-0.8, 0.8), 0.5, 0.2)

        case 'tap':
            put(click(), at, 0.3 * g, pan, 0.4)
            put(thump(0.12, 130), at, 0.2 * g, pan, 0.3)
        case 'card':
            put(whoosh(0.24, 0.4), at - 0.06, 0.26 * g, pan, 0.3)
            put(scraps(0.1, 7, 0.4, 0.2), at + 0.08, 0.32 * g, pan, 0.5)
        case 'slide': put(sweep((secs(d) / d) ** 1.2 * np.clip((d - secs(d)) * 30, 0, 1), 420 * 2 ** (secs(d) / d * 1.7)), at, 0.27 * g, pan, 0.3, 0.08)
        case 'kick':
            put(thump(0.24, 96), at, 0.62 * g, pan, 0.4, 0.05, 0.5)
            put(smack(0.12), at, 0.42 * g, pan, 0.5)
        case 'focus':
            for i in range(2):
                put(np.sin(2 * np.pi * 1046.5 * secs(0.045)) * np.hanning(int(0.045 * RATE)), at + i * 0.1, 0.09, pan, 0.2, 0.2)
        case 'shutter':
            put(click(620), at - 0.05, 0.42 * g, -0.1, 0.5)
            put(click(480), at + 0.09, 0.36 * g, 0.1, 0.5)
        case 'scan':
            x = secs(d) / d
            hum = sum(np.sin(2 * np.pi * f * secs(d)) for f in (523.25, 784, 1046.5)) * (0.55 + 0.45 * np.cos(2 * np.pi * secs(d) / SIXTEENTH)) * np.sin(np.pi * x) ** 0.7
            put(hum, at, 0.026, pan, 0.2, 0.5)
        case 'underline': put(marker(0.32), at, 0.27, pan, 0.4, 0.05)
        case 'check':
            put(marker(0.09), at - 0.1, 0.26, pan, 0.5)
            put(marker(0.2), at, 0.4, pan, 0.5, 0.05)
        case 'ring': put(marker(d, 2), at, 0.27, pan, 0.4, 0.05)
        case 'ticks':
            for k in range(1, 17):
                put(click(1100 + 25 * k), at + d * (1 - (1 - k / 17) ** 0.6), (0.1 + 0.006 * k) * g, 0.2, 0.4)
        case other: raise ValueError(f'No sound for the cue "{other}"')


for cue in json.load(open(sys.argv[2], encoding='utf-8')):
    play(cue)
for bus, tail, amount in ((room, echo(0.34, 3800, 1), 0.5), (hall, echo(2.1, 4200, 2), 0.62)):
    for side in (0, 1):
        dry[:, side] += fftconvolve(bus[:, side], tail[:, side])[:N] * amount
fx = dry - low(dry, 28)

# ---------- music: bars 3 to 26 of the track, then 43 to the end ----------
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-'], check=True, capture_output=True).stdout
song = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(float)
cut, early, late, blend = int(bar(25) * RATE), int(8 * BEAT * RATE), int(72 * BEAT * RATE), int(0.03 * RATE)
fade = np.linspace(0, np.pi / 2, blend)[:, None]
first, second = song[early:early + cut + blend // 2].copy(), song[late + cut - blend // 2:].copy()
first[-blend:] *= np.cos(fade)
second[:blend] *= np.sin(fade)
music = np.zeros((max(N, cut + len(second)) + blend, 2))
music[:len(first)] += first
music[cut - blend // 2:cut - blend // 2 + len(second)] += second
music = music[:N]

# before the stamp the music slowly closes, and it opens again under the red
t = np.arange(N) / RATE
close = np.interp(t, [bar(25), bar(26, 3), bar(26, 3.6), bar(27) + 0.05], [0, 0.82, 0.82, 0])[:, None]
dark = sosfiltfilt(butter(2, 380, fs=RATE, output='sos'), music, axis=0)
music = music * (1 - close) + dark * close * 0.95

duck = np.zeros(N)
fall = np.exp(-secs(0.7) * 7)
for i in np.flatnonzero(hits):
    piece = fall[:N - i] * hits[i]
    duck[i:i + len(piece)] = np.maximum(duck[i:i + len(piece)], piece)
# louder and softer with the story, and a little closed while she writes
story = [(1, 0.6), (2.9, 0.78), (3, 1), (14, 1), (15, 0.92), (16.9, 0.95), (17.1, 0.72), (18.7, 0.76), (18.76, 0.95), (20.6, 0.9), (21, 0.84), (24, 0.84), (25, 0.8), (26.9, 0.85), (27, 1.08), (28.5, 1.05), (29, 0.92), (30.6, 0.92), (31.15, 1.04), (33, 1), (34, 1.08), (37, 1.1)]
soft = np.interp(t, [bar(17) - 0.1, bar(17, 1.5), bar(18, 3.6), bar(18, 4)], [0, 0.75, 0.75, 0])[:, None]
music = (music * (1 - soft) + low(music, 1500) * soft) * np.interp(t, [bar(n) for n, _ in story], [g for _, g in story])[:, None]

level = np.sqrt(sosfiltfilt(butter(1, 6, fs=RATE, output='sos'), (fx ** 2).mean(1)).clip(0))
music *= (1 - 0.3 * uniform_filter1d(duck, 2400) - 0.22 * np.clip(level * 7, 0, 1))[:, None]

mix = (music * 0.72 + fx) * np.interp(t, [0, 0.12, LENGTH - 1.5, LENGTH - 0.05], [0, 1, 1, 0])[:, None]
mix *= 0.86
peak = maximum_filter1d(np.abs(mix).max(1), 480)
mix *= uniform_filter1d(np.minimum(1, 0.78 / np.maximum(peak, 1e-9)), 480)[:, None]
sf.write(sys.argv[3], mix, RATE)
if len(sys.argv) > 4:
    sf.write(sys.argv[4], fx, RATE)
print('peak %.2f, deepest limiting %.1f dB' % (np.abs(mix).max(), 20 * np.log10(np.minimum(1, 0.78 / np.maximum(peak, 1e-9)).min())))
