import type { HeatCell } from "@/services/progress-view";

export function TrainingHeatmap({
  cells,
  label,
  streak,
}: {
  cells: HeatCell[];
  label: string;
  streak: string;
}) {
  const columns = Math.ceil(cells.length / 7);
  return (
    <section className="mt-3 rounded-[20px] bg-surface p-5">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{label}</p>
      {streak ? <p className="mt-1 text-[16px] font-semibold">{streak}</p> : null}
      <div
        className="mt-4 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: "repeat(7, 10px)", gridAutoFlow: "column" }}
      >
        {cells.map((cell) => (
          <span
            key={cell.key}
            title={cell.key}
            className={`h-2.5 w-full rounded-[3px] ${
              cell.future ? "bg-transparent" : cell.minutes === 0 ? "bg-elevated" : cell.minutes < 30 ? "bg-lime/35" : cell.minutes < 50 ? "bg-lime/70" : "bg-lime"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
