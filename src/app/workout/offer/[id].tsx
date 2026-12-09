import Ionicons from "@expo/vector-icons/Ionicons";
import { Redirect, router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import { BackHandler, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { fontFamily, fontSize, radius, spacing, train, useColors } from "@/theme";
import { haptic } from "@/haptics";
import { useUnit } from "@/settings";
import { goUpLabel, loadText, nextTimeLabel, offerHeading, offerPositionLabel, stayLabel, targetText } from "@/workout";
import { repsText } from "@/workout/repsText";
import { SheetLink } from "@/workout/TrainSheet";
import { answerOffer, loadOffers } from "@/workout/summaryQueries";

/**
 * One Offer, full screen. The workout's Offers are read when the screen opens; `step` is this
 * Offer's place in the list. Each tap saves its answer at once and replaces this screen with the
 * next Offer, or with the summary after the last. Answers are final, and back does nothing.
 */
export default function OfferScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id, step } = useLocalSearchParams<{ id: string; step: string }>();
  const { unit } = useUnit();
  const workoutId = Number(id);
  const index = Number(step ?? 0);
  const offers = useMemo(() => loadOffers(workoutId, unit), [workoutId, unit]);
  const offer = offers[index];
  const answered = useRef(false);

  // The Android back button does nothing here. Go up and Stay are the only way forward.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
      return () => sub.remove();
    }, []),
  );

  if (!offer) return <Redirect href={{ pathname: "/workout/summary/[id]", params: { id: String(workoutId) } }} />;

  function answer(accepted: boolean) {
    if (answered.current) return;
    answered.current = true;
    answerOffer(offer.workoutExerciseId, accepted, offer.stepped, unit);
    haptic(accepted ? "offerGoUp" : "offerStay");
    if (index + 1 < offers.length) {
      router.replace({ pathname: "/workout/offer/[id]", params: { id: String(workoutId), step: String(index + 1) } });
    } else {
      router.replace({ pathname: "/workout/summary/[id]", params: { id: String(workoutId) } });
    }
  }

  // A weighted Target reads as a big weight with its reps under it; a bodyweight Target (weight 0) is just the reps.
  const bodyweight = offer.stepped.weightKg === 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      // Grows to fill the screen so the buttons sit at the bottom at normal size, and scrolls when text is large.
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: train.side,
        paddingTop: insets.top + spacing.md,
        paddingBottom: insets.bottom + spacing.lg,
      }}
    >
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <View>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={offerPositionLabel(index, offers.length)}
          style={{ flexDirection: "row", gap: spacing.snug }}
        >
          {offers.map((o, i) => (
            <View
              key={o.workoutExerciseId}
              style={{ flex: 1, height: train.offerBar, borderRadius: radius.pill, backgroundColor: i <= index ? colors.accent : colors.track }}
            />
          ))}
        </View>
        <View
          style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 14, paddingHorizontal: 2, gap: spacing.md }}
        >
          <Text tone="muted" style={{ flex: 1, fontFamily: fontFamily.medium, fontSize: fontSize.small }}>
            {offerHeading(offer.current, offer.stepped)}
          </Text>
          <Text
            tone="accent"
            accessibilityElementsHidden
            importantForAccessibility="no"
            style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}
          >
            {index + 1} of {offers.length}
          </Text>
        </View>
        <Text
          accessibilityRole="header"
          style={{ marginTop: spacing.xs, paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: fontSize.display, lineHeight: 38, letterSpacing: -1 }}
        >
          {offer.name}
        </Text>
        <View
          style={{
            alignSelf: "flex-start",
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            marginTop: 10,
            backgroundColor: colors.accentTint,
            borderRadius: radius.pill,
            paddingHorizontal: 10,
            paddingVertical: spacing.xs,
          }}
        >
          <Ionicons name="checkmark" size={14} color={colors.accent} />
          <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
            Clean {offer.streak} of {offer.streak}
          </Text>
        </View>
      </View>

      <View style={{ flex: 1, marginTop: spacing.xxl + spacing.xl, paddingHorizontal: 2 }}>
        <View accessible accessibilityLabel={nextTimeLabel(offer.current, offer.stepped, unit)}>
          <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
            Next time
          </Text>
          <Text
            tone="accent"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            style={{ marginTop: spacing.snug, fontFamily: fontFamily.bold, fontSize: train.bigNumber, lineHeight: train.bigNumberLine, letterSpacing: -3.2 }}
          >
            {loadText(offer.stepped, unit)}
          </Text>
          {bodyweight ? null : (
            <Text style={{ marginTop: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.4 }}>
              {`× ${repsText(offer.stepped.reps)}`}
            </Text>
          )}
        </View>
        <View style={{ height: 1, backgroundColor: colors.line, marginTop: spacing.xl, marginBottom: spacing.lg }} />
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
          <Text tone="muted" style={{ fontSize: fontSize.label, lineHeight: 21 }}>
            Last time
          </Text>
          <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.label, lineHeight: 21 }}>{targetText(offer.current, unit)}</Text>
        </View>
        <Text tone="muted" style={{ marginTop: 14, fontSize: fontSize.label, lineHeight: 21 }}>
          Stay keeps {loadText(offer.current, unit)}. The offer comes back after your next clean workout.
        </Text>
      </View>

      <View style={{ gap: spacing.snug, paddingBottom: spacing.snug }}>
        <Button label={goUpLabel(offer.stepped, unit)} stretch onPress={() => answer(true)} />
        <SheetLink label={stayLabel(offer.current, unit)} onPress={() => answer(false)} />
      </View>
    </ScrollView>
  );
}
