import { cn } from "@/lib/utils"

/** Face crop: shows a sample photo when `src` is given, else a generated placeholder. */
export function FaceThumb({ hue, src, className, alt = "" }: { hue: number; src?: string; className?: string; alt?: string }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={cn("aspect-square rounded-xl bg-muted object-cover", className)} />
    )
  }
  return (
    <div
      className={cn("relative aspect-square overflow-hidden rounded-xl", className)}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 40% 35%), hsl(${(hue + 40) % 360} 35% 20%))` }}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <circle cx="50" cy="40" r="17" fill={`hsl(${hue} 30% 78%)`} />
        <path d="M14 100c0-24 16-36 36-36s36 12 36 36z" fill={`hsl(${hue} 30% 70%)`} />
      </svg>
    </div>
  )
}
