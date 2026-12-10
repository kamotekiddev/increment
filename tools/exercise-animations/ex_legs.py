from setups import *
from ex_back import feet, hinge_pose
from ex_chest import smith_frame, two_towers
from ex_shoulders import hang, upright_bench

def bar_on_back(t, wide=0.36):
    c = t.top - t.f * 0.09 + t.u * 0.01
    arms = {s: arm_ik(t, c + t.L * s * wide, -t.u * 0.6 - t.f * 0.6 + t.L * s * 0.3) for s in (1, -1)}
    return c, arms

def squat(kind="back", depth_=0.48, pitch=36, stance=0.17, knee_out=0.25, smith=False, box_=False):
    def f(p, br):
        q = p
        if kind == "front":
            t = hinge_pose(q, (0.0, 0.95, 0), (0.18, depth_, 16))
        else:
            t = hinge_pose(q, (0.0, 0.95, 0), (0.24, depth_, pitch))
        legs = stand_legs(t, ankles=feet(0.0, stance), knee_out=knee_out)
        E = {}
        far_hand = None
        if kind in ("back", "smith"):
            c, arms = bar_on_back(t)
            if smith:                                       # the bar rides the rails: x never changes
                c0, _ = bar_on_back(hinge_pose(0, (0.0, 0.95, 0), (0.24, depth_, pitch)))
                c = V(c0[0], c[1], 0)
                arms = {s: arm_ik(t, c + t.L * s * 0.36, -t.u * 0.6 - t.f * 0.6 + t.L * s * 0.3) for s in (1, -1)}
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
            far_hand = 46
            if smith:
                E.update(smith_frame(c0[0], zr=0.66))
        elif kind == "front":
            c = tp(t, -0.02, 0.16, 0, 1)
            arms = {s: arm_ik(t, c + t.L * s * 0.20, t.f + t.u * 0.6 + t.L * s * 0.4) for s in (1, -1)}
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
            far_hand = 46
        elif kind == "goblet":
            c = tp(t, -0.14, 0.18, 0, 1)
            arms = {s: arm_ik(t, c + t.L * s * 0.06, -t.u + t.L * s * 0.5) for s in (1, -1)}
            E.update(kettlebell("kb", c, t.L, SLOT_NEAR + 2))
        elif kind == "db":
            arms = {}
            for s in (1, -1):
                hand = t.top + DOWN * 0.56 + t.L * s * 0.22
                arms[s] = arm_ik(t, hand, t.L * s * 0.3 - t.f)
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.f, SLOT_NEAR if s > 0 else SLOT_FAR))
        else:  # bodyweight: arms reach forward
            arms = {s: arm_fk(t, s, lerp(70, 92, p), 8, 4) for s in (1, -1)}
        if box_:
            E["box"] = box(V(0.32, 0.21, 0), [EX, EY, EZ], [0.18, 0.21, 0.20], 10)
        return scene(t, arms, legs, br, E, far_hand_slot=far_hand)
    return f

ex("barbell-squat", "ecc")(squat())
ex("barbell-full-squat", "ecc")(squat(depth_=0.40, pitch=30))
ex("front-squat-clean-grip", "ecc")(squat("front", depth_=0.45))
ex("goblet-squat", "ecc")(squat("goblet", depth_=0.44, pitch=24))
ex("dumbbell-squat", "ecc")(squat("db", depth_=0.48, pitch=30))
ex("bodyweight-squat", "ecc")(squat("bw", depth_=0.46, pitch=30))
ex("smith-machine-squat", "ecc")(squat("smith", smith=True, pitch=22))
ex("box-squat", "ecc")(squat(depth_=0.52, pitch=34, box_=True, stance=0.22))
ex("wide-stance-barbell-squat", "ecc")(squat(stance=0.32, knee_out=0.8, pitch=30))
ex("dumbbell-squat-to-a-bench", "ecc")(squat("db", depth_=0.52, pitch=30, box_=True))

# ------------------------------------------------------------------ leg press, hack squat
def leg_press(calf=False):
    def f(p, br):
        a = deg(50)
        t = torso_pitch(V(0.30, 0.42, 0), FACE, -58)
        d = V(-math.cos(a), math.sin(a), 0)
        dist = lerp(0.80, 0.82, p) if calf else lerp(0.80, 0.36, p)
        plate_c = t.pelvis + d * (dist + 0.08)
        legs = {}
        for s in (1, -1):
            ank = t.pelvis + d * dist + EZ * 0.15 * s + V(0, 0.02, 0)
            if calf:
                ang = deg(lerp(0, 28, p))
                fd = nrm(d * math.sin(ang) + nrm(np.cross(EZ, d)) * -1 * math.cos(ang))
                ank = ank - d * 0.04 * p
            else:
                fd = nrm(np.cross(d, EZ)) * -1
                fd = nrm(V(-math.sin(a), -math.cos(a), 0) * -1)
            k, a_, _ = leg_ik(t, ank, V(0.2, 1, 0.25 * s))
            toe = a_ + nrm(lerp(V(-math.sin(a), -math.cos(a), 0) * -1, d, 0.0)) * FOOT if not calf else a_ + fd * FOOT
            if not calf:
                toe = a_ + nrm(np.cross(EZ, d)) * FOOT
            legs[s] = (k, a_, toe)
        arms = {s: arm_ik(t, t.pelvis + EZ * 0.24 * s + V(0.0, 0.02, 0), V(0.3, 1, s)) for s in (1, -1)}
        E = {"seat": box(V(0.35, 0.36, 0), [EX, EY, EZ], [0.18, 0.04, 0.2], 28),
             "back": box(t.pelvis + t.u * 0.32 - t.f * 0.10, [t.f, t.u, EZ], [0.04, 0.32, 0.2], 27, top="padSide", side="padSide"),
             "railFar": stroke([V(0.30, 0.30, -0.32), V(0.30, 0.30, -0.32) + d * 1.25], 0.045, "frame", 6),
             "railNear": stroke([V(0.30, 0.30, 0.32), V(0.30, 0.30, 0.32) + d * 1.25], 0.045, "frame", 70),
             "base": stroke([V(0.75, 0.02, 0), V(-0.65, 0.02, 0)], 0.05, "frame", 6),
             "sled": box(plate_c, [d, nrm(np.cross(EZ, d)), EZ], [0.03, 0.22, 0.26], 65, top="padSide", side="padSide")}
        for s in (1, -1):
            E[f"sledPeg{s}"] = cyl(plate_c + EZ * 0.30 * s, plate_c + EZ * 0.36 * s, 0.15, "plate", "plateFace", 66 if s > 0 else 5)
        return scene(t, arms, legs, br, E)
    return f

ex("leg-press", "ecc")(leg_press())
ex("calf-press-on-the-leg-press-machine", "con")(leg_press(calf=True))
ex("calf-press", "con")(leg_press(calf=True))

@ex("hack-squat", "ecc")
def hack_squat(p, br):
    a = deg(68)
    slide = V(math.cos(a), -math.sin(a), 0)           # down and back along the pad
    top0 = V(0.05, 0.95, 0)
    pelvis = top0 + slide * lerp(0, 0.52, p)
    t = torso_pitch(pelvis, FACE, -22)
    legs = stand_legs(t, ankles=feet(-0.20, 0.16, y=0.22), knee_out=0.25)
    for s in (1, -1):
        k, a_, toe = legs[s]
        legs[s] = (k, a_, a_ + V(-FOOT, -0.03, 0))
    arms = {s: arm_ik(t, t.top + t.L * s * 0.16 + t.f * 0.05 + t.u * 0.05, -t.u + t.L * s) for s in (1, -1)}
    E = {"pad": box(t.pelvis + t.u * 0.32 - t.f * 0.09, [t.f, t.u, EZ], [0.04, 0.40, 0.2], 27, top="padSide", side="padSide"),
         "railFar": stroke([V(0.10, 1.45, -0.28), V(0.72, 0.20, -0.28)], 0.045, "frame", 6),
         "railNear": stroke([V(0.10, 1.45, 0.28), V(0.72, 0.20, 0.28)], 0.045, "frame", 70),
         "platform": box(V(-0.20, 0.12, 0), [nrm(V(1, 0.25, 0)), nrm(V(-0.25, 1, 0)), EZ], [0.26, 0.03, 0.3], 8)}
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ leg extension and curls
@ex("leg-extensions", "con")
def leg_ext(p, br):
    t = seated(-14)
    E = seat_box()
    E.update(back_pad(lean=14, h=0.62))
    legs = {}
    for s in (1, -1):
        k, a, toe = leg_fk(t, s, 90 - 14, 6, lerp(88, 8, p))
        legs[s] = (k, a, toe)
    c = (legs[1][1] + legs[-1][1]) / 2
    E["roller"] = cyl(c + EZ * 0.16 + nrm(legs[1][1] - legs[1][0]) * -0.02 + V(0.03, 0, 0), c - EZ * 0.16 + V(0.03, 0, 0), 0.05, "padSide", "padTop", 66)
    knee = (legs[1][0] + legs[-1][0]) / 2
    E["arm"] = stroke([V(knee[0], knee[1], 0.24), c + EZ * 0.24 + V(0.03, 0, 0)], 0.04, "frame", 67)
    E["armPivot"] = ball(V(knee[0], knee[1], 0.24), 0.03, "steel", 67.2)
    arms = {s: arm_ik(t, V(0.08, SEAT_Y + 0.02, 0.24 * s), V(0.2, -0.2, s)) for s in (1, -1)}
    return scene(t, arms, legs, br, E)

@ex("seated-leg-curl", "con")
def seated_leg_curl(p, br):
    t = seated(-14)
    E = seat_box()
    E.update(back_pad(lean=14, h=0.62))
    legs = {}
    for s in (1, -1):
        legs[s] = leg_fk(t, s, 90 - 14, 6, lerp(8, 100, p))
    c = (legs[1][1] + legs[-1][1]) / 2
    E["roller"] = cyl(c + EZ * 0.16 + V(0.04, -0.05, 0), c - EZ * 0.16 + V(0.04, -0.05, 0), 0.05, "padSide", "padTop", 66)
    knee = (legs[1][0] + legs[-1][0]) / 2
    E["arm"] = stroke([V(knee[0], knee[1], 0.24), c + V(0.04, -0.05, 0.24)], 0.04, "frame", 67)
    E["armPivot"] = ball(V(knee[0], knee[1], 0.24), 0.03, "steel", 67.2)
    E["thighPad"] = cyl(V(-0.12, SEAT_Y + 0.18, -0.18), V(-0.12, SEAT_Y + 0.18, 0.18), 0.05, "padSide", "padTop", 64)
    arms = {s: arm_ik(t, V(0.08, SEAT_Y + 0.02, 0.24 * s), V(0.2, -0.2, s)) for s in (1, -1)}
    return scene(t, arms, legs, br, E)

@ex("lying-leg-curls", "con")
def lying_leg_curl(p, br):
    t = Torso(V(0.0, BENCH_TOP + 0.06, 0), -EX, DOWN, head_tilt=0.3)
    E = bench("bench", -0.70, 0.55, BENCH_TOP, 10)
    legs = {}
    for s in (1, -1):
        k = t.pelvis + EX * TH + t.L * s * 0.06
        a = deg(lerp(4, 115, p))
        sh = nrm(EX * math.cos(a) + EY * math.sin(a))
        an = k + sh * SH
        legs[s] = (k, an, an + nrm(DOWN * 0.3 + sh * -0.1 + EX) * FOOT)
    c = (legs[1][1] + legs[-1][1]) / 2
    E["roller"] = cyl(c - EZ * 0.16 + nrm(c - legs[1][0]) * 0.02 + EY * 0.04, c + EZ * 0.16 + EY * 0.04, 0.05, "padSide", "padTop", 66)
    knee = (legs[1][0] + legs[-1][0]) / 2
    E["arm"] = stroke([V(knee[0], knee[1], 0.22), c + EY * 0.04 + EZ * 0.22], 0.04, "frame", 67)
    E["armPivot"] = ball(V(knee[0], knee[1], 0.22), 0.03, "steel", 67.2)
    arms = {s: arm_ik(t, V(-0.78, BENCH_TOP - 0.06, 0.18 * s), V(0, -1, s)) for s in (1, -1)}
    return scene(t, arms, legs, br, E)

@ex("standing-leg-curl", "con")
def standing_leg_curl(p, br):
    t = standing(0.95, pitch=12)
    legs = stand_legs(t, ankles=feet(0.0))
    k = t.pelvis + nrm(DOWN + V(0.04, 0, 0)) * TH + t.L * 0.08
    a = deg(lerp(4, 110, p))
    sh = nrm(DOWN * math.cos(a) + EX * math.sin(a))
    an = k + sh * SH
    legs[1] = (k, an, an + nrm(FACE + DOWN * 0.3) * FOOT)
    arms = {s: arm_ik(t, V(-0.38, 1.12, 0.14 * s), V(0.2, -1, s)) for s in (1, -1)}
    E = {"frame": stroke([V(-0.45, 0.02, 0), V(-0.45, 1.15, 0)], 0.05, "frame", 6),
         "handle": stroke([V(-0.40, 1.12, -0.2), V(-0.40, 1.12, 0.2)], 0.035, "steel", 44),
         "roller": cyl(an + EX * 0.04 - EZ * 0.08 + EZ * 0.08 - EZ * 0.08, an + EX * 0.04 + EZ * 0.16, 0.045, "padSide", "padTop", 66),
         "kneePad": box(V(-0.16, 0.55, 0.08), [EX, EY, EZ], [0.03, 0.06, 0.08], 61, top="padSide", side="padSide")}
    E["arm"] = stroke([V(k[0], k[1], 0.20), an + EX * 0.04 + EZ * 0.20], 0.04, "frame", 67)
    E["armPivot"] = ball(V(k[0], k[1], 0.20), 0.03, "steel", 67.2)
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ lunges and step-ups
def lunge(kind="db", split=False):
    def f(p, br):
        front, back = V(-0.42, 0.08, 0.15), V(0.42, 0.10, -0.15)
        t = standing(lerp(0.93, 0.52, p), pitch=lerp(2, 6, p))
        t = torso_pitch(V(0.02, lerp(0.86, 0.54, p), 0), FACE, lerp(2, 6, p))
        legs = {}
        k, a, _ = leg_ik(t, front, FACE + EZ * 0.1)
        legs[1] = (k, a, a + FACE * FOOT)
        heel = 0.10
        k2, a2, _ = leg_ik(t, back + EY * 0.04, FACE * 1 + DOWN * 0.6)
        legs[-1] = (k2, a2, V(a2[0] - 0.08, 0.025, a2[2]))
        E = {}
        far_hand = None
        if kind == "db":
            arms = {}
            for s in (1, -1):
                hand = t.top + DOWN * 0.56 + t.L * s * 0.24
                arms[s] = arm_ik(t, hand, t.L * s * 0.3 - t.f)
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.f, SLOT_NEAR if s > 0 else SLOT_FAR))
        else:
            c, arms = bar_on_back(t)
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
            far_hand = 46
        return scene(t, arms, legs, br, E, far_hand_slot=far_hand)
    return f

ex("dumbbell-lunges", "ecc")(lunge())
ex("dumbbell-rear-lunge", "ecc")(lunge())
ex("split-squat-with-dumbbells", "ecc")(lunge(split=True))
ex("barbell-lunge", "ecc")(lunge("bb"))
ex("barbell-walking-lunge", "ecc")(lunge("bb"))

def step_up(kind="db"):
    def f(p, br):
        bh = 0.46
        q = ease(p)
        top_foot = V(-0.30, bh + 0.08, 0.13)
        t = torso_pitch(V(lerp(0.12, -0.26, q), lerp(0.80, 0.95 + bh, q), 0), FACE, lerp(18, 2, q))
        legs = {}
        k, a, _ = leg_ik(t, top_foot, FACE + EZ * 0.15)
        legs[1] = (k, a, a + FACE * FOOT)
        back_floor = V(0.14, 0.08, -0.13)
        back_up = V(-0.28, bh + 0.30, -0.13)
        lift = min(1.0, max(0.0, (q - 0.25) / 0.6))
        b = lerp(back_floor, back_up, ease(lift))
        k2, a2, _ = leg_ik(t, b, FACE)
        legs[-1] = (k2, a2, a2 + nrm(FACE + DOWN * 0.3 * (1 if q > 0.4 else 0)) * FOOT)
        E = {"box": box(V(-0.36, bh / 2, 0), [EX, EY, EZ], [0.22, bh / 2, 0.26], 10)}
        far_hand = None
        if kind == "db":
            arms = {}
            for s in (1, -1):
                hand = t.top + DOWN * 0.56 + t.L * s * 0.24
                arms[s] = arm_ik(t, hand, t.L * s * 0.3 - t.f)
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.f, SLOT_NEAR if s > 0 else SLOT_FAR))
        else:
            c, arms = bar_on_back(t)
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
            far_hand = 46
        return scene(t, arms, legs, br, E, far_hand_slot=far_hand)
    return f

ex("dumbbell-step-ups", "con")(step_up())
ex("barbell-step-ups", "con")(step_up("bb"))

# ------------------------------------------------------------------ glutes
def hip_thrust(kind="bb", bench_=True, single=False):
    def f(p, br):
        top = V(-0.36, BENCH_TOP + 0.04, 0) if bench_ else V(-0.40, 0.07, 0)
        q = p
        hip = lerp(V(0.06, 0.16 if bench_ else 0.07, 0), V(0.12, top[1] + 0.02 if bench_ else 0.34, 0), q)
        u = nrm(top - hip)
        t = Torso(hip, u, nrm(np.cross(u, EZ)) * -1 if False else nrm(EY - np.dot(EY, u) * u))
        t.top = hip + u * SPINE
        t.head = t.top + nrm(u + EY * 0.6) * (HEAD_R + HEAD_GAP)
        legs = {}
        for s in (1, -1):
            if single and s < 0:
                k = t.pelvis + nrm(lerp(-u, V(0.4, 0.9, 0), 0.0) * 0 + V(0.55, 0.25, 0)) * TH + t.L * s * 0.08
                d = nrm(-u)
                k = t.pelvis + d * TH + t.L * s * 0.08
                a = k + d * SH
                legs[s] = (k, a, a + nrm(EY + d * 0.2) * FOOT)
                continue
            ank = V(0.52 if bench_ else 0.42, 0.08, 0.17 * s)
            k, a, _ = leg_ik(t, ank, EY + EZ * 0.2 * s)
            legs[s] = (k, a, a + nrm(V(1, -0.2, 0)) * FOOT)
        E = {}
        far_hand = None
        if kind == "bb":
            c = t.pelvis + t.f * 0.12 - t.u * 0.02
            arms = {s: arm_ik(t, c + t.L * s * 0.22, -t.u + t.L * s * 0.5 + t.f * 0.3) for s in (1, -1)}
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
            far_hand = 46
        else:
            arms = {s: arm_ik(t, t.pelvis + t.L * s * 0.26 + t.u * 0.10 - t.f * 0.06, t.L * s + t.f) for s in (1, -1)}
            arms = {s: (lambda e_h: e_h)(arm_ik(t, V(-0.10, 0.04 if not bench_ else BENCH_TOP + 0.02, 0.28 * s) if not bench_ else t.top + t.L * s * 0.45 + V(0.0, -0.02, 0), V(0, 1, s))) for s in (1, -1)}
        if bench_:
            E["bench"] = box(V(-0.52, BENCH_TOP - 0.04, 0), [EX, EY, EZ], [0.16, 0.04, 0.55], 10)
            E["benchLegs"] = stroke([V(-0.52, 0.02, -0.40), V(-0.52, BENCH_TOP - 0.08, -0.40), V(-0.52, BENCH_TOP - 0.08, 0.40), V(-0.52, 0.02, 0.40)], 0.045, "frame", 9)
        return scene(t, arms, legs, br, E, far_hand_slot=far_hand)
    return f

ex("barbell-hip-thrust", "con")(hip_thrust())
ex("barbell-glute-bridge", "con")(hip_thrust(bench_=False))
ex("single-leg-glute-bridge", "con")(hip_thrust("bw", bench_=False, single=True))
ex("butt-lift-bridge", "con")(hip_thrust("bw", bench_=False))

@ex("pull-through", "con")
def pull_through(p, br):
    t = hinge_pose(p, (0.20, 0.86, 72), (0.0, 0.95, 0))
    legs = stand_legs(t, ankles=feet(0.0, 0.24), knee_out=0.5)
    c = lerp(t.top + nrm(DOWN + EX * 0.35) * 0.55, tp(t, -0.50, 0.12, 0, 1), p)
    arms = {s: arm_ik(t, c + t.L * s * 0.04, -t.f + t.L * s * 0.3) for s in (1, -1)}
    E = tower("tw", 1.05, 0.0, 1.9, slot=6)
    E["cableLine"] = stroke([V(1.05, 0.12, 0), c + V(0.08, 0, 0)], 0.012, "cable", 39)
    E["ropeN"] = stroke([c + V(0.08, 0, 0), arms[1][1]], 0.022, "cable", SLOT_NEAR + 1)
    E["ropeF"] = stroke([c + V(0.08, 0, 0), arms[-1][1]], 0.022, "cable", SLOT_FAR + 1)
    return scene(t, arms, legs, br, E)

@ex("one-legged-cable-kickback", "con")
def cable_kickback(p, br):
    t = standing(0.95, pitch=14)
    legs = stand_legs(t, ankles=feet(0.0))
    a = deg(lerp(2, 38, p))
    d = nrm(DOWN * math.cos(a) + EX * math.sin(a))
    k = t.pelvis + d * TH + t.L * 0.08
    an = k + nrm(d + EX * 0.1) * SH
    legs[1] = (k, an, an + nrm(FACE * 0.6 + DOWN) * FOOT)
    arms = {s: arm_ik(t, V(-0.50, 1.20, 0.10 * s), V(0, -1, s)) for s in (1, -1)}
    E = tower("tw", -0.62, 0.0, 1.9, slot=6)
    E.update(cable("c", V(-0.62, 0.12, 0), an, SLOT_NEAR - 3))
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ calves
def calf_raise(kind="machine"):
    def f(p, br):
        lift = 0.10 * p
        base_y = 0.08 + (0.06 if kind in ("machine", "smith", "bb") else 0.0)
        t = standing(0.95 + base_y - 0.08 + lift)
        ankles = {s: V(0.0, base_y + lift, 0.15 * s) for s in (1, -1)}
        legs = {}
        for s in (1, -1):
            k, a, _ = leg_ik(t, ankles[s], FACE + EZ * 0.1 * s)
            toe_y = base_y - 0.055
            legs[s] = (k, a, a + nrm(V(-FOOT * math.cos(math.asin(min(0.95, (a[1] - toe_y) / FOOT))), toe_y - a[1], 0)) * FOOT)
        E = {}
        far_hand = None
        if base_y > 0.08:
            E["step"] = box(V(-0.12, 0.035, 0), [EX, EY, EZ], [0.10, 0.035, 0.30], 8)
        if kind == "machine":
            arms = {s: arm_ik(t, t.top + t.L * s * 0.18 + t.u * 0.08 + t.f * 0.06, -t.u + t.L * s) for s in (1, -1)}
            for s in (1, -1):
                E[f"shoulderPad{s}"] = cyl(t.top + t.L * s * 0.06 + t.u * 0.05 - t.f * 0.10, t.top + t.L * s * 0.06 + t.u * 0.05 + t.f * 0.10, 0.05, "padSide", "padTop", SLOT_NEAR + 2 if s > 0 else SLOT_FAR - 2)
            E["frame"] = stroke([V(0.20, 0.02, 0), V(0.20, 1.95, 0)], 0.05, "frame", 6)
            E["lever"] = stroke([V(0.42, 1.55, 0), t.top + t.u * 0.05 + EX * 0.02], 0.05, "frame", 6.5)
            E["leverPivot"] = ball(V(0.42, 1.55, 0), 0.03, "steel", 6.6)
            E["leverMount"] = stroke([V(0.20, 1.55, 0), V(0.42, 1.55, 0)], 0.05, "frame", 6)
        elif kind in ("bb", "smith"):
            c, arms = bar_on_back(t)
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
            far_hand = 46
            if kind == "smith":
                E.update(smith_frame(c[0], zr=0.66))
        else:
            arms = {}
            for s in (1, -1):
                hand = t.top + DOWN * 0.56 + t.L * s * 0.22
                arms[s] = arm_ik(t, hand, t.L * s * 0.3 - t.f)
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.f, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, legs, br, E, far_hand_slot=far_hand)
    return f

ex("standing-calf-raises", "con")(calf_raise())
ex("standing-barbell-calf-raise", "con")(calf_raise("bb"))
ex("standing-dumbbell-calf-raise", "con")(calf_raise("db"))
ex("smith-machine-calf-raise", "con")(calf_raise("smith"))

@ex("seated-calf-raise", "con")
def seated_calf(p, br):
    t = seated(0)
    lift = 0.08 * p
    legs = {}
    for s in (1, -1):
        ank = V(-0.38, 0.14 + lift, 0.14 * s)
        k, a, _ = leg_ik(t, ank, EY + FACE * 0.5 + EZ * 0.2 * s)
        legs[s] = (k, a, a + nrm(V(-FOOT, 0.10 - 0.055 - a[1] + 0.0, 0)) * FOOT)
    E = seat_box()
    E["step"] = box(V(-0.45, 0.05, 0), [EX, EY, EZ], [0.08, 0.05, 0.28], 8)
    kc = (legs[1][0] + legs[-1][0]) / 2
    E["kneePad"] = cyl(kc + V(0, 0.07, -0.22), kc + V(0, 0.07, 0.22), 0.05, "padSide", "padTop", 66)
    piv = V(0.40, 0.40, 0.26)
    E["padLever"] = stroke([piv, kc + V(0.0, 0.07, 0.26)], 0.045, "frame", 67)
    E["padPivot"] = ball(piv, 0.03, "steel", 67.2)
    E["padStand"] = stroke([V(0.40, 0.02, 0.26), piv], 0.045, "frame", 67)
    arms = {s: arm_ik(t, kc + V(0, 0.13, 0.16 * s), V(0, -1, s)) for s in (1, -1)}
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ inner and outer thigh
def thigh_machine(abductor=True):
    def f(p, br):
        t = seated(-12)
        E = seat_box()
        E.update(back_pad(lean=12, h=0.6))
        spread = lerp(8, 34, p) if abductor else lerp(34, 8, p)
        legs = {s: leg_fk(t, s, 78, spread, 80) for s in (1, -1)}
        for s in (1, -1):
            k = legs[s][0]
            side = 1 if abductor else -1
            E[f"pad{s}"] = cyl(k + V(0.08, 0.0, side * 0.05 * s) - EX * 0.12, k + V(0.08, 0, side * 0.05 * s) + EX * 0.06, 0.045, "padSide", "padTop", SLOT_NEAR + 2 if s > 0 else SLOT_FAR - 2)
        arms = {s: arm_ik(t, V(0.10, SEAT_Y + 0.02, 0.26 * s), V(0.2, -0.2, s)) for s in (1, -1)}
        return scene(t, arms, legs, br, E)
    return f

ex("thigh-abductor", "con")(thigh_machine(True))
ex("thigh-adductor", "con")(thigh_machine(False))
