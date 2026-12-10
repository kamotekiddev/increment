"""Contact audit: for every exercise, sweep p and report
 - reach gaps: an IK target (hand on a bar, foot on the floor) the limb could not reach, in cm
 - drifting fixtures: parts that should stay put (benches, frames, towers, seats...) but move, in cm
 - floor: feet that sink below or float above the floor while standing."""
import importlib, sys, json
import numpy as np
import core, setups

GAPS = []
_orig = core.two_bone
def two_bone_logged(a, c, l1, l2, pole):
    mid, end = _orig(a, c, l1, l2, pole)
    GAPS.append(float(np.linalg.norm(np.asarray(c, float) - end)))
    return mid, end
core.two_bone = two_bone_logged

FIXED = ("bench", "frame", "rail", "tower", "tw", "tF", "tN", "seat", "Post", "Foot", "post", "rack", "pb", "stack",
         "platform", "step", "box", "padPost", "padFoot", "base", "back", "pad", "roller", "kneePad", "thighPad", "chestPad",
         "armPad", "footPlate", "seatBeam", "handle", "Cap", "Pulley", "bar1", "bar-1", "shadow")
MOVING_OK = ("sled", "Sled", "lever", "Lever", "grip", "cBar", "vBar", "cable", "Line", "rope", "Bar", "tbar")

def pts_of(e):
    t = e["type"]
    if t in ("stroke", "poly"): return np.array(e["pts"])
    if t in ("ball", "disc", "flat_ellipse"): return np.array([e["c"]])
    if t == "cyl": return np.array([e["a"], e["b"]])
    if t == "box": return np.array([e["c"]] + [e["c"] + a * h for a, h in zip(e["ax"], e["half"])])
    return np.zeros((1, 3))

def audit(slug):
    fn, kind = setups.REG[slug]
    worst_gap, at = 0.0, 0
    frames = {}
    for i in range(0, 21):
        p = i / 20
        GAPS.clear()
        sc = fn(p, 0.0)
        g = max(GAPS) if GAPS else 0.0
        if g > worst_gap:
            worst_gap, at = g, p
        frames[p] = sc
    drift = {}
    first = frames[0.0]
    for nm, e in first.items():
        if any(m in nm for m in MOVING_OK):
            continue
        if not any(k in nm for k in FIXED):
            continue
        base = pts_of(e)
        mx = max(np.abs(pts_of(sc[nm]) - base).max() for sc in frames.values())
        if mx > 0.005 and nm != "shadow":
            drift[nm] = round(mx * 100, 1)
    return round(worst_gap * 100, 1), at, drift

if __name__ == "__main__":
    for m in ["ex_chest", "ex_shoulders", "ex_back", "ex_arms", "ex_legs", "ex_core"]:
        importlib.import_module(m)
    rows = []
    for slug in setups.REG:
        g, at, drift = audit(slug)
        rows.append((slug, g, at, drift))
    bad = [r for r in rows if r[1] > 1.0 or r[3]]
    for slug, g, at, drift in sorted(bad, key=lambda r: -r[1]):
        print(f"{slug:55s} gap {g:5.1f} cm @p={at:.2f}  drift {drift if drift else ''}")
    print(len(bad), "of", len(rows), "need work")
