export type SubScreenHeaderVariant = "back" | "close";

/** The spoken label of the header's left button: Back (or "Back to {where}"), or Close on an editing screen. */
export function backButtonLabel(variant: SubScreenHeaderVariant, to?: string): string {
  if (variant === "close") return "Close";
  return to ? `Back to ${to}` : "Back";
}
