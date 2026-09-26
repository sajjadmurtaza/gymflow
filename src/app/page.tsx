import Link from "next/link";

export default function Home() {
  return (
    <main className="px-5 pb-6 pt-12">
      <p className="text-[15px] text-muted">Good evening</p>
      <h1 className="mt-1 text-[32px] font-semibold leading-tight">Alex</h1>

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">TODAY</p>
      <section className="mt-3 rounded-[20px] bg-surface p-5">
        <h2 className="text-[24px] font-semibold">Upper A</h2>
        <p className="mt-2 text-[15px] text-muscle">Chest · Back · Shoulders</p>
        <p className="mt-4 text-[15px] text-muted">4 exercises · ~45 min</p>
        <Link
          href="/workout"
          className="mt-5 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
        >
          Start workout
        </Link>
      </section>

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">NEXT TARGET</p>
      <section className="mt-3 rounded-[20px] bg-surface p-5">
        <h3 className="text-[17px] font-semibold">Machine Chest Press</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 text-[15px]">
          <div>
            <p className="text-muted">Last</p>
            <p className="mt-1 text-[22px] font-semibold tabular-nums">62.5 kg</p>
            <p className="text-muted">× 12</p>
          </div>
          <div>
            <p className="text-muted">Next</p>
            <p className="mt-1 text-[22px] font-semibold tabular-nums text-lime">65 kg</p>
            <p className="text-muted">× 8–12</p>
          </div>
        </div>
      </section>

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">THIS WEEK</p>
      <div className="mt-4 flex items-center gap-3">
        {["M", "W", "F", "S"].map((day, i) => (
          <div key={day} className="flex flex-1 flex-col items-center gap-2">
            <span className={`h-3 w-3 rounded-full ${i < 3 ? "bg-lime" : "bg-line"}`} />
            <span className="text-[13px] text-muted">{day}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[15px] text-muted">3 of 4 workouts</p>
    </main>
  );
}
