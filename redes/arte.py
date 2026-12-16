"""Dibujos por código: perezoso e iconos, estilo cartoon plano con contorno grueso."""
import math
from PIL import Image, ImageDraw, ImageFont

OL = (20, 20, 20, 255)
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
def F(sz): return ImageFont.truetype(FONT, sz)

def canvas(s=900): return Image.new("RGBA", (s, s), (0, 0, 0, 0))

def E(d, box, fill, w=14): d.ellipse(box, fill=fill, outline=OL, width=w)
def R(d, box, fill, w=14, r=0):
    if r: d.rounded_rectangle(box, r, fill=fill, outline=OL, width=w)
    else: d.rectangle(box, fill=fill, outline=OL, width=w)
def P(d, pts, fill, w=14):
    d.polygon(pts, fill=fill); d.line(pts + [pts[0]], fill=OL, width=w, joint="curve")
def T(d, xy, txt, sz, fill=(255, 255, 255), stroke=10, anchor="mm"):
    d.text(xy, txt, font=F(sz), fill=fill, stroke_width=stroke, stroke_fill=OL, anchor=anchor)

# ---------------------------------------------------------------- PEREZOSO
BROWN = (160, 125, 92, 255); CREAM = (234, 213, 179, 255); DARK = (59, 42, 31, 255)

def sloth(canal, mood="smug", mouth=0, blink=False):
    S = 1000; im = canvas(S); d = ImageDraw.Draw(im)
    odv = canal == "odv"
    # cuerpo / hombros
    if odv:
        P(d, [(150, 1000), (210, 800), (500, 760), (790, 800), (850, 1000)], (246, 244, 236, 255))
        d.line([(330, 790), (560, 1000)], fill=OL, width=10)
        d.line([(400, 780), (640, 1000)], fill=(200, 196, 186, 255), width=8)
        E(d, (590, 800, 680, 890), (232, 182, 48, 255), 10)   # broche
        E(d, (615, 825, 655, 865), (255, 220, 90, 255), 6)
    else:
        P(d, [(150, 1000), (210, 800), (500, 760), (790, 800), (850, 1000)], (28, 28, 28, 255))
        P(d, [(380, 772), (500, 850), (620, 772)], (255, 138, 31, 255), 10)  # cuello naranja
        # llave inglesa al hombro
        d.line([(640, 950), (930, 620)], fill=OL, width=62)
        d.line([(640, 950), (930, 620)], fill=(170, 176, 186, 255), width=38)
        E(d, (880, 540, 1000, 660), (170, 176, 186, 255), 12)
        d.pieslice((915, 560, 975, 620), 0, 360, fill=(0, 0, 0, 0))
        d.rectangle((930, 560, 1000, 600), fill=(0, 0, 0, 0))
    # cabeza
    E(d, (170, 140, 830, 790), BROWN, 16)
    # pelo de punta
    for i, x in enumerate([380, 450, 520, 590]):
        P(d, [(x - 40, 175), (x, 110 + (i % 2) * 20), (x + 40, 175)], BROWN, 12)
    E(d, (170, 140, 830, 790), None, 16)
    # máscara crema
    E(d, (225, 300, 775, 770), CREAM, 12)
    # manchas de ojos (caídas hacia fuera)
    for sx in (-1, 1):
        cx = 500 + sx * 135
        pts = []
        for a in range(0, 360, 12):
            r = math.radians(a)
            x = math.cos(r) * 95; y = math.sin(r) * 62
            # inclinación
            ang = math.radians(25 * sx)
            xr = x * math.cos(ang) - y * math.sin(ang); yr = x * math.sin(ang) + y * math.cos(ang)
            pts.append((cx + xr, 470 + yr))
        d.polygon(pts, fill=DARK)
    # ojos
    shock = mood == "shock"
    for sx in (-1, 1):
        cx, cy = 500 + sx * 130, 468
        if shock:
            E(d, (cx - 58, cy - 62, cx + 58, cy + 62), (255, 255, 255, 255), 10)
            E(d, (cx - 22, cy - 22, cx + 22, cy + 22), OL, 1)
            d.ellipse((cx - 12, cy - 16, cx, cy - 4), fill=(255, 255, 255, 255))
        elif blink:
            d.line([(cx - 45, cy + 5), (cx + 45, cy + 5)], fill=OL, width=12)
        else:
            E(d, (cx - 45, cy - 30, cx + 45, cy + 30), (255, 255, 255, 255), 10)
            E(d, (cx - 15 + sx * 6, cy - 6, cx + 15 + sx * 6, cy + 24), OL, 1)
            # párpado medio cerrado
            d.chord((cx - 52, cy - 40, cx + 52, cy + 34), 180, 360, fill=DARK)
            d.line([(cx - 50, cy - 3), (cx + 50, cy - 3)], fill=OL, width=10)
    # cejas: una levantada
    if shock:
        d.arc((330, 330, 450, 400), 200, 340, fill=OL, width=14)
        d.arc((550, 330, 670, 400), 200, 340, fill=OL, width=14)
    else:
        d.line([(320, 395), (440, 400)], fill=OL, width=14)
        d.arc((545, 340, 690, 420), 200, 330, fill=OL, width=14)
    # gafas (odv, salvo sorpresa: en la frente)
    if odv:
        gy = 470 if not shock else 285
        for sx in (-1, 1):
            cx = 500 + sx * 130
            R(d, (cx - 92, gy - 52, cx + 92, gy + 48), (18, 18, 18, 255), 10, 40)
            d.line([(cx - 55, gy - 25), (cx - 20, gy - 35)], fill=(120, 120, 120, 255), width=8)
        d.line([(408, gy - 12), (592, gy - 12)], fill=OL, width=14)
    # nariz
    E(d, (440, 545, 560, 615), OL, 1)
    d.ellipse((465, 555, 500, 575), fill=(90, 90, 90, 255))
    # boca (sonrisa de medio lado)
    if mouth == 0:
        if odv:
            d.chord((420, 615, 640, 715), 0, 180, fill=OL)
            d.chord((440, 618, 620, 690), 0, 180, fill=(255, 255, 255, 255))
            d.line([(440, 655), (625, 655)], fill=OL, width=6)
        else:
            d.arc((400, 590, 640, 700), 15, 150, fill=OL, width=14)
    else:
        h = 40 if mouth == 1 else 85
        d.ellipse((440, 640, 600, 640 + h), fill=OL)
        d.chord((470, 640 + h * 0.45, 570, 640 + h + 6), 0, 180, fill=(220, 90, 90, 255))
        if odv:
            d.rectangle((455, 642, 585, 655), fill=(255, 255, 255, 255))
    if not odv:
        # palillo y mancha de grasa
        d.line([(610, 668), (745, 630)], fill=OL, width=16)
        d.line([(612, 667), (742, 631)], fill=(222, 190, 130, 255), width=8)
        d.ellipse((265, 560, 345, 605), fill=(70, 66, 62, 200))
        d.ellipse((300, 585, 340, 615), fill=(70, 66, 62, 170))
        # gorra roja hacia atrás
        d.chord((240, 120, 760, 470), 180, 360, fill=(214, 40, 40, 255), outline=OL, width=16)
        d.line([(250, 295), (750, 295)], fill=OL, width=16)
        P(d, [(700, 270), (860, 230), (870, 285), (740, 300)], (180, 28, 28, 255), 12)  # visera atrás
        E(d, (485, 110, 515, 140), (180, 28, 28, 255), 8)
    else:
        # corona de laurel torcida
        cx, cy = 500, 205
        for side in (-1, 1):
            for i in range(6):
                a = math.radians(200 + i * 18) if side < 0 else math.radians(340 - i * 18)
                x = cx + math.cos(a) * 300; y = cy + 40 + math.sin(a) * 120 + (i * 6 * side)
                lx, ly = x, y
                d.ellipse((lx - 48, ly - 22, lx + 48, ly + 22), fill=(92, 168, 72, 255), outline=OL, width=8)
    return im

# ---------------------------------------------------------------- ICONOS
MOL = (120, 66, 22, 255); MOL2 = (160, 96, 40, 255)

def wave(d, s):
    pts = [(40, 860)]
    for i in range(0, 41):
        x = 40 + i * 20
        y = 600 - 300 * math.sin(i / 40 * math.pi * 0.85) + 30 * math.sin(i * 0.9)
        pts.append((x, y))
    pts += [(860, 860)]
    P(d, pts, MOL)
    # cresta enroscada
    E(d, (470, 160, 760, 420), MOL2, 14)
    E(d, (540, 230, 690, 360), MOL, 12)
    for x in range(120, 800, 130):
        d.arc((x, 620, x + 110, 700), 200, 340, fill=(230, 180, 110, 255), width=10)
    # casita arrastrada
    P(d, [(160, 520), (230, 460), (300, 520), (300, 600), (160, 600)], (240, 230, 210, 255), 10)
    R(d, (205, 540, 245, 600), (110, 160, 210, 255), 8)

def pancakes(d, s):
    for i, y in enumerate([620, 540, 460]):
        E(d, (180, y - 60, 720, y + 60), (226, 172, 98, 255), 14)
    d.chord((200, 340, 700, 470), 180, 360, fill=MOL2, outline=OL, width=12)
    for x in [260, 380, 560, 650]:
        R(d, (x, 420, x + 36, 520 + (x % 3) * 30), MOL2, 10, 18)
    R(d, (400, 330, 500, 390), (255, 228, 120, 255), 12, 10)
    E(d, (120, 640, 780, 780), (240, 240, 240, 255), 14)
    for i, y in enumerate([620, 540, 460]):
        d.arc((180, y - 60, 720, y + 60), 0, 180, fill=OL, width=14)

def tank(d, s, label=True):
    R(d, (230, 220, 670, 780), (110, 98, 90, 255), 16)
    E(d, (230, 160, 670, 280), (140, 128, 118, 255), 16)
    d.chord((230, 720, 670, 840), 0, 180, fill=(110, 98, 90, 255), outline=OL, width=16)
    for y in range(330, 760, 110):
        d.line([(236, y), (664, y)], fill=(70, 62, 56, 255), width=6)
        for x in range(260, 660, 50): d.ellipse((x - 5, y - 15, x + 5, y - 5), fill=(70, 62, 56, 255))
    if label:
        R(d, (290, 430, 610, 540), (240, 225, 190, 255), 10, 12)
        T(d, (450, 486), "MELAZA", 58, fill=MOL, stroke=0)

def leak(d, s):
    tank(d, s)
    R(d, (420, 760, 470, 830), MOL, 10, 20)
    for i, (x, y) in enumerate([(445, 860), (300, 840), (590, 850)]):
        P(d, [(x, y - 40), (x + 26, y + 10), (x, y + 34), (x - 26, y + 10)], MOL, 10)
    E(d, (250, 820, 650, 890), MOL2, 10)

def paint(d, s):
    tank(d, s, label=False)
    d.rectangle((245, 380, 655, 520), fill=(130, 78, 34, 255))
    R(d, (560, 300, 800, 380), (200, 70, 60, 255), 14, 30)
    d.line([(680, 380), (680, 460), (620, 480), (620, 640)], fill=OL, width=22)
    R(d, (600, 620, 640, 760), (60, 60, 60, 255), 10, 10)

def clipboard(d, s):
    R(d, (210, 140, 690, 820), (196, 150, 96, 255), 16, 30)
    R(d, (260, 210, 640, 780), (255, 255, 255, 255), 12, 10)
    R(d, (360, 110, 540, 190), (150, 150, 150, 255), 12, 20)
    for i, y in enumerate([300, 430, 560, 690]):
        d.line([(400, y), (600, y)], fill=(160, 160, 160, 255), width=14)
        d.line([(290, y - 30), (350, y + 30)], fill=(220, 40, 40, 255), width=16)
        d.line([(350, y - 30), (290, y + 30)], fill=(220, 40, 40, 255), width=16)

def calendar(d, s, c1="15", c2="ENE"):
    R(d, (170, 170, 730, 800), (255, 255, 255, 255), 16, 30)
    d.rounded_rectangle((170, 170, 730, 340), 30, fill=(222, 50, 50, 255), outline=OL, width=16)
    d.rectangle((178, 300, 722, 340), fill=(222, 50, 50, 255)); d.line([(170, 340), (730, 340)], fill=OL, width=16)
    T(d, (450, 262), c2, 72, stroke=8)
    T(d, (450, 580), c1, 300, fill=(30, 30, 30), stroke=0)
    for x in (290, 610): R(d, (x - 20, 130, x + 20, 220), (160, 160, 160, 255), 10, 10)
    # sol
    E(d, (650, 80, 820, 250), (255, 205, 50, 255), 12)

def boom(d, s):
    def star(r1, r2, n, col, rot=0):
        pts = []
        for i in range(n * 2):
            r = r1 if i % 2 == 0 else r2
            a = math.pi * i / n + rot
            pts.append((450 + math.cos(a) * r, 450 + math.sin(a) * r))
        P(d, pts, col)
    star(430, 250, 12, (230, 60, 30, 255)); star(320, 180, 12, (255, 150, 30, 255), 0.2); star(200, 110, 10, (255, 230, 80, 255), 0.4)

def runner(d, s, ola=True):
    for y in (300, 380, 460):
        d.line([(60, y), (260, y)], fill=OL, width=10)
    E(d, (430, 150, 540, 260), (255, 255, 255, 255), 14)
    k = dict(fill=OL, width=26)
    d.line([(480, 260), (450, 480)], **k)
    d.line([(470, 320), (580, 380), (650, 330)], **k); d.line([(470, 320), (380, 380), (330, 330)], **k)
    d.line([(450, 480), (570, 580), (560, 700)], **k); d.line([(450, 480), (360, 590), (260, 600)], **k)
    # gota de sudor
    P(d, [(570, 160), (590, 200), (570, 215), (550, 200)], (120, 190, 240, 255), 8)
    # ola detrás
    if ola: P(d, [(0, 900), (0, 600), (60, 520), (160, 560), (200, 900)], MOL)

def rails(d, s):
    for x in (180, 450, 720):
        d.line([(x, 850), (x + (60 if x == 450 else 0), 560)], fill=OL, width=40)
        d.line([(x, 850), (x + (60 if x == 450 else 0), 560)], fill=(90, 100, 110, 255), width=22)
    pts = [(80, 560), (300, 540), (450, 470), (520, 650), (820, 560)]
    d.line(pts, fill=OL, width=70, joint="curve"); d.line(pts, fill=(120, 130, 140, 255), width=46, joint="curve")
    for i in range(len(pts) - 1):
        (x1, y1), (x2, y2) = pts[i], pts[i + 1]
        for t in range(1, 4):
            x = x1 + (x2 - x1) * t / 4; y = y1 + (y2 - y1) * t / 4
            d.line([(x - 20, y - 25), (x + 20, y + 25)], fill=OL, width=8)
    d.rectangle((0, 760, 900, 900), fill=MOL); d.line([(0, 760), (900, 760)], fill=OL, width=14)

def harbor(d, s):
    E(d, (620, 80, 800, 260), (255, 205, 50, 255), 12)
    d.rectangle((0, 520, 900, 900), fill=(140, 86, 36, 255)); d.line([(0, 520), (900, 520)], fill=OL, width=14)
    for x in range(40, 900, 160): d.arc((x, 600, x + 110, 650), 200, 340, fill=(200, 140, 80, 255), width=10)
    P(d, [(260, 520), (300, 600), (560, 600), (610, 520)], (220, 70, 60, 255))
    d.line([(430, 520), (430, 300)], fill=OL, width=14)
    P(d, [(440, 310), (560, 480), (440, 480)], (255, 255, 255, 255), 10)

def gavel(d, s):
    R(d, (180, 680, 720, 780), (150, 96, 50, 255), 14, 16)
    d.line([(300, 260), (600, 600)], fill=OL, width=56); d.line([(300, 260), (600, 600)], fill=(190, 130, 70, 255), width=32)
    P(d, [(170, 320), (330, 150), (440, 250), (280, 420)], (150, 96, 50, 255))
    # saco de dinero
    E(d, (560, 360, 840, 680), (120, 170, 80, 255), 14)
    P(d, [(650, 380), (700, 300), (750, 380)], (120, 170, 80, 255), 12)
    T(d, (700, 530), "$", 150, fill=(255, 240, 120), stroke=8)

def car(d, s, kind="A"):
    if kind == "A":  # coche gota aerodinámico de 2 plazas (genérico)
        body = [(80, 600), (110, 520), (300, 470), (440, 330), (560, 330), (820, 500), (840, 600)]
        P(d, body, (200, 206, 214, 255))
        P(d, [(330, 470), (450, 350), (540, 350), (560, 470)], (110, 170, 220, 255), 10)
        E(d, (170, 520, 330, 680), (40, 40, 40, 255), 14); E(d, (215, 565, 285, 635), (190, 190, 190, 255), 10)
        # carenado trasero tapando la rueda
        P(d, [(600, 520), (760, 520), (780, 600), (590, 600)], (200, 206, 214, 255), 12)
        d.line([(80, 560), (840, 560)], fill=(130, 140, 150, 255), width=6)
    else:            # sedán normalito de 4 puertas (genérico)
        body = [(70, 610), (80, 510), (230, 490), (320, 380), (580, 380), (680, 490), (830, 510), (840, 610)]
        P(d, body, (164, 190, 168, 255))
        P(d, [(345, 480), (400, 400), (450, 400), (450, 480)], (110, 170, 220, 255), 10)
        P(d, [(480, 480), (480, 400), (560, 400), (640, 480)], (110, 170, 220, 255), 10)
        for cx in (230, 670):
            E(d, (cx - 80, 530, cx + 80, 690), (40, 40, 40, 255), 14); E(d, (cx - 35, 575, cx + 35, 645), (190, 190, 190, 255), 10)
    d.line([(40, 700), (860, 700)], fill=OL, width=12)

def drop(d, s):
    pts = [(450, 110)] + [(450 + 230 * math.cos(math.radians(a)), 560 + 230 * math.sin(math.radians(a))) for a in range(-30, 211, 8)]
    P(d, pts, (70, 180, 90, 255))
    d.arc((330, 470, 450, 650), 120, 220, fill=(255, 255, 255, 255), width=18)

def alu(d, s):
    for i, (x, y) in enumerate([(150, 200), (260, 300), (370, 400)]):
        R(d, (x, y, x + 400, y + 300), (200 + i * 15, 206 + i * 15, 214 + i * 12, 255), 14, 10)
        d.line([(x + 40, y + 250), (x + 120, y + 40)], fill=(255, 255, 255, 200), width=16)
    T(d, (570, 560), "Al", 140, fill=(80, 90, 100), stroke=0)

def scale(d, s):
    R(d, (180, 560, 720, 800), (220, 70, 60, 255), 16, 40)
    E(d, (300, 590, 600, 790), (255, 255, 255, 255), 12)
    d.line([(450, 690), (520, 630)], fill=OL, width=12)
    R(d, (140, 480, 760, 560), (200, 200, 200, 255), 14, 20)
    # pluma
    P(d, [(300, 460), (520, 180), (600, 140), (560, 230), (340, 470)], (255, 255, 255, 255), 10)
    d.line([(300, 470), (580, 170)], fill=OL, width=8)

def engine(d, s):
    R(d, (180, 420, 720, 780), (120, 128, 140, 255), 16, 20)
    for x in (240, 400, 560):
        R(d, (x, 260, x + 100, 430), (160, 168, 180, 255), 14, 10)
        E(d, (x + 20, 230, x + 80, 290), (90, 90, 90, 255), 10)
    for y in (500, 580, 660): d.line([(220, y), (680, y)], fill=(80, 86, 96, 255), width=10)
    P(d, [(700, 160), (620, 360), (690, 360), (630, 540), (800, 300), (720, 300), (780, 160)], (255, 214, 0, 255), 12)

def wind(d, s):
    car(d, s, "A")
    for y, l in ((250, 600), (320, 700), (180, 500)):
        d.arc((80, y - 40, 80 + l, y + 120), 200, 330, fill=(70, 150, 220, 255), width=14)

def trophy(d, s):
    d.chord((260, 140, 640, 560), 0, 180, fill=(240, 190, 40, 255), outline=OL, width=16)
    R(d, (260, 140, 640, 360), (240, 190, 40, 255), 16)
    d.rectangle((268, 300, 632, 368), fill=(240, 190, 40, 255))
    d.arc((150, 180, 300, 400), 90, 270, fill=OL, width=24); d.arc((600, 180, 750, 400), 270, 90, fill=OL, width=24)
    R(d, (410, 540, 490, 660), (240, 190, 40, 255), 14)
    R(d, (300, 650, 600, 760), (150, 100, 60, 255), 14, 14)
    T(d, (450, 300), "1", 170, fill=(255, 255, 255), stroke=8)

def seats(d, s):
    for x in (220, 500):
        R(d, (x, 200, x + 180, 560), (60, 60, 70, 255), 14, 40)
        R(d, (x - 20, 540, x + 200, 680), (60, 60, 70, 255), 14, 30)
        R(d, (x + 40, 140, x + 140, 210), (60, 60, 70, 255), 12, 20)

def tag(d, s):
    P(d, [(160, 300), (560, 300), (780, 520), (560, 740), (160, 740)], (255, 214, 0, 255))
    E(d, (220, 480, 300, 560), (246, 233, 211, 255), 12)
    T(d, (460, 520), "£", 230, fill=(30, 30, 30), stroke=0)

def bucket(d, s):
    P(d, [(250, 300), (650, 300), (600, 760), (300, 760)], (154, 99, 50, 255))
    for x in (350, 450, 550): d.line([(x, 310), (x - (x - 450) * 0.12, 750)], fill=(110, 70, 34, 255), width=8)
    for y, a, b in ((380, 262, 638), (650, 285, 615)): R(d, (a, y - 22, b, y + 22), (90, 95, 102, 255), 10)
    E(d, (250, 270, 650, 330), (74, 46, 20, 255), 12)
    d.arc((260, 60, 640, 520), 180, 360, fill=OL, width=22)

def castle(d, s):
    st = (185, 174, 156, 255)
    R(d, (230, 360, 670, 760), st)
    for x in (230, 330, 430, 530, 630): R(d, (x, 310, x + 50, 370), st, 12)
    for x in (130, 620):
        R(d, (x, 260, x + 150, 760), st)
        P(d, [(x - 20, 270), (x + 75, 110), (x + 170, 270)], (192, 57, 43, 255))
    R(d, (390, 600, 510, 760), (74, 46, 20, 255), 12, 40)

def swords(d, s):
    for sgn in (-1, 1):
        a, b = (450 - sgn * 300, 160), (450 + sgn * 230, 700)
        d.line([a, b], fill=OL, width=58); d.line([a, b], fill=(214, 220, 228, 255), width=34)
        cx, cy = 450 + sgn * 200, 640
        d.line([(cx - 80, cy - 70 * sgn), (cx + 80, cy + 70 * sgn)], fill=OL, width=44)
        d.line([(cx - 80, cy - 70 * sgn), (cx + 80, cy + 70 * sgn)], fill=(200, 160, 64, 255), width=24)
        E(d, (450 + sgn * 280 - 40, 700, 450 + sgn * 280 + 40, 780), (90, 58, 30, 255), 12)

def flag(d, s):
    R(d, (230, 120, 270, 800), (90, 58, 30, 255), 12)
    P(d, [(270, 140), (740, 290), (270, 440)], (70, 110, 200, 255))
    E(d, (330, 250, 410, 330), (255, 255, 255, 255), 10)

def book(d, s):
    P(d, [(150, 300), (450, 360), (450, 720), (150, 660)], (245, 236, 214, 255))
    P(d, [(750, 300), (450, 360), (450, 720), (750, 660)], (245, 236, 214, 255))
    for i in range(4):
        d.line([(200, 380 + i * 60), (410, 420 + i * 60)], fill=(150, 140, 120, 255), width=8)
        d.line([(490, 420 + i * 60), (700, 380 + i * 60)], fill=(150, 140, 120, 255), width=8)
    R(d, (430, 340, 470, 740), (142, 45, 45, 255), 10)

def fan(d, s, cx=450, cy=450, r=300):
    E(d, (cx - r, cy - r, cx + r, cy + r), (58, 58, 58, 255), 16)
    E(d, (cx - r + 40, cy - r + 40, cx + r - 40, cy + r - 40), (120, 126, 134, 255), 10)
    for i in range(6):
        a = i * math.pi / 3
        pts = [(cx, cy), (cx + math.cos(a) * (r - 50), cy + math.sin(a) * (r - 50)), (cx + math.cos(a + 0.6) * (r - 70), cy + math.sin(a + 0.6) * (r - 70))]
        P(d, pts, (190, 196, 204, 255), 10)
    E(d, (cx - 60, cy - 60, cx + 60, cy + 60), (216, 38, 46, 255), 12)

def f1(d, s):
    red, wh = (216, 38, 46, 255), (242, 242, 242, 255)
    P(d, [(80, 520), (300, 470), (640, 450), (640, 590), (300, 590), (80, 570)], wh)
    R(d, (330, 430, 620, 600), red, 14, 30)
    R(d, (60, 560, 220, 600), red, 12)
    E(d, (420, 380, 520, 470), (30, 30, 30, 255), 12)
    for x in (150, 560):
        E(d, (x - 90, 500, x + 90, 680), (34, 34, 34, 255), 14); E(d, (x - 35, 555, x + 35, 625), (120, 120, 120, 255), 8)
    fan(d, s, 740, 500, 150)


# ---- maratón 1904 y Tyrrell P34
def thermo(d, s):
    E(d, (720, 70, 860, 210), (255, 205, 50, 255), 12)
    R(d, (380, 120, 520, 640), (255, 255, 255, 255), 14, 70)
    R(d, (420, 300, 480, 660), (222, 50, 50, 255), 0, 20)
    E(d, (330, 580, 570, 820), (222, 50, 50, 255), 14)
    for y in range(200, 560, 70): d.line([(520, y), (580, y)], fill=OL, width=10)

def poison(d, s):
    R(d, (390, 120, 510, 250), (120, 80, 50, 255), 14, 14)
    P(d, [(330, 250), (570, 250), (680, 420), (680, 800), (220, 800), (220, 420)], (90, 170, 80, 255))
    R(d, (260, 440, 640, 740), (245, 236, 214, 255), 12, 16)
    E(d, (370, 470, 530, 620), (255, 255, 255, 255), 10)
    E(d, (400, 520, 440, 560), OL, 0); E(d, (460, 520, 500, 560), OL, 0)
    d.line([(320, 640), (580, 720)], fill=OL, width=22); d.line([(580, 640), (320, 720)], fill=OL, width=22)

def apple(d, s):
    E(d, (190, 260, 470, 780), (190, 40, 40, 255), 14); E(d, (430, 260, 710, 780), (190, 40, 40, 255), 14)
    d.rectangle((420, 300, 480, 740), fill=(190, 40, 40, 255))
    d.line([(450, 300), (480, 160)], fill=(90, 58, 30, 255), width=22)
    P(d, [(480, 200), (640, 130), (600, 250)], (90, 170, 80, 255), 12)
    for (x, y, r) in ((300, 520, 60), (560, 620, 45), (470, 430, 35)): E(d, (x - r, y - r, x + r, y + r), (110, 80, 40, 255), 10)
    for x in (610, 680, 740): d.arc((x, 120, x + 60, 220), 200, 340, fill=OL, width=8)

def dog(d, s):
    c = (180, 120, 70, 255)
    E(d, (180, 380, 640, 620), c, 14)
    for x in (230, 330, 470, 570): R(d, (x, 560, x + 60, 780), c, 12, 20)
    E(d, (560, 220, 820, 460), c, 14)
    P(d, [(590, 250), (560, 120), (660, 220)], (120, 80, 40, 255), 12)
    E(d, (720, 290, 760, 330), OL, 0); E(d, (790, 360, 840, 400), OL, 0)
    P(d, [(690, 420), (800, 420), (760, 470)], (255, 255, 255, 255), 8)
    d.line([(190, 440), (80, 330)], fill=OL, width=24)
    for y in (300, 380, 460): d.line([(860, y), (900, y - 20)], fill=OL, width=8)

def oldcar(d, s):
    for (x, y, r) in ((90, 520, 110), (190, 430, 90), (110, 650, 90)): E(d, (x - r, y - r, x + r, y + r), (200, 180, 150, 230), 10)
    R(d, (260, 430, 760, 620), (40, 70, 140, 255), 14, 20)
    R(d, (320, 300, 560, 440), (40, 70, 140, 255), 14, 10)
    d.line([(340, 300), (760, 300)], fill=OL, width=14); d.line([(740, 300), (740, 430)], fill=OL, width=12)
    E(d, (380, 250, 460, 330), (240, 210, 170, 255), 10)
    for cx in (360, 680):
        E(d, (cx - 100, 540, cx + 100, 740), (30, 30, 30, 255), 14); E(d, (cx - 60, 580, cx + 60, 700), (220, 190, 120, 255), 10)
        for a in range(0, 360, 45): d.line([(cx, 640), (cx + 60 * math.cos(math.radians(a)), 640 + 60 * math.sin(math.radians(a)))], fill=OL, width=6)
    E(d, (760, 460, 820, 520), (255, 230, 120, 255), 10)

def well(d, s):
    R(d, (220, 500, 680, 800), (185, 174, 156, 255), 14, 10)
    for y in (580, 660, 740): d.line([(226, y), (674, y)], fill=OL, width=8)
    E(d, (220, 460, 680, 540), (40, 80, 140, 255), 14)
    for x in (250, 620): R(d, (x, 220, x + 30, 500), (110, 70, 34, 255), 12)
    P(d, [(180, 240), (450, 100), (720, 240)], (192, 57, 43, 255))
    d.line([(450, 260), (450, 420)], fill=OL, width=8); R(d, (410, 400, 490, 470), (150, 96, 50, 255), 10)

def medal(d, s):
    P(d, [(300, 80), (420, 80), (480, 420), (380, 420)], (60, 110, 210, 255))
    P(d, [(600, 80), (480, 80), (420, 420), (520, 420)], (222, 50, 50, 255))
    E(d, (250, 380, 650, 780), (240, 190, 40, 255), 16)
    E(d, (320, 450, 580, 710), (255, 214, 60, 255), 10)
    T(d, (450, 580), "1", 180, fill=(255, 255, 255), stroke=8)

def sleep(d, s):
    E(d, (80, 560, 820, 760), (90, 160, 80, 255), 14)
    E(d, (170, 470, 270, 570), (255, 255, 255, 255), 14)
    d.line([(270, 540), (560, 560)], fill=OL, width=28); d.line([(560, 560), (720, 540)], fill=OL, width=28)
    d.line([(380, 545), (440, 470)], fill=OL, width=24)
    for i, (x, y, z) in enumerate(((330, 380, 90), (450, 260, 120), (600, 130, 150))): T(d, (x, y), "Z", z, fill=(255, 255, 255), stroke=10)

def dice(d, s):
    for (x0, y0, n) in ((180, 300, 3), (470, 360, 5)):
        R(d, (x0, y0, x0 + 260, y0 + 260), (255, 255, 255, 255), 14, 40)
        pts = {3: [(.25, .25), (.5, .5), (.75, .75)], 5: [(.25, .25), (.75, .25), (.5, .5), (.25, .75), (.75, .75)]}[n]
        for (u, v) in pts: E(d, (x0 + u * 260 - 24, y0 + v * 260 - 24, x0 + u * 260 + 24, y0 + v * 260 + 24), OL, 0)
    T(d, (450, 760), "$0", 120, fill=(255, 214, 0), stroke=10)

def p34(d, s, air=False):
    blue, wh = (30, 70, 160, 255), (242, 242, 242, 255)
    P(d, [(60, 520), (300, 470), (700, 450), (700, 590), (300, 590), (60, 570)], blue)
    R(d, (360, 430, 680, 600), blue, 14, 30)
    R(d, (30, 560, 200, 600), wh, 12)
    R(d, (700, 380, 820, 420), wh, 12); d.line([(760, 420), (760, 470)], fill=OL, width=14)
    E(d, (460, 380, 560, 470), (240, 200, 40, 255), 12)
    E(d, (330, 470, 380, 520), (180, 220, 250, 255), 8)
    for x in (130, 270):
        E(d, (x - 60, 540, x + 60, 660), (34, 34, 34, 255), 14); E(d, (x - 22, 578, x + 22, 622), (120, 120, 120, 255), 8)
    E(d, (630 - 105, 490, 630 + 105, 700), (34, 34, 34, 255), 14); E(d, (630 - 40, 555, 630 + 40, 635), (120, 120, 120, 255), 8)
    T(d, (520, 520), "6", 60, fill=(255, 255, 255), stroke=6)
    if air:
        for y, l in ((300, 600), (370, 700), (230, 500)):
            d.arc((60, y - 40, 60 + l, y + 120), 200, 330, fill=(70, 150, 220, 255), width=14)

def tyre(d, s):
    E(d, (60, 220, 520, 680), (34, 34, 34, 255), 16); E(d, (180, 340, 400, 560), (150, 150, 150, 255), 12)
    for (cx, cy) in ((680, 380), (680, 620)):
        E(d, (cx - 110, cy - 110, cx + 110, cy + 110), (34, 34, 34, 255), 14); E(d, (cx - 50, cy - 50, cx + 50, cy + 50), (150, 150, 150, 255), 10)
    T(d, (290, 780), "NORMAL", 60, stroke=8); T(d, (680, 790), '10"', 80, fill=(255, 214, 0), stroke=8)

def porthole(d, s):
    R(d, (100, 250, 800, 650), (30, 70, 160, 255), 16, 60)
    E(d, (280, 300, 620, 600), (200, 200, 200, 255), 18)
    E(d, (320, 340, 580, 560), (170, 210, 240, 255), 12)
    for (x, y, r) in ((380, 400, 40), (500, 470, 55), (420, 510, 30), (540, 390, 28)): E(d, (x - r, y - r, x + r, y + r), (120, 90, 60, 255), 0)

ICONS = dict(flee=lambda d, s: runner(d, s, False), bucket=bucket, castle=castle, swords=swords, flag=flag, book=book, fan=fan, f1=f1, wave=wave, pancakes=pancakes, tank=tank, leak=leak, paint=paint, clipboard=clipboard,
             calendar=calendar, boom=boom, runner=runner, rails=rails, harbor=harbor, gavel=gavel,
             carA=lambda d, s: car(d, s, "A"), carB=lambda d, s: car(d, s, "B"), drop=drop, alu=alu,
             scale=scale, engine=engine, wind=wind, trophy=trophy, seats=seats, tag=tag,
             thermo=thermo, poison=poison, apple=apple, dog=dog, oldcar=oldcar, well=well, medal=medal, sleep=sleep, dice=dice,
             p34=p34, p34air=lambda d, s: p34(d, s, True), tyre=tyre, porthole=porthole)

FIT = {'p34', 'p34air', 'oldcar', 'tyre', 'porthole', 'dog', 'sleep', 'dice'}

def icon(name, **kw):
    im = canvas(900); d = ImageDraw.Draw(im)
    if name == "calendar": calendar(d, 900, kw.get("cal1", "15"), kw.get("cal2", "ENE"))
    else: ICONS[name](d, 900)
    if name in FIT:  # dibujos alargados: recortar y ampliar para llenar el lienzo
        bb = im.getbbox(); c = im.crop(bb); k = 860 / max(c.width, c.height)
        c = c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS)
        im = canvas(900); im.paste(c, ((900 - c.width) // 2, (900 - c.height) // 2), c)
    return im
