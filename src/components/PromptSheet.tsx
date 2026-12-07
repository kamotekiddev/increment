import type { ReactNode } from "react";
import { View } from "react-native";

import { fontFamily, fontSize, lineHeight, spacing } from "@/theme";
import { BottomSheet } from "./BottomSheet";
import { Text } from "./Text";

export interface PromptSheetProps {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  body: string;
  /** A phrase inside `body` to set in bold. Ignored when `body` does not contain it. */
  emphasis?: string;
  /** The buttons, top to bottom. Give each `large` or `stretch` so it fills the width. */
  children: ReactNode;
}

/** The top of a prompt: a left-aligned title and text, as on the design canvas (no icon). Use inside a sheet you already have. */
export function PromptHeader({ title, body, emphasis }: Pick<PromptSheetProps, "title" | "body" | "emphasis">) {
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="title" accessibilityRole="header" style={{ fontSize: fontSize.titleLg, lineHeight: lineHeight.sheetTitle, letterSpacing: -0.4 }}>
        {title}
      </Text>
      <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.body }}>
        {emphasis && body.includes(emphasis) ? (
          <>
            {body.slice(0, body.indexOf(emphasis))}
            <Text tone="ink" style={{ fontFamily: fontFamily.semibold }}>
              {emphasis}
            </Text>
            {body.slice(body.indexOf(emphasis) + emphasis.length)}
          </>
        ) : (
          body
        )}
      </Text>
    </View>
  );
}

/**
 * The prompt layout from the design canvas: a left-aligned title and text, then full-width buttons
 * (the main one `large`, Cancel as a `text` Button).
 */
export function PromptSheet({ visible, onDismiss, children, ...header }: PromptSheetProps) {
  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      <PromptHeader {...header} />
      {children}
    </BottomSheet>
  );
}
