/**
 * SEO — APPLE TOUCH ICON (180×180 PNG) shown when the site is saved to an
 * iPhone/iPad home screen. Drawing: src/lib/icon-image.tsx.
 */
import { renderIcon } from "@/lib/icon-image";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Draws the apple-touch-icon. */
export default function AppleIcon() {
  return renderIcon(size.width);
}
