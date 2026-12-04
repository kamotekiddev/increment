import { router } from "expo-router";
import { useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { LimitMeter } from "@/routines/LimitMeter";
import { LimitSheet } from "@/routines/LimitSheet";
import { RoutineTile } from "@/routines/RoutineTile";
import { canCreateRoutine, FREE_ROUTINE_LIMIT } from "@/routines/routineLimit";
import { routineListState } from "@/routines/routineListState";
import { useIsPro } from "@/pro";
import { useRoutines, type RoutineListItem } from "@/routines/routineQueries";
import { PAYWALL_PATH } from "@/pro/proRoutes";
import { useInProgressOnFocus } from "@/workout/inProgressQueries";
import { fontSize, lineHeight, minTouch, opacity, radius, routineTile, size, spacing, textStyle, useColors } from "@/theme";

export default function RoutinesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const routines = useRoutines();
  const isPro = useIsPro();
  const inProgress = useInProgressOnFocus();
  const [limitOpen, setLimitOpen] = useState(false);

  const count = routines?.length ?? 0;
  const { card, lockedIds } = routineListState(routines?.map((r) => r.id) ?? [], isPro);

  const pairs: RoutineListItem[][] = [];
  for (let i = 0; i < count; i += 2) pairs.push(routines!.slice(i, i + 2));

  function create() {
    if (canCreateRoutine(count, isPro)) router.push("/routines/new");
    else setLimitOpen(true);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.xl,
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.xxl * 4,
          gap: routineTile.gap + 2,
        }}
      >
        <Text variant="heading" accessibilityRole="header" style={textStyle.screenTitle}>
          Routines
        </Text>
        {routines === undefined ? null : routines.length === 0 ? (
          <View style={{ paddingVertical: spacing.xl, gap: spacing.lg }}>
            <Text variant="title">No routines yet</Text>
            <Text tone="muted">A routine is a workout you repeat. Make one to get started.</Text>
            <Button label="Create routine" onPress={create} />
          </View>
        ) : (
          <>
            {card.kind === "locked" ? (
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: minTouch, marginHorizontal: 2 }}>
                <Text tone="muted" variant="label" style={{ fontSize: fontSize.small, color: colors.ink }}>
                  {card.strong}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${card.strong}. ${card.rest}`}
                  onPress={() => router.push(PAYWALL_PATH)}
                  style={({ pressed }) => ({ minHeight: minTouch, justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
                >
                  <Text tone="accent" variant="label" style={{ fontSize: fontSize.small }}>
                    {card.rest}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ gap: spacing.sm, marginHorizontal: 2, marginBottom: spacing.sm }}>
                <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                  {`${card.strong} ${card.rest}`}
                </Text>
                {card.kind === "free" ? <LimitMeter used={count} total={FREE_ROUTINE_LIMIT} height={4} /> : null}
              </View>
            )}
            <View style={{ gap: routineTile.gap }}>
              {pairs.map((pair) => (
                <View key={pair[0].id} style={{ flexDirection: "row", gap: routineTile.gap }}>
                  {pair.map((routine) => (
                    <RoutineTile
                      key={routine.id}
                      routine={routine}
                      locked={lockedIds.has(routine.id)}
                      inProgress={routine.id === inProgress?.routineId}
                      onPress={() =>
                        // A Locked routine has no view: its tile opens the read-only editor with Unlock Pro.
                        router.push({ pathname: lockedIds.has(routine.id) ? "/routines/[id]/edit" : "/routines/[id]", params: { id: String(routine.id) } })
                      }
                    />
                  ))}
                  {pair.length === 1 ? <View style={{ flex: 1 }} /> : null}
                </View>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="New routine"
              onPress={create}
              style={({ pressed }) => ({
                minHeight: size.buttonLarge,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                borderRadius: radius.button,
                backgroundColor: colors.card,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <Ionicons name="add" size={size.icon} color={colors.accent} />
              <Text tone="accent" variant="label" style={{ fontSize: fontSize.body }}>
                New routine
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
      <LimitSheet visible={limitOpen} onDismiss={() => setLimitOpen(false)} />
    </View>
  );
}
