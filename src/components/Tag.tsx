import { View } from "react-native";

import { fontFamily, tag, useColors } from "@/theme";
import { useIsPro } from "@/pro";
import { proTagVisible } from "./proTag";
import { Text } from "./Text";

type TagKind = "info" | "new" | "record";

/** Small tag: Info (grey), New and record (accent tint). The Pro tag has its own component. */
export function Tag({ kind, label }: { kind: TagKind; label: string }) {
  const colors = useColors();
  const progress = kind !== "info";
  return (
    <TagBox progress={progress} background={progress ? colors.accentTint : colors.sunk}>
      <Text numeric tone={progress ? "accent" : "muted"} style={{ fontFamily: fontFamily.bold, fontSize: tag.fontSize, lineHeight: tag.lineHeight }}>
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
    <TagBox background={onFill ? colors.bg : colors.line} hidden>
      <Text tone="muted" style={{ fontFamily: fontFamily.bold, fontSize: tag.fontSize, lineHeight: tag.lineHeight }}>
        Pro
      </Text>
    </TagBox>
  );
}

function TagBox({ background, hidden, progress = false, children }: { background: string; hidden?: boolean; progress?: boolean; children: React.ReactNode }) {
  return (
    <View
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      style={{
        alignSelf: "center",
        height: progress ? tag.progressHeight : tag.height,
        justifyContent: "center",
        paddingHorizontal: tag.paddingX,
        borderRadius: progress ? tag.progressRadius : tag.radius,
        backgroundColor: background,
      }}
    >
      {children}
    </View>
  );
}
