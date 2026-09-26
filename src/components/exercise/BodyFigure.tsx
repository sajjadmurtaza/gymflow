type Region = "chest" | "legs" | "shoulders" | "arms" | "back";

export function regionForExercise(id: string): Region {
  if (id.includes("leg") || id.includes("squat") || id.includes("deadlift")) return "legs";
  if (id.includes("lateral") || id.includes("shoulder") || id.includes("overhead")) return "shoulders";
  if (id.includes("curl") || id.includes("tricep") || id.includes("dip")) return "arms";
  if (id.includes("row") || id.includes("pull") || id.includes("lat")) return "back";
  return "chest";
}

export function BodyFigure({ region }: { region: Region }) {
  const body = "#3A404A";
  const primary = "#FF6846";
  const secondary = "#FF9D82";
  const chest = region === "chest" ? primary : body;
  const arms = region === "arms" ? primary : region === "chest" ? secondary : body;
  const shoulders = region === "shoulders" ? primary : body;
  const legs = region === "legs" ? primary : body;
  const back = region === "back" ? primary : body;

  return (
    <svg viewBox="0 0 160 220" className="h-44 w-full" aria-hidden>
      <circle cx="80" cy="22" r="12" fill="#8B919C" />
      <path d="M68 36h24l6 10H62z" fill={shoulders} />
      <rect x="62" y="46" width="36" height="48" rx="10" fill={region === "back" ? back : chest} />
      <rect x="38" y="50" width="18" height="46" rx="8" fill={arms} />
      <rect x="104" y="50" width="18" height="46" rx="8" fill={arms} />
      <rect x="64" y="98" width="14" height="52" rx="7" fill={legs} />
      <rect x="82" y="98" width="14" height="52" rx="7" fill={legs} />
      <path d="M112 78h18" stroke="#6B7280" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
