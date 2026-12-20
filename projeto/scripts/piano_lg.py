# Uso: piano_lg.py saida.wav [duracao_s] [bpm] [transpor_semitons]
# Trilha original de piano gerada em código (sem amostra, sem faixa de terceiros) — Stories 19/12/2026.
import numpy as np, wave, sys
SR = 44100
DUR = float(sys.argv[2]) if len(sys.argv)>2 else 36.0
BPM = float(sys.argv[3]) if len(sys.argv)>3 else 66
TR = int(sys.argv[4]) if len(sys.argv)>4 else 0
beat = 60 / BPM
out = np.zeros(int(SR * (DUR + 3)))

def hz(m): return 440 * 2 ** ((m + TR - 69) / 12)

def note(t, midi, dur, vel):
    n = int(SR * (dur + 2.2)); tt = np.arange(n) / SR
    f = hz(midi); sig = np.zeros(n)
    for k, a in enumerate([1, .5, .28, .16, .09, .05], start=1):
        dec = 1.6 + 0.9 * k + f / 900
        sig += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * tt) * np.exp(-dec * tt * 0.55)
    att = np.minimum(1, tt / 0.006)
    rel = np.where(tt > dur, np.exp(-(tt - dur) * 3.5), 1)
    sig *= att * rel * vel
    i = int(t * SR); out[i:i + n] += sig[: len(out) - i]

# D  A/C#  Bm  G  |  D/F#  G  Em  A
prog = [(50, [62, 66, 69]), (49, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71]),
        (42, [62, 66, 69]), (43, [62, 67, 71]), (40, [64, 67, 71]), (45, [61, 64, 69])]
mel = [[74, 73, 71, 69], [73, 69, 0, 0], [71, 73, 74, 76], [74, 0, 71, 0],
       [69, 71, 74, 78], [79, 78, 76, 74], [76, 74, 71, 0], [73, 0, 0, 0]]
t = 0.0; bar = 4 * beat; i = 0
while t < DUR:
    bass, ch = prog[i % 8]
    note(t, bass, bar * 0.95, 0.30)
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[1]]
    for j, m in enumerate(arp):
        note(t + j * beat / 2, m, beat * 0.9, 0.14)
    if i >= 2:
        for j, m in enumerate(mel[i % 8]):
            if m: note(t + j * beat, m, beat * 1.4, 0.20)
    t += bar; i += 1
out = out[: int(SR * DUR)]
out /= np.max(np.abs(out)) / 0.9
st = np.stack([out, np.roll(out, 300) * 0.97], 1)
with wave.open(sys.argv[1], 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
