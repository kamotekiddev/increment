"""Increment exercise animation rig: 3D stickman + equipment -> fixed 3/4 camera -> Lottie JSON.

An exercise is a function scene(p) -> {name: entry}. p is how far the body has moved from the start
position (0) toward the turnaround (1). Every entry keeps its name, type and colour role over the rep;
only its geometry changes. The baker samples every frame, keeps only the keys that matter, and orders
layers by slot (then depth).
"""
import math
import numpy as np

FPS = 60
W, H = 320, 240
TOL = 0.25  # px: drop a key if linear interpolation reproduces it within this

# ------------------------------------------------------------------ palette (light is baked in)
LIGHT = dict(fig="#4A4A50", plate="#157A3B", plateFace="#23934F", steel="#8C9199", padTop="#D3D5D9",
             padSide="#B7BBC1", frame="#A3A8AF", cable="#6E737A", stack="#7D828A", shadow="#000000",
             floor="#E4E5E8")
DARK = dict(fig="#C4C4BF", plate="#4FB377", plateFace="#69C78F", steel="#8F959C", padTop="#3A3C40",
            padSide="#2B2D30", frame="#5E636A", cable="#9AA0A7", stack="#4A4E54", shadow="#000000",
            floor="#26282B")
SHADOW_OP = dict(light=7, dark=30)

# ------------------------------------------------------------------ camera
YAW, PITCH = math.radians(28), math.radians(24)
_ca, _sa, _cb, _sb = math.cos(YAW), math.sin(YAW), math.cos(PITCH), math.sin(PITCH)

def rot(p):
    x, y, z = p
    x1, z1 = x * _ca + z * _sa, -x * _sa + z * _ca
    return np.array([x1, y * _cb - z1 * _sb, z1 * _cb + y * _sb])  # screen x, screen up, depth

def proj(p):
    r = rot(p)
    return np.array([r[0], -r[1]])

def depth(p):
    return rot(p)[2]

def V(*a):
    return np.array(a, float)

def nrm(v):
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else v

EX, EY, EZ = np.eye(3)
DOWN = -EY

# ------------------------------------------------------------------ body
SPINE, HEAD_R, HEAD_GAP = 0.52, 0.10, 0.012
UA, FA = 0.30, 0.27
TH, SH, FOOT = 0.445, 0.445, 0.14
LIMB, SPINE_W, FIST = 0.055, 0.10, 0.07

def rotate(v, axis, ang):
    """Rodrigues rotation of v about unit axis by ang radians."""
    axis = nrm(axis)
    return v * math.cos(ang) + np.cross(axis, v) * math.sin(ang) + axis * np.dot(axis, v) * (1 - math.cos(ang))

def lerp(a, b, t):
    return a + (b - a) * t

def deg(x):
    return math.radians(x)

class Torso:
    """pelvis position, spine direction u (pelvis -> top), chest direction f."""
    def __init__(self, pelvis, u, f, head_tilt=0.0):
        self.pelvis = np.asarray(pelvis, float)
        self.u = nrm(np.asarray(u, float))
        f = np.asarray(f, float)
        self.f = nrm(f - np.dot(f, self.u) * self.u)
        L = np.cross(self.u, self.f)
        self.L = L if depth(L) - depth(V(0, 0, 0)) >= 0 else -L   # +1 side is always the near side
        self.top = self.pelvis + self.u * SPINE
        hd = nrm(self.u + self.f * head_tilt)
        self.head = self.top + hd * (HEAD_R + HEAD_GAP)

def torso_pitch(pelvis, facing, pitch, head_tilt=0.0, twist=0.0):
    """Standing-style torso: pitch 0 = upright, 90 = bent forward horizontal, -90 = lying on back.
    facing: horizontal unit vector the chest faces when upright. twist: rotation about the spine."""
    facing = nrm(np.asarray(facing, float))
    side = np.cross(EY, facing)
    u = rotate(EY, side, deg(pitch)) if pitch else EY.copy()
    f = rotate(facing, side, deg(pitch)) if pitch else facing.copy()
    if twist:
        f = rotate(f, u, deg(twist))
    return Torso(pelvis, u, f, head_tilt)

STRETCH_MAX = 1.10   # a limb may lengthen up to 6% so a hand or foot always meets its target

def two_bone(a, c, l1, l2, pole):
    """Two-bone IK that keeps contact: near full reach the segments lengthen slightly (up to
    STRETCH_MAX) instead of stopping short, and a little bend is always left so lockouts look soft."""
    d_vec = c - a
    d0 = np.linalg.norm(d_vec)
    reach = 0.992 * (l1 + l2)
    k = min(max(d0 / reach, 1.0), STRETCH_MAX)
    l1, l2 = l1 * k, l2 * k
    d = min(max(d0, abs(l1 - l2) + 1e-4), 0.992 * (l1 + l2))
    u = d_vec / d0
    a_ = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    h = math.sqrt(max(l1 * l1 - a_ * a_, 0))
    n = pole - np.dot(pole, u) * u
    n = nrm(n) if np.linalg.norm(n) > 1e-6 else nrm(np.cross(u, EZ))
    mid = a + u * a_ + n * h
    end = a + u * d
    return mid, end

def arm_fk(t, s, flex, abd=0.0, elbow=0.0, bend=None, hflex=None):
    """Shoulder flex (0 down along -u, 90 forward along f, 180 up along u), abduction toward side s,
    elbow flex toward `bend` (default: f). Returns (elbow, hand)."""
    d0 = -t.u * math.cos(deg(flex)) + t.f * math.sin(deg(flex))
    d = nrm(d0 * math.cos(deg(abd)) + s * t.L * math.sin(deg(abd)))
    e = t.top + d * UA
    b0 = t.f if bend is None else np.asarray(bend, float)
    b = b0 - np.dot(b0, d) * d
    if np.linalg.norm(b) < 1e-6:
        b = t.u - np.dot(t.u, d) * d
    b = nrm(b)
    fd = d * math.cos(deg(elbow)) + b * math.sin(deg(elbow))
    return e, e + fd * FA

def arm_ik(t, hand, pole):
    e, h = two_bone(t.top, np.asarray(hand, float), UA, FA, np.asarray(pole, float))
    return e, h

def leg_ik(t, ankle, pole, toe=None, foot_dir=None):
    k, a = two_bone(t.pelvis, np.asarray(ankle, float), TH, SH, np.asarray(pole, float))
    if toe is None:
        fd = nrm(np.asarray(foot_dir, float)) if foot_dir is not None else nrm(V(t.f[0], 0, t.f[2]) if abs(t.f[1]) < 0.95 else V(-1, 0, 0))
        toe = a + fd * FOOT
    return k, a, np.asarray(toe, float)

def leg_fk(t, s, flex, abd=0.0, knee=0.0, foot=None, spread=0.0):
    d0 = -t.u * math.cos(deg(flex)) + t.f * math.sin(deg(flex))
    d = nrm(d0 * math.cos(deg(abd)) + s * t.L * math.sin(deg(abd)))
    k = t.pelvis + d * TH
    b0 = -t.u - t.f
    b = b0 - np.dot(b0, d) * d
    if np.linalg.norm(b) < 1e-6:
        b = t.u - np.dot(t.u, d) * d
    b = nrm(b)
    sd = d * math.cos(deg(knee)) + b * math.sin(deg(knee))
    a = k + sd * SH
    if foot is None:
        fd = t.f - np.dot(t.f, sd) * sd
        fd = nrm(fd) if np.linalg.norm(fd) > 1e-6 else nrm(-b)
    else:
        fd = nrm(np.asarray(foot, float))
    return k, a, a + fd * FOOT

# ------------------------------------------------------------------ scene entries
def stroke(pts, w, role, slot):
    return dict(type="stroke", pts=[np.asarray(p, float) for p in pts], w=w, role=role, slot=slot)

def poly(pts, role, slot):
    return dict(type="poly", pts=[np.asarray(p, float) for p in pts], role=role, slot=slot)

def ball(c, r, role, slot):
    return dict(type="ball", c=np.asarray(c, float), r=r, role=role, slot=slot)

def disc(c, normal, r, role, slot, scale2=1.0):
    return dict(type="disc", c=np.asarray(c, float), n=nrm(np.asarray(normal, float)), r=r, r2=scale2, role=role, slot=slot)

def cyl(a, b, r, role, face, slot):
    return dict(type="cyl", a=np.asarray(a, float), b=np.asarray(b, float), r=r, role=role, face=face, slot=slot)

def box(center, axes, half, slot, top="padTop", side="padSide"):
    """axes: 3 unit vectors (columns of an orientation), half: half sizes along them.
    Face along +axes[1] uses `top`, others `side`."""
    return dict(type="box", c=np.asarray(center, float), ax=[nrm(np.asarray(a, float)) for a in axes],
                half=list(half), top=top, side=side, slot=slot)

# ------------------------------------------------------------------ stickman
SLOT_FAR, SLOT_TORSO, SLOT_NEAR = 20, 40, 60

def stickman(t, arms, legs, breath=0.0, far_hand_slot=None, near_hand_slot=None,
             far_leg_split=None, slots=None):
    """arms/legs: {+1: (elbow, hand) / (knee, ankle, toe), -1: ...}. Returns entries."""
    sl = dict(armFar=SLOT_FAR, armNear=SLOT_NEAR, legFar=SLOT_FAR - 2, legNear=SLOT_NEAR - 2,
              torso=SLOT_TORSO, head=SLOT_TORSO + 1)
    if slots:
        sl.update(slots)
    E = {}
    for s, tag in ((-1, "Far"), (1, "Near")):
        k, a, toe = legs[s]
        if s == -1 and far_leg_split is not None:
            E["legFarThigh"] = stroke([t.pelvis, k], LIMB, "fig", far_leg_split)
            E["legFarLower"] = stroke([k, a, toe], LIMB, "fig", sl["legFar"])
        else:
            E[f"leg{tag}"] = stroke([t.pelvis, k, a, toe], LIMB, "fig", sl[f"leg{tag}"])
        e, h = arms[s]
        E[f"arm{tag}"] = stroke([t.top, e, h], LIMB, "fig", sl[f"arm{tag}"])
        hs = (far_hand_slot if s == -1 else near_hand_slot) or sl[f"arm{tag}"] + 0.1
        E[f"hand{tag}"] = ball(h, FIST / 2, "fig", hs)
    E["torso"] = stroke([t.pelvis, t.top], SPINE_W * (1 + 0.05 * breath), "fig", sl["torso"])
    E["head"] = ball(t.head + EY * 0.006 * breath, HEAD_R, "fig", sl["head"])
    return E

# ------------------------------------------------------------------ equipment
def perp_pair(axis):
    a = nrm(axis)
    h = EY if abs(a[1]) < 0.9 else EX
    e1 = nrm(np.cross(a, h))
    return e1, np.cross(a, e1)

def dumbbell(name, c, axis, hand_slot, r=0.058, inner=0.068, outer=0.135):
    """Hex-style dumbbell centred on the grip. Heads sorted by depth around the hand."""
    ax = nrm(np.asarray(axis, float))
    c = np.asarray(c, float)
    ends = [(c - ax * inner, c - ax * outer), (c + ax * inner, c + ax * outer)]
    ends.sort(key=lambda e: depth(e[1]))
    E = {f"{name}Handle": stroke([c - ax * inner, c + ax * inner], 0.026, "steel", hand_slot - 0.2)}
    E[f"{name}Back"] = cyl(ends[0][0], ends[0][1], r, "plate", "plateFace", hand_slot - 0.3)
    E[f"{name}Front"] = cyl(ends[1][0], ends[1][1], r, "plate", "plateFace", hand_slot + 0.3)
    return E

def barbell(name, c, axis, far_slot, near_slot, shaft_slot=SLOT_TORSO + 5, half=0.60, plate_in=0.43,
            plate_out=0.50, r=0.17, plates=True):
    ax = nrm(np.asarray(axis, float))
    c = np.asarray(c, float)
    if depth(c + ax) < depth(c - ax):
        ax = -ax                       # +ax end is the near end
    E = {f"{name}Shaft": stroke([c - ax * half, c + ax * half], 0.028, "steel", shaft_slot)}
    if plates:
        E[f"{name}PlateFar"] = cyl(c - ax * plate_in, c - ax * plate_out, r, "plate", "plateFace", far_slot)
        E[f"{name}PlateNear"] = cyl(c + ax * plate_in, c + ax * plate_out, r, "plate", "plateFace", near_slot)
        E[f"{name}SleeveNear"] = stroke([c + ax * plate_out, c + ax * (half + 0.06)], 0.034, "steel", near_slot + 0.1)
        E[f"{name}SleeveFar"] = stroke([c - ax * plate_out, c - ax * (half + 0.06)], 0.034, "steel", far_slot - 0.1)
    return E

def kettlebell(name, handle_c, axis, slot, r=0.095):
    ax = nrm(np.asarray(axis, float))
    hc = np.asarray(handle_c, float)
    body = hc - EY * (r + 0.05)
    return {f"{name}Body": ball(body, r, "plate", slot - 0.2),
            f"{name}Handle": stroke([hc - ax * 0.07 - EY * 0.05, hc - ax * 0.06, hc + ax * 0.06, hc + ax * 0.07 - EY * 0.05],
                                    0.022, "steel", slot + 0.2)}

def bench(name, x0, x1, top_y, slot, z=0.14, thick=0.08, angle=0.0, pivot_x=None, legs=True, frame_slot=None):
    """Flat pad from x0 to x1 at height top_y. angle tilts it about pivot_x (positive raises x0 end)."""
    E = {}
    pv = pivot_x if pivot_x is not None else (x0 + x1) / 2
    a = deg(angle)
    ax = V(math.cos(a), -math.sin(a), 0)    # along the pad toward x1
    up = V(math.sin(a), math.cos(a), 0)
    mid_along = (x0 + x1) / 2 - pv
    pivot = V(pv, top_y, 0)
    c = pivot + ax * mid_along - up * thick / 2
    E[f"{name}Pad"] = box(c, [ax, up, EZ], [(x1 - x0) / 2, thick / 2, z], slot)
    if legs:
        fs = frame_slot if frame_slot is not None else slot - 1
        for i, xx in enumerate((x0 + 0.17, x1 - 0.17)):
            p_top = pivot + ax * (xx - pv) - up * thick
            E[f"{name}Post{i}"] = stroke([V(p_top[0], 0.02, 0), p_top], 0.045, "frame", fs)
            E[f"{name}Foot{i}"] = stroke([V(p_top[0], 0.02, -0.22), V(p_top[0], 0.02, 0.22)], 0.045, "frame", fs)
    return E

def pad(name, c, axes, half, slot):
    return {name: box(c, axes, half, slot)}

def tower(name, x, z, h=2.0, slot=8):
    """Cable tower: two uprights and a weight stack, standing at (x, z)."""
    return {f"{name}Post": stroke([V(x, 0.02, z), V(x, h, z)], 0.05, "frame", slot),
            f"{name}Stack": box(V(x + 0.0, 0.32, z), [EX, EY, EZ], [0.08, 0.30, 0.10], slot + 0.1, top="stack", side="stack"),
            f"{name}Cap": stroke([V(x, h, z - 0.12), V(x, h, z + 0.12)], 0.05, "frame", slot)}

def cable(name, pulley, handle, slot, handle_axis=None, kind="bar"):
    E = {f"{name}Line": stroke([pulley, handle], 0.012, "cable", slot - 0.3),
         f"{name}Pulley": ball(pulley, 0.035, "steel", slot - 0.4)}
    if kind == "bar" and handle_axis is not None:
        ax = nrm(np.asarray(handle_axis, float))
        E[f"{name}Bar"] = stroke([handle - ax * 0.25, handle + ax * 0.25], 0.026, "steel", slot)
    elif kind == "handle" and handle_axis is not None:
        ax = nrm(np.asarray(handle_axis, float))
        E[f"{name}Bar"] = stroke([handle - ax * 0.06, handle + ax * 0.06], 0.03, "steel", slot)
    return E

def floor_shadow(points, slot=0):
    pts = np.array(points)
    xs, zs = pts[:, 0], pts[:, 2]
    c = V((xs.min() + xs.max()) / 2, 0, (zs.min() + zs.max()) / 2)
    rx, rz = max((xs.max() - xs.min()) / 2 + 0.12, 0.25), max((zs.max() - zs.min()) / 2 + 0.12, 0.2)
    return {"shadow": dict(type="flat_ellipse", c=c, rx=rx, rz=rz, role="shadow", slot=slot)}
