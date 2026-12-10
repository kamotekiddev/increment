from setups import *
from ex_back import feet, pull_frame
from ex_chest import two_towers
from ex_shoulders import hang, upright_bench

def ez(name, c, axis, far_slot=18, near_slot=64):
    return barbell(name, c, axis, far_slot, near_slot, half=0.48, plate_in=0.33, plate_out=0.39, r=0.14)

# ------------------------------------------------------------------ standing curls
def curl_arm(t, s, p, flex_top=18, abd=6, elbow_top=138):
    return arm_fk(t, s, lerp(2, flex_top, p), abd, lerp(6, elbow_top, p))

def bb_curl(kind="bb", grip=0.20):
    def f(p, br):
        t = standing(0.95, pitch=-2)
        legs = stand_legs(t, ankles=feet(0.0))
        arms = {}
        for s in (1, -1):
            e = t.top + nrm(-t.u * math.cos(deg(lerp(2, 16, p))) + t.f * math.sin(deg(lerp(2, 16, p))) + t.L * s * 0.25) * UA
            fa = nrm(-t.u * math.cos(deg(lerp(6, 145, p))) + t.f * math.sin(deg(lerp(6, 145, p))))
            arms[s] = (e, e + fa * FA)
        c = (arms[1][1] + arms[-1][1]) / 2
        E = ez("bar", c, t.L) if kind == "ez" else barbell("bar", c, t.L, far_slot=18, near_slot=64)
        if kind == "cable":
            E = {"cBar": stroke([c - t.L * 0.24, c + t.L * 0.24], 0.026, "steel", SLOT_TORSO + 6)}
            E.update(tower("tw", -0.70, 0.0, 1.9, slot=6))
            E.update(cable("c", V(-0.70, 0.12, 0), c, SLOT_TORSO + 6))
        if kind == "rope":
            E = tower("tw", -0.70, 0.0, 1.9, slot=6)
            knot = c + t.f * 0.10 - t.u * 0.08
            E["ropeN"] = stroke([knot, arms[1][1]], 0.022, "cable", SLOT_NEAR + 1)
            E["ropeF"] = stroke([knot, arms[-1][1]], 0.022, "cable", SLOT_FAR + 1)
            E["cableLine"] = stroke([V(-0.70, 0.12, 0), knot], 0.012, "cable", 7)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind not in ("rope",) else None)
    return f

ex("barbell-curl", "con")(bb_curl())
ex("reverse-barbell-curl", "con")(bb_curl())
ex("ez-bar-curl", "con")(bb_curl("ez"))
ex("close-grip-ez-bar-curl", "con")(bb_curl("ez"))
ex("standing-biceps-cable-curl", "con")(bb_curl("cable"))
ex("cable-hammer-curls-rope-attachment", "con")(bb_curl("rope"))

def db_curl(hammer=False, one=False, seated_=False, incline=False):
    def f(p, br):
        if incline:
            t = supine(50)
            legs = supine_legs(t)
        elif seated_:
            t = seated(0)
            legs = seated_legs(t)
        else:
            t = standing(0.95, pitch=-2)
            legs = stand_legs(t, ankles=feet(0.0))
        arms, E = {}, {}
        if incline:
            E.update(bench_for(50))
        if seated_:
            E.update(seat_box(post=True))
        for s in (1, -1):
            if one and s < 0:
                arms[s] = hang(t, s) if not incline else (t.top + DOWN * UA + t.L * s * 0.08, t.top + DOWN * (UA + FA) + t.L * s * 0.1)
                if not incline:
                    E.update(dumbbell("dbF", arms[s][1], t.f if hammer else t.L, SLOT_FAR))
                continue
            if incline:
                down = nrm(DOWN + t.L * s * 0.18)
                fwd = nrm(FACE * 1 + EY * 0)
                e = t.top + down * UA
                a = deg(lerp(6, 140, p))
                h = e + (down * math.cos(a) + nrm(V(-1, 0, 0)) * math.sin(a)) * FA
            else:
                up_ang = lerp(2, 14, p)
                d = nrm(-t.u * math.cos(deg(up_ang)) + t.f * math.sin(deg(up_ang)) + t.L * s * 0.16)
                e = t.top + d * UA
                a = deg(lerp(6, 142, p))
                b = t.f - np.dot(t.f, d) * d
                h = e + (d * math.cos(a) + nrm(b) * math.sin(a)) * FA
            arms[s] = (e, h)
            fa = nrm(h - e)
            axis = nrm(np.cross(fa, t.L)) if hammer else t.L
            E.update(dumbbell("db" + ("N" if s > 0 else "F"), h, axis, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, legs, br, E, far_leg_split=31 if incline else None)
    return f

ex("dumbbell-bicep-curl", "con")(db_curl())
ex("zottman-curl", "con")(db_curl())
ex("hammer-curls", "con")(db_curl(hammer=True))
ex("alternate-hammer-curl", "con")(db_curl(hammer=True, one=True))
ex("seated-dumbbell-curl", "con")(db_curl(seated_=True))
ex("incline-dumbbell-curl", "con")(db_curl(incline=True))

def preacher(kind="bb"):
    def f(p, br):
        t = seated(18, x=0.18)
        legs = seated_legs(t, foot_x=-0.25)
        padn = nrm(V(-1, -1.0, 0))           # pad slopes forward and down
        E = seat_box(x=0.18)
        elbow_y = t.top[1] - 0.22
        arms = {}
        for s in (1, -1):
            e = V(t.top[0] - 0.22, elbow_y, 0.16 * s)
            d = nrm(e - t.top)
            e = t.top + d * UA
            a = deg(lerp(8, 150, p))
            along = padn
            up = nrm(V(-0.7, 1.0, 0))
            h = e + (along * math.cos(a) + up * math.sin(a)) * FA
            arms[s] = (e, h)
        padc = V(t.top[0] - 0.30, elbow_y - 0.10, 0)
        E["pad"] = box(padc, [padn, nrm(np.cross(EZ, padn)) * -1, EZ], [0.18, 0.04, 0.22], SLOT_FAR + 5)
        E["padPost"] = stroke([V(padc[0] + 0.05, 0.02, 0), padc - V(0, 0.08, 0)], 0.05, "frame", 8)
        c = (arms[1][1] + arms[-1][1]) / 2
        if kind == "bb":
            E.update(ez("bar", c, EZ, far_slot=18, near_slot=64))
        else:
            for s in (1, -1):
                tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
                E["grip" + tag] = stroke([arms[s][1] - EZ * 0.05 * s, arms[s][1] + EZ * 0.06 * s], 0.034, "steel", slot)
                E["lever" + tag] = stroke([arms[s][0] + EZ * 0.14 * s, arms[s][1] + EZ * 0.06 * s], 0.04, "frame", slot - 0.5)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind == "bb" else None,
                     slots=dict(armFar=SLOT_FAR + 6))
    return f

ex("preacher-curl", "con")(preacher())
ex("machine-preacher-curls", "con")(preacher("machine"))
ex("machine-bicep-curl", "con")(preacher("machine"))

@ex("concentration-curls", "con")
def concentration(p, br):
    t = torso_pitch(V(0.14, SEAT_Y + 0.06, 0), FACE, 38, head_tilt=0.3)
    legs = {s: leg_ik(t, V(-0.34, 0.08, 0.30 * s), V(0, 1, 0.8 * s), foot_dir=V(-1, 0, 0.3 * s)) for s in (1, -1)}
    E = seat_box(slot=12)
    kn = legs[1][0]
    e = kn + V(-0.02, 0.02, -0.06)
    d = nrm(e - t.top)
    e = t.top + d * UA
    a = deg(lerp(8, 140, p))
    down = nrm(V(-0.1, -1, 0.15))
    h = e + (down * math.cos(a) + nrm(V(-0.4, 0.2, -1)) * math.sin(a)) * FA
    arms = {1: (e, h), -1: arm_ik(t, legs[-1][0] + V(0, 0.05, 0), DOWN)}
    E.update(dumbbell("db", h, t.L, SLOT_NEAR))
    return scene(t, arms, legs, br, E)

@ex("high-cable-curls", "con")
def high_cable_curl(p, br):
    t = standing(0.95)
    legs = stand_legs(t, ankles=feet(0.0))
    E = two_towers(x=0.0, z=0.95, h=1.95)
    arms = {}
    for s in (1, -1):
        e = t.top + t.L * s * UA
        a = deg(lerp(6, 120, p))
        h = e + (t.L * s * math.cos(a) + t.u * math.sin(a)) * FA
        arms[s] = (e, h)
        E.update(cable("c" + ("N" if s > 0 else "F"), V(0.0, t.top[1] + 0.02, 0.88 * s), h, SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1, t.f, "handle"))
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ triceps: pushdowns
def pushdown(kind="bar"):
    def f(p, br):
        t = standing(0.95, pitch=8)
        legs = stand_legs(t, ankles=feet(0.02))
        arms = {}
        for s in (1, -1):
            d = nrm(-t.u + t.f * 0.12 + t.L * s * 0.12)
            e = t.top + d * UA
            a = deg(lerp(100, 8, p))
            b = nrm(t.f - np.dot(t.f, d) * d)
            arms[s] = (e, e + (d * math.cos(a) + b * math.sin(a)) * FA)
        c = (arms[1][1] + arms[-1][1]) / 2
        pul = V(-0.62, 2.0, 0)
        E = tower("tw", -0.62, 0.0, 2.05, slot=6)
        if kind == "rope":
            knot = c + V(0, 0.12, 0)
            E["ropeN"] = stroke([knot, arms[1][1] + t.L * 0.03], 0.022, "cable", SLOT_NEAR + 1)
            E["ropeF"] = stroke([knot, arms[-1][1] - t.L * 0.03], 0.022, "cable", SLOT_FAR + 1)
            E["cableLine"] = stroke([pul, knot], 0.012, "cable", 7)
        elif kind == "v":
            E.update(cable("c", pul, c + V(0, 0.08, 0), SLOT_TORSO + 6))
            E["vBar"] = stroke([arms[-1][1], c + V(0, 0.08, 0), arms[1][1]], 0.026, "steel", SLOT_TORSO + 6)
        else:
            E.update(cable("c", pul, c, SLOT_TORSO + 6))
            E["cBar"] = stroke([c - t.L * 0.26, c + t.L * 0.26], 0.026, "steel", SLOT_TORSO + 6)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind != "rope" else None)
    return f

ex("triceps-pushdown", "con")(pushdown())
ex("reverse-grip-triceps-pushdown", "con")(pushdown())
ex("triceps-pushdown-rope-attachment", "con")(pushdown("rope"))
ex("triceps-pushdown-v-bar-attachment", "con")(pushdown("v"))

# ------------------------------------------------------------------ triceps: lying extensions
def lying_ext(kind="ez", floor=False):
    def f(p, br):
        t = supine(0)
        arms = {}
        for s in (1, -1):
            d = nrm(t.f + t.u * 0.18 + t.L * s * 0.12)
            e = t.top + d * UA
            a = deg(lerp(4, 115, p))
            b = nrm(t.u - np.dot(t.u, d) * d)
            arms[s] = (e, e + (d * math.cos(a) + b * math.sin(a)) * FA)
        E = bench_for(0)
        c = (arms[1][1] + arms[-1][1]) / 2
        if kind == "ez":
            E.update(ez("bar", c, t.L))
        else:
            for s in (1, -1):
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), arms[s][1], t.L * 0 + nrm(np.cross(nrm(arms[s][1] - arms[s][0]), t.L)), SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, supine_legs(t), br, E, far_hand_slot=46 if kind == "ez" else None, far_leg_split=31)
    return f

ex("ez-bar-skullcrusher", "ecc")(lying_ext())
ex("lying-dumbbell-tricep-extension", "ecc")(lying_ext("db"))

@ex("jm-press", "ecc")
def jm_press(p, br):
    t = supine(0)
    c = lerp(tp(t, -0.02, 0.55, 0, 1), tp(t, 0.06, 0.20, 0, 1), p)
    arms = {s: arm_ik(t, c + t.L * s * 0.15, -t.u + t.f * 0.4 + t.L * s * 0.2) for s in (1, -1)}
    E = bench_for(0)
    E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
    return scene(t, arms, supine_legs(t), br, E, far_hand_slot=46, far_leg_split=31)

@ex("floor-press", "ecc")
def floor_press(p, br):
    t = Torso(V(0.22, 0.07, 0), -EX, EY)
    c = lerp(tp(t, -0.02, 0.56, 0, 1), tp(t, -0.08, 0.20, 0, 1), p)
    arms = {s: arm_ik(t, c + t.L * s * 0.28, -t.f + t.L * s * 0.8) for s in (1, -1)}
    legs = {s: leg_ik(t, V(0.72, 0.08, 0.22 * s), V(0, 1, 0.3 * s), foot_dir=V(1, -0.3, 0)) for s in (1, -1)}
    E = barbell("bar", c, t.L, far_slot=18, near_slot=64)
    return scene(t, arms, legs, br, E, far_hand_slot=46)

# ------------------------------------------------------------------ triceps: dips
def dips(weighted=False):
    def f(p, br):
        hy = 1.20
        top = lerp(V(-0.02, hy + 0.50, 0), V(0.04, hy + 0.22, 0), p)
        t = torso_pitch(top - EY * SPINE, FACE, lerp(4, 14, p))
        t.top = top
        t.head = t.top + t.u * (HEAD_R + HEAD_GAP)
        arms = {s: arm_ik(t, V(-0.02, hy + 0.03, 0.24 * s), V(1, 0.2, 0.5 * s)) for s in (1, -1)}
        legs = {s: leg_fk(t, s, 18, 3, 75) for s in (1, -1)}
        E = {}
        for s, sl in ((1, 72), (-1, 6)):
            E[f"bar{s}"] = stroke([V(-0.45, hy, 0.25 * s), V(0.35, hy, 0.25 * s)], 0.035, "steel", SLOT_NEAR + 2 if s > 0 else SLOT_FAR - 2)
            E[f"post{s}a"] = stroke([V(-0.40, 0.02, 0.25 * s), V(-0.40, hy, 0.25 * s)], 0.045, "frame", sl)
            E[f"post{s}b"] = stroke([V(0.30, 0.02, 0.25 * s), V(0.30, hy, 0.25 * s)], 0.045, "frame", sl)
        if weighted:
            E["weightPlate"] = cyl(t.pelvis + t.f * 0.08 - EY * 0.28 - t.L * 0.02, t.pelvis + t.f * 0.08 - EY * 0.28 + t.L * 0.02, 0.16, "plate", "plateFace", SLOT_TORSO + 3)
            E["weightChain"] = stroke([t.pelvis + t.f * 0.04, t.pelvis + t.f * 0.08 - EY * 0.14], 0.012, "steel", SLOT_TORSO + 2)
        return scene(t, arms, legs, br, E)
    return f

ex("dips-triceps-version", "ecc")(dips())
ex("weighted-dips-triceps-version", "ecc")(dips(True))

def bench_dips(weighted=False):
    def f(p, br):
        hx, hy = 0.32, BENCH_TOP
        top = lerp(V(0.30, hy + 0.55, 0), V(0.24, hy + 0.24, 0), p)
        t = torso_pitch(top - EY * SPINE + V(-0.03, 0, 0), FACE, -4)
        t.top = top
        t.head = t.top + t.u * (HEAD_R + HEAD_GAP)
        arms = {s: arm_ik(t, V(hx, hy + 0.02, 0.18 * s), V(1, 0.3, 0.2 * s)) for s in (1, -1)}
        legs = {s: (lambda k: k)(leg_ik(t, V(-0.55, 0.07, 0.14 * s), V(0, 1, 0.1 * s))) for s in (1, -1)}
        E = bench("bench", 0.26, 1.2, hy, 10)
        if weighted:
            c = (legs[1][0] + legs[-1][0]) / 2
            E["plate"] = cyl(c + EY * 0.04 - EY * 0.0, c + EY * 0.08, 0.16, "plate", "plateFace", SLOT_NEAR + 3)
        return scene(t, arms, legs, br, E)
    return f

ex("bench-dips", "ecc")(bench_dips())
ex("weighted-bench-dips", "ecc")(bench_dips(True))

@ex("dip-machine", "con")
def dip_machine(p, br):
    t = seated(-6)
    legs = seated_legs(t)
    E = upright_bench()
    arms = {}
    for s in (1, -1):
        hand = lerp(tp(t, -0.22, 0.02, 0.30, s), tp(t, -0.52, -0.02, 0.26, s), p)
        arms[s] = arm_ik(t, hand, -t.f + t.L * s * 0.2)
        tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
        E["grip" + tag] = stroke([hand - t.f * 0.07, hand + t.f * 0.07], 0.034, "steel", slot)
        E["lever" + tag] = stroke([V(0.36, 1.20, 0.40 * s), hand + t.f * 0.07], 0.04, "frame", slot - 0.5)
    E["frameNear"] = stroke([V(0.36, 0.02, 0.40), V(0.36, 1.20, 0.40)], 0.05, "frame", 72)
    E["frameFar"] = stroke([V(0.36, 0.02, -0.40), V(0.36, 1.20, -0.40)], 0.05, "frame", 6)
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ triceps: overhead
def overhead_ext(kind="db2", seated_=False):
    def f(p, br):
        t = seated(-2) if seated_ else standing(0.95, pitch=-3)
        legs = seated_legs(t) if seated_ else stand_legs(t, ankles=feet(0.0, stagger=0.08 if kind == "rope" else 0))
        E = upright_bench() if seated_ else {}
        arms = {}
        a = deg(lerp(6, 125, p))
        for s in (1, -1):
            if kind == "db1" and s < 0:
                arms[s] = hang(t, s)
                continue
            lat = 0.05 if kind in ("db2", "rope") else (0.10 if kind == "bb" else 0.08)
            d = nrm(t.u + t.f * 0.10 + t.L * s * lat)
            e = t.top + d * UA
            b = nrm(-t.f - np.dot(-t.f, d) * d)
            arms[s] = (e, e + (d * math.cos(a) + b * math.sin(a)) * FA)
        if kind == "db2":
            c = (arms[1][1] + arms[-1][1]) / 2
            dirc = nrm(c - (arms[1][0] + arms[-1][0]) / 2)
            E.update(dumbbell("db", c + dirc * 0.08, dirc, SLOT_NEAR + 2, inner=0.05, outer=0.12))
        elif kind == "db1":
            E.update(dumbbell("db", arms[1][1], nrm(np.cross(nrm(arms[1][1] - arms[1][0]), t.L)), SLOT_NEAR))
        elif kind == "bb":
            c = (arms[1][1] + arms[-1][1]) / 2
            E.update(ez("bar", c, t.L))
        elif kind == "rope":
            E.update(tower("tw", 0.70, 0.0, 1.9, slot=6))
            c = (arms[1][1] + arms[-1][1]) / 2
            knot = c + nrm(c - t.top) * 0.08
            E["ropeN"] = stroke([knot, arms[1][1]], 0.022, "cable", SLOT_NEAR + 1)
            E["ropeF"] = stroke([knot, arms[-1][1]], 0.022, "cable", SLOT_FAR + 1)
            E["cableLine"] = stroke([V(0.70, 0.12, 0), knot], 0.012, "cable", 7)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind == "bb" else None)
    return f

ex("standing-dumbbell-triceps-extension", "ecc")(overhead_ext("db2"))
ex("dumbbell-one-arm-triceps-extension", "ecc")(overhead_ext("db1"))
ex("seated-triceps-press", "ecc")(overhead_ext("db2", seated_=True))
ex("standing-overhead-barbell-triceps-extension", "ecc")(overhead_ext("bb"))
ex("triceps-overhead-extension-with-rope", "ecc")(overhead_ext("rope"))

@ex("tricep-dumbbell-kickback", "con")
def kickback(p, br):
    t = torso_pitch(V(0.16, 0.88, 0), FACE, 62, head_tilt=0.4)
    legs = stand_legs(t, ankles=feet(-0.04, 0.15, stagger=0.12))
    arms = {}
    E = {}
    for s in (1, -1):
        d = nrm(-t.u + t.f * 0.15 + t.L * s * 0.12)
        e = t.top + d * UA
        a = deg(lerp(95, 6, p))
        b = nrm(t.f - np.dot(t.f, d) * d)
        h = e + (d * math.cos(a) + b * math.sin(a)) * FA
        arms[s] = (e, h)
        E.update(dumbbell("db" + ("N" if s > 0 else "F"), h, nrm(np.cross(nrm(h - e), t.L)), SLOT_NEAR if s > 0 else SLOT_FAR))
    return scene(t, arms, legs, br, E)

@ex("machine-triceps-extension", "con")
def machine_tri(p, br):
    t = seated(4)
    legs = seated_legs(t)
    E = seat_box()
    arms = {}
    for s in (1, -1):
        d = nrm(t.f * 1.0 - t.u * 0.15 + t.L * s * 0.2)
        e = t.top + d * UA
        a = deg(lerp(115, 8, p))
        b = nrm(t.u - np.dot(t.u, d) * d)
        h = e + (d * math.cos(a) + b * math.sin(a)) * FA
        arms[s] = (e, h)
        tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
        E["grip" + tag] = stroke([h - t.L * s * 0.0 - EY * 0.06, h + EY * 0.06], 0.034, "steel", slot)
    pc = tp(t, -0.10, 0.36, 0, 1)
    E["armPad"] = box(pc - EY * 0.06, [nrm(t.f), EY, EZ], [0.16, 0.04, 0.2], SLOT_FAR + 5)
    E["armPadPost"] = stroke([V(pc[0], 0.02, 0), pc - EY * 0.10], 0.05, "frame", 8)
    return scene(t, arms, legs, br, E, slots=dict(armFar=SLOT_FAR + 6))

# ------------------------------------------------------------------ forearms
def wrist_curl(kind="bb", palms_up=True):
    def f(p, br):
        t = torso_pitch(V(0.18, SEAT_Y + 0.06, 0), FACE, 30, head_tilt=0.3)
        legs = seated_legs(t, foot_x=-0.30)
        E = seat_box(x=0.20, slot=12)
        arms = {}
        for s in (1, -1):
            if kind == "cable" and s < 0:
                pass
            knee = legs[s][0]
            wrist = knee + V(-0.10, 0.05, -0.02 * s)
            e = wrist + nrm(t.top - wrist) * FA
            arms[s] = (e, wrist)
        a = deg(lerp(-50, 40, p) if palms_up else lerp(50, -40, p))
        dirs = {}
        for s in (1, -1):
            fa = nrm(arms[s][1] - arms[s][0])
            dirs[s] = nrm(fa * math.cos(a) + EY * math.sin(a)) if palms_up else nrm(fa * math.cos(a) + EY * math.sin(a))
        E2 = {}
        grips = {s: arms[s][1] + dirs[s] * 0.08 for s in (1, -1)}
        for s in (1, -1):
            tag, slot = ("N", SLOT_NEAR + 0.2) if s > 0 else ("F", SLOT_FAR + 0.2)
            E2["hand" + tag + "Seg"] = stroke([arms[s][1], grips[s]], 0.045, "fig", slot)
        c = (grips[1] + grips[-1]) / 2
        if kind == "bb":
            E2.update(barbell("bar", c, EZ, far_slot=18, near_slot=64, half=0.48, plate_in=0.34, plate_out=0.40, r=0.14))
        elif kind == "db":
            for s in (1, -1):
                E2.update(dumbbell("db" + ("N" if s > 0 else "F"), grips[s], EZ, SLOT_NEAR + 0.5 if s > 0 else SLOT_FAR + 0.5))
        else:
            E2["cBar"] = stroke([c - EZ * 0.22, c + EZ * 0.22], 0.026, "steel", SLOT_TORSO + 6)
            E2.update(tower("tw", -0.80, 0.0, 1.9, slot=6))
            E2.update(cable("c", V(-0.80, 0.12, 0), c, SLOT_TORSO + 6))
        E.update(E2)
        return scene(t, arms, legs, br, E, far_hand_slot=46)
    return f

ex("palms-up-barbell-wrist-curl-over-a-bench", "con")(wrist_curl("bb"))
ex("palms-down-wrist-curl-over-a-bench", "con")(wrist_curl("bb", palms_up=False))
ex("seated-dumbbell-palms-up-wrist-curl", "con")(wrist_curl("db"))
ex("cable-wrist-curl", "con")(wrist_curl("cable"))
