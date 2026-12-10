"""Shared body setups and helpers used by the exercise files."""
import math
import numpy as np
from core import *

BACK = -EX * 0 + EX          # helper constants
FACE = -EX                   # standing lifters face -x (toward the camera's left, slightly toward it)

def tp(t, a, b, c, s):
    """Point in the torso frame: a along the spine from the top, b along the chest direction, c to side s."""
    return t.top + t.u * a + t.f * b + t.L * s * c

def ease(t):
    return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ lying face up on a bench
BENCH_TOP = 0.44

def supine(angle=0.0, decline=False):
    """Torso lying on a bench; angle > 0 raises the head end (incline), < 0 lowers it (decline)."""
    a = deg(angle)
    hip = V(0.22, BENCH_TOP, 0)
    u = V(-math.cos(a), math.sin(a), 0)
    f = V(math.sin(a), math.cos(a), 0)
    pelvis = hip + f * 0.06
    return Torso(pelvis, u, f)

def supine_legs(t, decline=False):
    legs = {}
    for s in (1, -1):
        if decline:
            ankle, pole = V(0.80, 0.36, 0.11 * s), V(0, 1, 0.2 * s)
            k, a, toe = leg_ik(t, ankle, pole, foot_dir=V(0.3, 0.9, 0))
        else:
            ankle = V(0.70, 0.07, 0.30 * s)
            k, a, toe = leg_ik(t, ankle, V(0.4, 1, 0.6 * s), foot_dir=V(1, -0.25, 0.15 * s))
        legs[s] = (k, a, toe)
    return legs

def bench_for(angle=0.0, name="bench", slot=30):
    """Flat, incline or decline bench matching supine(angle)."""
    if abs(angle) < 0.1:
        return bench(name, -0.62, 0.58, BENCH_TOP, slot)
    E = {}
    E.update(bench(name + "Back", -0.62, 0.22, BENCH_TOP, slot, angle=angle, pivot_x=0.22, legs=False))
    E.update(bench(name + "Seat", 0.22, 0.62, BENCH_TOP, slot - 0.5, legs=False))
    top_head = V(-0.62 + 0.17, 0, 0)
    E[name + "Post0"] = stroke([V(-0.30, 0.02, 0), V(-0.30, BENCH_TOP - 0.08 + 0.52 * math.tan(deg(angle)), 0)], 0.045, "frame", slot - 1)
    E[name + "Post1"] = stroke([V(0.45, 0.02, 0), V(0.45, BENCH_TOP - 0.08, 0)], 0.045, "frame", slot - 1)
    E[name + "Foot0"] = stroke([V(-0.30, 0.02, -0.22), V(-0.30, 0.02, 0.22)], 0.045, "frame", slot - 1)
    E[name + "Foot1"] = stroke([V(0.45, 0.02, -0.22), V(0.45, 0.02, 0.22)], 0.045, "frame", slot - 1)
    if angle < 0:
        E[name + "Roller"] = cyl(V(0.80, 0.42, -0.14), V(0.80, 0.42, 0.14), 0.045, "padSide", "padTop", slot + 1)
        E[name + "RollerPost"] = stroke([V(0.70, 0.02, 0), V(0.80, 0.42, 0)], 0.045, "frame", slot - 1)
    return E

def lying_floor(pelvis_x=0.15, f=EY, u=-EX):
    """Lying on the floor face up."""
    return Torso(V(pelvis_x, 0.06, 0), u, f)

# ------------------------------------------------------------------ standing
def stand_legs(t, stance=0.15, stagger=0.0, knee_out=0.25, heel_lift=0.0, toe_x=None, ankles=None):
    """Feet planted on the floor; knees solved by IK (pole forward and a little out)."""
    legs = {}
    fwd = nrm(V(t.f[0], 0, t.f[2])) if abs(t.f[1]) < 0.9 else FACE
    side = nrm(np.cross(EY, fwd))
    sgn = 1 if depth(side) >= depth(V(0, 0, 0)) else -1
    for s in (1, -1):
        base = V(t.pelvis[0], 0, t.pelvis[2]) if ankles is None else None
        if ankles is not None:
            ank = ankles[s]
        else:
            ank = base + side * sgn * s * stance + fwd * (stagger * s) + EY * (0.08 + heel_lift)
        toe = V(ank[0], 0.025, ank[2]) + fwd * (FOOT - heel_lift * 0.5) if heel_lift else V(ank[0], 0.025, ank[2]) + fwd * FOOT
        if heel_lift:
            toe = ank + nrm(V(toe[0] - ank[0], 0.025 - ank[1], toe[2] - ank[2])) * FOOT
        pole = fwd + side * sgn * s * knee_out
        k, a, _ = leg_ik(t, ank, pole)
        legs[s] = (k, ank, toe)
    return legs

def standing(height=0.95, pitch=0.0, facing=FACE, x=0.0, z=0.0, head_tilt=0.0, twist=0.0):
    return torso_pitch(V(x, height, z), facing, pitch, head_tilt=head_tilt, twist=twist)

def hip_height_for(pitch, hinge_back=0.0):
    return 0.95

# ------------------------------------------------------------------ sitting
SEAT_Y = 0.46

def seated(pitch=-8.0, x=0.12, seat_y=SEAT_Y, head_tilt=0.0):
    """Sitting upright facing -x; pitch < 0 leans back against a pad."""
    return torso_pitch(V(x, seat_y + 0.06, 0), FACE, pitch, head_tilt=head_tilt)

def seated_legs(t, foot_x=-0.38, stance=0.18, foot_y=0.08):
    legs = {}
    for s in (1, -1):
        ank = V(foot_x, foot_y, s * stance)
        k, a, toe = leg_ik(t, ank, V(0, 1, 0.3 * s) + FACE * 0.5, foot_dir=FACE)
        legs[s] = (k, a, toe)
    return legs

def seat_box(name="seat", x=0.12, y=SEAT_Y, slot=30, length=0.42, width=0.2, post=True):
    E = {name: box(V(x + 0.02, y - 0.04, 0), [EX, EY, EZ], [length / 2, 0.04, width], slot)}
    if post:
        E[name + "Post"] = stroke([V(x + 0.05, 0.02, 0), V(x + 0.05, y - 0.08, 0)], 0.05, "frame", slot - 1)
        E[name + "Foot"] = stroke([V(x + 0.05 - 0.25, 0.02, 0), V(x + 0.05 + 0.25, 0.02, 0)], 0.05, "frame", slot - 1)
    return E

def back_pad(name="backPad", x=0.24, y0=SEAT_Y, h=0.62, lean=8.0, slot=29):
    a = deg(lean)
    up = V(math.sin(a), math.cos(a), 0)
    c = V(x, y0, 0) + up * (h / 2) + V(0.05, 0, 0)
    ax = np.cross(up, EZ)
    return {name: box(c, [ax, up, EZ], [0.04, h / 2, 0.2], slot, top="padSide", side="padSide")}

# ------------------------------------------------------------------ prone plank (push-up family)
def plank(top, toe, s_lat=0.12, f=DOWN):
    """Straight body from the spine top to the toes."""
    top = np.asarray(top, float)
    toe = np.asarray(toe, float)
    line = nrm(toe - top)
    pelvis = top + line * SPINE
    t = Torso(pelvis, -line, f)
    legs = {}
    for s in (1, -1):
        lat = t.L * s
        knee = pelvis + line * TH + lat * s_lat * 0.5
        ank = pelvis + line * (TH + SH) + lat * s_lat
        toe_p = ank + nrm(line * 0.35 + DOWN) * FOOT
        legs[s] = (knee, ank, toe_p)
    return t, legs

# ------------------------------------------------------------------ registry
REG = {}

def ex(slug, kind):
    def deco(fn):
        REG[slug] = (fn, kind)
        return fn
    return deco

def scene(t, arms, legs, breath, extra=None, **kw):
    E = stickman(t, arms, legs, breath, **kw)
    if extra:
        E.update(extra)
    pts = [t.pelvis, t.top] + [a[1] for a in arms.values()] + [l[1] for l in legs.values()] + [l[2] for l in legs.values()]
    for e in (extra or {}).values():
        if e["type"] in ("stroke", "poly"):
            pts += e["pts"]
        elif e["type"] in ("ball", "disc", "box"):
            pts.append(e["c"])
        elif e["type"] == "cyl":
            pts += [e["a"], e["b"]]
    if "shadow" not in E:
        E.update(floor_shadow([p for p in pts if p[1] < 2.6]))
    return E
