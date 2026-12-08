import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Animated, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProTag, Text } from "@/components";
import { clearButtonVisible } from "@/components/chipRowItems";
import { newExerciseParams } from "@/library/createFlow";
import { useSaveButtonKind } from "@/library/useSaveButtonKind";
import { chooseSheet, fontFamily, fontSize, lineHeight, minTouch, opacity, radius, routinePage, spacing, useColors } from "@/theme";

import { chooseSections, createLabel, highlightSegments, noResultsText, rowDetail, searchRows, statusLine, type ChooseExercise } from "./chooseSearch";

export interface ChooseExerciseSheetProps {
  visible: boolean;
  /** Every Library exercise, trained ones first (see `chooseExercises`). */
  exercises: ChooseExercise[];
  /** The exercise Progress shows now; it gets the accent check. */
  currentId: number;
  onSelect: (exerciseId: number) => void;
  onDismiss: () => void;
  /** Opens New exercise with the typed name. */
  onCreate: (params: ReturnType<typeof newExerciseParams>) => void;
}

/**
 * The Choose exercise sheet: 720 tall, with a Search field. Focusing the search lifts the sheet to almost full height
 * and turns the two sections ("Trained recently", "Not trained yet") into one flat result list, trained first.
 * Drawn here instead of with `BottomSheet` because it must change height while it is open.
 */
export function ChooseExerciseSheet({ visible, exercises, currentId, onSelect, onDismiss, onCreate }: ChooseExerciseSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { height: screen } = useWindowDimensions();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const showProTag = useSaveButtonKind() === "unlock";

  const collapsed = Math.min(chooseSheet.height, screen - insets.top - chooseSheet.topGap);
  const expanded = screen - insets.top - chooseSheet.topGap;
  const [sheetHeight] = useState(() => new Animated.Value(collapsed));
  useEffect(() => {
    Animated.timing(sheetHeight, { toValue: focused ? expanded : collapsed, duration: 200, useNativeDriver: false }).start();
  }, [focused, expanded, collapsed, sheetHeight]);
  // A closed sheet forgets its search, so it opens on the two sections again.
  if (!visible && (query !== "" || focused)) {
    setQuery("");
    setFocused(false);
  }

  const searching = query.trim().length > 0;
  const sections = useMemo(() => chooseSections(exercises), [exercises]);
  const results = useMemo(() => searchRows(exercises, query), [exercises, query]);

  const pick = (id: number) => {
    Keyboard.dismiss();
    onSelect(id);
  };
  const close = () => {
    Keyboard.dismiss();
    onDismiss();
  };

  const row = (e: ChooseExercise, index: number, hideDetail = false) => (
    <Pressable
      key={e.exerciseId}
      accessibilityRole="button"
      accessibilityState={{ selected: e.exerciseId === currentId }}
      accessibilityLabel={`${e.name}, ${rowDetail(e)}`}
      onPress={() => pick(e.exerciseId)}
      style={({ pressed }) => ({ minHeight: hideDetail ? 52 : 58, flexDirection: "row", alignItems: "center", gap: spacing.sm + 2, paddingVertical: spacing.sm, borderTopWidth: index === 0 ? 0 : 1, borderTopColor: colors.line, opacity: pressed ? opacity.pressed : 1 })}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
          {highlightSegments(e.name, query).map((s, i) => (
            <Text key={i} style={s.match ? { backgroundColor: colors.searchHighlight, fontFamily: fontFamily.semibold } : { fontFamily: fontFamily.semibold }}>
              {s.text}
            </Text>
          ))}
        </Text>
        {hideDetail ? null : (
          <Text numeric tone="muted" numberOfLines={1} style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
            {rowDetail(e)}
          </Text>
        )}
      </View>
      {e.exerciseId === currentId ? <Ionicons name="checkmark" size={22} color={colors.accent} /> : null}
    </Pressable>
  );

  /** The rows of one section in a white card with hairline dividers, as on the canvas. */
  const card = (rows: ChooseExercise[], hideDetail = false) => (
    <View style={{ paddingLeft: spacing.lg, paddingRight: 14, borderRadius: radius.panel, backgroundColor: colors.card }}>
      {rows.map((e, i) => row(e, i, hideDetail))}
    </View>
  );

  const sectionTitle = (title: string) => (
    <Text tone="muted" accessibilityRole="header" style={{ marginTop: 18, marginBottom: spacing.sm, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
      {title}
    </Text>
  );

  const noResults = noResultsText(query);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "flex-end", backgroundColor: colors.scrim }}>
        <Pressable accessibilityLabel="Close" style={{ flex: 1 }} onPress={close} />
        <Animated.View
          style={{
            height: sheetHeight,
            maxHeight: expanded,
            borderTopLeftRadius: chooseSheet.corner,
            borderTopRightRadius: chooseSheet.corner,
            backgroundColor: colors.bg,
            overflow: "hidden",
          }}
        >
          <View style={{ alignItems: "center", paddingTop: spacing.sm + 2 }}>
            <View style={{ width: chooseSheet.grabberWidth, height: chooseSheet.grabberHeight, borderRadius: radius.pill, backgroundColor: colors.lineStrong }} />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: routinePage.side, paddingRight: spacing.md, paddingTop: spacing.md + 2 }}>
            <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: lineHeight.heading, letterSpacing: -0.4 }}>
              Choose exercise
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={close}
              hitSlop={(minTouch - chooseSheet.close) / 2}
              style={({ pressed }) => ({ width: chooseSheet.close, height: chooseSheet.close, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
            >
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <View
            style={{
              marginTop: spacing.sm + 2,
              marginHorizontal: routinePage.side,
              minHeight: routinePage.searchHeight,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              paddingLeft: 14,
              paddingRight: spacing.xs,
              borderRadius: radius.panel,
              borderWidth: 1.5,
              borderColor: focused ? colors.accent : "transparent",
              backgroundColor: colors.card,
            }}
          >
            <Ionicons name="search" size={18} color={colors.iconFaint} />
            <TextInput
              ref={inputRef}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Search exercises"
              placeholderTextColor={colors.inkMuted}
              accessibilityLabel="Search exercises"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              style={{ flex: 1, minWidth: 0, alignSelf: "stretch", color: colors.ink, fontFamily: fontFamily.regular, fontSize: fontSize.body }}
            />
            {focused || clearButtonVisible(query) ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => {
                  // Clearing returns to the two sections; with nothing typed it just leaves the field.
                  if (query.length > 0) setQuery("");
                  else inputRef.current?.blur();
                }}
                hitSlop={2}
                style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
              >
                <Ionicons name="close-circle" size={18} color={colors.iconFaint} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: insets.bottom + spacing.xl }}>
            {!searching ? (
              <>
                {sections.trained.length > 0 ? (
                  <>
                    {sectionTitle("Trained recently")}
                    {card(sections.trained)}
                  </>
                ) : null}
                {sections.untrained.length > 0 ? (
                  <>
                    {sectionTitle("Not trained yet")}
                    {card(sections.untrained, true)}
                  </>
                ) : null}
              </>
            ) : results.length > 0 ? (
              <>
                <Text tone="muted" accessibilityLiveRegion="polite" style={{ marginTop: spacing.md + 2, marginBottom: spacing.sm, marginHorizontal: 2, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                  {statusLine(results.length)}
                </Text>
                {card(results)}
              </>
            ) : (
              <View style={{ marginTop: spacing.md + 2, paddingVertical: spacing.xl - 4, paddingHorizontal: spacing.lg, gap: 6, borderRadius: radius.panel, backgroundColor: colors.card }}>
                <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.input, lineHeight: lineHeight.title, letterSpacing: -0.4 }}>
                  {noResults.title}
                </Text>
                <Text tone="muted" style={{ fontSize: fontSize.label, lineHeight: lineHeight.body }}>
                  {noResults.body}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showProTag ? `${createLabel(query)}, a Pro feature` : createLabel(query)}
                  onPress={() => {
                    Keyboard.dismiss();
                    onCreate(newExerciseParams(query));
                  }}
                  style={({ pressed }) => ({ alignSelf: "flex-start", marginTop: spacing.snug, minHeight: minTouch, flexDirection: "row", alignItems: "center", gap: spacing.snug, opacity: pressed ? opacity.pressed : 1 })}
                >
                  <Text tone="accent" style={{ flexShrink: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.label }}>
                    {createLabel(query)}
                  </Text>
                  <ProTag onFill />
                </Pressable>
              </View>
            )}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
