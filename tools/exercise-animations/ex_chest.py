from setups import *

# ------------------------------------------------------------------ bench presses
def bb_press(angle, grip=0.30, slug=None, close=False):
    def f(p, br):
        t = supine(angle)
        g = 0.16 if close else grip
        top_h = tp(t, -0.01, 0.50, 0, 1)
        bot_h = tp(t, -0.10 if angle <= 0 else -0.04, 0.15, 0, 1)
        c = lerp(top_h, bot_h, p)
        arms = {}
        for s in (1, -1):
            hand = c + t.L * s * g
            arms[s] = arm_ik(t, hand, -t.f * 0.4 + t.L * s * (0.4 if close else 1.0) - t.u * (0.5 if close else 0.0))
        E = bench_for(angle)
        E.update(barbell("bar", c, t.L, far_slot=18, near_slot=64))
        return scene(t, arms, supine_legs(t, angle < 0), br, E, far_hand_slot=46,
                     far_leg_split=31 if angle == 0 else None)
    return f

ex("barbell-bench-press-medium-grip", "ecc")(bb_press(0))
ex("barbell-incline-bench-press-medium-grip", "ecc")(bb_press(30))
ex("decline-barbell-bench-press", "ecc")(bb_press(-18))
ex("close-grip-barbell-bench-press", "ecc")(bb_press(0, close=True))

def db_press(angle):
    def f(p, br):
        t = supine(angle)
        arms, E = {}, bench_for(angle)
        for s in (1, -1):
            q = 1 - p
            zt = q ** 1.4
            hand = tp(t, lerp(0.06, 0.01, q), lerp(0.24, 0.58, q), lerp(0.37, 0.125, zt), s)
            arms[s] = arm_ik(t, hand, -t.f * 0.12 + t.L * s)
            E.update(dumbbell("db" + ("Near" if s > 0 else "Far"), hand, t.L, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, supine_legs(t, angle < 0), br, E, far_leg_split=31 if angle == 0 else None)
    return f

ex("dumbbell-bench-press", "ecc")(db_press(0))
ex("incline-dumbbell-press", "ecc")(db_press(30))
ex("decline-dumbbell-bench-press", "ecc")(db_press(-18))

def db_fly(angle):
    def f(p, br):
        t = supine(angle)
        arms, E = {}, bench_for(angle)
        th = deg(lerp(8, 78, p))
        for s in (1, -1):
            hand = t.top + (t.f * math.cos(th) + t.L * s * math.sin(th)) * 0.53 - t.u * 0.03
            arms[s] = arm_ik(t, hand, t.L * s * 0.4 - t.f + t.u * 0.2)
            E.update(dumbbell("db" + ("Near" if s > 0 else "Far"), hand, t.u, SLOT_NEAR if s > 0 else SLOT_FAR))
        return scene(t, arms, supine_legs(t, angle < 0), br, E, far_leg_split=31 if angle == 0 else None)
    return f

ex("dumbbell-flyes", "ecc")(db_fly(0))
ex("incline-dumbbell-flyes", "ecc")(db_fly(30))

@ex("bent-arm-dumbbell-pullover", "ecc")
def pullover(p, br):
    t = supine(0)
    ph = deg(lerp(6, 100, p))
    hand = t.top + (t.f * math.cos(ph) + t.u * math.sin(ph)) * 0.48
    arms = {s: arm_ik(t, hand + t.L * s * 0.045, t.L * s + t.f * 0.3) for s in (1, -1)}
    d = nrm(hand - t.top)
    E = bench_for(0)
    c = hand + d * 0.08
    E.update(dumbbell("db", c, d, SLOT_NEAR + 2, inner=0.05, outer=0.12))
    return scene(t, arms, supine_legs(t), br, E, far_leg_split=31)

# ------------------------------------------------------------------ smith machine bench
def smith_frame(x, slot_far=6, slot_near=72, h=2.0, zr=0.62):
    return {"railFar": stroke([V(x, 0.02, -zr), V(x, h, -zr)], 0.045, "frame", slot_far),
            "railNear": stroke([V(x, 0.02, zr), V(x, h, zr)], 0.045, "frame", slot_near),
            "railTop": stroke([V(x, h, -zr), V(x, h, zr)], 0.045, "frame", slot_far),
            "railBaseFar": stroke([V(x - 0.3, 0.02, -zr), V(x + 0.3, 0.02, -zr)], 0.045, "frame", slot_far),
            "railBaseNear": stroke([V(x - 0.3, 0.02, zr), V(x + 0.3, 0.02, zr)], 0.045, "frame", slot_near)}

@ex("smith-machine-bench-press", "ecc")
def smith_bench(p, br):
    t = supine(0)
    top_h = tp(t, -0.06, 0.50, 0, 1)
    c = V(top_h[0], lerp(top_h[1], t.top[1] + 0.13, p), 0)   # the bar rides the rails: x never changes
    arms = {s: arm_ik(t, c + t.L * s * 0.30, -t.f * 0.4 + t.L * s) for s in (1, -1)}
    E = bench_for(0)
    E.update(smith_frame(c[0]))
    E.update(barbell("bar", c, EZ, far_slot=18, near_slot=64))
    return scene(t, arms, supine_legs(t), br, E, far_hand_slot=46, far_leg_split=31)

# ------------------------------------------------------------------ cables
def two_towers(x=0.32, z=0.95, h=2.0):
    E = {}
    E.update({k.replace("t", "tF", 1): v for k, v in tower("t", x, -z, h, slot=8).items()})
    E.update({k.replace("t", "tN", 1): v for k, v in tower("t", x, z, h, slot=74).items()})
    return E

def crossover(low):
    def f(p, br):
        t = standing(0.95, pitch=12)
        legs = stand_legs(t, stance=0.12, stagger=0.16)
        arms, E = {}, two_towers()
        py = 0.15 if low else 1.88
        for s in (1, -1):
            if low:
                hand = lerp(tp(t, -0.42, 0.12, 0.42, s), tp(t, -0.06, 0.46, 0.07, s), p)
            else:
                hand = lerp(tp(t, 0.10, 0.18, 0.50, s), tp(t, -0.40, 0.40, 0.07, s), p)
            arms[s] = arm_ik(t, hand, t.L * s * 0.6 - t.f * 0.3 + (DOWN if not low else EY) * 0.4)
            pul = V(0.32, py, 0.86 * s)
            E.update(cable("c" + ("N" if s > 0 else "F"), pul, hand, SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1, EY, "handle"))
        return scene(t, arms, legs, br, E)
    return f

ex("cable-crossover", "con")(crossover(False))
ex("low-cable-crossover", "con")(crossover(True))

@ex("cable-chest-press", "con")
def cable_chest_press(p, br):
    t = standing(0.95, pitch=10)
    legs = stand_legs(t, stance=0.12, stagger=0.18)
    arms, E = {}, two_towers(x=0.55, z=0.75)
    for s in (1, -1):
        hand = lerp(tp(t, -0.10, 0.10, 0.34, s), tp(t, -0.08, 0.58, 0.12, s), p)
        arms[s] = arm_ik(t, hand, t.L * s - t.f * 0.3 + DOWN * 0.5)
        E.update(cable("c" + ("N" if s > 0 else "F"), V(0.55, 1.25, 0.70 * s), hand, SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1, EY, "handle"))
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ machines
def press_machine(lever=False):
    def f(p, br):
        t = seated(-10)
        legs = seated_legs(t)
        arms = {}
        E = {}
        E.update(seat_box())
        E.update(back_pad(lean=10))
        E["frameFar"] = stroke([V(0.32, 0.02, -0.42), V(0.32, 1.62, -0.42)], 0.05, "frame", 6)
        E["frameNear"] = stroke([V(0.32, 0.02, 0.42), V(0.32, 1.62, 0.42)], 0.05, "frame", 70)
        E["frameTop"] = stroke([V(0.32, 1.62, -0.42), V(0.32, 1.62, 0.42)], 0.05, "frame", 6)
        E.update({"stack": box(V(0.62, 0.45, 0), [EX, EY, EZ], [0.09, 0.42, 0.12], 5, top="stack", side="stack")})
        for s in (1, -1):
            hand = lerp(tp(t, -0.12, 0.16, 0.26, s), tp(t, -0.10, 0.58, 0.22, s), p)
            arms[s] = arm_ik(t, hand, t.L * s - t.f * 0.2 + DOWN * 0.6)
            slot = SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1
            piv = V(0.32, 1.62 if lever else hand[1], 0.42 * s)
            tag = "N" if s > 0 else "F"
            E["lever" + tag] = stroke([piv, hand + V(0, 0, 0.0)], 0.04, "frame", slot - 0.4)
            E["grip" + tag] = stroke([hand - EY * 0.08, hand + EY * 0.08], 0.034, "steel", slot - 0.2)
        return scene(t, arms, legs, br, E)
    return f

ex("machine-bench-press", "con")(press_machine(False))
ex("leverage-chest-press", "con")(press_machine(True))

@ex("butterfly", "con")
def butterfly(p, br):
    t = seated(-6)
    legs = seated_legs(t)
    E = {}
    E.update(seat_box())
    E.update(back_pad(lean=6, h=0.75))
    E["frameTop"] = stroke([V(0.30, 1.70, -0.5), V(0.30, 1.70, 0.5)], 0.05, "frame", 6)
    E["frameFar"] = stroke([V(0.30, 0.02, -0.5), V(0.30, 1.70, -0.5)], 0.05, "frame", 6)
    E["frameNear"] = stroke([V(0.30, 0.02, 0.5), V(0.30, 1.70, 0.5)], 0.05, "frame", 72)
    arms = {}
    b = deg(lerp(18, -72, p))
    for s in (1, -1):
        d = nrm(t.L * s * math.cos(b) - t.f * math.sin(b))
        e = t.top + d * UA
        h = e + t.u * FA
        arms[s] = (e, h)
        tag = "N" if s > 0 else "F"
        slot = SLOT_NEAR + 1 if s > 0 else SLOT_FAR + 1
        E["pad" + tag] = cyl(e - t.u * 0.02 - t.f * 0.03, h - t.f * 0.03, 0.045, "padSide", "padTop", slot - 0.5)
        E["arm" + tag + "Lever"] = stroke([V(0.26, 1.70, 0.12 * s), h + t.u * 0.12 - t.f * 0.03], 0.04, "frame", slot - 0.6)
    return scene(t, arms, legs, br, E)

# ------------------------------------------------------------------ push-ups
def pushup(hands_y=0.0, feet_y=0.0, width=0.30, close=False):
    def f(p, br):
        hx = -0.30
        w_ = 0.12 if close else width
        top_up = V(hx, hands_y + min(0.56, math.sqrt(0.58 ** 2 - w_ ** 2)), 0)
        top_dn = V(hx + 0.02, hands_y + 0.25, 0)
        toe = V(0.98 if hands_y == 0 else 1.05, feet_y + 0.02, 0)
        top = lerp(top_up, top_dn, p)
        t, legs = plank(top, toe)
        w = 0.12 if close else width
        arms = {}
        for s in (1, -1):
            hand = V(hx + 0.02, hands_y + 0.03, 0) + t.L * s * w
            pole = (V(1, 0.5, 0) + t.L * s * 0.25) if close else (t.L * s + V(0.7, 0.3, 0))
            arms[s] = arm_ik(t, hand, pole)
        E = {}
        if hands_y > 0:
            E.update(bench("bench", -0.72, 0.0, hands_y, 10))
        if feet_y > 0:
            E.update(bench("bench", 0.55, 1.4, feet_y, 10))
        return scene(t, arms, legs, br, E)
    return f

ex("pushups", "ecc")(pushup())
ex("incline-push-up", "ecc")(pushup(hands_y=0.44))
ex("push-ups-with-feet-elevated", "ecc")(pushup(feet_y=0.44))
ex("push-up-wide", "ecc")(pushup(width=0.40))
ex("push-ups-close-triceps-position", "ecc")(pushup(close=True))
