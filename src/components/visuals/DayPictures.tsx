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
  return `/day/${id}.jpg`;
}

export function DayPicture({
  id,
  className = "h-28 w-full",
}: {
  id: DayPictureId;
  className?: string;
}) {
  return (
    <span className={`relative block overflow-hidden bg-elevated ${className}`}>
      <Image src={dayPicture(id)} alt="" fill sizes="(min-width: 768px) 480px, 240px" className={`object-cover ${FOCUS[id]}`} loading="eager" />
    </span>
  );
}
