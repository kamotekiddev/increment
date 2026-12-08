import { router, Stack } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";

import { DiscardChangesSheet, HeaderPillButton, isDirty, SubScreenHeader, Text, useDiscardGuard } from "@/components";
import { moveItem, reorderDraft } from "@/routines/routineDraft";
import { useRoutineDraft } from "@/routines/routineDraftStore";
import { ReorderList } from "@/routines/ReorderList";
import { fontSize, lineHeight, routinePage, useColors } from "@/theme";

/** Reorder exercises: Done puts the new order in the routine draft (Save writes it); The close button and Android back ask before dropping a changed order. */
export default function ReorderScreen() {
  const colors = useColors();
  const draft = useRoutineDraft((s) => s.draft);
  const change = useRoutineDraft((s) => s.change);
  const [order, setOrder] = useState(() => draft?.exercises ?? []);
  const [dragging, setDragging] = useState(false);
  const startKeys = useMemo(() => (useRoutineDraft.getState().draft?.exercises ?? []).map((e) => e.key), []);
  const guard = useDiscardGuard(isDirty(order.map((e) => e.key), startKeys));

  useEffect(() => {
    if (!useRoutineDraft.getState().draft) router.back();
  }, []);

  function done() {
    const keys = order.map((e) => e.key);
    change((d) => reorderDraft(d, keys));
    router.back();
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <SubScreenHeader title="Reorder exercises" variant="close" onBack={guard.close} right={<HeaderPillButton label="Done" onPress={done} />} />
        <ScrollView scrollEnabled={!dragging} contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: routinePage.side }}>
          <Text tone="muted" style={{ marginTop: 6, marginBottom: 20, paddingHorizontal: 2, fontSize: fontSize.label, lineHeight: lineHeight.label }}>
            Hold the handle and drag to move an exercise. This is the order you&apos;ll do them in.
          </Text>
          <ReorderList rows={order} onDragging={setDragging} onMove={(from, to) => setOrder((rows) => moveItem(rows, from, to))} />
        </ScrollView>
      </View>
      <DiscardChangesSheet {...guard.sheetProps} />
    </>
  );
}
