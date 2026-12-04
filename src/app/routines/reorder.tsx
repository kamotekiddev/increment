import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";

import { Text } from "@/components";
import { PageTitle, TopBar, TopText } from "@/routines/RoutineChrome";
import { moveItem, reorderDraft } from "@/routines/routineDraft";
import { useRoutineDraft } from "@/routines/routineDraftStore";
import { ReorderList } from "@/routines/ReorderList";
import { fontSize, lineHeight, routinePage, useColors } from "@/theme";

/** Reorder exercises: Done puts the new order in the routine draft (Save writes it); Cancel and Android back leave it as it was. */
export default function ReorderScreen() {
  const colors = useColors();
  const draft = useRoutineDraft((s) => s.draft);
  const change = useRoutineDraft((s) => s.change);
  const [order, setOrder] = useState(() => draft?.exercises ?? []);
  const [dragging, setDragging] = useState(false);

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
        <TopBar left={<TopText label="Cancel" tone="soft" onPress={() => router.back()} />} right={<TopText label="Done" onPress={done} />} />
        <ScrollView scrollEnabled={!dragging} contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: routinePage.side }}>
          <View style={{ marginHorizontal: -routinePage.side }}>
            <PageTitle top={16}>Reorder</PageTitle>
          </View>
          <Text tone="muted" style={{ marginTop: 6, marginBottom: 20, paddingHorizontal: 2, fontSize: fontSize.label, lineHeight: lineHeight.label }}>
            Drag an exercise to move it.
          </Text>
          <ReorderList rows={order} onDragging={setDragging} onMove={(from, to) => setOrder((rows) => moveItem(rows, from, to))} />
        </ScrollView>
      </View>
    </>
  );
}
