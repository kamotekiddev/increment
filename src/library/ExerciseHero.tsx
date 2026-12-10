import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import LottieView, { type AnimationObject } from "lottie-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, View } from "react-native";

import { ANIMATION_SEGMENTS, exerciseAnimation } from "@/animations";
import { themedAnimation } from "@/animations/theme";
import { darkColors, radius, size, spacing, useColors, type Colors } from "@/theme";

/** One side of the loaded bar, inside out: width, height and colour of each plate, then the collar. */
const PLATES: { width: number; height: number; color: keyof Colors }[] = [
  { width: 17, height: 73, color: "accent" },
  { width: 13, height: 53, color: "accentLayer1" },
  { width: 8, height: 34, color: "accentLayer2" },
  { width: 14, height: 6, color: "lineStrong" },
];
const BAR = { width: 120, height: 6 };

/** The animation's artboard is 320 × 240. */
const DEMO_ASPECT = 4 / 3;
/** Frame shown instead of the loop when the phone asks for reduced motion: the turnaround of the rep. */
const STILL_FRAME = 76;

/**
 * The white card at the top of Exercise detail. Library exercises play their demo (one rep, looping);
 * custom exercises have none and keep the loaded bar (weighted) or flexed arm (bodyweight).
 */
export function ExerciseHero({ equipment, slug }: { equipment: string; slug?: string | null }) {
  const colors = useColors();
  const animation = slug ? exerciseAnimation(slug) : undefined;
  if (animation) return <ExerciseDemo animation={animation} />;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: size.hero, marginTop: 6, borderRadius: radius.panel, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" }}
    >
      {equipment === "bodyweight" ? (
        <MaterialCommunityIcons name="arm-flex-outline" size={88} color={colors.accent} />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          {[...PLATES].reverse().map((plate, i) => (
            <Plate key={`l${i}`} {...plate} />
          ))}
          <View style={{ ...BAR, backgroundColor: colors.iconFaint }} />
          {PLATES.map((plate, i) => (
            <Plate key={`r${i}`} {...plate} />
          ))}
        </View>
      )}
    </View>
  );
}

function Plate({ width, height, color }: (typeof PLATES)[number]) {
  const colors = useColors();
  return <View style={{ width, height, borderRadius: 3, backgroundColor: colors[color] }} />;
}

function ExerciseDemo({ animation }: { animation: AnimationObject }) {
  const colors = useColors();
  const dark = colors === darkColors;
  const source = useMemo(() => themedAnimation(animation, dark), [animation, dark]);
  const ref = useRef<LottieView>(null);
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => live && setReduceMotion(on));
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion === null) return;
    const [start, end] = ANIMATION_SEGMENTS.rep;
    if (reduceMotion) ref.current?.play(STILL_FRAME, STILL_FRAME);
    else ref.current?.play(start, end);
  }, [reduceMotion, source]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: size.hero, marginTop: 6, borderRadius: radius.panel, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", overflow: "hidden" }}
    >
      <LottieView
        ref={ref}
        source={source}
        loop
        autoPlay={false}
        resizeMode="contain"
        style={{ height: size.hero, aspectRatio: DEMO_ASPECT }}
      />
    </View>
  );
}
