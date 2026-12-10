from setups import *
from ex_chest import smith_frame, two_towers

def hang(t, s, abd=8, elbow=6, flex=2):
    return arm_fk(t, s, flex, abd, elbow)

def upright_bench(slot=30):
    E = {}
    E.update(seat_box(slot=slot))
    E.update(back_pad(lean=6, h=0.72, slot=slot - 1))
    return E

# ------------------------------------------------------------------ overhead presses
def bb_ohp(seated_=False, smith=False):
    def f(p, br):
        t = seated(-4) if seated_ else standing(0.95, pitch=-3)
        legs = seated_legs(t) if seated_ else stand_legs(t, stance=0.15)
        c = lerp(tp(t, -0.03, 0.17, 0, 1), tp(t, 0.52, 0.06, 0, 1), p)
        if smith:
            c = V(tp(t, 0.2, 0.10, 0, 1)[0], c[1], 0)     # the bar rides the rails: x never changes
        arms = {s: arm_ik(t, c + t.L * s * 0.27, t.f * 0.9 + t.L * s * 0.7 - t.u * 0.4) for s in (1, -1)}
        E = upright_bench() if seated_ else {}
        if smith:
            E.update(smith_frame(c[0], zr=0.66))
        E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
        return scene(t, arms, legs, br, E, far_hand_slot=46)
    return f

ex("barbell-shoulder-press", "con")(bb_ohp())
ex("standing-military-press", "con")(bb_ohp())
ex("seated-barbell-military-press", "con")(bb_ohp(seated_=True))
ex("smith-machine-overhead-shoulder-press", "con")(bb_ohp(seated_=True, smith=True))

def db_ohp(seated_=True, arnold=False):
    def f(p, br):
        t = seated(-4) if seated_ else standing(0.95)
        legs = seated_legs(t) if seated_ else stand_legs(t)
        arms, E = {}, (upright_bench() if seated_ else {})
        for s in (1, -1):
            if arnold:
                hand = lerp(tp(t, -0.02, 0.15, 0.10, s), tp(t, 0.56, 0.04, 0.14, s), p)
                pole = nrm(lerp(t.f - t.u * 0.6, t.L * s - t.u * 0.3, ease(p)))
                axis = nrm(lerp(t.f * 0.3 + t.L, t.L, p))
            else:
                hand = lerp(tp(t, -0.04, 0.06, 0.30, s), tp(t, 0.56, 0.04, 0.13, s), p)
                pole = t.L * s - t.u * 0.3 + t.f * 0.15
                axis = t.L
            arms[s] = arm_ik(t, hand, pole)
            E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, axis, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, legs, br, E)
    return f

ex("dumbbell-shoulder-press", "con")(db_ohp())
ex("seated-dumbbell-press", "con")(db_ohp())
ex("arnold-dumbbell-press", "con")(db_ohp(arnold=True))

def machine_ohp(lever):
    def f(p, br):
        t = seated(-6)
        legs = seated_legs(t)
        E = upright_bench()
        E["frameFar"] = stroke([V(0.34, 0.02, -0.45), V(0.34, 1.95, -0.45)], 0.05, "frame", 6)
        E["frameNear"] = stroke([V(0.34, 0.02, 0.45), V(0.34, 1.95, 0.45)], 0.05, "frame", 72)
        E["frameTop"] = stroke([V(0.34, 1.95, -0.45), V(0.34, 1.95, 0.45)], 0.05, "frame", 6)
        arms = {}
        for s in (1, -1):
            hand = lerp(tp(t, -0.04, 0.08, 0.30, s), tp(t, 0.52, 0.06, 0.20, s), p)
            arms[s] = arm_ik(t, hand, t.L * s - t.u * 0.3 + t.f * 0.2)
            tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
            piv = V(0.34, 0.85 if lever else hand[1] - 0.02, 0.45 * s)
            E["lever" + tag] = stroke([piv, hand], 0.04, "frame", slot - 0.4)
            E["grip" + tag] = stroke([hand - t.f * 0.07, hand + t.f * 0.07], 0.034, "steel", slot - 0.2)
        return scene(t, arms, legs, br, E)
    return f

ex("machine-shoulder-military-press", "con")(machine_ohp(False))
ex("leverage-shoulder-press", "con")(machine_ohp(True))

# ------------------------------------------------------------------ raises
def lateral_raise(seated_=False, cable=False):
    def f(p, br):
        t = seated(0) if seated_ else standing(0.95, pitch=3)
        legs = seated_legs(t) if seated_ else stand_legs(t)
        arms, E = {}, ({} if not seated_ else seat_box(post=True))
        for s in (1, -1):
            if cable and s < 0:
                arms[s] = hang(t, s)
                continue
            e, h = arm_fk(t, s, 4, lerp(10, 84, p), 14)
            arms[s] = (e, h)
            if cable:
                E.update(cable_fn("c", V(t.pelvis[0], 0.12, -0.55), h, SLOT_NEAR + 1, t.f, "handle"))
                E.update({k.replace("t", "tw", 1): v for k, v in tower("t", t.pelvis[0] + 0.05, -0.62, 1.9, slot=6).items()})
            else:
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), h, t.f, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, legs, br, E)
    return f

cable_fn = cable
ex("side-lateral-raise", "con")(lateral_raise())
ex("cable-seated-lateral-raise", "con")(lateral_raise(seated_=True, cable=True))

def front_raise(cable_=False):
    def f(p, br):
        t = standing(0.95, pitch=2)
        legs = stand_legs(t, stance=0.13, stagger=0.06 if cable_ else 0)
        arms, E = {}, {}
        for s in (1, -1):
            if cable_ and s < 0:
                arms[s] = hang(t, s)
                continue
            e, h = arm_fk(t, s, lerp(6, 92, p), 10, 8)
            arms[s] = (e, h)
            if cable_:
                E.update(cable("c", V(0.42, 0.12, 0.0), h, SLOT_NEAR + 1, t.L, "handle"))
                E.update(tower("tw", 0.50, 0.0, 1.9, slot=6))
            else:
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), h, t.L, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, legs, br, E)
    return f

ex("front-dumbbell-raise", "con")(front_raise())
ex("front-cable-raise", "con")(front_raise(cable_=True))

def bent_over(pitch=72, hip_back=0.16):
    t = torso_pitch(V(hip_back, 0.90, 0), FACE, pitch, head_tilt=0.5)
    return t

@ex("reverse-flyes", "con")
def reverse_flyes(p, br):
    t = bent_over()
    legs = stand_legs(t, stance=0.15, knee_out=0.15, ankles={1: V(-0.02, 0.08, 0.15), -1: V(-0.02, 0.08, -0.15)})
    arms, E = {}, {}
    for s in (1, -1):
        e, h = arm_fk(t, s, 90, lerp(6, 82, p), 14)
        arms[s] = (e, h)
        E.update(dumbbell("db" + ("N" if s > 0 else "F"), h, t.u, SLOT_NEAR if s > 0 else SLOT_FAR))
    return scene(t, arms, legs, br, E)

@ex("cable-rear-delt-fly", "con")
def cable_rear_delt(p, br):
    t = standing(0.95)
    legs = stand_legs(t)
    E = two_towers(x=-0.55, z=0.72, h=1.9)
    arms = {}
    for s in (1, -1):
        hand = lerp(tp(t, -0.02, 0.48, -0.08, s), tp(t, -0.02, 0.12, 0.54, s), p)
        arms[s] = arm_ik(t, hand, t.L * s * 0.2 - t.f + t.u * 0.3)
        E.update(cable("c" + ("N" if s > 0 else "F"), V(-0.55, 1.48, -0.66 * s), hand,
                       SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1, EY, "handle"))
    return scene(t, arms, legs, br, E)

@ex("reverse-machine-flyes", "con")
def reverse_machine_flyes(p, br):
    t = seated(8)
    legs = seated_legs(t)
    E = seat_box()
    E["chestPad"] = box(tp(t, -0.18, 0.12, 0, 1), [t.f, t.u, t.L], [0.04, 0.22, 0.16], 45, top="padSide", side="padSide")
    E["frame"] = stroke([V(-0.25, 0.02, 0), V(-0.25, 1.65, 0)], 0.05, "frame", 6)
    E["frameTop"] = stroke([V(-0.25, 1.65, -0.5), V(-0.25, 1.65, 0.5)], 0.05, "frame", 6)
    arms = {}
    b = deg(lerp(-75, 12, p))
    for s in (1, -1):
        d = nrm(t.L * s * math.cos(b) + t.f * math.sin(-b))
        e = t.top + d * UA - t.u * 0.02
        h = e + d * FA * 0.98
        arms[s] = (e, h)
        tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
        E["grip" + tag] = stroke([h - t.u * 0.08, h + t.u * 0.08], 0.034, "steel", slot)
        E["lever" + tag] = stroke([V(-0.25, 1.65, 0.12 * s), h + t.u * 0.08], 0.04, "frame", slot - 0.5)
    return scene(t, arms, legs, br, E)

@ex("face-pull", "con")
def face_pull(p, br):
    t = standing(0.95, pitch=-4)
    legs = stand_legs(t, stagger=0.10)
    E = tower("tw", -0.95, 0.0, 1.95, slot=6)
    arms = {}
    pul = V(-0.95, 1.72, 0)
    for s in (1, -1):
        hand = lerp(tp(t, 0.05, 0.52, 0.06, s), tp(t, 0.16, 0.05, 0.24, s), p)
        arms[s] = arm_ik(t, hand, t.L * s + t.u * 0.5)
        E["rope" + ("N" if s > 0 else "F")] = stroke([lerp(pul, hand, 0.82), hand], 0.022, "cable", SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1)
    mid = lerp(pul, tp(t, lerp(0.05, 0.16, p), lerp(0.52, 0.05, p), 0, 1), 0.82)
    E["cableLine"] = stroke([pul, mid], 0.012, "cable", 7)
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ upright rows and shrugs
def upright_row(kind):
    def f(p, br):
        t = standing(0.95)
        legs = stand_legs(t)
        c = lerp(tp(t, -0.56, 0.13, 0, 1), tp(t, -0.06, 0.13, 0, 1), p)
        arms, E = {}, {}
        w = 0.12 if kind != "db" else 0.10
        for s in (1, -1):
            hand = c + t.L * s * w
            arms[s] = arm_ik(t, hand, t.L * s + t.u * 0.6 - t.f * 0.2)
            if kind == "db":
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.L, SLOT_NEAR if s > 0 else SLOT_FAR))
        if kind == "bb":
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
        if kind == "cable":
            E.update(tower("tw", -0.75, 0.0, 1.9, slot=6))
            E.update(cable("c", V(-0.75, 0.12, 0), c, SLOT_TORSO + 6, t.L, "bar"))
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind != "db" else None)
    return f

ex("upright-barbell-row", "con")(upright_row("bb"))
ex("upright-cable-row", "con")(upright_row("cable"))
ex("standing-dumbbell-upright-row", "con")(upright_row("db"))

def shrug(kind):
    def f(p, br):
        t0 = standing(0.95, pitch=2 if kind != "bb" else 4)
        # shrug: the shoulder point rises
        t = Torso(t0.pelvis, t0.u, t0.f)
        t.top = t.top + t.u * 0.05 * p
        t.head = t.head + t.u * 0.015 * p
        legs = stand_legs(t)
        arms, E = {}, {}
        for s in (1, -1):
            w = 0.24 if kind in ("db", "cable") else 0.22
            hand = tp(t, -0.57, 0.10 if kind != "db" else 0.0, w, s)
            arms[s] = arm_ik(t, hand, t.L * s * 0.3 - t.f)
            if kind == "db":
                E.update(dumbbell("db" + ("N" if s > 0 else "F"), hand, t.f, SLOT_NEAR if s > 0 else SLOT_FAR))
            if kind == "cable":
                E.update(cable("c" + ("N" if s > 0 else "F"), V(t.pelvis[0], 0.12, 0.55 * s), hand, SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1, t.f, "handle"))
            if kind == "lever":
                tag, slot = ("N", SLOT_NEAR + 1) if s > 0 else ("F", SLOT_FAR + 1)
                E["lever" + tag] = stroke([V(0.62, hand[1], hand[2] + 0.04 * s), hand + t.L * s * 0.04], 0.045, "frame", slot)
        if kind == "bb":
            c = tp(t, -0.57, 0.12, 0, 1)
            E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
        if kind == "cable":
            E.update({k.replace("t", "tF", 1): v for k, v in tower("t", t.pelvis[0] + 0.1, -0.62, 1.9, slot=6).items()})
            E.update({k.replace("t", "tN", 1): v for k, v in tower("t", t.pelvis[0] + 0.1, 0.62, 1.9, slot=74).items()})
        if kind == "lever":
            E["leverBase"] = stroke([V(0.62, 0.02, -0.4), V(0.62, 0.02, 0.4)], 0.05, "frame", 6)
            E["leverPostF"] = stroke([V(0.62, 0.02, -0.32), V(0.62, 0.95, -0.32)], 0.05, "frame", 6)
            E["leverPostN"] = stroke([V(0.62, 0.02, 0.32), V(0.62, 0.95, 0.32)], 0.05, "frame", 70)
        return scene(t, arms, legs, br, E, far_hand_slot=46 if kind == "bb" else None)
    return f

ex("barbell-shrug", "con")(shrug("bb"))
ex("dumbbell-shrug", "con")(shrug("db"))
ex("cable-shrugs", "con")(shrug("cable"))
ex("leverage-shrug", "con")(shrug("lever"))
