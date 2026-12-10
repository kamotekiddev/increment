from setups import *
from ex_back import feet
from ex_shoulders import hang, seat_box

FLOOR_P = V(0.15, 0.06, 0)

def lying(curl=0.0, base=0.0, pelvis=FLOOR_P, twist=0.0):
    a = deg(base + curl)
    u = V(-math.cos(a), math.sin(a), 0)
    f = V(math.sin(a), math.cos(a), 0)
    if twist:
        f = rotate(f, u, deg(twist))
    return Torso(pelvis, u, f, head_tilt=0.15 if curl else 0.0)

def knees_up(t, foot_x=0.62):
    return {s: leg_ik(t, V(foot_x, 0.07, 0.15 * s), V(0.2, 1, 0.3 * s), foot_dir=V(1, -0.2, 0)) for s in (1, -1)}

def hands_behind_head(t):
    return {s: arm_ik(t, t.head + t.L * s * 0.11 - t.f * 0.02, t.L * s + t.u * 0.6) for s in (1, -1)}

@ex("crunches", "con")
def crunches(p, br):
    t = lying(lerp(0, 32, p))
    return scene(t, hands_behind_head(t), knees_up(t), br)

@ex("oblique-crunches", "con")
def oblique(p, br):
    t = lying(lerp(0, 26, p), twist=lerp(0, 22, p))
    legs = {s: leg_ik(t, V(0.52, 0.07 + (0.10 if s < 0 else 0.0), 0.30 + 0.08 * s), V(0.2, 0.6, 1), foot_dir=V(1, 0, 0.3)) for s in (1, -1)}
    return scene(t, hands_behind_head(t), legs, br)

@ex("sit-up", "con")
def situp(p, br):
    t = lying(lerp(0, 78, ease(p)))
    arms = {s: arm_ik(t, tp(t, -0.12, 0.14, 0.10, -s), t.L * s * 0.5 - t.u * 0.6) for s in (1, -1)}
    return scene(t, arms, knees_up(t), br)

@ex("decline-crunch", "con")
def decline_crunch(p, br):
    base = -18
    a = deg(base)
    hip = V(0.22, BENCH_TOP, 0)
    t0 = supine(base)
    t = lying(lerp(0, 40, p), base=base, pelvis=t0.pelvis)
    E = bench_for(base)
    legs = supine_legs(t0, decline=True)
    return scene(t, hands_behind_head(t), legs, br, E)

def leg_raise_floor(p, hip_lift=0.0, knee_lo=90, knee_hi=90, flex_lo=88, flex_hi=135, pelvis=FLOOR_P, bench_=False):
    t = lying(0, pelvis=pelvis + V(0, hip_lift * p, 0))
    legs = {s: leg_fk(t, s, lerp(flex_lo, flex_hi, p), 5, lerp(knee_lo, knee_hi, p)) for s in (1, -1)}
    return t, legs

@ex("reverse-crunch", "con")
def reverse_crunch(p, br):
    t, legs = leg_raise_floor(p, hip_lift=0.06)
    arms = {s: arm_ik(t, t.pelvis + t.L * s * 0.30 + t.u * 0.15 - EY * 0.05, t.L * s + EY * 0.3) for s in (1, -1)}
    return scene(t, arms, legs, br)

@ex("bent-knee-hip-raise", "con")
def bent_knee_hip_raise(p, br):
    t, legs = leg_raise_floor(p, hip_lift=0.10, flex_lo=60, flex_hi=120, knee_lo=100, knee_hi=95)
    arms = {s: arm_ik(t, t.pelvis + t.L * s * 0.30 + t.u * 0.15 - EY * 0.05, t.L * s + EY * 0.3) for s in (1, -1)}
    return scene(t, arms, legs, br)

@ex("flat-bench-lying-leg-raise", "con")
def bench_leg_raise(p, br):
    t = supine(0)
    t = Torso(t.pelvis + V(0.30, 0, 0), t.u, t.f)
    legs = {s: leg_fk(t, s, lerp(4, 88, p), 4, 6) for s in (1, -1)}
    arms = {s: arm_ik(t, V(-0.58, BENCH_TOP - 0.04, 0.16 * s), V(0, 1, s)) for s in (1, -1)}
    E = bench("bench", -0.62, 0.62, BENCH_TOP, 30)
    return scene(t, arms, legs, br, E)

@ex("dead-bug", "con")
def dead_bug(p, br):
    t = lying(0)
    arms = {1: arm_fk(t, 1, lerp(90, 170, p), 8, 4), -1: arm_fk(t, -1, 90, 8, 4)}
    legs = {1: leg_fk(t, 1, 90, 6, 90), -1: leg_fk(t, -1, lerp(90, 12, p), 6, lerp(90, 4, p))}
    return scene(t, arms, legs, br)

@ex("air-bike", "con")
def air_bike(p, br):
    t = lying(lerp(18, 26, p), twist=lerp(0, 28, p))
    arms = hands_behind_head(t)
    legs = {1: leg_fk(t, 1, lerp(70, 28, p), 5, lerp(80, 6, p)), -1: leg_fk(t, -1, lerp(70, 115, p), 5, lerp(80, 100, p))}
    return scene(t, arms, legs, br)

@ex("jackknife-sit-up", "con")
def jackknife(p, br):
    q = ease(p)
    t = lying(lerp(0, 52, q))
    legs = {s: leg_fk(t, s, lerp(6, 112, q), 4, 6) for s in (1, -1)}
    arms = {s: arm_fk(t, s, lerp(172, 100, q), 8, 4) for s in (1, -1)}
    return scene(t, arms, legs, br)

@ex("leg-pull-in", "con")
def leg_pull_in(p, br):
    t = torso_pitch(V(0.15, 0.06, 0), FACE, -42)
    legs = {s: leg_fk(t, s, lerp(70, 128, p), 5, lerp(8, 110, p)) for s in (1, -1)}
    arms = {s: arm_ik(t, V(0.42, 0.03, 0.18 * s), V(0, 1, s * 0.5)) for s in (1, -1)}
    return scene(t, arms, legs, br)

@ex("russian-twist", "con")
def russian_twist(p, br):
    tw = lerp(-34, 34, p)
    t = torso_pitch(V(0.15, 0.06, 0), FACE, -38, twist=tw)
    legs = {s: leg_fk(torso_pitch(V(0.15, 0.06, 0), FACE, -38), s, 82, 8, 68) for s in (1, -1)}
    c = tp(t, -0.24, 0.30, 0, 1)
    arms = {s: arm_ik(t, c + t.L * s * 0.07, -t.u + t.L * s * 0.6) for s in (1, -1)}
    E = {"plate": cyl(c - t.u * 0.02, c + t.u * 0.02, 0.12, "plate", "plateFace", SLOT_NEAR + 2)}
    return scene(t, arms, legs, br, E)

@ex("ab-crunch-machine", "con")
def ab_machine(p, br):
    t = seated(lerp(-6, 36, p))
    legs = seated_legs(t)
    E = seat_box()
    arms = {s: arm_ik(t, t.top + t.L * s * 0.12 + t.u * 0.08 + t.f * 0.12, t.f + t.L * s * 0.4 - t.u * 0.4) for s in (1, -1)}
    for s in (1, -1):
        tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
        E["grip" + tag] = stroke([arms[s][1] - t.f * 0.05, arms[s][1] + t.f * 0.05], 0.034, "steel", slot)
        E["lever" + tag] = stroke([V(0.30, 1.50, 0.26 * s), arms[s][1]], 0.04, "frame", slot - 0.5)
    E["frame"] = stroke([V(0.30, 0.02, 0), V(0.30, 1.50, 0)], 0.05, "frame", 6)
    return scene(t, arms, legs, br, E)

@ex("cable-crunch", "con")
def cable_crunch(p, br):
    pel = V(0.04, 0.50, 0)
    t = torso_pitch(pel, FACE, lerp(12, 78, ease(p)), head_tilt=0.0)
    legs = {s: (V(0.04, 0.07, 0.12 * s), V(0.47, 0.07, 0.12 * s), V(0.56, 0.03, 0.12 * s)) for s in (1, -1)}
    arms = {s: arm_ik(t, t.head + t.L * s * 0.11 + t.f * 0.06, t.f + t.L * s * 0.3 - t.u * 0.2) for s in (1, -1)}
    pul = V(-0.62, 2.0, 0)
    E = tower("tw", -0.62, 0.0, 2.05, slot=6)
    knot = t.head + t.f * 0.10 + t.u * 0.10
    E["cableLine"] = stroke([pul, knot], 0.012, "cable", 7)
    E["ropeN"] = stroke([knot, arms[1][1]], 0.022, "cable", SLOT_NEAR + 1)
    E["ropeF"] = stroke([knot, arms[-1][1]], 0.022, "cable", SLOT_FAR + 1)
    return scene(t, arms, legs, br, E)

@ex("barbell-ab-rollout", "ecc")
def rollout(p, br):
    q = p
    pel = lerp(V(0.05, 0.50, 0), V(-0.20, 0.36, 0), q)
    t = torso_pitch(pel, FACE, lerp(62, 85, q), head_tilt=0.2)
    knee = V(0.05, 0.07, 0)
    legs = {s: (knee + EZ * 0.12 * s, V(0.48, 0.07, 0.12 * s), V(0.57, 0.03, 0.12 * s)) for s in (1, -1)}
    c = V(t.top[0] - lerp(0.0, 0.50, q), 0.17, 0)
    arms = {s: arm_ik(t, c + EZ * 0.20 * s, -t.u + t.L * s * 0.2) for s in (1, -1)}
    E = barbell("bar", c, EZ, far_slot=18, near_slot=64)
    return scene(t, arms, legs, br, E, far_hand_slot=46)

@ex("pallof-press", "con")
def pallof(p, br):
    t = standing(0.92)
    legs = stand_legs(t, ankles=feet(0.0, 0.22), knee_out=0.4)
    c = lerp(tp(t, -0.16, 0.12, 0, 1), tp(t, -0.16, 0.55, 0, 1), p)
    arms = {s: arm_ik(t, c + t.L * s * 0.03, -t.u + t.L * s * 0.5) for s in (1, -1)}
    E = tower("tw", 0.0, -0.95, 1.9, slot=6)
    E.update(cable("c", V(0.0, 1.22, -0.92), c, SLOT_TORSO + 6, EY, "handle"))
    return scene(t, arms, legs, br, E)

@ex("standing-cable-wood-chop", "con")
def wood_chop(p, br):
    q = ease(p)
    t = torso_pitch(V(0.0, 0.92, 0), FACE, lerp(0, 14, q), twist=lerp(-30, 32, q))
    legs = stand_legs(t, ankles=feet(0.0, 0.24), knee_out=0.4)
    c = lerp(tp(t, 0.30, 0.26, 0.30, -1), tp(t, -0.40, 0.30, 0.30, 1), q)
    arms = {s: arm_ik(t, c + nrm(V(0.3, 0.6, -1)) * 0.04 * s, -t.u + t.L * s * 0.4 + t.f * 0.2) for s in (1, -1)}
    E = tower("tw", 0.30, -0.95, 2.05, slot=6)
    E.update(cable("c", V(0.30, 1.98, -0.92), c, SLOT_TORSO + 6, EY, "handle"))
    return scene(t, arms, legs, br, E)

@ex("dumbbell-side-bend", "con")
def side_bend(p, br):
    a = deg(lerp(0, 22, p))
    side = nrm(np.cross(EY, FACE))
    sgn = 1 if depth(side) >= depth(V(0, 0, 0)) else -1
    u = rotate(EY, FACE, -a * sgn)
    t = Torso(V(0.0, 0.95, 0), u, FACE)
    legs = stand_legs(t, ankles=feet(0.0, 0.16))
    arms = {1: arm_ik(t, t.top + DOWN * 0.55 + t.L * 0.10, -t.f), -1: arm_ik(t, t.head - t.L * 0.11, -t.L + t.u)}
    E = dumbbell("db", arms[1][1], t.f, SLOT_NEAR)
    return scene(t, arms, legs, br, E)
