import Image from "next/image";

import { BRAND_ACCENTS, DEFAULT_BRAND_ACCENT } from "@/lib/constants";
import { cn } from "@/lib/cn";

interface DeviceArtworkProps {
  image: string | null;
  brandName: string;
  brandSlug: string;
  modelName: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Presentational only: shows the real product photo when the API provides one,
 * otherwise a brand-tinted device mock so the grid never falls back to a broken
 * image.
 */
export function DeviceArtwork({
  image,
  brandName,
  brandSlug,
  modelName,
  className,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw",
  priority = false,
}: DeviceArtworkProps) {
  if (image) {
    return (
      <div className={cn("relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-paper", className)}>
        <Image
          src={image}
          alt={modelName}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  const accent = BRAND_ACCENTS[brandSlug] ?? DEFAULT_BRAND_ACCENT;

  return (
    <div
      className={cn(
        "group/art relative aspect-[4/5] overflow-hidden rounded-[1.4rem]",
        className,
      )}
      style={{
        background: `radial-gradient(130% 100% at 15% 0%, ${accent.from} 0%, ${accent.to} 72%)`,
      }}
      role="img"
      aria-label={`${brandName} ${modelName}`}
    >
      <div
        className="absolute -end-10 -top-10 size-48 rounded-full blur-3xl"
        style={{ background: `${accent.glow}55` }}
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.16) 50%, transparent 62%)",
        }}
        aria-hidden
      />

      <div className="grid h-full place-items-center">
        <div className="relative h-[74%] w-[40%] rounded-[1.7rem] border border-white/25 bg-gradient-to-b from-white/25 via-white/10 to-white/5 p-[3px] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.8)] transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:-rotate-2">
          <div className="relative flex h-full w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-ink-soft to-black px-2 text-center">
            <span className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/12 to-transparent" aria-hidden />
            <span className="absolute top-2 h-1 w-8 rounded-full bg-white/20" aria-hidden />

            <span className="text-[8px] font-semibold uppercase tracking-[0.3em] text-white/45">
              {brandName}
            </span>
            <span className="line-clamp-3 text-[10px] font-semibold leading-4 text-white/90">
              {modelName}
            </span>
            <span className="mt-1 rounded-full bg-accent px-2 py-0.5 text-[7px] font-bold tracking-wide text-white">
              5G
            </span>
          </div>
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent"
        aria-hidden
      />
    </div>
  );
}
