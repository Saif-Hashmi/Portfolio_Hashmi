/**
 * SEO — HOME-SCREEN ICONS for the web app manifest: /pwa-icon/192 and
 * /pwa-icon/512 (PNG). Generated once at build time. Drawing: src/lib/icon-image.tsx.
 */
import { renderIcon } from "@/lib/icon-image";

/** The sizes listed in src/app/manifest.ts. Any other size → 404. */
const SIZES = ["192", "512"] as const;

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return SIZES.map((size) => ({ size }));
}

/**
 * GET /pwa-icon/[size]
 * @param params - the requested size ("192" or "512")
 */
export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  return renderIcon(Number(size));
}
