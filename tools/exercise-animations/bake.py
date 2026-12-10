"""Bake an exercise scene into a Lottie JSON (light colours) with rep / rep_slow / hold markers."""
import math
import numpy as np
from core import (FPS, W, H, TOL, LIGHT, DARK, SHADOW_OP, proj, depth, nrm, perp_pair, EX, EY, EZ, V)

# ------------------------------------------------------------------ timing
def cio(t): return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
def cout(t): return 1 - (1 - t) ** 3

def segments(kind):
    """p = 0 start position, 1 turnaround. 'ecc': lower/stretch first (presses, squats).
    'con': lift/contract first (curls, rows, raises)."""
    if kind == "ecc":
        def rep(f):
            if f < 12: return 0.0
            if f < 72: return cio((f - 12) / 60)
            if f < 81: return 1.0
            if f < 123: return 1 - cout((f - 81) / 42)
            t = (f - 123) / 21
            return -0.012 * math.sin(t * math.pi) * (1 - t)
        def slow(f):
            if f < 180: return cio(f / 180)
            if f < 240: return 1.0
            return 1 - cout((f - 240) / 60)
    else:
        def rep(f):
            if f < 12: return 0.0
            if f < 60: return cio((f - 12) / 48)
            if f < 69: return 1.0
            if f < 129: return 1 - cio((f - 69) / 60)
            return 0.0
        def slow(f):
            if f < 60: return cio(f / 60)
            if f < 120: return 1.0
            return 1 - cio((f - 120) / 180)
    return [("rep", 144, rep), ("rep_slow", 300, slow), ("hold", 120, lambda f: 0.0)]

def timeline(kind):
    segs = segments(kind)
    out, start = [], 0
    total = sum(n for _, n, _ in segs)
    for name, n, fn in segs:
        for f in range(n):
            br = (0.5 - 0.5 * math.cos(2 * math.pi * f / n)) if name == "hold" else 0.0
            out.append((start + f, fn(f), br))
        start += n
    out.append((total, 0.0, 0.0))
    markers, t = [], 0
    for name, n, _ in segs:
        markers.append({"tm": t, "cm": name, "dr": n})
        t += n
    return out, markers, total

# ------------------------------------------------------------------ lottie helpers
def static(v):
    if isinstance(v, list) and len(v) == 1 and isinstance(v[0], dict):
        v = v[0]                      # a static shape is the shape itself, not a one-item list
    return {"a": 0, "k": v}

def _flat(v):
    if isinstance(v, dict): return np.array(v["v"], float).ravel()
    if isinstance(v, list) and v and isinstance(v[0], dict): return _flat(v[0])
    return np.array(v, float).ravel()

def simplify(keys, tol=TOL):
    keep = [keys[0]]
    i, n = 0, len(keys)
    flat = [_flat(v) for _, v in keys]
    while i < n - 1:
        j = i + 2
        while j < n:
            t0, t1 = keys[i][0], keys[j][0]
            v0, v1 = flat[i], flat[j]
            ok = True
            for k in range(i + 1, j):
                if np.abs(v0 + (v1 - v0) * (keys[k][0] - t0) / (t1 - t0) - flat[k]).max() > tol:
                    ok = False
                    break
            if not ok:
                break
            j += 1
        i = j - 1
        keep.append(keys[i])
    return keep

def anim(keys, tol=TOL):
    first = _flat(keys[0][1])
    if all(np.array_equal(_flat(v), first) for _, v in keys):
        return static(keys[0][1])
    keys = simplify(keys, tol)
    if len(keys) == 1:
        return static(keys[0][1])
    out = []
    for i, (t, v) in enumerate(keys):
        k = {"t": t, "s": v}
        if i < len(keys) - 1:
            k.update({"o": {"x": [0], "y": [0]}, "i": {"x": [1], "y": [1]}})
        out.append(k)
    return {"a": 1, "k": out}

def r1(v): return [round(float(a), 1) for a in v]

def shape(pts, closed=False):
    pts = [r1(p) for p in pts]
    z = [[0, 0]] * len(pts)
    return {"i": z, "o": z, "v": pts, "c": closed}

def rgba(hexc):
    h = hexc.lstrip("#")
    return [round(int(h[i:i + 2], 16) / 255, 4) for i in (0, 2, 4)] + [1]

TR = {"ty": "tr", "p": static([0, 0]), "a": static([0, 0]), "s": static([100, 100]), "r": static(0), "o": static(100)}

def stroke_it(role, w): return {"ty": "st", "c": static(rgba(LIGHT[role])), "o": static(100), "w": w, "lc": 2, "lj": 2, "ml": 4}
def fill_it(role, op=100): return {"ty": "fl", "c": static(rgba(LIGHT[role])), "o": static(op), "r": 1}

def group(name, items, tr=None):
    return {"ty": "gr", "nm": name, "it": items + [tr or TR]}

# ------------------------------------------------------------------ ellipse maths
def ell_params(c, e1, e2, r1_, r2_, scale, prev=None):
    M = np.column_stack([proj(e1) * r1_, proj(e2) * r2_]) * scale
    U, S, _ = np.linalg.svd(M)
    ang = math.degrees(math.atan2(U[1, 0], U[0, 0]))
    w, h = 2 * S[0], 2 * S[1]
    if prev is not None:
        best = None
        for a_, w_, h_ in ((ang, w, h), (ang + 90, h, w)):
            for k in (-360, -180, 0, 180, 360):
                cand = a_ + k
                d = abs(cand - prev)
                if best is None or d < best[0]:
                    best = (d, cand, w_, h_)
        _, ang, w, h = best
    return ang, w, h

# ------------------------------------------------------------------ baking
class Fit:
    def __init__(self, pts):
        pts = np.array(pts)
        mn, mx = pts.min(0), pts.max(0)
        pad = 14
        self.scale = min((W - 2 * pad) / (mx[0] - mn[0]), (H - 2 * pad) / (mx[1] - mn[1]))
        self.off = np.array([W, H]) / 2 - (mn + mx) / 2 * self.scale
    def P(self, p):
        return proj(p) * self.scale + self.off

def extents(e):
    t = e["type"]
    if t in ("stroke", "poly"):
        return [proj(p) for p in e["pts"]]
    if t == "ball":
        c = proj(e["c"])
        return [c + [e["r"], e["r"]], c - [e["r"], e["r"]]]
    if t == "disc":
        c = proj(e["c"]); r = e["r"]
        return [c + [r, r], c - [r, r]]
    if t == "cyl":
        out = []
        for p in (e["a"], e["b"]):
            c = proj(p); out += [c + [e["r"], e["r"]], c - [e["r"], e["r"]]]
        return out
    if t == "box":
        out = []
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    out.append(proj(e["c"] + e["ax"][0] * e["half"][0] * sx + e["ax"][1] * e["half"][1] * sy + e["ax"][2] * e["half"][2] * sz))
        return out
    if t == "flat_ellipse":
        c = e["c"]
        return [proj(c + EX * e["rx"]), proj(c - EX * e["rx"]), proj(c + EZ * e["rz"]), proj(c - EZ * e["rz"])]
    return []

def mean_depth(e):
    t = e["type"]
    if t in ("stroke", "poly"): return float(np.mean([depth(p) for p in e["pts"]]))
    if t in ("ball", "disc", "flat_ellipse", "box"): return depth(e["c"])
    if t == "cyl": return (depth(e["a"]) + depth(e["b"])) / 2
    return 0.0

def box_faces(e):
    faces = []
    c, ax, hf = e["c"], e["ax"], e["half"]
    for i in range(3):
        for s in (-1, 1):
            n = ax[i] * s
            if depth(n) - depth(V(0, 0, 0)) <= 1e-6:
                continue
            j, k = [a for a in range(3) if a != i]
            fc = c + n * hf[i]
            pts = [fc + ax[j] * hf[j] * a + ax[k] * hf[k] * b for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            faces.append((i, s, e["top"] if (i == 1 and s == 1) else e["side"]))
    return faces

def face_pts(e, i, s):
    c, ax, hf = e["c"], e["ax"], e["half"]
    n = ax[i] * s
    j, k = [a for a in range(3) if a != i]
    fc = c + n * hf[i]
    return [fc + ax[j] * hf[j] * a + ax[k] * hf[k] * b for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]

N_SWEEP, N_HOLD = 100, 120

def inner_timeline():
    tl = [(f, f / N_SWEEP, 0.0) for f in range(N_SWEEP + 1)]
    for i in range(1, N_HOLD + 1):
        tl.append((N_SWEEP + i, 0.0, 0.5 - 0.5 * math.cos(2 * math.pi * (i - 1) / N_HOLD)))
    return tl, N_SWEEP + N_HOLD + 1

CIO = ({"x": [0.645], "y": [0]}, {"x": [0.355], "y": [1]})
COUT = ({"x": [0.33], "y": [1]}, {"x": [0.68], "y": [1]})
LIN = ({"x": [0], "y": [0]}, {"x": [1], "y": [1]})

def time_remap(kind):
    """Outer frame -> inner frame keys (seconds), with easing per span."""
    S = N_SWEEP
    if kind == "ecc":
        rep = [(0, 0, LIN), (12, 0, CIO), (72, S, LIN), (81, S, COUT), (123, 0, LIN)]
        slow = [(144, 0, CIO), (324, S, LIN), (384, S, COUT), (443, 0, "HOLD")]
    else:
        rep = [(0, 0, LIN), (12, 0, CIO), (60, S, LIN), (69, S, CIO), (129, 0, LIN)]
        slow = [(144, 0, CIO), (204, S, LIN), (264, S, CIO), (443, 0, "HOLD")]
    hold = [(444, S + 1, LIN), (564, S + N_HOLD, LIN)]
    keys = rep + slow + hold
    out = []
    for i, (t, v, ease_) in enumerate(keys):
        k = {"t": t, "s": [round(v / FPS, 5)]}
        if i < len(keys) - 1:
            if ease_ == "HOLD":
                k["h"] = 1
            else:
                k["o"], k["i"] = ease_
        out.append(k)
    return {"a": 1, "k": out}

def bake(scene, kind, name, theme="light"):
    _, markers, total = timeline(kind)
    tl, inner_total = inner_timeline()
    frames = [(f, scene(p, br)) for f, p, br in tl]
    names = list(frames[0][1].keys())
    # fit
    pts = []
    for f, sc in frames[::4]:
        for e in sc.values():
            pts += extents(e)
    fit = Fit(pts)
    P, S = fit.P, fit.scale
    pal = LIGHT if theme == "light" else DARK
    def stroke_c(role, w): d = stroke_it(role, w); d["c"] = static(rgba(pal[role])); return d
    def fill_c(role, op=100): d = fill_it(role, op); d["c"] = static(rgba(pal[role])); return d

    layers = []
    first = frames[0][1]
    order = sorted(names, key=lambda n: (first[n]["slot"], mean_depth(first[n])))
    for nm in order:
        e0 = first[nm]
        t = e0["type"]
        seq = [(f, sc[nm]) for f, sc in frames] if nm != "shadow" else [(f, e0) for f, _ in frames]
        shapes = []
        if t in ("stroke", "cyl"):
            # pure translation over the whole timeline? then keep the shape static and move the layer
            ref = [P(p) for p in (e0["pts"] if t == "stroke" else (e0["a"], e0["b"]))]
            moves = True
            offs = []
            for f, e in seq:
                cur = [P(p) for p in (e["pts"] if t == "stroke" else (e["a"], e["b"]))]
                o = cur[0] - ref[0]
                if any(np.abs(c - r - o).max() > 0.05 for c, r in zip(cur, ref)) or (t == "cyl" and e["r"] != e0["r"]):
                    moves = False
                    break
                offs.append((f, r1(list(o) + [0])))
            layer_pos = anim(offs) if moves else static([0, 0, 0])
            if moves:
                seq = [(f, e0) for f, _ in seq]
        else:
            layer_pos = static([0, 0, 0])
        if t == "stroke":
            path = anim([(f, [shape([P(p) for p in e["pts"]])]) for f, e in seq])
            wk = anim([(f, [round(e["w"] * S, 2)]) for f, e in seq], tol=0.05)
            if wk["a"] == 0: wk = static(wk["k"][0] if isinstance(wk["k"], list) else wk["k"])
            shapes.append(group(nm, [{"ty": "sh", "ks": path}, stroke_c(e0["role"], wk)]))
        elif t == "poly":
            path = anim([(f, [shape([P(p) for p in e["pts"]], True)]) for f, e in seq])
            shapes.append(group(nm, [{"ty": "sh", "ks": path}, fill_c(e0["role"])]))
        elif t == "ball":
            pk = anim([(f, r1(P(e["c"]))) for f, e in seq])
            sk = anim([(f, r1([2 * e["r"] * S] * 2)) for f, e in seq])
            shapes.append(group(nm, [{"ty": "el", "p": pk, "s": sk}, fill_c(e0["role"])]))
        elif t in ("disc", "flat_ellipse"):
            ks_p, ks_r, ks_s, prev = [], [], [], None
            for f, e in seq:
                if t == "disc":
                    e1, e2 = perp_pair(e["n"]); r1_, r2_ = e["r"], e["r"] * e["r2"]
                else:
                    e1, e2, r1_, r2_ = EX, EZ, e["rx"], e["rz"]
                ang, w, h = ell_params(e["c"], e1, e2, r1_, r2_, S, prev); prev = ang
                ks_p.append((f, r1(P(e["c"])))); ks_r.append((f, [round(ang, 1)])); ks_s.append((f, r1([w, h])))
            op = SHADOW_OP[theme] if e0["role"] == "shadow" else 100
            tr = dict(TR, p=anim(ks_p), r=anim(ks_r, tol=0.3))
            shapes.append(group(nm, [{"ty": "el", "p": static([0, 0]), "s": anim(ks_s)}, fill_c(e0["role"], op)], tr))
        elif t == "cyl":
            back_p, back_r, back_s, front_p, front_r, front_s, quad = [], [], [], [], [], [], []
            pb = pf = None
            for f, e in seq:
                a, b, r = e["a"], e["b"], e["r"]
                ax = nrm(b - a)
                lo, hi = (a, b) if depth(b) >= depth(a) else (b, a)
                e1, e2 = perp_pair(ax)
                angb, wb, hb = ell_params(lo, e1, e2, r, r, S, pb); pb = angb
                angf, wf, hf = ell_params(hi, e1, e2, r, r, S, pf); pf = angf
                d = P(hi) - P(lo)
                if np.linalg.norm(d) < 1e-6: d = np.array([1.0, 0])
                n = np.array([-d[1], d[0]]); n /= np.linalg.norm(n)
                M = np.column_stack([proj(e1), proj(e2)]) * S * r
                hh = math.hypot(*(M.T @ n))
                quad.append((f, [shape([P(lo) + n * hh, P(hi) + n * hh, P(hi) - n * hh, P(lo) - n * hh], True)]))
                back_p.append((f, r1(P(lo)))); back_r.append((f, [round(angb, 1)])); back_s.append((f, r1([wb, hb])))
                front_p.append((f, r1(P(hi)))); front_r.append((f, [round(angf, 1)])); front_s.append((f, r1([wf * 0.86, hf * 0.86])))
            shapes.append(group("face", [{"ty": "el", "p": static([0, 0]), "s": anim(front_s, 0.45)}, fill_c(e0["face"])],
                                dict(TR, p=anim(front_p, 0.35), r=anim(front_r, tol=1.0))))
            shapes.append(group("body", [{"ty": "sh", "ks": anim(quad, 0.45)}, fill_c(e0["role"])]))
            shapes.append(group("end", [{"ty": "el", "p": static([0, 0]), "s": anim(back_s, 0.45)}, fill_c(e0["role"])],
                                dict(TR, p=anim(back_p, 0.35), r=anim(back_r, tol=1.0))))
        elif t == "box":
            faces = box_faces(e0)
            # draw side faces first, then the top face last
            faces.sort(key=lambda fc: 1 if fc[2] == e0["top"] and fc[0] == 1 else 0, reverse=True)
            for i, s, role in faces:
                path = anim([(f, [shape([P(p) for p in face_pts(e, i, s)], True)]) for f, e in seq])
                shapes.append(group(f"face{i}{s}", [{"ty": "sh", "ks": path}, fill_c(role)]))
        layers.append({"ddd": 0, "ty": 4, "nm": nm, "sr": 1, "ao": 0, "ip": 0, "op": total, "st": 0, "bm": 0,
                       "ks": {"o": static(100), "r": static(0), "p": layer_pos, "a": static([0, 0, 0]), "s": static([100, 100, 100])},
                       "shapes": shapes})
        layers[-1]["op"] = inner_total
    layers.reverse()   # lottie draws the first layer on top
    for i, l in enumerate(layers):
        l["ind"] = i + 1
    rig = {"ddd": 0, "ind": 1, "ty": 0, "nm": "rig", "refId": "rig", "sr": 1, "ao": 0, "ip": 0, "op": total, "st": 0,
           "bm": 0, "w": W, "h": H, "tm": time_remap(kind),
           "ks": {"o": static(100), "r": static(0), "p": static([W / 2, H / 2, 0]), "a": static([W / 2, H / 2, 0]), "s": static([100, 100, 100])}}
    return {"v": "5.7.0", "fr": FPS, "ip": 0, "op": total, "w": W, "h": H, "nm": name, "ddd": 0,
            "assets": [{"id": "rig", "layers": layers}], "layers": [rig], "markers": markers}
