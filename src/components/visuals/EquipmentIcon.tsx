import Image from "next/image";
import type { EquipmentId } from "@/types";

/** Still photo for each equipment id. Replace the file in public/equipment/{id}/photo.webp. */
export function equipmentPhoto(id: EquipmentId): string {
  return `/equipment/${id}/photo.webp`;
}

export function EquipmentIcon({
  id,
  className = "aspect-[4/3] w-full object-cover",
  sizes = "(min-width: 1280px) 200px, (min-width: 768px) 180px, 150px",
  quality = 60,
}: {
  id: EquipmentId;
  className?: string;
  sizes?: string;
  quality?: 60 | 75;
}) {
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <Image src={equipmentPhoto(id)} alt="" fill sizes={sizes} quality={quality} loading="lazy" className="object-cover" />
    </span>
  );
}
