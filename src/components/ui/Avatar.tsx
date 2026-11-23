/**
 * AVATAR — small circular version of the portrait (40px by default).
 * Used next to the HERO status pill and beside the email in CONTACT.
 *
 * Uses /public/images/avatar.jpg (square crop) once `about.portrait.hasPhoto` is true in
 * src/config/site.ts; until then it shows the "SH" monogram on a soft disc.
 */
import Image from "next/image";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";
import { Monogram } from "./Monogram";

/**
 * Avatar
 * @param size - diameter in px (default 40)
 */
export function Avatar({ size = 40, className }: { size?: number; className?: string }) {
  const { portrait } = site.about;
  return (
    <span
      className={cn(
        "border-line-strong bg-surface-2 relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {portrait.hasPhoto ? (
        <Image src={portrait.avatarSrc} alt={portrait.alt} width={size * 2} height={size * 2} className="h-full w-full object-cover" />
      ) : (
        <Monogram size={size * 0.6} className="text-fg-secondary" aria-label={portrait.alt} />
      )}
    </span>
  );
}
