from setups import *
from ex_chest import smith_frame
from ex_shoulders import hang

def feet(x=0.0, stance=0.15, y=0.08, stagger=0.0):
    return {1: V(x - stagger, y, stance), -1: V(x + stagger, y, -stance)}

# ------------------------------------------------------------------ hanging: pull-ups and chin-ups
BAR_Y = 2.25

def pull_frame(x, z=0.75):
    return {"pbPostFar": stroke([V(x, 0.02, -z), V(x, BAR_Y + 0.05, -z)], 0.05, "frame", 6),
            "pbPostNear": stroke([V(x, 0.02, z), V(x, BAR_Y + 0.05, z)], 0.05, "frame", 72),
            "pbBar": stroke([V(x, BAR_Y, -z), V(x, BAR_Y, z)], 0.035, "steel", 44)}

def pullup(width, weighted=False, chin=False):
    def f(p, br):
        bx = 0.0
        hang_drop = math.sqrt(0.58 ** 2 - width ** 2)          # straight-arm hang that still reaches the bar
        top = lerp(V(0.03, BAR_Y - hang_drop, 0), V(0.10, BAR_Y - 0.10, 0), p)
        t = Torso(top - EY * SPINE + V(0.02, 0, 0) * 0, EY, FACE * 1 + EY * 0)
        t = torso_pitch(top - EY * SPINE, FACE, -6)
        t.top = top
        t.head = t.top + t.u * (HEAD_R + HEAD_GAP) + t.f * 0.02
        arms = {s: arm_ik(t, V(bx, BAR_Y, width * s), (t.L * s * (0.3 if chin else 1.0) + t.f * (1.0 if chin else 0.2) - EY * 0.4)) for s in (1, -1)}
        legs = {s: leg_fk(t, s, 12, 4, 70) for s in (1, -1)}
        E = pull_frame(bx)
        if weighted:
            E["weightPlate"] = cyl(t.pelvis + t.f * 0.10 - EY * 0.28 - t.L * 0.02, t.pelvis + t.f * 0.10 - EY * 0.28 + t.L * 0.02, 0.16, "plate", "plateFace", SLOT_TORSO + 3)
            E["weightChain"] = stroke([t.pelvis + t.f * 0.05, t.pelvis + t.f * 0.10 - EY * 0.14], 0.012, "steel", SLOT_TORSO + 2)
        return scene(t, arms, legs, br, E, far_hand_slot=45)
    return f

ex("pullups", "con")(pullup(0.36))
ex("weighted-pullups", "con")(pullup(0.36, weighted=True))
ex("chin-up", "con")(pullup(0.16, chin=True))
ex("weighted-chin-up", "con")(pullup(0.16, weighted=True, chin=True))

# ------------------------------------------------------------------ lat pulldowns
def pulldown_station(t):
    E = seat_box(x=0.10)
    E["thighPad"] = cyl(V(-0.16, 0.70, -0.2), V(-0.16, 0.70, 0.2), 0.05, "padSide", "padTop", 59.5)
    E["thighPadPost"] = stroke([V(-0.16, 0.70, 0), V(0.0, 0.45, 0)], 0.04, "frame", 28)
    E["towerPost"] = stroke([V(0.38, 0.02, 0), V(0.38, 2.30, 0)], 0.05, "frame", 6)
    E["towerArm"] = stroke([V(0.38, 2.30, 0), V(-0.12, 2.30, 0)], 0.05, "frame", 6)
    E["towerStack"] = box(V(0.38, 0.40, 0), [EX, EY, EZ], [0.08, 0.36, 0.11], 5, top="stack", side="stack")
    return E

def pulldown(width, attach="bar", one_arm=False):
    def f(p, br):
        t = seated(lerp(-8, -18, p), x=0.10)
        legs = seated_legs(t, foot_x=-0.30)
        pul = V(-0.12, 2.28, 0)
        up = math.sqrt(max(0.56 ** 2 - width ** 2, 0.2)) - 0.02
        c = lerp(tp(t, up, 0.08, 0, 1), tp(t, -0.04, 0.20, 0, 1), p)
        arms, E = {}, pulldown_station(t)
        for s in (1, -1):
            if one_arm and s < 0:
                arms[s] = arm_fk(t, s, 10, 25, 30)
                continue
            hand = (c + t.L * s * width) if not one_arm else lerp(tp(t, 0.58, 0.10, 0.10, s), tp(t, -0.04, 0.12, 0.20, s), p)
            arms[s] = arm_ik(t, hand, t.L * s * (1.0 if width > 0.2 else 0.5) - t.u * 0.3 + t.f * (0.0 if width > 0.2 else 0.6))
        if one_arm:
            E.update(cable("c", pul, arms[1][1], SLOT_NEAR + 1, EY, "handle"))
        elif attach == "v":
            E.update(cable("c", pul, c, SLOT_TORSO + 6))
            E["vBar"] = stroke([c - t.L * 0.07, c + t.f * 0.06, c + t.L * 0.07], 0.026, "steel", SLOT_TORSO + 6)
        else:
            E.update(cable("c", pul, c, SLOT_TORSO + 6, t.L, "bar"))
            E["cBar"] = stroke([c - t.L * max(width + 0.12, 0.3), c + t.L * max(width + 0.12, 0.3)], 0.026, "steel", SLOT_TORSO + 6)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if not one_arm else None)
    return f

ex("wide-grip-lat-pulldown", "con")(pulldown(0.40))
ex("close-grip-front-lat-pulldown", "con")(pulldown(0.14))
ex("underhand-cable-pulldowns", "con")(pulldown(0.17))
ex("v-bar-pulldown", "con")(pulldown(0.05, "v"))
ex("one-arm-lat-pulldown", "con")(pulldown(0.0, one_arm=True))

@ex("straight-arm-pulldown", "con")
def straight_arm_pulldown(p, br):
    t = standing(0.93, pitch=22)
    legs = stand_legs(t, ankles=feet(0.0))
    pul = V(-0.85, 2.0, 0)
    E = tower("tw", -0.85, 0.0, 2.05, slot=6)
    fl = lerp(150, 12, p)
    arms = {s: arm_fk(t, s, fl, 12, 6) for s in (1, -1)}
    c = (arms[1][1] + arms[-1][1]) / 2
    E.update(cable("c", pul, c, SLOT_TORSO + 6, t.L, "bar"))
    return scene(t, arms, legs, br, E, far_hand_slot=46)

@ex("bent-arm-barbell-pullover", "ecc")
def bb_pullover(p, br):
    t = supine(0)
    ph = deg(lerp(6, 100, p))
    c = t.top + (t.f * math.cos(ph) + t.u * math.sin(ph)) * 0.47
    arms = {s: arm_ik(t, c + t.L * s * 0.15, t.L * s + t.f * 0.3) for s in (1, -1)}
    E = bench_for(0)
    E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64, plate_in=0.30, plate_out=0.36, half=0.42, r=0.13))
    return scene(t, arms, supine_legs(t), br, E, far_hand_slot=46, far_leg_split=31)

# ------------------------------------------------------------------ bent-over rows
def bent(pitch=68):
    return torso_pitch(V(0.16, 0.86, 0), FACE, pitch, head_tilt=0.45)

def bb_row(grip=0.25, kind="bb"):
    def f(p, br):
        t = bent()
        legs = stand_legs(t, ankles=feet(-0.04))
        c = lerp(tp(t, -0.06, 0.53, 0, 1), tp(t, -0.24, 0.12, 0, 1), p)
        if kind == "smith":
            c = V(tp(t, -0.15, 0.34, 0, 1)[0], c[1], 0)    # the bar rides the rails: x never changes
        arms, E = {}, {}
        for s in (1, -1):
            hand = c + t.L * s * grip
            arms[s] = arm_ik(t, hand, -t.f + t.L * s * 0.5 - t.u * 0.3)
            if kind == "db":
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.u, SLOT_NEAR if s > 0 else SLOT_FAR))
        if kind in ("bb", "smith"):
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
        if kind == "smith":
            E.update(smith_frame(tp(t, -0.15, 0.34, 0, 1)[0], zr=0.66))
        if kind == "tbar":
            pivot = V(1.15, 0.05, 0)
            E["tbarShaft"] = stroke([pivot, c + nrm(c - pivot) * 0.20], 0.03, "steel", SLOT_TORSO + 5)
            E["tbarPlate"] = cyl(c + nrm(c - pivot) * 0.12 - nrm(c - pivot) * 0.0, c + nrm(c - pivot) * 0.18, 0.17, "plate", "plateFace", SLOT_TORSO + 6)
            E["tbarHandle"] = stroke([c - t.L * 0.12, c + t.L * 0.12], 0.026, "steel", SLOT_TORSO + 5.5)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind != "db" else None)
    return f

ex("bent-over-barbell-row", "con")(bb_row())
ex("reverse-grip-bent-over-rows", "con")(bb_row(0.20))
ex("bent-over-two-dumbbell-row", "con")(bb_row(0.20, "db"))
ex("smith-machine-bent-over-row", "con")(bb_row(0.25, "smith"))
ex("t-bar-row-with-handle", "con")(bb_row(0.10, "tbar"))

@ex("one-arm-dumbbell-row", "con")
def one_arm_row(p, br):
    # far knee and far hand on the bench, near arm rows
    t = torso_pitch(V(0.24, 0.80, -0.02), FACE, 82, head_tilt=0.4)
    E = bench("bench", -0.55, 0.55, BENCH_TOP, 10, z=0.14)
    E["bench"] = None
    E = {k: v for k, v in bench("bench", -0.55, 0.55, BENCH_TOP, 10).items()}
    for k in list(E):
        E[k] = dict(E[k])
    legs = {}
    kf, af, tf = V(0.30, BENCH_TOP + 0.03, -0.08), V(0.62, BENCH_TOP + 0.04, -0.08), V(0.72, BENCH_TOP + 0.02, -0.08)
    legs[-1] = (kf, af, tf)
    legs[1] = leg_ik(t, V(0.28, 0.08, 0.32), V(-0.5, 0.3, 0.6))
    farhand = V(-0.36, BENCH_TOP + 0.03, -0.06)
    arms = {-1: arm_ik(t, farhand, V(0.3, 0, -1))}
    hand = lerp(tp(t, -0.04, 0.56, 0.16, 1), tp(t, -0.24, 0.10, 0.24, 1), p)
    arms[1] = arm_ik(t, hand, -t.f - t.u * 0.4 + t.L * 0.2)
    E.update(dumbbell("db", hand, t.u, SLOT_NEAR))
    for k in E:
        if k.startswith("bench"):
            E[k]["slot"] = 12 if "Pad" not in k else 14
    return scene(t, arms, legs, br, E)

def seated_row(one_arm=False, high=False):
    def f(p, br):
        if high:
            t = seated(lerp(4, -6, p))
        else:
            t = torso_pitch(V(0.20, 0.26, 0), FACE, lerp(18, -8, p))
        if high:
            legs = seated_legs(t)
            E = seat_box()
            t0 = seated(4)                                   # the pad is bolted to the machine: place it from the start pose
            E["chestPad"] = box(tp(t0, -0.15, 0.17, 0, 1), [t0.f, t0.u, t0.L], [0.035, 0.18, 0.14], 45, top="padSide", side="padSide")
            E["frame"] = stroke([V(-0.25, 0.02, 0), V(-0.25, 1.90, 0)], 0.05, "frame", 6)
            E["frameTop"] = stroke([V(-0.25, 1.90, -0.45), V(-0.25, 1.90, 0.45)], 0.05, "frame", 6)
        else:
            legs = {s: leg_ik(t, V(-0.48, 0.24, 0.16 * s), V(0, 1, 0.3 * s), foot_dir=V(-0.2, 1, 0)) for s in (1, -1)}
            E = {"seatBeam": box(V(0.25, 0.10, 0), [EX, EY, EZ], [0.45, 0.10, 0.14], 10),
                 "footPlate": box(V(-0.58, 0.22, 0), [EX, EY, EZ], [0.03, 0.14, 0.2], 11, top="padSide", side="padSide")}
            E.update(tower("tw", -0.80, 0.0, 1.0, slot=6))
        arms = {}
        pul = V(-0.80, 0.30, 0) if not high else None
        for s in (1, -1):
            if one_arm and s < 0:
                arms[s] = arm_fk(t, s, 10, 15, 20)
                continue
            lat = 0.10 if not one_arm else 0.14
            if high:
                hand = lerp(tp(t, 0.30, 0.42, 0.26, s), tp(t, -0.12, 0.10, 0.32, s), p)
            else:
                hand = lerp(tp(t, -0.10, 0.56, lat, s), tp(t, -0.30, 0.10, lat + 0.06, s), p)
            arms[s] = arm_ik(t, hand, -t.f * 0.2 + t.L * s * 0.6 - t.u * 0.6)
            if high:
                tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
                E["lever" + tag] = stroke([V(-0.25, 1.90, 0.12 * s), hand], 0.04, "frame", slot - 0.5)
                E["grip" + tag] = stroke([hand - t.u * 0.07, hand + t.u * 0.07], 0.034, "steel", slot)
        if not high:
            if one_arm:
                E.update(cable("c", pul, arms[1][1], SLOT_NEAR + 1, EY, "handle"))
            else:
                c = (arms[1][1] + arms[-1][1]) / 2
                E.update(cable("c", pul, c, SLOT_TORSO + 6))
                E["vBar"] = stroke([arms[-1][1], c + t.f * 0.05, arms[1][1]], 0.026, "steel", SLOT_TORSO + 6)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if not one_arm else None)
    return f

ex("seated-cable-rows", "con")(seated_row())
ex("seated-one-arm-cable-pulley-rows", "con")(seated_row(one_arm=True))
ex("leverage-high-row", "con")(seated_row(high=True))

def prone_incline(kind):
    """Chest-supported: lying face down on a 35 degree bench."""
    def f(p, br):
        a = deg(35)
        hip = V(0.30, 0.62, 0)
        u = V(-math.cos(a), math.sin(a), 0)
        fdir = V(-math.sin(a), -math.cos(a), 0)
        t = Torso(hip - fdir * 0.06, u, fdir, head_tilt=0.3)
        legs = {s: leg_ik(t, V(0.78, 0.08, 0.16 * s), V(-0.3, 1, 0.3 * s), foot_dir=V(-0.6, -0.2, 0)) for s in (1, -1)}
        E = {}
        # pad under the chest and belly
        c = hip + u * 0.32 + fdir * 0.04
        E["pad"] = box(c, [u, -fdir, EZ], [0.42, 0.04, 0.15], 30)
        E["padPost"] = stroke([V(0.18, 0.02, 0), V(0.18, 0.55, 0)], 0.05, "frame", 28)
        E["padFoot"] = stroke([V(-0.25, 0.02, 0), V(0.55, 0.02, 0)], 0.05, "frame", 28)
        arms = {}
        lo, hi = tp(t, -0.04, 0.56, 0, 1), tp(t, -0.22, 0.12, 0, 1)
        c2 = lerp(lo, hi, p)
        for s in (1, -1):
            if kind == "spider":
                e, h = arm_fk(t, s, 92, 8, lerp(6, 130, p), bend=-t.u)
                arms[s] = (e, h)
                continue
            hand = c2 + t.L * s * (0.24 if kind == "bb" else 0.18)
            arms[s] = arm_ik(t, hand, -t.f + t.L * s * 0.4 - t.u * 0.3)
            if kind == "db":
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.u, SLOT_NEAR if s > 0 else SLOT_FAR))
            if kind == "tbar":
                tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
                E["grip" + tag] = stroke([hand - t.L * s * 0.0 - t.u * 0.06, hand + t.u * 0.06], 0.03, "steel", slot)
        if kind == "bb":
            E.update(barbell("bar", c2, t.L, far_slot=18, near_slot=64))
        if kind == "spider":
            c3 = (arms[1][1] + arms[-1][1]) / 2
            E.update(barbell("bar", c3, t.L, far_slot=18, near_slot=64, half=0.45, plate_in=0.32, plate_out=0.38, r=0.13))
        if kind == "tbar":
            c3 = (arms[1][1] + arms[-1][1]) / 2
            E["tbarArm"] = stroke([V(0.95, 0.30, 0), c3], 0.04, "frame", SLOT_TORSO + 4)
            E["tbarHandle"] = stroke([arms[-1][1], arms[1][1]], 0.03, "steel", SLOT_TORSO + 5)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind in ("bb", "spider", "tbar") else None)
    return f

ex("incline-bench-pull", "con")(prone_incline("bb"))
ex("dumbbell-incline-row", "con")(prone_incline("db"))
ex("lying-t-bar-row", "con")(prone_incline("tbar"))
ex("spider-curl", "con")(prone_incline("spider"))

# ------------------------------------------------------------------ hinges: deadlifts, good mornings
def hinge_pose(p, start, end):
    """start/end: (pelvis_x, pelvis_y, pitch)."""
    px, py, pi = [lerp(a, b, p) for a, b in zip(start, end)]
    return torso_pitch(V(px, py, 0), FACE, pi, head_tilt=0.25 * pi / 60)

def deadlift(kind="conv", floor_y=0.0):
    def f(p, br):
        # p: 0 bottom (bar on floor), 1 standing
        q = ease(p)
        if kind == "sumo":
            start, end, stance = (0.14, 0.56 + floor_y, 42), (0.02, 0.95 + floor_y, 0), 0.36
        elif kind == "rack":
            start, end, stance = (0.18, 0.74, 38), (0.02, 0.95, 0), 0.15
        else:
            start, end, stance = (0.28, 0.50 + floor_y, 58), (0.02, 0.95 + floor_y, 0), 0.15
        t = hinge_pose(q, start, end)
        legs = stand_legs(t, ankles=feet(0.0, stance, 0.08 + floor_y), knee_out=0.6 if kind == "sumo" else 0.2)
        c = t.top + DOWN * 0.56
        grip = 0.15 if kind == "sumo" else 0.24
        arms = {s: arm_ik(t, c + t.L * s * grip, t.L * s * 0.2 - t.f * 0.5) for s in (1, -1)}
        E = barbell("bar", c, t.L, far_slot=18, near_slot=64)
        if floor_y:
            E["platform"] = box(V(0.0, floor_y / 2, 0), [EX, EY, EZ], [0.35, floor_y / 2, 0.42], 3)
        if kind == "rack":
            for s, sl in ((1, 72), (-1, 6)):
                E[f"rackPost{s}"] = stroke([V(0.10, 0.02, 0.66 * s), V(0.10, 1.40, 0.66 * s)], 0.05, "frame", sl)
                E[f"rackPin{s}"] = stroke([V(0.10, 0.52, 0.66 * s), V(-0.30, 0.52, 0.66 * s)], 0.04, "steel", sl)
        return scene(t, arms, legs, br, E, far_hand_slot=46)
    return f

ex("barbell-deadlift", "con")(deadlift())
ex("deficit-deadlift", "con")(deadlift(floor_y=0.08))
ex("rack-pulls", "con")(deadlift("rack"))
ex("sumo-deadlift", "con")(deadlift("sumo"))

def rdl(kind="bb", knee=True, depth_=72):
    def f(p, br):
        q = p
        t = hinge_pose(q, (0.02, 0.95, 0), (0.20 if knee else 0.24, 0.88 if knee else 0.92, depth_))
        legs = stand_legs(t, ankles=feet(0.0, 0.14))
        c = t.top + DOWN * 0.56 + FACE * 0.0
        arms = {s: arm_ik(t, c + t.L * s * (0.22 if kind == "bb" else 0.16), t.L * s * 0.2 - t.f * 0.5) for s in (1, -1)}
        E = {}
        if kind == "bb":
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
        else:
            for s in (1, -1):
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), arms[s][1], t.L, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind == "bb" else None)
    return f

ex("romanian-deadlift", "ecc")(rdl())
ex("stiff-legged-barbell-deadlift", "ecc")(rdl(knee=False, depth_=82))
ex("stiff-legged-dumbbell-deadlift", "ecc")(rdl("db", knee=False, depth_=82))

def good_morning(seated_=False, straight=False):
    def f(p, br):
        if seated_:
            t = torso_pitch(V(0.12, SEAT_Y + 0.06, 0), FACE, lerp(0, 55, p))
            legs = seated_legs(t)
            E = seat_box(slot=12)
        else:
            t = hinge_pose(p, (0.02, 0.95, 0), (0.18 if not straight else 0.22, 0.90, 80))
            legs = stand_legs(t, ankles=feet(0.0, 0.15))
            E = {}
        c = t.top - t.f * 0.08 + t.u * 0.02
        arms = {s: arm_ik(t, c + t.L * s * 0.32, -t.u + t.L * s * 0.4 + t.f * 0.2) for s in (1, -1)}
        E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
        return scene(t, arms, legs, br, E, far_hand_slot=46)
    return f

ex("good-morning", "ecc")(good_morning())
ex("stiff-leg-barbell-good-morning", "ecc")(good_morning(straight=True))
ex("seated-good-mornings", "ecc")(good_morning(seated_=True))

@ex("kettlebell-one-legged-deadlift", "ecc")
def kb_single_leg(p, br):
    t = hinge_pose(p, (0.02, 0.95, 0), (0.12, 0.90, 82))
    # standing on the far leg; the near leg swings back in line with the torso
    legs = {-1: stand_legs(t, ankles=feet(0.0, 0.10))[-1]}
    back = nrm(-t.u)
    leg_dir = nrm(lerp(DOWN + V(0.05, 0, 0), back, p * 0.95))
    k = t.pelvis + leg_dir * TH + t.L * 0.06
    a = k + leg_dir * SH
    legs[1] = (k, a, a + nrm(lerp(FACE, DOWN, p)) * FOOT)
    c = t.top + DOWN * 0.56
    arms = {1: arm_ik(t, c + t.L * 0.06, -t.f), -1: arm_fk(t, -1, 4, 30, 20)}
    E = kettlebell("kb", c + t.L * 0.06, t.L, SLOT_NEAR + 1)
    return scene(t, arms, legs, br, E)

@ex("power-clean", "con")
def power_clean(p, br):
    if p < 0.6:
        q = ease(p / 0.6)
        t = hinge_pose(q, (0.28, 0.50, 58), (0.00, 0.97, -4))
        heel = 0.0
        legs = stand_legs(t, ankles=feet(0.0, 0.15))
        c = t.top + DOWN * 0.56
        arms = {s: arm_ik(t, c + t.L * s * 0.24, t.L * s * 0.2 - t.f * 0.5) for s in (1, -1)}
    else:
        q = ease((p - 0.6) / 0.4)
        t = hinge_pose(q, (0.00, 0.97, -4), (0.10, 0.80, 12))
        legs = stand_legs(t, ankles=feet(0.0, 0.18))
        lo = t.top + DOWN * 0.56
        rack = tp(t, -0.02, 0.17, 0, 1)
        c = lerp(lo, rack, q)
        arms = {s: arm_ik(t, c + t.L * s * 0.24, lerp(t.L * s * 0.2 - t.f * 0.5, t.f + t.L * s * 0.4 - t.u * 0.2, q)) for s in (1, -1)}
    E = barbell("bar", c, t.L, far_slot=18, near_slot=64)
    return scene(t, arms, legs, br, E, far_hand_slot=46)

# ------------------------------------------------------------------ back extensions
def hyper(weighted=False, ghr=False, reverse=False):
    def f(p, br):
        HB = 0.85
        E = bench("bench", -0.05, 1.05, HB, 10)
        if reverse:
            # torso on the bench, legs swing up off the end
            t = Torso(V(-0.02, HB + 0.06, 0), V(1, 0, 0), DOWN, head_tilt=0.2)
            t = Torso(V(-0.02, HB + 0.06, 0), V(1, 0, 0), DOWN)
            ang = deg(lerp(-72, 5, p))
            d = nrm(V(-math.cos(ang), math.sin(ang), 0))
            legs = {}
            for s in (1, -1):
                k = t.pelvis + d * TH + t.L * s * 0.06
                a = k + d * SH + t.L * s * 0.04
                legs[s] = (k, a, a + nrm(DOWN + d * -0.2) * FOOT)
            arms = {s: arm_ik(t, V(1.02, HB - 0.02, 0.12 * s), DOWN + t.L * s) for s in (1, -1)}
            return scene(t, arms, legs, br, E)
        hipx = 0.02
        ang = deg(lerp(-70, 8, p))      # torso angle below/above horizontal, head toward -x
        u = V(-math.cos(ang), math.sin(ang), 0)
        fdir = nrm(np.cross(u, EZ)) if True else None
        fdir = V(-math.sin(ang), -math.cos(ang), 0)
        t = Torso(V(hipx, HB + 0.06, 0), u, fdir, head_tilt=0.2)
        legs = {}
        for s in (1, -1):
            if ghr:
                k = V(0.30, HB + 0.04, 0.08 * s)
                a = V(0.72, HB + 0.10, 0.08 * s)
            else:
                k = V(0.45, HB + 0.05, 0.08 * s)
                a = V(0.88, HB + 0.05, 0.08 * s)
            legs[s] = (k, a, a + V(0.03, -0.12, 0))
        if weighted:
            arms = {s: arm_fk(t, s, 70, 10, 150, bend=-t.L * s) for s in (1, -1)}
        else:
            arms = {s: arm_fk(t, s, 160, 30, 110, bend=-t.f) for s in (1, -1)}
        if weighted:
            c = tp(t, -0.10, 0.14, 0, 1)
            E["plate"] = cyl(c - t.f * 0.02, c + t.f * 0.02, 0.16, "plate", "plateFace", SLOT_NEAR - 1)
        if ghr:
            E["roller"] = cyl(V(0.80, HB + 0.16, -0.14), V(0.80, HB + 0.16, 0.14), 0.05, "padSide", "padTop", 64)
        else:
            E["roller"] = cyl(V(0.98, HB + 0.16, -0.14), V(0.98, HB + 0.16, 0.14), 0.05, "padSide", "padTop", 64)
        return scene(t, arms, legs, br, E)
    return f

ex("hyperextensions-with-no-hyperextension-bench", "con")(hyper())
ex("weighted-hyperextensions-with-no-hyperextension-bench", "con")(hyper(weighted=True))
ex("reverse-hyperextension", "con")(hyper(reverse=True))

def ghr(weighted=False):
    def f(p, br):
        # kneeling on the pad, ankles hooked; body pivots at the knees from horizontal to upright
        knee = V(0.0, 0.62, 0)
        ang = deg(lerp(85, 8, p))      # angle of the thigh-torso line above horizontal (head toward -x)
        d = V(-math.cos(ang), math.sin(ang), 0)
        pelvis = knee + d * TH
        t = Torso(pelvis, d, V(-math.sin(ang), -math.cos(ang), 0), head_tilt=0.2)
        legs = {s: (knee + EZ * 0.08 * s, V(0.42, 0.66, 0.08 * s), V(0.44, 0.78, 0.08 * s)) for s in (1, -1)}
        arms = {s: arm_fk(t, s, 70, 10, 150, bend=-t.L * s) for s in (1, -1)}
        E = {"pad": box(V(0.06, 0.58, 0), [EX, EY, EZ], [0.14, 0.04, 0.16], 30),
             "footPad": cyl(V(0.48, 0.74, -0.14), V(0.48, 0.74, 0.14), 0.05, "padSide", "padTop", 62),
             "frame": stroke([V(-0.30, 0.02, 0), V(0.06, 0.54, 0), V(0.48, 0.70, 0), V(0.60, 0.02, 0)], 0.05, "frame", 8)}
        if weighted:
            c = tp(t, -0.10, 0.14, 0, 1)
            E["plate"] = cyl(c - t.f * 0.02, c + t.f * 0.02, 0.16, "plate", "plateFace", SLOT_NEAR - 1)
        return scene(t, arms, legs, br, E)
    return f

ex("glute-ham-raise", "ecc")(ghr())
ex("weighted-glute-ham-raise", "ecc")(ghr(True))
