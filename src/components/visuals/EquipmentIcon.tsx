import Image from "next/image";
import type { EquipmentId } from "@/types";

/** Still photo for each equipment id. Replace the file in public/equipment/{id}/photo.jpg. */
export function equipmentPhoto(id: EquipmentId): string {
  return `/equipment/${id}/photo.jpg`;
}

export function EquipmentIcon({
  id,
  className = "aspect-[4/3] w-full object-cover",
}: {
  id: EquipmentId;
  className?: string;
}) {
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <Image src={equipmentPhoto(id)} alt="" fill sizes="200px" className="object-cover" loading="eager" />
    </span>
  );
}
