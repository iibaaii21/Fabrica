"""Builds the Midnight Toys world as Rojo .model.json files plus a preview JSON.

Every route platform is checked against what a default Roblox character can jump
(WalkSpeed 16, JumpPower 50: ~6.4 studs up, ~8 studs across on flat ground).
"""
import json
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "src", "world")
random.seed(7)

I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
ROTZ90 = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]


def C(r, g, b):
    return [round(r / 255, 4), round(g / 255, 4), round(b / 255, 4)]


def roty(deg):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return [[c, 0, s], [0, 1, 0], [-s, 0, c]]


def mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]


def look_along(d):
    n = math.sqrt(sum(v * v for v in d))
    z = [v / n for v in d]
    up = [0, 1, 0]
    x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]]
    xn = math.sqrt(sum(v * v for v in x))
    x = [v / xn for v in x]
    y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]
    return [[x[i], y[i], z[i]] for i in range(3)]


rooms = {}
order = []
cur = None
ROUTE = []
LIGHTS = []


def room(name):
    global cur
    cur = name
    rooms[name] = []
    order.append(name)


def light(kind, color, rng, bright, face=None, shadows=True):
    props = {"Color": color, "Range": rng, "Brightness": bright, "Shadows": shadows}
    if face:
        props["Face"] = face
        props["Angle"] = 70
    return {"name": kind, "className": kind, "properties": props}


def part(name, size, pos, color, mat="SmoothPlastic", rot=None, shape=None, cc=True, tr=0,
         attrs=None, kids=None, cls="Part", extra=None):
    props = {
        "Anchored": True,
        "Size": [round(v, 3) for v in size],
        "CFrame": {"CFrame": {"position": [round(v, 3) for v in pos], "orientation": rot or I3}},
        "Color": color,
        "Material": mat,
        "TopSurface": "Smooth",
        "BottomSurface": "Smooth",
    }
    if shape:
        props["Shape"] = shape
    if not cc:
        props["CanCollide"] = False
        props["CastShadow"] = False if tr > 0.3 else True
    if tr:
        props["Transparency"] = tr
    if extra:
        props.update(extra)
    d = {"name": name, "className": cls, "properties": props}
    if attrs:
        d["attributes"] = attrs
    if kids:
        d["children"] = kids
        for k in kids:
            if k["className"] in ("PointLight", "SpotLight", "SurfaceLight"):
                LIGHTS.append((pos, k["properties"]))
    rooms[cur].append(d)
    return d


def bx(name, x0, x1, y0, y1, z0, z1, color, mat="SmoothPlastic", route=None, **kw):
    p = part(name, (x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), color, mat, **kw)
    if route is not None:
        ROUTE.append(dict(n=name, x0=x0, x1=x1, z0=z0, z1=z1, top=y1, flag=route))
        glow_box(x0, x1, y1, z0, z1, kw.get("attrs"))
    return p


GLOW = C(70, 235, 255)
MOVE_KEYS = ("MoveAxis", "MoveAmp", "MoveSpeed", "MovePhase")


def glow_box(x0, x1, top, z0, z1, attrs):
    a = {k: v for k, v in (attrs or {}).items() if k in MOVE_KEYS} or None
    t = 0.4
    bx_raw("Glow", x0 - t, x1 + t, top - t, top + 0.05, z0 - t, z0, GLOW, a)
    bx_raw("Glow", x0 - t, x1 + t, top - t, top + 0.05, z1, z1 + t, GLOW, a)
    bx_raw("Glow", x0 - t, x0, top - t, top + 0.05, z0, z1, GLOW, a)
    bx_raw("Glow", x1, x1 + t, top - t, top + 0.05, z0, z1, GLOW, a)


def bx_raw(name, x0, x1, y0, y1, z0, z1, color, attrs):
    part(name, (x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), color, "Neon", cc=False, attrs=attrs)


def cyl(name, cx, cz, y0, y1, d, color, mat="SmoothPlastic", route=None, **kw):
    p = part(name, (y1 - y0, d, d), (cx, (y0 + y1) / 2, cz), color, mat, rot=ROTZ90, shape="Cylinder", **kw)
    if route is not None:
        r = d / 2 * 0.85
        ROUTE.append(dict(n=name, x0=cx - r, x1=cx + r, z0=cz - r, z1=cz + r, top=y1, flag=route))
        part("Glow", (0.45, d + 0.7, d + 0.7), (cx, y1 - 0.2, cz), GLOW, "Neon", rot=ROTZ90, shape="Cylinder", cc=False)
    return p


def ball(name, cx, cy, cz, d, color, mat="SmoothPlastic", **kw):
    return part(name, (d, d, d), (cx, cy, cz), color, mat, shape="Ball", **kw)


def beam(name, a, b, w, t, color, mat="Wood", **kw):
    """Walkable bar whose TOP surface runs from a to b."""
    d = [b[i] - a[i] for i in range(3)]
    ln = math.sqrt(sum(v * v for v in d))
    rot = look_along(d)
    up = [rot[0][1], rot[1][1], rot[2][1]]
    mid = [(a[i] + b[i]) / 2 - up[i] * t / 2 for i in range(3)]
    p = part(name, (w, t, ln), mid, color, mat, rot=rot, **kw)
    ROUTE.append(dict(n=name, flag="bridge", a=a, b=b))
    return p, rot, mid, ln


CPN = [0]


def checkpoint(x, top, z, title=None, d=8):
    CPN[0] += 1
    attrs = {"Checkpoint": CPN[0]}
    if title:
        attrs["Title"] = title
    cyl("Checkpoint%d" % CPN[0], x, z, top, top + 0.4, d, C(255, 214, 90), "Neon", cc=False, attrs=attrs,
        kids=[light("PointLight", C(255, 210, 120), 14, 1.2, shadows=False)])


def lava(z0, z1, msg):
    bx("Lava", -78, 78, 0, 0.8, z0, z1, C(255, 90, 10), "Neon", tr=0.08, attrs={"Kill": True, "Msg": msg})


def shell(z0, wall, floor, floor_mat, ceiling=True, front=False, door=True):
    bx("Floor", -80, 80, -2, 0, z0, z0 + 202, floor, floor_mat)
    bx("WallL", -80, -78, 0, 122, z0, z0 + 202, wall, "SmoothPlastic")
    bx("WallR", 78, 80, 0, 122, z0, z0 + 202, wall, "SmoothPlastic")
    for x in (-78, 78):
        bx("Skirting", min(x, x + (1 if x < 0 else -1)), max(x, x + (1 if x < 0 else -1)), 0, 5, z0, z0 + 200, C(235, 228, 215))
    if front:
        bx("WallF", -80, 80, 0, 122, z0, z0 + 2, wall, "SmoothPlastic")
    if door:
        bz = z0 + 200
        bx("WallB1", -80, -25, 0, 122, bz, bz + 2, wall, "SmoothPlastic")
        bx("WallB2", 25, 80, 0, 122, bz, bz + 2, wall, "SmoothPlastic")
        bx("WallB3", -25, 25, 100, 122, bz, bz + 2, wall, "SmoothPlastic")
        for x0, x1 in ((-28, -25), (25, 28)):
            bx("DoorFrame", x0, x1, 0, 102, bz - 1, bz + 3, C(235, 228, 215), "Wood")
        bx("DoorFrame", -28, 28, 100, 103, bz - 1, bz + 3, C(235, 228, 215), "Wood")
    if ceiling:
        bx("Ceiling", -80, 80, 120, 122, z0, z0 + 202, C(30, 32, 48))
    bx("DustZone", -76, 76, 10, 110, z0 + 4, z0 + 196, C(255, 255, 255), tr=1, cc=False,
       attrs={"Dust": True}, extra={"CanTouch": False, "CanQuery": False})


def book_stack(name, x0, x1, z0, z1, top, cols, route=None):
    y = 0
    i = 0
    while y < top - 0.01:
        h = min(top - y, random.choice([3.5, 4, 4.5, 5]))
        sh = random.uniform(-0.8, 0.8)
        bx(name + "Book", x0 + sh, x1 + sh, y, y + h, z0 - sh, z1 - sh, cols[i % len(cols)], "SmoothPlastic",
           route=route if y + h >= top - 0.01 else None)
        bx("Pages", x0 + sh + 0.3, x1 + sh - 0.3, y + 0.4, y + h - 0.4, z1 - sh, z1 - sh + 0.15, C(245, 238, 220), cc=False)
        y += h
        i += 1


def lego(name, x0, x1, top, z0, z1, color, route="jump"):
    bx(name, x0, x1, 0, top, z0, z1, color, "SmoothPlastic", route=route)
    w, d = x1 - x0, z1 - z0
    for ix in (0.25, 0.75):
        for iz in (0.25, 0.75):
            cyl("Stud", x0 + w * ix, z0 + d * iz, top, top + 0.8, min(w, d) * 0.3, color, cc=False)


# ---------------------------------------------------------------- BEDROOM
room("1_Bedroom")
Z = 0
shell(Z, C(52, 62, 120), C(120, 82, 55), "WoodPlanks", front=True)
lava(Z + 2, Z + 200, "The floor is lava!")
# window with moonlight
bx("Window", -78, -77.4, 48, 96, Z + 60, Z + 120, C(170, 195, 255), "Neon", tr=0.35, cc=False,
   kids=[light("SpotLight", C(150, 175, 255), 70, 2.2, face="Right")])
for zz in (Z + 60, Z + 89, Z + 118):
    bx("WindowBar", -77.6, -76.8, 48, 96, zz, zz + 2, C(235, 228, 215), "Wood")
bx("WindowBar", -77.6, -76.8, 71, 73, Z + 60, Z + 120, C(235, 228, 215), "Wood")
bx("Curtain", -77, -75, 30, 100, Z + 48, Z + 60, C(110, 70, 160), "Fabric")
bx("Curtain", -77, -75, 30, 100, Z + 120, Z + 132, C(110, 70, 160), "Fabric")
# stars on the walls (glow stickers)
for i in range(26):
    sx = random.uniform(-70, 70)
    sz = random.uniform(Z + 8, Z + 196)
    bx("Star", sx - 1.2, sx + 1.2, 119.4, 119.9, sz - 1.2, sz + 1.2, C(200, 255, 170), "Neon", cc=False, tr=0.1)
# toy box (spawn)
bx("ToyBox", -70, -40, 0, 24, Z + 10, Z + 40, C(200, 60, 60), "Wood", route="start", attrs={"Hint": "Follow the glowing edges!"})
bx("ToyBoxStripe", -70.3, -39.7, 10, 13, Z + 9.7, Z + 40.3, C(255, 210, 60), "Wood", cc=False)
bx("Spawn", -60, -50, 24, 25, Z + 20, Z + 30, C(255, 240, 200), "SmoothPlastic", cls="SpawnLocation",
   attrs={"Checkpoint": 0}, extra={"Neutral": True, "Duration": 0})
ball("ToyBall", -45, 29, Z + 15, 10, C(70, 160, 255), "Plastic")
bx("ToyBlock", -69, -63, 24, 30, Z + 33, Z + 39, C(255, 220, 60), "Wood")
# lego climb
lego("Lego1", -60, -50, 26, Z + 44, Z + 52, C(230, 50, 50))
lego("Lego2", -56, -46, 28, Z + 57, Z + 65, C(255, 205, 40))
lego("Lego3", -50, -40, 27, Z + 70, Z + 78, C(40, 120, 230))
lego("Lego4", -44, -34, 29, Z + 83, Z + 91, C(60, 190, 80))
lego("Lego5", -35, -25, 31, Z + 95, Z + 103, C(230, 50, 50))
book_stack("Stack1", -23, -11, Z + 94, Z + 106, 34, [C(200, 70, 60), C(60, 110, 180), C(240, 190, 60)], route="jump")
book_stack("Stack2", -8, 4, Z + 94, Z + 106, 37, [C(90, 160, 90), C(160, 80, 160), C(230, 120, 50)], route="jump")
checkpoint(-2, 37, Z + 100)
# bed
bx("BedBase", 7, 76, 0, 28, Z + 60, Z + 170, C(150, 100, 60), "Wood")
bx("Mattress", 8, 75, 28, 38, Z + 61, Z + 169, C(235, 235, 245), "Fabric")
bx("Blanket", 7.5, 75.5, 38, 40, Z + 61, Z + 140, C(80, 110, 200), "Fabric", route="walk")
bx("BlanketFold", 7.5, 75.5, 40, 40.8, Z + 136, Z + 140, C(240, 240, 250), "Fabric")
bx("Headboard", 6, 77, 0, 52, Z + 168, Z + 172, C(130, 85, 50), "Wood")
for i, cx in enumerate((22, 58)):
    bx("ToyCar%d" % i, cx - 5, cx + 5, 40, 44, Z + 85 + i * 30, Z + 93 + i * 30, C(230, 40, 40) if i == 0 else C(40, 200, 120),
       "SmoothPlastic", attrs={"Kill": True, "Msg": "Run over by a toy car!", "MoveAxis": "X", "MoveAmp": 22,
                               "MoveSpeed": 0.9 + i * 0.2, "MovePhase": i * 1.7})
bx("AbcBlock", 66, 74, 40, 44, Z + 132, Z + 140, C(250, 200, 70), "Wood", route="jump")
bx("Pillow", 20, 68, 38, 47, Z + 143, Z + 166, C(250, 250, 255), "Fabric", route="bounce",
   attrs={"Bounce": 98, "Hint": "BOUNCE! ⬆"})
ball("TeddyBody", 16, 46, Z + 155, 12, C(170, 110, 60), "Fabric")
ball("TeddyHead", 16, 55, Z + 155, 9, C(170, 110, 60), "Fabric")
ball("TeddyEarL", 16, 59.5, Z + 151.5, 3.5, C(140, 85, 45), "Fabric")
ball("TeddyEarR", 16, 59.5, Z + 158.5, 3.5, C(140, 85, 45), "Fabric")
# nightstand + lamp
bx("Nightstand", -10, 4, 0, 34, Z + 150, Z + 168, C(150, 100, 60), "Wood")
cyl("LampBase", -3, Z + 159, 34, 50, 2, C(230, 230, 230))
cyl("LampShade", -3, Z + 159, 48, 58, 11, C(255, 200, 120), "Neon", tr=0.2, cc=False,
    kids=[light("PointLight", C(255, 180, 100), 50, 2.5)])
# wall shelves
bx("ShelfA", 56, 78, 64, 66, Z + 172, Z + 198, C(180, 130, 80), "Wood", route="walk")
bx("ShelfB", 20, 56, 64, 66, Z + 190, Z + 198, C(180, 130, 80), "Wood", route="walk")
checkpoint(67, 66, Z + 185)
bx("Dice", 40, 43, 66, 69, Z + 192, Z + 195, C(250, 250, 250), "SmoothPlastic")
bx("Robot", 72, 77, 66, 76, Z + 176, Z + 181, C(160, 170, 190), "Metal")
bx("RobotEye", 71.8, 72.2, 73, 74, Z + 177, Z + 180, C(80, 255, 255), "Neon", cc=False)
beam("RulerBridge", (22, 66, 195), (3, 64, 209), 4.5, 1.2, C(250, 215, 70))
# wardrobe + rug decor
bx("Wardrobe", 40, 78, 0, 100, Z + 4, Z + 30, C(140, 95, 60), "Wood")
bx("Rug", -40, 0, 0.05, 0.3, Z + 120, Z + 170, C(200, 80, 120), "Fabric", cc=False)
bx("Poster", -77.5, -77.2, 60, 85, Z + 150, Z + 170, C(255, 120, 80), "SmoothPlastic", cc=False)

# ---------------------------------------------------------------- BATHROOM
room("2_Bathroom")
Z = 202
shell(Z, C(140, 200, 200), C(235, 238, 242), "Marble")
lava(Z, Z + 200, "The floor is lava!")
bx("GlassShelf", -15, 15, 62, 64, Z + 2, Z + 14, C(200, 230, 255), "Glass", tr=0.3, route="walk")
checkpoint(0, 64, Z + 8, "BATHROOM")
cyl("Cup", 11, Z + 6, 64, 72, 5, C(120, 200, 255), "Glass", tr=0.2)
bx("TowelBar", -44, -18, 57, 58.5, Z + 2, Z + 6, C(200, 200, 210), "Metal")
bx("Towel", -42, -20, 36, 59.5, Z + 2, Z + 8, C(255, 140, 170), "Fabric", route="walk")
bx("Cabinet", -78, -44, 0, 52, Z + 10, Z + 88, C(240, 240, 245), "Wood")
bx("Counter", -78, -44, 52, 55, Z + 10, Z + 88, C(230, 230, 235), "Marble", route="walk")
bx("SinkWater", -70, -54, 55, 55.6, Z + 38, Z + 60, C(90, 180, 255), "Neon", tr=0.3, attrs={"Kill": True, "Msg": "Splash! Into the sink!"})
cyl("Faucet", -74, Z + 49, 55, 66, 2.5, C(200, 200, 210), "Metal")
bx("FaucetArm", -74, -66, 64, 66, Z + 48, Z + 50, C(200, 200, 210), "Metal")
bx("Mirror", -77.8, -77.5, 62, 100, Z + 20, Z + 78, C(200, 220, 240), "Glass", cc=False, extra={"Reflectance": 0.5})
bx("Pipe", -78, -40, 108, 111, Z + 66, Z + 69, C(150, 150, 160), "Metal")
bx("Pipe", -78, -40, 108, 111, Z + 77, Z + 80, C(150, 150, 160), "Metal")
for i, zz in enumerate((Z + 67.5, Z + 78.5)):
    bx("Leak%d" % i, -52, -51, 107, 108, zz - 0.5, zz + 0.5, C(90, 180, 255), "Neon", cc=False,
       attrs={"Drip": True, "DripEvery": 1.5 + i * 0.4, "DripTo": 55})
bx("Soap", -58, -50, 55, 57.5, Z + 82, Z + 87, C(255, 220, 240), "SmoothPlastic", attrs={"Slippery": True})
bx("ToiletBowl", -70, -48, 0, 44, Z + 93, Z + 133, C(245, 245, 250), "SmoothPlastic")
bx("ToiletLid", -70, -48, 44, 46, Z + 93, Z + 133, C(245, 245, 250), "SmoothPlastic", route="walk")
bx("ToiletTank", -78, -70, 0, 66, Z + 95, Z + 131, C(245, 245, 250), "SmoothPlastic")
checkpoint(-59, 46, Z + 113)
bx("Basket", -44, -28, 0, 44, Z + 116, Z + 136, C(190, 150, 90), "Fabric", route="jump")
bx("Sock", -36, -30, 44, 46, Z + 118, Z + 122, C(240, 90, 90), "Fabric", cc=False)
bx("Stool", -24, -14, 0, 42, Z + 120, Z + 132, C(120, 200, 160), "SmoothPlastic", route="jump")
# bathtub
TB = dict(x0=-6, x1=76, z0=Z + 98, z1=Z + 198)
bx("TubBody", -10, 76, 0, 22, Z + 98, Z + 198, C(250, 250, 255), "SmoothPlastic")
bx("TubRimL", -10, -5, 22, 40, Z + 98, Z + 198, C(250, 250, 255), route="walk", attrs={"Hint": "Ride the ducks →"})
bx("TubWater", -5, 70, 22, 30.8, Z + 103, Z + 193, C(110, 190, 255), "Neon", tr=0.35,
   attrs={"Kill": True, "Msg": "Too deep! Toys can't swim!"})
xs = [-1 + 4.5]
for i in range(5):
    x0 = -0.5 + i * 14.5
    zc = Z + 148
    mv = {"MoveAxis": "Z", "MoveAmp": 9, "MoveSpeed": 1.0, "MovePhase": i * 0.9}
    bx("Duck%d" % i, x0, x0 + 10, 26, 37, zc - 5, zc + 5, C(255, 220, 40), "SmoothPlastic", route="move", attrs=mv)
    ball("DuckHead%d" % i, x0 + 5, 40, zc + 3.5, 6, C(255, 220, 40), cc=False, attrs=mv)
    bx("DuckBeak%d" % i, x0 + 3.5, x0 + 6.5, 39, 40.5, zc + 6, zc + 8, C(255, 140, 30), cc=False, attrs=mv)
bx("TubRimR", 70, 76, 22, 40, Z + 98, Z + 198, C(250, 250, 255), route="walk")
checkpoint(73, 40, Z + 180, d=5.5)
bx("TubRimB", -10, 76, 22, 40, Z + 193, Z + 198, C(250, 250, 255), route="walk")
bx("TubRimF", -10, 76, 22, 40, Z + 98, Z + 103, C(250, 250, 255))
cyl("Shampoo1", 50, Z + 195.5, 40, 43, 5, C(240, 100, 160), route="jump")
cyl("Shampoo2", 43, Z + 195.5, 40, 46, 5, C(100, 180, 240), route="jump")
cyl("Shampoo3", 36, Z + 195.5, 40, 49, 5, C(130, 220, 120), route="jump")
for x, c in ((50, C(255, 255, 255)), (42, C(255, 255, 255)), (34, C(255, 255, 255))):
    pass
bx("Nightlight", 77, 77.6, 20, 26, Z + 150, Z + 156, C(120, 200, 255), "Neon", cc=False,
   kids=[light("PointLight", C(120, 190, 255), 45, 1.8)])
bx("Bathmat", -40, 0, 0.05, 0.3, Z + 140, Z + 170, C(255, 160, 190), "Fabric", cc=False)
CA, CB = (36, 49, Z + 195.5), (-37, 45, Z + 220)
p, rot, mid, ln = beam("CombBridge", CA, CB, 4, 1.2, C(60, 60, 70), "SmoothPlastic")
for i in range(1, 24):
    t = i / 24
    pt = [CA[j] + (CB[j] - CA[j]) * t for j in range(3)]
    part("CombTooth", (0.6, 3, 0.6), (pt[0], pt[1] - 2.7, pt[2]), C(60, 60, 70), rot=rot, cc=False)

# ---------------------------------------------------------------- KITCHEN
room("3_Kitchen")
Z = 404
shell(Z, C(235, 200, 120), C(240, 240, 240), "SmoothPlastic")
for ix in range(8):
    for iz in range(10):
        if (ix + iz) % 2 == 0:
            bx("Tile", -80 + ix * 20, -60 + ix * 20, -1.9, 0.02, Z + iz * 20, Z + iz * 20 + 20, C(40, 40, 50), cc=False)
lava(Z, Z + 200, "The floor is lava!")
bx("ChairSeat", -44, -30, 43, 45, Z + 16, Z + 30, C(200, 120, 60), "Wood", route="jump")
checkpoint(-37, 45, Z + 23, "KITCHEN", d=7)
bx("ChairBack", -44, -30, 45, 70, Z + 14, Z + 16, C(200, 120, 60), "Wood")
for lx, lz in ((-43, Z + 17), (-31, Z + 17), (-43, Z + 29), (-31, Z + 29)):
    bx("ChairLeg", lx - 1, lx + 1, 0, 43, lz - 1, lz + 1, C(170, 100, 50), "Wood")
bx("Cabinets", -78, -46, 0, 45, Z + 6, Z + 196, C(90, 140, 120), "Wood")
bx("CounterTop", -78, -46, 45, 48, Z + 6, Z + 196, C(70, 70, 78), "Granite", route="walk")
bx("CuttingBoard", -72, -52, 48, 48.6, Z + 14, Z + 34, C(200, 160, 100), "Wood", cc=False)
part("RollingPin", (26, 4.5, 4.5), (-62, 50.3, Z + 52), C(210, 170, 110), "Wood", shape="Cylinder",
     attrs={"Kill": True, "Msg": "Flattened by the rolling pin!", "MoveAxis": "Z", "MoveAmp": 11, "MoveSpeed": 1.1, "MovePhase": 0, "Hint": "Jump over it!"})
checkpoint(-62, 48, Z + 72)
bx("Stovetop", -78, -46, 48, 48.3, Z + 80, Z + 136, C(25, 25, 30), "Glass", cc=False, attrs={"Hint": "Wait until the fire is OFF!"})
k = 0
for bz in (Z + 92, Z + 122):
    for bxx in (-70, -54):
        cyl("Burner", bxx, bz, 47.8, 49.4, 12, C(60, 20, 20), "SmoothPlastic", cc=False,
            attrs={"Kill": True, "Msg": "Ouch! Hot stove!", "Toggle": True, "TogglePeriod": 3.2, "ToggleOn": 1.6,
                   "TogglePhase": k * 0.8})
        k += 1
bx("Butter", -72, -62, 48, 51.5, Z + 142, Z + 150, C(255, 235, 150), "SmoothPlastic", route="jump")
bx("Bread", -74, -58, 48, 55, Z + 152, Z + 160, C(210, 150, 80), "Sand", route="jump")
bx("Toaster", -74, -58, 48, 59, Z + 161, Z + 173, C(220, 70, 70), "Metal", route="bounce", attrs={"Bounce": 112, "Hint": "LAUNCH! ⬆"})
bx("ToastSlot", -71, -61, 59, 59.1, Z + 165, Z + 169, C(255, 150, 60), "Neon", cc=False)
bx("WallShelf", -78, -52, 86, 88, Z + 176, Z + 196, C(180, 130, 80), "Wood", route="walk")
checkpoint(-66, 88, Z + 186)
bx("SpiceRack", -52, -26, 86, 88, Z + 188, Z + 196, C(180, 130, 80), "Wood", route="walk")
for i, x in enumerate((-74, -58, -46, -38)):
    cyl("Jar", x, Z + 192 if x > -52 else Z + 179, 88, 91 if x > -52 else 98, 4 if x > -52 else 6,
        [C(250, 120, 60), C(120, 200, 90), C(250, 220, 90), C(200, 80, 160)][i], "Glass", tr=0.15)
beam("SpoonBridge", (-30, 88, Z + 192), (-2, 80, Z + 211), 4, 1.2, C(200, 150, 90))
# fridge
bx("Fridge", 40, 76, 0, 100, Z + 136, Z + 196, C(220, 225, 235), "Metal")
bx("FridgeInside", 39.5, 40, 6, 94, Z + 140, Z + 192, C(190, 230, 255), "Neon", cc=False,
   kids=[light("SpotLight", C(170, 220, 255), 60, 2.5, face="Left")])
part("FridgeDoor", (34, 94, 3), (24, 50, Z + 120), C(220, 225, 235), "Metal", rot=roty(-60))
bx("Table", -10, 30, 34, 37, Z + 60, Z + 110, C(170, 110, 60), "Wood")
for lx, lz in ((-8, Z + 62), (28, Z + 62), (-8, Z + 108), (28, Z + 108)):
    bx("TableLeg", lx - 1.5, lx + 1.5, 0, 34, lz - 1.5, lz + 1.5, C(150, 95, 50), "Wood")
ball("Apple", 4, 40, Z + 80, 6, C(220, 40, 40))
ball("Orange", 14, 40, Z + 88, 6, C(255, 150, 30))
bx("Clock", 77.4, 78, 80, 92, Z + 60, Z + 72, C(255, 255, 240), "Neon", cc=False)
bx("OvenLight", -46.2, -45.9, 10, 30, Z + 90, Z + 126, C(255, 120, 40), "Neon", cc=False,
   kids=[light("PointLight", C(255, 130, 50), 30, 1.5)])

# ---------------------------------------------------------------- LIVING ROOM
room("4_LivingRoom")
Z = 606
shell(Z, C(120, 45, 60), C(95, 60, 40), "WoodPlanks")
lava(Z, Z + 200, "The floor is lava!")
bx("Bookshelf", -22, 12, 0, 80, Z + 2, Z + 16, C(110, 70, 40), "Wood", route="walk")
checkpoint(-5, 80, Z + 9, "LIVING ROOM")
for row in range(5):
    x = -21
    while x < 11:
        w = random.uniform(1.5, 3.2)
        h = random.uniform(9, 14)
        bx("ShelfBook", x, x + w, row * 16 + 1, row * 16 + 1 + h, Z + 16, Z + 16.5,
           random.choice([C(200, 60, 60), C(60, 120, 200), C(240, 200, 60), C(80, 170, 100), C(160, 90, 170)]), cc=False)
        x += w + 0.3
bx("SideTable", -36, -24, 0, 60, Z + 18, Z + 30, C(80, 55, 40), "Wood")
book_stack("Games", -36, -24, Z + 18, Z + 30, 70, [C(230, 60, 60), C(60, 160, 230), C(250, 200, 50)], route="jump")
for i in range(2):
    pass
bx("SofaBase", -78, -38, 0, 20, Z + 34, Z + 124, C(70, 90, 160), "Fabric")
bx("SofaBack", -78, -68, 0, 50, Z + 34, Z + 124, C(70, 90, 160), "Fabric")
bx("ArmNear", -78, -38, 0, 40, Z + 34, Z + 42, C(60, 80, 150), "Fabric", route="walk")
bx("Cushions", -68, -40, 20, 30, Z + 42, Z + 116, C(90, 110, 180), "Fabric", route="walk")
bx("ArmFar", -78, -38, 0, 40, Z + 116, Z + 124, C(60, 80, 150), "Fabric")
bx("Cat", -64, -48, 30, 40, Z + 70, Z + 88, C(255, 160, 70), "Fabric", attrs={"Kill": True, "Msg": "You woke the cat!", "Hint": "Shh... don't touch the cat!"})
ball("CatHead", -56, 40, Z + 92, 9, C(255, 160, 70), "Fabric", attrs={"Kill": True, "Msg": "You woke the cat!"})
bx("CatTail", -56, -56 + 0.1, 31, 33, Z + 79, Z + 79, C(255, 140, 50), "Fabric")
rooms[cur].pop()
part("CatTail", (26, 2.2, 2.2), (-54, 31.8, Z + 66), C(240, 140, 50), "Fabric", cc=False,
     attrs={"Kill": True, "Msg": "You woke the cat!", "SpinSpeed": 1.4})
checkpoint(-54, 30, Z + 50, d=7)
bx("CoffeeTable", -36, 6, 22, 26, Z + 84, Z + 134, C(150, 100, 60), "Wood", route="jump")
for lx, lz in ((-34, Z + 86), (4, Z + 86), (-34, Z + 132), (4, Z + 132)):
    bx("TableLeg", lx - 1, lx + 1, 0, 22, lz - 1, lz + 1, C(120, 80, 50), "Wood")
checkpoint(-15, 26, Z + 110)
cyl("Mug", -6, Z + 96, 26, 33, 6, C(255, 255, 255), "SmoothPlastic")
bx("Remote", -26, -22, 26, 27, Z + 120, Z + 130, C(30, 30, 35))
bx("Magazine", -30, -18, 26, 26.4, Z + 92, Z + 102, C(230, 80, 120), cc=False)
cyl("Pouf", 16, Z + 141, 0, 24, 16, C(240, 180, 60), "Fabric", route="jump")
bx("Console", 26, 40, 0, 28, Z + 148, Z + 158, C(30, 30, 40), "SmoothPlastic", route="jump")
bx("ConsoleLight", 26, 40, 27, 27.2, Z + 157.8, Z + 158.1, C(60, 255, 120), "Neon", cc=False)
bx("Speaker", 42, 54, 0, 32, Z + 154, Z + 166, C(40, 40, 50), "SmoothPlastic", route="jump")
cyl("SpeakerCone", 48, Z + 166.2, 14, 14.3, 8, C(80, 80, 90), cc=False)
bx("TVCabinet", 20, 76, 0, 36, Z + 169, Z + 198, C(70, 50, 40), "Wood", route="walk")
checkpoint(40, 36, Z + 178)
bx("TV", 30, 72, 36, 68, Z + 192, Z + 196, C(20, 20, 25), "SmoothPlastic")
bx("TVScreen", 31.5, 70.5, 37.5, 66.5, Z + 191.8, Z + 192, C(90, 150, 255), "Neon", cc=False,
   attrs={"Flicker": True}, kids=[light("SpotLight", C(120, 170, 255), 70, 3, face="Front")])
bx("FloorLamp", 70, 74, 0, 90, Z + 30, Z + 34, C(60, 60, 60), "Metal")
cyl("FloorLampShade", 72, Z + 32, 86, 98, 14, C(255, 210, 150), "Neon", tr=0.2, cc=False,
    kids=[light("PointLight", C(255, 190, 120), 55, 2)])
bx("Rug", -30, 40, 0.05, 0.3, Z + 70, Z + 170, C(180, 140, 90), "Fabric", cc=False)
part("FanBlades", (60, 1, 6), (10, 108, Z + 100), C(120, 90, 60), "Wood", cc=False, attrs={"SpinSpeed": 0.6})
part("FanBlades", (6, 1, 60), (10, 108, Z + 100), C(120, 90, 60), "Wood", cc=False, attrs={"SpinSpeed": 0.6})
cyl("FanRod", 10, Z + 100, 108, 120, 2, C(80, 80, 80), "Metal")

# ---------------------------------------------------------------- GARDEN
room("5_Garden")
Z = 808
bx("Grass", -150, 150, -2, 0, Z, Z + 260, C(40, 90, 45), "Grass")
bx("Lava", -150, 150, 0, 0.8, Z + 2, Z + 260, C(255, 90, 10), "Neon", tr=0.08,
   attrs={"Kill": True, "Msg": "The floor is lava!"})
for i in range(40):
    x = -78 + i * 4
    bx("Fence", x, x + 3, 0, 30, Z + 240, Z + 241, C(220, 210, 190), "Wood")
bx("FenceRail", -80, 80, 20, 22, Z + 239, Z + 240, C(220, 210, 190), "Wood")
for side in (-1, 1):
    for i in range(30):
        z = Z + 2 + i * 8
        bx("Fence", side * 80 - 0.5, side * 80 + 0.5, 0, 30, z, z + 6, C(220, 210, 190), "Wood")
ball("Moon", -120, 260, Z + 520, 90, C(255, 245, 210), "Neon", cc=False,
     kids=[light("PointLight", C(200, 210, 255), 60, 0.5, shadows=False)])
cyl("Pot1", 13, Z + 7, 0, 34, 14, C(200, 100, 60), "Concrete", route="jump")
checkpoint(13, 34, Z + 7, "GARDEN", d=7)
for i in range(6):
    a = i * math.pi / 3
    ball("Flower", 13 + math.cos(a) * 6.2, 36, Z + 7 + math.sin(a) * 6.2, 2.4,
         random.choice([C(255, 90, 140), C(255, 220, 60), C(180, 120, 255)]), "Neon", cc=False)
cyl("Pot2", 6, Z + 21, 0, 37, 12, C(210, 120, 70), "Concrete", route="jump")
bx("HoseReel", -14, 0, 0, 34, Z + 26, Z + 40, C(60, 160, 80), "SmoothPlastic", route="jump")
bx("Wheelbarrow", -40, -18, 0, 30, Z + 38, Z + 68, C(220, 60, 50), "Metal", route="walk")
bx("Soil", -38, -20, 30, 30.5, Z + 40, Z + 66, C(80, 55, 35), "Ground", cc=False)
checkpoint(-29, 30, Z + 53)
cyl("Bucket", -29, Z + 82, 0, 30, 20, C(70, 140, 230), "SmoothPlastic", route="jump", attrs={"Hint": "Jump over the water!"})
cyl("SprinklerPost", -29, Z + 82, 30, 33, 2, C(150, 150, 160), "Metal")
part("SprinklerJet", (19, 1.6, 1.6), (-29, 31.9, Z + 82), C(150, 220, 255), "Neon", cc=False, tr=0.3,
     attrs={"Kill": True, "Msg": "Splashed by the sprinkler!", "SpinSpeed": 1.6})
bx("Bricks", -24, -14, 0, 33, Z + 93, Z + 101, C(170, 80, 60), "Brick", route="jump")
bx("Gnome", -12, -2, 0, 36, Z + 102, Z + 110, C(60, 110, 220), "SmoothPlastic", route="jump")
cyl("GnomeHat", -7, Z + 106, 36, 37, 9, C(220, 40, 40), cc=False)
ball("GnomeHatTip", -7, 39, Z + 106, 5, C(220, 40, 40), cc=False)
truss = {"name": "Ladder", "className": "TrussPart", "properties": {
    "Anchored": True, "Size": [2, 38, 2], "CFrame": {"CFrame": {"position": [1, 52, Z + 106], "orientation": I3}},
    "Color": C(150, 100, 60), "Material": "Wood"}, "attributes": {"Hint": "CLIMB! ⬆"}}
rooms[cur].append(truss)
ROUTE.append(dict(n="Ladder", flag="truss"))
cyl("TreeTrunk", 28, Z + 112, 0, 68, 14, C(100, 65, 40), "Wood")
bx("TreehouseFloor", 2, 50, 68, 70, Z + 90, Z + 134, C(170, 120, 70), "WoodPlanks", route="win")
bx("TreehouseWallB", 2, 50, 70, 90, Z + 132, Z + 134, C(200, 140, 80), "WoodPlanks")
bx("TreehouseWallR", 48, 50, 70, 90, Z + 90, Z + 134, C(200, 140, 80), "WoodPlanks")
part("Roof", (52, 2, 30), (26, 98, Z + 104), C(170, 60, 50), "Wood", rot=[[1, 0, 0], [0, 0.8, -0.6], [0, 0.6, 0.8]])
part("Roof", (52, 2, 30), (26, 98, Z + 120), C(170, 60, 50), "Wood", rot=[[1, 0, 0], [0, 0.8, 0.6], [0, -0.6, 0.8]])
bx("WinPad", 14, 40, 70, 70.6, Z + 100, Z + 126, C(255, 205, 40), "Neon", attrs={"Win": True, "Hint": "🏁 ESCAPE!"},
   kids=[light("PointLight", C(255, 220, 120), 40, 2.5)])
bx("Lantern", 47, 49, 84, 88, Z + 92, Z + 94, C(255, 200, 100), "Neon", cc=False,
   kids=[light("PointLight", C(255, 190, 110), 40, 2)])
ball("Leaves", 28, 128, Z + 112, 60, C(40, 100, 50), "Grass", cc=False, tr=0.05)
ball("Leaves", 0, 100, Z + 130, 40, C(45, 110, 55), "Grass", cc=False)
for i in range(7):
    x = random.uniform(-70, 70)
    z = random.uniform(Z + 140, Z + 230)
    ball("Bush", x, 6, z, random.uniform(12, 22), C(35, 85, 45), "Grass", cc=False, attrs={"Fireflies": True})
bx("Doghouse", 50, 76, 0, 22, Z + 40, Z + 66, C(160, 60, 50), "Wood")
bx("DoghouseDoor", 49.8, 50, 2, 14, Z + 48, Z + 58, C(20, 15, 15), cc=False)
for i, x in enumerate(range(-76, 80, 8)):
    ball("StringLight", x, 60 + 3 * math.sin(i), Z + 3, 1.6, [C(255, 90, 90), C(255, 220, 80), C(90, 200, 255), C(140, 255, 120)][i % 4],
         "Neon", cc=False, kids=[light("PointLight", C(255, 220, 160), 12, 0.6, shadows=False)] if i % 3 == 0 else None)


# ---------------------------------------------------------------- checks
def check():
    errs = []
    seq = [r for r in ROUTE]
    for a, b in zip(seq, seq[1:]):
        if a["flag"] in ("bridge", "truss") or b["flag"] in ("bridge", "truss"):
            continue
        gx = max(0, a["x0"] - b["x1"], b["x0"] - a["x1"])
        gz = max(0, a["z0"] - b["z1"], b["z0"] - a["z1"])
        g = math.hypot(gx, gz)
        dy = b["top"] - a["top"]
        ok = True
        if a["flag"] == "bounce":
            ok = dy <= 30 and g <= 8
        elif dy > 4.5:
            ok = False
        elif dy > 2:
            ok = g <= 3.5
        elif dy > 0:
            ok = g <= 5
        else:
            ok = g <= 6.2
        tag = "ok " if ok else "BAD"
        print("%s %-14s -> %-14s gap %5.1f  dy %+5.1f" % (tag, a["n"], b["n"], g, dy))
        if not ok:
            errs.append((a["n"], b["n"]))
    return errs


if __name__ == "__main__":
    errs = check()
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))
    total = 0
    prev = []
    for name in order:
        with open(os.path.join(OUT, name + ".model.json"), "w") as fh:
            json.dump({"className": "Model", "children": rooms[name]}, fh, separators=(",", ":"))
        total += len(rooms[name])
        prev += rooms[name]
    with open(os.path.join(ROOT, "tools", "preview.json"), "w") as fh:
        json.dump(prev, fh, separators=(",", ":"))
    print("parts:", total, "checkpoints:", CPN[0], "errors:", len(errs))
    sys.exit(1 if errs else 0)
