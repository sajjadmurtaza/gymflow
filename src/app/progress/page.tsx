export default function ProgressPage() {
  const points = [55, 60, 65, 70];
  return (
    <main className="px-5 pb-8 pt-12">
      <h1 className="text-[32px] font-semibold">Progress</h1>
      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">THIS MONTH</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-[20px] bg-surface p-5">
          <p className="text-4xl font-semibold tabular-nums">14</p>
          <p className="mt-1 text-muted">workouts</p>
        </div>
        <div className="rounded-[20px] bg-surface p-5">
          <p className="text-4xl font-semibold tabular-nums text-ok">4</p>
          <p className="mt-1 text-muted">new bests</p>
        </div>
      </div>

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">STRENGTH</p>
      <section className="mt-3 rounded-[20px] bg-surface p-5">
        <h2 className="text-[17px] font-semibold">Machine Chest Press</h2>
        <div className="mt-6 flex h-28 items-end gap-4">
          {points.map((kg) => (
            <div key={kg} className="flex flex-1 flex-col items-center gap-2">
              <div className="w-full rounded-t-md bg-lime" style={{ height: `${(kg - 50) * 3}px` }} />
              <span className="text-[13px] text-muted">{kg}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[22px] font-semibold text-ok">+12.5 kg</p>
      </section>

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">RECENT BEST</p>
      <section className="mt-3 rounded-[20px] bg-surface p-5">
        <p className="text-[17px] font-semibold">Leg Press</p>
        <p className="mt-2 text-[28px] font-semibold tabular-nums">140 kg × 10</p>
      </section>
    </main>
  );
}
