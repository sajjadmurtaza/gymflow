import Image from "next/image";
import type { DayPart } from "@/services/day";

type SkyBody = { kind: "sun" | "moon"; x: number; y: number };

const SKY: Record<DayPart, { top: string; bottom: string; core: string; rim: string }> = {
  morning: { top: "#31465f", bottom: "#e08a3c", core: "#fff1c2", rim: "#f0b429" },
  afternoon: { top: "#6a5424", bottom: "#e2b04a", core: "#fff6c4", rim: "#f6c945" },
  evening: { top: "#4a2824", bottom: "#d4652a", core: "#ffd7b0", rim: "#ff9a55" },
  night: { top: "#1b2742", bottom: "#141a2e", core: "#f4f7ff", rim: "#c9d4ea" },
};

/** Sun travels dawn to dusk. Moon stays up through the night. */
function skyBody(part: DayPart, minutes: number): SkyBody {
  if (part === "night") {
    const intoNight = minutes < 5 * 60 ? minutes + 3 * 60 : minutes - 21 * 60;
    const depth = Math.min(1, Math.max(0, intoNight / (8 * 60)));
    return { kind: "moon", x: 78, y: 32 + depth * 10 };
  }
  const progress = Math.min(1, Math.max(0, (minutes - 5 * 60) / (16 * 60)));
  return {
    kind: "sun",
    x: 22 + progress * 76,
    y: 80 - Math.sin(progress * Math.PI) * 48,
  };
}

const PANEL: Record<DayPart, string> = {
  morning: "from-[#1a140e] via-[#3a2818] to-[#c4783a]/45",
  afternoon: "from-[#16130c] via-[#4a3816] to-[#e2b04a]/40",
  evening: "from-[#140e0c] via-[#4a2218] to-[#d4652a]/45",
  night: "from-[#0c1018] via-[#1a2438] to-[#2a3a5c]/55",
};

export function greetingWash(part: DayPart): string {
  return PANEL[part];
}

export type HeroMoment = "upper" | "lower" | "home" | "light" | "done" | "evening" | "morning" | "sleep";

const HERO: Record<HeroMoment, string> = {
  upper: "/day/hero/upper.webp",
  lower: "/day/hero/lower.webp",
  home: "/day/hero/home.webp",
  light: "/day/hero/light.webp",
  done: "/day/hero/done.webp",
  evening: "/day/hero/evening.webp",
  morning: "/day/hero/morning.webp",
  sleep: "/day/hero/sleep.webp",
};

/** Follows the greeting. A picture never invents a session the day does not have. */
export function heroMoment(input: {
  part: DayPart;
  training: boolean;
  done: boolean;
  home: boolean;
  lower: boolean;
}): HeroMoment {
  if (input.done && input.training) return "done";
  if (input.training && input.home) return "home";
  if (input.training && input.lower) return "lower";
  if (input.training) return "upper";
  if (input.part === "night") return "sleep";
  if (input.part === "evening") return "evening";
  if (input.part === "morning") return "morning";
  return "light";
}

export function headerScene(moment: HeroMoment, feel?: "woman" | "man"): string {
  if (feel === "woman") return WOMAN[moment];
  return HERO[moment];
}

const WOMAN: Record<HeroMoment, string> = {
  upper: "/day/hero/woman/run.webp",
  lower: "/day/hero/woman/run.webp",
  home: "/day/hero/woman/run.webp",
  light: "/day/hero/woman/run.webp",
  done: "/day/hero/woman/done.webp",
  evening: "/day/hero/woman/evening.webp",
  morning: "/day/hero/woman/morning.webp",
  sleep: "/day/hero/sleep.webp",
};

function heroTint(moment: HeroMoment): string {
  if (moment === "upper" || moment === "lower" || moment === "home") return "rgba(204, 255, 0, 0.07)";
  if (moment === "evening" || moment === "sleep" || moment === "done") return "rgba(88, 104, 168, 0.09)";
  return "rgba(180, 140, 60, 0.08)";
}

export function TimeScene({ src, moment, priority = false }: { src: string; moment: HeroMoment; priority?: boolean }) {
  const veil = [
    `linear-gradient(120deg, ${heroTint(moment)} 0%, transparent 46%)`,
    "linear-gradient(90deg, #09090b 0%, rgba(9,9,11,0.96) 26%, rgba(17,19,23,0.45) 46%, rgba(17,19,23,0) 62%)",
  ].join(", ");
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div
        className="absolute bottom-5 end-4 top-5 w-[46%]"
        style={{ maskImage: "linear-gradient(90deg, transparent 0%, #000 28%, #000 100%)", WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 28%, #000 100%)" }}
      >
        <Image src={src} alt="" fill sizes="(min-width: 768px) 360px, 46vw" className="object-contain object-right" priority={priority} />
      </div>
      <div className="absolute inset-0" style={{ backgroundImage: veil }} />
    </div>
  );
}

export function SkyMoment({
  part,
  minutes,
  className = "h-[118px] w-[118px] rounded-[24px] ring-1 ring-white/10",
}: {
  part: DayPart;
  minutes: number;
  className?: string;
}) {
  const sky = SKY[part];
  const body = skyBody(part, minutes);
  const day = part !== "night";

  return (
    <div className={`shrink-0 overflow-hidden ${className}`} aria-hidden>
      <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="sky-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky.top} />
            <stop offset="0.62" stopColor={sky.bottom} />
            <stop offset="1" stopColor={sky.bottom} />
          </linearGradient>
          <radialGradient id="sky-glow" gradientUnits="userSpaceOnUse" cx={body.x} cy={body.y} r="92">
            <stop offset="0" stopColor={sky.core} stopOpacity="0.95" />
            <stop offset="0.22" stopColor={sky.rim} stopOpacity="0.45" />
            <stop offset="0.62" stopColor={sky.rim} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sky-disc" cx="38%" cy="36%" r="68%">
            <stop offset="0" stopColor="#fffef8" />
            <stop offset="0.42" stopColor={sky.core} />
            <stop offset="1" stopColor={sky.rim} />
          </radialGradient>
          <filter id="sky-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
        </defs>
        <rect width="120" height="120" fill="url(#sky-wash)" />
        <rect width="120" height="120" fill="url(#sky-glow)" />
        {part === "night" &&
          [
            [24, 28, 1.1],
            [46, 18, 0.7],
            [98, 22, 1.3],
            [34, 46, 0.6],
            [108, 42, 0.8],
          ].map(([x, y, r], index) => (
            <circle key={x} className="sky-star" cx={x} cy={y} r={r} fill="#f7f4ef" style={{ animationDelay: `${index * 0.4}s` }} />
          ))}
        {day && (
          <g className="sky-cloud" fill="#fffaf2" opacity="0.55" filter="url(#sky-soft)">
            <ellipse cx="30" cy="36" rx="18" ry="6" />
            <ellipse cx="22" cy="38" rx="8" ry="4" />
          </g>
        )}
        <g transform={`translate(${body.x} ${body.y})`}>
          {body.kind === "sun" ? (
            <circle r="16" fill="url(#sky-disc)" />
          ) : (
            <>
              <circle r="13" fill={sky.core} />
              <circle r="11" cx="6" cy="-3" fill={sky.top} />
            </>
          )}
        </g>
        <path d="M0 104c22-10 42-6 68 0 16 4 30-2 52 2v16H0Z" fill="#14110e" opacity="0.55" />
        <path d="M0 114c26-6 48 2 78-2 14-1 26 2 42 0v6H0Z" fill="#0c0b0a" />
      </svg>
    </div>
  );
}

export function DayArc({ done, total }: { done: number; total: number }) {
  return (
    <div className="mt-5 flex items-center justify-center gap-2.5">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-2.5 w-2.5 rounded-full ${index < done ? "bg-lime shadow-[0_0_10px_var(--color-lime)]" : "bg-white/15"}`}
        />
      ))}
    </div>
  );
}
