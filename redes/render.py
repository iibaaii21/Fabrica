import sys, json, math, random, subprocess, os
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import arte, guiones
from arte import F, OL

W, H, FPS = 1080, 1920, 30
YEL = (255, 212, 0)
PAPER = (246, 233, 211)
CH = dict(odv=((63, 181, 176), (20, 80, 79)), mpt=((255, 150, 40), (196, 84, 10)))

def fmt(n): return f"{int(n):,}".replace(",", ".")

def grad(c1, c2):
    a = np.linspace(0, 1, H)[:, None, None]
    arr = (np.array(c1) * (1 - a) + np.array(c2) * a).astype(np.uint8)
    return Image.fromarray(np.repeat(arr, W, axis=1), "RGB")

def text_img(txt, sz, fill=(255, 255, 255), stroke=14, maxw=980):
    while True:
        f = F(sz); bb = f.getbbox(txt, stroke_width=stroke)
        if bb[2] - bb[0] <= maxw or sz < 40: break
        sz = int(sz * 0.92)
    w, h = bb[2] - bb[0] + 20, bb[3] - bb[1] + 20
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10 - bb[0], 10 - bb[1]), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=OL)
    return im

def ease_back(t):
    t = min(max(t, 0), 1); c = 1.9
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2

class Video:
    def __init__(self, g, mode3d=False):
        self.g = g; self.c = g["canal"]; self.mode3d = mode3d; self.page = None
        tj = json.load(open(f"{g['id']}_t.json"))
        self.times = tj["times"]; self.dur = tj["dur"] + 1.2
        self.N = int(self.dur * FPS)
        a, sr = sf.read(f"{g['id']}_voz.wav")
        hop = sr // FPS
        rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(a) else 0 for i in range(self.N)])
        self.rms = rms / (rms.max() + 1e-9)
        rng = np.random.default_rng(1)
        self.grain = []
        for i in range(4):
            n = rng.normal(0, 9, (H // 2, W // 2, 1))
            base = np.array(PAPER)[None, None, :] + n
            self.grain.append(Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB").resize((W, H)))
        self.chbg = grad(*CH[self.c])
        self.sl = {}
        for mood in ("smug", "shock"):
            for m in range(3):
                for b in (0, 1):
                    big = arte.sloth(self.c, mood, m, bool(b))
                    self.sl[(mood, m, b, "big")] = big.resize((980, 980), Image.LANCZOS)
                    self.sl[(mood, m, b, "small")] = big.resize((360, 360), Image.LANCZOS)
        self.prep()

    def prep(self):
        self.scenes = []
        for i, (voz, sub, sc) in enumerate(self.g["lines"]):
            t0, t1 = self.times[i]
            nxt = self.times[i + 1][0] if i + 1 < len(self.times) else self.dur
            L = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            k = sc["k"]; dyn = {}
            if k == "icon":
                isz = 640 if "num" in sc else 780
                ic = arte.icon(sc["icon"], **sc).resize((isz, isz), Image.LANCZOS)
                if not self.mode3d: L.alpha_composite(ic, ((W - isz) // 2, 260 if "num" in sc else 300))
                if "num" in sc: dyn["num"] = (sc["num"], sc["unit"], 1060)
                if "cap" in sc: dyn["cap"] = text_img(sc["cap"], 120, YEL)
                if "stamp" in sc:
                    st = text_img(sc["stamp"], 104, (230, 40, 40), 0, maxw=760)
                    box = Image.new("RGBA", (st.width + 60, st.height + 40), (0, 0, 0, 0))
                    bd = ImageDraw.Draw(box); bd.rounded_rectangle((4, 4, box.width - 4, box.height - 4), 18, outline=(230, 40, 40), width=12, fill=(255, 255, 255, 215))
                    box.alpha_composite(st, (30, 20))
                    dyn["stamp"] = box.rotate(-9, expand=True, resample=Image.BICUBIC)
            elif k == "big":
                if "icon" in sc:
                    ic = arte.icon(sc["icon"], **sc).resize((470, 470), Image.LANCZOS)
                    if not self.mode3d: L.alpha_composite(ic, ((W - 470) // 2, 250))
                if "num" in sc: dyn["num"] = (sc["num"], sc["unit"], 900)
                else: dyn["big"] = text_img(sc["txt"], 300, YEL, 18)
                if "sub" in sc: dyn["bsub"] = text_img(sc["sub"], 86, (255, 255, 255), 12)
            elif k == "sloth":
                dyn["cap"] = text_img(sc["cap"], 130, YEL, 16)
            elif k == "bars":
                dyn["bars"] = sc
            if sc.get("save"): dyn["save"] = text_img("GUÁRDALO PARA LUEGO", 66, (255, 255, 255), 10)
            if sc.get("end"):
                dyn["follow"] = text_img("SÍGUEME", 96, (255, 255, 255), 12)
            self.scenes.append(dict(t0=t0, t1=t1, nxt=nxt, L=L, sc=sc, dyn=dyn, words=self.words(sub, t0, t1)))

    def start3d(self):
        import base64, io, http.server, threading, functools
        from playwright.sync_api import sync_playwright
        root = os.environ.get("V3D", os.path.join(os.path.dirname(os.path.abspath(__file__)), "motor3d"))
        h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
        h.log_message = lambda *a: None
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
        self._pw = sync_playwright().start()
        self._br = self._pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        self.page = self._br.new_page(viewport={"width": 720, "height": 1280})
        self.page.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html"); self.page.wait_for_function("document.title=='ready'", timeout=60000)
        scs = [dict(sc, k=sc["k"]) for _, _, sc in self.g["lines"]]
        self.page.evaluate("c => setup(c)", dict(canal=self.c, scenes=scs))
        self._b64 = base64; self._io = io

    def bg3d(self, st):
        url = self.page.evaluate("s => frame(s)", st)
        im = Image.open(self._io.BytesIO(self._b64.b64decode(url.split(",", 1)[1]))).convert("RGB")
        return im.resize((W, H), Image.BILINEAR).convert("RGBA")

    def words(self, sub, t0, t1):
        ws = sub.upper().split(); tot = sum(len(w) + 1 for w in ws); out = []; t = t0
        for w in ws:
            d = (t1 - t0) * (len(w) + 1) / tot; out.append((w, t, t + d)); t += d
        groups = []; cur = []
        for w in out:
            cur.append(w)
            if len(cur) == 3 or sum(len(x[0]) for x in cur) > 13: groups.append(cur); cur = []
        if cur: groups.append(cur)
        return groups

    def scene_at(self, t):
        cur = self.scenes[0]
        for s in self.scenes:
            if t >= s["t0"] - 0.08: cur = s
        return cur

    def frame(self, fi):
        t = fi / FPS
        s = self.scene_at(t); sc = s["sc"]; lt = t - s["t0"] + 0.08; ld = s["nxt"] - s["t0"]
        rnd = random.Random(fi // 4)
        first = s is self.scenes[0]
        if first: lt += 0.6
        is_sloth = sc["k"] == "sloth"
        # cámara
        zoom = 1 + 0.10 * math.exp(-lt / 0.12) + 0.04 * min(lt / max(ld, 0.1), 1)
        ang = rnd.uniform(-0.6, 0.6); dx = rnd.uniform(-3, 3); dy = rnd.uniform(-3, 3)
        if sc.get("shake") and lt < 0.55:
            a = 22 * (1 - lt / 0.55); dx += random.Random(fi).uniform(-a, a); dy += random.Random(fi + 7).uniform(-a, a)
        mood_now = sc.get("mood", "smug") if is_sloth else ("shock" if sc.get("shake") else "smug")
        mo = 0 if self.rms[fi] < 0.08 else (1 if self.rms[fi] < 0.35 else 2)
        blink_now = 1 if (fi % 105) < 4 else 0
        if self.mode3d:
            bg = self.bg3d(dict(i=self.scenes.index(s), lt=lt, t=t, zoom=zoom, ang=ang, dx=dx, dy=dy,
                                mouth=float(min(1, self.rms[fi] * 1.6)), blink=bool(blink_now), mood=mood_now, sloth=is_sloth))
        else:
            bg = (self.chbg if is_sloth else self.grain[(fi * 8 // FPS) % 4]).copy().convert("RGBA")
        layer = s["L"].copy()
        d = ImageDraw.Draw(layer)
        dyn = s["dyn"]
        pop = ease_back(lt / 0.28)
        if is_sloth and not self.mode3d:
            mood = sc.get("mood", "smug")
            m = 0 if self.rms[fi] < 0.08 else (1 if self.rms[fi] < 0.35 else 2)
            blink = 1 if (fi % 105) < 4 else 0
            sl = self.sl[(mood, m, blink, "big")]
            bob = int(8 * math.sin(t * 3))
            layer.alpha_composite(sl, ((W - 980) // 2, 440 + bob))
        def paste_c(img, cy, scale=1.0):
            if scale <= 0.02: return
            im = img if abs(scale - 1) < 0.01 else img.resize((max(1, int(img.width * scale)), max(1, int(img.height * scale))), Image.BILINEAR)
            layer.alpha_composite(im, (int((W - im.width) / 2), int(cy - im.height / 2)))
        if "num" in dyn:
            n, unit, cy = dyn["num"]; p = min(lt / 0.7, 1); p = 1 - (1 - p) ** 3
            paste_c(text_img(fmt(n * p), 250, YEL, 18), cy, pop)
            paste_c(text_img(unit, 96, (255, 255, 255), 12), cy + 160, ease_back((lt - 0.12) / 0.28))
        if "big" in dyn: paste_c(dyn["big"], 900, pop)
        if "bsub" in dyn: paste_c(dyn["bsub"], 1110, ease_back((lt - 0.15) / 0.28))
        if "cap" in dyn:
            cy = 300 if is_sloth else 1220
            paste_c(dyn["cap"], cy, ease_back((lt - (0 if is_sloth else 0.2)) / 0.28))
        if "stamp" in dyn and lt > 0.12:
            q = min((lt - 0.12) / 0.16, 1); paste_c(dyn["stamp"], 720, 2.4 - 1.4 * q)
        if "bars" in dyn:
            b = dyn["bars"]; p = min(lt / 1.6, 1); p = 1 - (1 - p) ** 2
            base = 1170; hmax = 620
            for j, (val, lab, col, x) in enumerate([(b["a"], b["la"], (200, 206, 214), 300), (b["b"], b["lb"], (164, 190, 168), 780)]):
                h = max(14, hmax * (val / max(b["a"], b["b"])) * p)
                d.rounded_rectangle((x - 140, base - h, x + 140, base), 16, fill=col, outline=OL, width=12)
                ti = text_img(fmt(val * p), 92, YEL, 12); layer.alpha_composite(ti, (int(x - ti.width / 2), int(base - h - ti.height - 10)))
                li = text_img(lab, 80, (255, 255, 255), 10); layer.alpha_composite(li, (int(x - li.width / 2), base + 20))
        # transformación de cámara
        cx, cy = W / 2, H / 2
        A = math.radians(ang); ca, sa = math.cos(A) / zoom, math.sin(A) / zoom
        coeffs = (ca, sa, cx - ca * (cx + dx) - sa * (cy + dy), -sa, ca, cy + sa * (cx + dx) - ca * (cy + dy))
        layer = layer.transform((W, H), Image.AFFINE, coeffs, resample=Image.BILINEAR)
        bg.alpha_composite(layer)
        fr = bg; d = ImageDraw.Draw(fr)
        # perezoso en la esquina
        if not is_sloth and not self.mode3d:
            m = 0 if self.rms[fi] < 0.08 else (1 if self.rms[fi] < 0.35 else 2)
            blink = 1 if (fi % 105) < 4 else 0
            mood = "shock" if sc.get("shake") else "smug"
            sl = self.sl[(mood, m, blink, "small")]
            fr.alpha_composite(sl, (W - 350, H - 380 + int(6 * math.sin(t * 3))))
        # guardar
        if "save" in dyn and lt > 0.4:
            img = dyn["save"]; q = ease_back((lt - 0.4) / 0.3)
            im = img.resize((max(1, int(img.width * q)), max(1, int(img.height * q))))
            d.rounded_rectangle((W / 2 - im.width / 2 - 24, 150 - 8, W / 2 + im.width / 2 + 24, 150 + im.height + 8), 26, fill=(230, 40, 40))
            fr.alpha_composite(im, (int(W / 2 - im.width / 2), 150))
        # subtítulos
        for grp in s["words"]:
            if grp[0][1] - 0.02 <= t <= grp[-1][2] + 0.15 or (grp is s["words"][-1] and grp[0][1] <= t < s["nxt"]):
                gp = ease_back((t - grp[0][1]) / 0.15) if t >= grp[0][1] else 1
                gp = 0.85 + 0.15 * gp
                f = F(int(104 * gp)); xs = []; tw = 0; sp = int(26 * gp)
                for w, a, b in grp:
                    bb = f.getbbox(w, stroke_width=12); xs.append(bb[2] - bb[0]); tw += bb[2] - bb[0]
                tw += sp * (len(grp) - 1)
                if tw > 1000:
                    f = F(int(104 * gp * 1000 / tw)); xs = [f.getbbox(w, stroke_width=12)[2] - f.getbbox(w, stroke_width=12)[0] for w, a, b in grp]
                    tw = sum(xs) + sp * (len(grp) - 1)
                x = (W - tw) / 2; y = 1430
                for (w, a, b), wd in zip(grp, xs):
                    col = YEL if a <= t < b + 0.05 else (255, 255, 255)
                    d.text((x, y), w, font=f, fill=col, stroke_width=12, stroke_fill=OL, anchor="lm"); x += wd + sp
                break
        # final
        if "follow" in dyn and lt > 0.3:
            img = dyn["follow"]; q = ease_back((lt - 0.3) / 0.3)
            im = img.resize((max(1, int(img.width * q)), max(1, int(img.height * q))))
            d.rounded_rectangle((W / 2 - im.width / 2 - 30, 1600, W / 2 + im.width / 2 + 30, 1600 + im.height + 20), 40, fill=(230, 40, 40), outline=OL, width=8)
            fr.alpha_composite(im, (int(W / 2 - im.width / 2), 1610))
        # destello
        if lt < 0.13 and not first:
            al = int((200 if sc.get("flash") else 110) * (1 - lt / 0.13))
            fr.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, al)))
        # barra de progreso y marca de agua
        d = ImageDraw.Draw(fr)
        d.rectangle((0, 0, W, 16), fill=(20, 20, 20)); d.rectangle((0, 0, int(W * fi / self.N), 16), fill=YEL)
        d.text((40, H - 70), self.g["user"], font=F(42), fill=(255, 255, 255), stroke_width=6, stroke_fill=OL, anchor="lm")
        return fr.convert("RGB")

def render_part(gid, a, b, out, mode3d=False):
    g = getattr(guiones, gid.upper()); v = Video(g, mode3d)
    if mode3d: v.start3d()
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for fi in range(a, min(b, v.N)): p.stdin.write(v.frame(fi).tobytes())
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "frames":
        gid = sys.argv[2]; m3 = gid.endswith("@3d"); gid = gid.replace("@3d", ""); g = getattr(guiones, gid.upper()); v = Video(g, m3)
        if m3: v.start3d()
        for ts in sys.argv[3:]:
            v.frame(int(float(ts) * FPS)).save(f"chk_{gid}_{ts}.png")
        print(v.N)
    elif cmd == "part":
        render_part(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5], len(sys.argv) > 6 and sys.argv[6] == "3d")
    elif cmd == "n":
        g = getattr(guiones, sys.argv[2].upper()); tj = json.load(open(f"{g['id']}_t.json")); print(int((tj["dur"] + 1.2) * FPS))
