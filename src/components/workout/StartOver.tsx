"use client";

import { useState } from "react";

export function StartOver({
  label,
  ask,
  confirm,
  keep,
  onRestart,
}: {
  label: string;
  ask: string;
  confirm: string;
  keep: string;
  onRestart: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-3 text-[15px] font-semibold text-muted">
        {label}
      </button>
    );
  }
  return (
    <div className="mt-3 rounded-[16px] bg-elevated p-4">
      <p className="text-[15px]">{ask}</p>
      <button
        type="button"
        onClick={() => {
          onRestart();
          setOpen(false);
        }}
        className="mt-3 flex h-12 w-full items-center justify-center rounded-[14px] bg-lime text-[16px] font-semibold text-graphite"
      >
        {confirm}
      </button>
      <button type="button" onClick={() => setOpen(false)} className="mt-2 flex h-11 w-full items-center justify-center text-[15px] font-semibold text-muted">
        {keep}
      </button>
    </div>
  );
}
