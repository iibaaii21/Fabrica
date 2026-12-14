import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, '.'); import guiones
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a if len(idx) == 0 else a[max(0, idx[0] - 300):idx[-1] + 600]
for gid in sys.argv[1:]:
    g = getattr(guiones, gid.upper()); sr = 24000; parts = [np.zeros(int(0.25 * sr), np.float32)]; times = []; t = 0.25
    for voz, sub, sc in g["lines"]:
        a, sr = k.create(voz.replace("...", ","), voice="em_alex", speed=1.1, lang="es")
        a = trim(a.astype(np.float32)); d = len(a) / sr; times.append([t, t + d]); t += d + 0.15
        parts += [a, np.zeros(int(0.15 * sr), np.float32)]
    audio = np.concatenate(parts); sf.write(f"{g['id']}_voz.wav", audio, sr)
    json.dump(dict(times=times, dur=len(audio) / sr), open(f"{g['id']}_t.json", "w")); print(g["id"], round(len(audio) / sr, 1))
