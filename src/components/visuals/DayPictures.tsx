import Image from "next/image";

export type DayPictureId = "walk" | "plank" | "mind" | "meals" | "sleep";

/** Crop so the subject stays in both the square tile and the wide hero. No color wash. */
const FOCUS: Record<DayPictureId, string> = {
  walk: "object-[center_72%]",
  plank: "object-[46%_78%]",
  mind: "origin-[42%_36%] scale-[2.15] object-[42%_36%]",
  meals: "object-center",
  sleep: "object-[72%_42%]",
};

export function dayPicture(id: DayPictureId): string {
  return `/day/${id}.webp`;
}

export function DayPicture({
  id,
  className = "h-28 w-full",
  sizes = "80px",
  quality = 60,
}: {
  id: DayPictureId;
  className?: string;
  sizes?: string;
  quality?: 60 | 75;
}) {
  return (
    <span className={`relative block overflow-hidden bg-elevated ${className}`}>
      <Image src={dayPicture(id)} alt="" fill sizes={sizes} quality={quality} loading="lazy" className={`object-cover ${FOCUS[id]}`} />
    </span>
  );
}
