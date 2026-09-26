import Link from "next/link";

const DAYS = [
  { when: "Mon", name: "Upper A", detail: "4 exercises · Chest · Back · Shoulders", href: "/workout" },
  { when: "Tue", name: "Recovery", detail: "Walk or rest", href: null },
  { when: "Wed", name: "Lower A", detail: "6 exercises · Quads · Hamstrings · Glutes", href: "/workout" },
  { when: "Fri", name: "Upper B", detail: "Press, row, shoulders", href: "/workout" },
  { when: "Sat", name: "Lower B", detail: "Hinge and unilateral work", href: "/workout" },
];

export default function ProgramPage() {
  return (
    <main className="px-5 pb-8 pt-12">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">YOUR PROGRAM</p>
      <h1 className="mt-2 text-[32px] font-semibold">Built for Main Gym</h1>
      <p className="mt-2 text-[15px] text-muted">4 days · ~60 min</p>

      <div className="mt-8 space-y-3">
        {DAYS.map((day) =>
          day.href ? (
            <Link key={day.when} href={day.href} className="block rounded-[20px] bg-surface p-5">
              <p className="text-[13px] text-muted">{day.when}</p>
              <p className="mt-1 text-[22px] font-semibold">{day.name}</p>
              <p className="mt-2 text-[15px] text-muted">{day.detail}</p>
            </Link>
          ) : (
            <div key={day.when} className="px-1 py-2">
              <p className="text-[13px] text-muted">{day.when}</p>
              <p className="mt-1 text-[17px] text-ink">{day.name}</p>
            </div>
          )
        )}
      </div>
    </main>
  );
}
