import { View } from "react-native";

import { fontFamily, radius, tag, useColors } from "@/theme";
import { useIsPro } from "@/pro";
import { proTagVisible } from "./proTag";
import { Text } from "./Text";

type TagKind = "info" | "new" | "record";

/** Small tag: Info (grey), New and record (accent tint). The Pro tag has its own component. */
export function Tag({ kind, label }: { kind: TagKind; label: string }) {
  const colors = useColors();
  const progress = kind !== "info";
  return (
    <TagBox background={progress ? colors.accentTint : colors.sunk}>
      <Text numeric tone={progress ? "accent" : "muted"} style={{ fontFamily: fontFamily.semibold, fontSize: tag.fontSize, lineHeight: tag.lineHeight }}>
        {label}
      </Text>
    </TagBox>
  );
}

/**
 * Grey Pro tag. Hidden for a Pro lifter. The host adds ", a Pro feature" to its accessibility label
 * with `proActionLabel`, so the tag itself is hidden from screen readers.
 */
export function ProTag({ onFill = false }: { onFill?: boolean }) {
  const colors = useColors();
  const isPro = useIsPro();
  if (!proTagVisible(isPro)) return null;
  return (
    <TagBox background={onFill ? colors.card : colors.sunk} hidden>
      <Text tone="muted" style={{ fontFamily: fontFamily.semibold, fontSize: tag.fontSize, lineHeight: tag.lineHeight }}>
        Pro
      </Text>
    </TagBox>
  );
}

function TagBox({ background, hidden, children }: { background: string; hidden?: boolean; children: React.ReactNode }) {
  return (
    <View
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      style={{
        alignSelf: "flex-start",
        paddingHorizontal: tag.paddingX,
        paddingVertical: tag.paddingY,
        borderRadius: radius.pill,
        backgroundColor: background,
      }}
    >
      {children}
    </View>
  );
}
