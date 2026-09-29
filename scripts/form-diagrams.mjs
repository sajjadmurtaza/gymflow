console.error("Use scripts/compose-guides.mjs. This file no longer draws stick figures.");
process.exit(0);
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

const LIME = "#c8f24a";
const INK = "#e7edf4";
const PANEL = "#12161c";

const IDS = [
  "dumbbell_bench_press", "barbell_bench_press", "smith_bench_press", "cable_chest_press", "cable_fly", "pec_deck_fly", "pushup",
  "lat_pulldown", "pull_up", "seated_cable_row", "dumbbell_row", "barbell_row", "shoulder_press_machine", "dumbbell_overhead_press",
  "lateral_raise", "cable_lateral_raise", "leg_press", "hack_squat", "barbell_squat", "smith_squat", "dumbbell_goblet_squat",
  "leg_extension", "leg_curl", "romanian_deadlift", "dumbbell_romanian_deadlift", "barbell_curl", "dumbbell_curl", "cable_curl",
  "tricep_pushdown", "overhead_tricep_extension", "dips", "treadmill_walk", "bike_cycle", "ab_crunch_machine", "floor_crunch",
  "bodyweight_curl", "back_extension_raise", "bodyweight_squat", "glute_bridge", "pike_pushup", "floor_row", "diamond_pushup",
  "superman_raise", "calf_raise", "barbell_deadlift", "single_arm_dumbbell_row", "kelso_shrug", "dumbbell_shrug", "barbell_shrug",
  "face_pull", "incline_dumbbell_press", "hammer_curl", "cable_row",
];

function motionOf(id) {
  if (id.includes("fly") || id.includes("pec_deck")) return "fly";
  if (id.includes("kelso")) return "kelso";
  if (id.includes("shrug")) return "shrug";
  if (id === "face_pull") return "facepull";
  if (id.includes("pulldown") || id === "pull_up") return "pulldown";
  if (id === "superman_raise") return "superman";
  if (id.includes("row")) return "row";
  if (id === "calf_raise") return "calf";
  if (id.includes("lateral")) return "raise";
  if (id === "leg_extension") return "legext";
  if (id === "leg_curl") return "legcurl";
  if (id === "glute_bridge") return "bridge";
  if (id === "back_extension_raise") return "backext";
  if (id.includes("deadlift") || id.includes("romanian")) return "hinge";
  if (id.includes("squat") || id.includes("leg_press") || id.includes("hack")) return "squat";
  if (id.includes("shoulder") || id.includes("overhead_press")) return "overhead";
  if (id.includes("curl")) return "curl";
  if (id === "tricep_pushdown") return "pushdown";
  if (id === "overhead_tricep_extension") return "overheadext";
  if (id === "dips") return "dip";
  if (id.includes("crunch")) return "crunch";
  if (id === "pike_pushup") return "pike";
  if (id.includes("pushup") || id.includes("press")) return "push";
  if (id.includes("treadmill") || id.includes("walk")) return "walk";
  if (id.includes("bike")) return "bike";
  return "push";
}

const LABELS = {
  overhead: ["At the shoulders", "Press", "Lower"],
  curl: ["Arms long", "Curl", "Lower"],
  push: ["At the chest", "Press", "Return"],
  row: ["Arm long", "Pull", "Lower"],
  pulldown: ["Arms up", "Pull down", "Return"],
  raise: ["Arms down", "Raise", "Lower"],
  squat: ["Stand tall", "Sit", "Stand"],
  hinge: ["Bar at the legs", "Hinge", "Stand"],
  pushdown: ["Elbows in", "Press down", "Return"],
  overheadext: ["Elbow up", "Extend", "Bend"],
  dip: ["Arms bent", "Press up", "Lower"],
  crunch: ["Ribs down", "Curl up", "Lower"],
  shrug: ["Arms long", "Shrug", "Lower"],
  calf: ["Heels down", "Rise", "Lower"],
  fly: ["Arms open", "Bring in", "Open"],
  bridge: ["Hips down", "Lift hips", "Lower"],
  legext: ["Knee bent", "Straighten", "Bend"],
  legcurl: ["Leg long", "Curl heel", "Lower"],
  walk: ["Stand tall", "Step", "Stride"],
  bike: ["Seat set", "Pedal", "Smooth"],
  superman: ["Arms long", "Lift chest", "Lower"],
  facepull: ["Arms long", "Pull to face", "Return"],
  kelso: ["Chest down", "Shrug back", "Lower"],
  backext: ["Hinge at the pad", "Lift chest", "Lower"],
  pike: ["Hips high", "Lower head", "Press"],
};

function tip(from, len, deg) {
  const r = (deg * Math.PI) / 180;
  return { x: from.x + Math.sin(r) * len, y: from.y + Math.cos(r) * len };
}

function line(a, b, color = INK, width = 8) {
  return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
}

function arrow(from, dir) {
  const delta = { up: [0, -14], down: [0, 14], forward: [14, 0], back: [-14, 0], out: [12, -6] }[dir] ?? [0, -14];
  const to = { x: from.x + delta[0], y: from.y + delta[1] };
  const angle = Math.atan2(delta[1], delta[0]);
  const wing = 7;
  const left = { x: to.x - Math.cos(angle - 0.5) * wing, y: to.y - Math.sin(angle - 0.5) * wing };
  const right = { x: to.x - Math.cos(angle + 0.5) * wing, y: to.y - Math.sin(angle + 0.5) * wing };
  return `${line(from, to, LIME, 3)}<path d="M${left.x.toFixed(1)},${left.y.toFixed(1)} L${to.x.toFixed(1)},${to.y.toFixed(1)} L${right.x.toFixed(1)},${right.y.toFixed(1)}" fill="none" stroke="${LIME}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function side(pose) {
  const hip = { x: pose.x ?? 200, y: pose.y ?? 148 };
  const shoulder = tip(hip, 64, pose.torso);
  const head = tip(shoulder, 16, pose.torso);
  const knee = tip(hip, 44, pose.thigh);
  const foot = tip(knee, 42, pose.shin);
  const elbow = tip(shoulder, 34, pose.arm);
  const hand = tip(elbow, 32, pose.fore);
  const parts = [
    line(hip, shoulder),
    line(hip, knee),
    line(knee, foot),
    line(shoulder, elbow),
    line(elbow, hand),
    `<circle cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" r="12" fill="none" stroke="${INK}" stroke-width="7"/>`,
  ];
  if (pose.bar) parts.push(line({ x: hand.x - 18, y: hand.y }, { x: hand.x + 18, y: hand.y }, "#f4f7fb", 6));
  if (pose.arrow) parts.push(arrow(hand, pose.arrow));
  return parts.join("");
}

function front(pose) {
  const hip = { x: 200, y: pose.y ?? 150 };
  const shoulder = { x: 200, y: hip.y - 62 };
  const head = { x: 200, y: shoulder.y - 22 };
  const leftHand = tip(shoulder, 36, pose.left);
  const rightHand = tip(shoulder, 36, pose.right);
  const leftFore = tip(leftHand, 30, pose.leftFore ?? pose.left);
  const rightFore = tip(rightHand, 30, pose.rightFore ?? pose.right);
  const kneeL = tip({ x: 184, y: hip.y }, 42, pose.thigh ?? 12);
  const kneeR = tip({ x: 216, y: hip.y }, 42, pose.thighR ?? -12);
  return [
    line(hip, shoulder),
    line({ x: 184, y: hip.y }, kneeL),
    line({ x: 216, y: hip.y }, kneeR),
    line(kneeL, tip(kneeL, 36, pose.shin ?? 8)),
    line(kneeR, tip(kneeR, 36, pose.shinR ?? -8)),
    line(shoulder, leftHand),
    line(leftHand, leftFore),
    line(shoulder, rightHand),
    line(rightHand, rightFore),
    `<circle cx="${head.x}" cy="${head.y}" r="12" fill="none" stroke="${INK}" stroke-width="7"/>`,
    pose.arrow ? arrow(rightFore, pose.arrow) : "",
  ].join("");
}

const FRAMES = {
  curl: [
    { draw: () => side({ torso: 180, thigh: 6, shin: 4, arm: 28, fore: 26, bar: true }) },
    { draw: () => side({ torso: 180, thigh: 6, shin: 4, arm: 22, fore: 145, bar: true, arrow: "up" }) },
    { draw: () => side({ torso: 180, thigh: 6, shin: 4, arm: 24, fore: 55, bar: true, arrow: "down" }) },
  ],
  overhead: [
    { draw: () => side({ torso: 178, thigh: 6, shin: 4, arm: 215, fore: 145, bar: true }) },
    { draw: () => side({ torso: 178, thigh: 6, shin: 4, arm: 185, fore: 185, bar: true, arrow: "up" }) },
    { draw: () => side({ torso: 178, thigh: 6, shin: 4, arm: 205, fore: 160, bar: true, arrow: "down" }) },
  ],
  push: [
    { draw: () => side({ x: 150, y: 150, torso: 92, thigh: 100, shin: 20, arm: 250, fore: 200, bar: true }) },
    { draw: () => side({ x: 150, y: 150, torso: 92, thigh: 100, shin: 20, arm: 250, fore: 80, bar: true, arrow: "up" }) },
    { draw: () => side({ x: 150, y: 150, torso: 92, thigh: 100, shin: 20, arm: 250, fore: 170, bar: true, arrow: "down" }) },
  ],
  row: [
    { draw: () => side({ x: 170, torso: 70, thigh: 78, shin: 10, arm: 55, fore: 50, bar: true }) },
    { draw: () => side({ x: 170, torso: 70, thigh: 78, shin: 10, arm: 210, fore: 250, bar: true, arrow: "back" }) },
    { draw: () => side({ x: 170, torso: 70, thigh: 78, shin: 10, arm: 80, fore: 70, bar: true, arrow: "forward" }) },
  ],
  pulldown: [
    { draw: () => front({ left: -170, right: 170, leftFore: -170, rightFore: 170, y: 168 }) },
    { draw: () => front({ left: -110, right: 110, leftFore: -40, rightFore: 40, arrow: "down", y: 168 }) },
    { draw: () => front({ left: -150, right: 150, leftFore: -150, rightFore: 150, arrow: "up", y: 168 }) },
  ],
  raise: [
    { draw: () => front({ left: -15, right: 15, y: 160 }) },
    { draw: () => front({ left: -90, right: 90, arrow: "out", y: 160 }) },
    { draw: () => front({ left: -40, right: 40, arrow: "down", y: 160 }) },
  ],
  squat: [
    { draw: () => side({ torso: 176, thigh: 4, shin: 2, arm: 200, fore: 150, bar: true }) },
    { draw: () => side({ torso: 150, thigh: 72, shin: -28, arm: 190, fore: 140, bar: true, arrow: "down" }) },
    { draw: () => side({ torso: 168, thigh: 24, shin: -8, arm: 198, fore: 148, bar: true, arrow: "up" }) },
  ],
  hinge: [
    { draw: () => side({ torso: 176, thigh: 4, shin: 2, arm: 8, fore: 8, bar: true }) },
    { draw: () => side({ torso: 100, thigh: 28, shin: 8, arm: 20, fore: 16, bar: true, arrow: "down" }) },
    { draw: () => side({ torso: 150, thigh: 12, shin: 4, arm: 12, fore: 10, bar: true, arrow: "up" }) },
  ],
  pushdown: [
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 40, fore: 110 }) },
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 30, fore: 8, arrow: "down" }) },
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 36, fore: 70, arrow: "up" }) },
  ],
  overheadext: [
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 200, fore: 130 }) },
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 190, fore: 185, arrow: "up" }) },
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 195, fore: 145, arrow: "down" }) },
  ],
  dip: [
    { draw: () => side({ torso: 170, thigh: 50, shin: 20, arm: 30, fore: 150 }) },
    { draw: () => side({ torso: 168, thigh: 50, shin: 20, arm: 10, fore: 20, arrow: "up" }) },
    { draw: () => side({ torso: 168, thigh: 50, shin: 20, arm: 20, fore: 100, arrow: "down" }) },
  ],
  crunch: [
    { draw: () => side({ x: 150, y: 160, torso: 90, thigh: 90, shin: 0, arm: 40, fore: 20 }) },
    { draw: () => side({ x: 150, y: 160, torso: 60, thigh: 90, shin: 0, arm: 50, fore: 20, arrow: "up" }) },
    { draw: () => side({ x: 150, y: 160, torso: 80, thigh: 90, shin: 0, arm: 45, fore: 20, arrow: "down" }) },
  ],
  shrug: [
    { draw: () => front({ left: -8, right: 8, y: 165 }) },
    { draw: () => front({ left: -8, right: 8, y: 150, arrow: "up" }) },
    { draw: () => front({ left: -8, right: 8, y: 160, arrow: "down" }) },
  ],
  calf: [
    { draw: () => side({ torso: 178, thigh: 2, shin: 8, arm: 10, fore: 8 }) },
    { draw: () => side({ torso: 178, thigh: 2, shin: -16, arm: 10, fore: 8, arrow: "up" }) },
    { draw: () => side({ torso: 178, thigh: 2, shin: 2, arm: 10, fore: 8, arrow: "down" }) },
  ],
  fly: [
    { draw: () => side({ x: 160, y: 150, torso: 92, thigh: 100, shin: 20, arm: 20, fore: 40 }) },
    { draw: () => side({ x: 160, y: 150, torso: 92, thigh: 100, shin: 20, arm: 250, fore: 230, arrow: "up" }) },
    { draw: () => side({ x: 160, y: 150, torso: 92, thigh: 100, shin: 20, arm: 40, fore: 20, arrow: "down" }) },
  ],
  bridge: [
    { draw: () => side({ x: 145, y: 175, torso: 100, thigh: 80, shin: 10, arm: 30, fore: 10 }) },
    { draw: () => side({ x: 145, y: 150, torso: 80, thigh: 50, shin: 20, arm: 20, fore: 8, arrow: "up" }) },
    { draw: () => side({ x: 145, y: 165, torso: 95, thigh: 70, shin: 12, arm: 25, fore: 8, arrow: "down" }) },
  ],
  legext: [
    { draw: () => side({ x: 170, y: 140, torso: 150, thigh: 80, shin: -20, arm: 40, fore: 20 }) },
    { draw: () => side({ x: 170, y: 140, torso: 150, thigh: 80, shin: 70, arm: 40, fore: 20, arrow: "up" }) },
    { draw: () => side({ x: 170, y: 140, torso: 150, thigh: 80, shin: 10, arm: 40, fore: 20, arrow: "down" }) },
  ],
  legcurl: [
    { draw: () => side({ x: 150, y: 155, torso: 88, thigh: 88, shin: 88, arm: 40, fore: 10 }) },
    { draw: () => side({ x: 150, y: 155, torso: 88, thigh: 88, shin: 200, arm: 40, fore: 10, arrow: "up" }) },
    { draw: () => side({ x: 150, y: 155, torso: 88, thigh: 88, shin: 120, arm: 40, fore: 10, arrow: "down" }) },
  ],
  walk: [
    { draw: () => side({ torso: 176, thigh: 20, shin: 8, arm: -20, fore: 10 }) },
    { draw: () => side({ torso: 174, thigh: 50, shin: -10, arm: 30, fore: 8, arrow: "forward" }) },
    { draw: () => side({ torso: 174, thigh: -10, shin: 20, arm: -10, fore: 15, arrow: "forward" }) },
  ],
  bike: [
    { draw: () => side({ x: 175, torso: 160, thigh: 40, shin: 80, arm: 50, fore: 20 }) },
    { draw: () => side({ x: 175, torso: 160, thigh: 80, shin: 10, arm: 40, fore: 70, arrow: "down" }) },
    { draw: () => side({ x: 175, torso: 160, thigh: 20, shin: 40, arm: 55, fore: 15, arrow: "up" }) },
  ],
  superman: [
    { draw: () => side({ x: 155, y: 160, torso: 88, thigh: 90, shin: 90, arm: 100, fore: 90 }) },
    { draw: () => side({ x: 155, y: 155, torso: 70, thigh: 110, shin: 100, arm: 130, fore: 140, arrow: "up" }) },
    { draw: () => side({ x: 155, y: 158, torso: 82, thigh: 96, shin: 92, arm: 110, fore: 100, arrow: "down" }) },
  ],
  facepull: [
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 100, fore: 95 }) },
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 200, fore: 250, arrow: "back" }) },
    { draw: () => side({ torso: 176, thigh: 6, shin: 4, arm: 140, fore: 120, arrow: "forward" }) },
  ],
  kelso: [
    { draw: () => side({ x: 165, torso: 60, thigh: 70, shin: 8, arm: 50, fore: 48 }) },
    { draw: () => side({ x: 165, y: 138, torso: 60, thigh: 70, shin: 8, arm: 40, fore: 42, arrow: "up" }) },
    { draw: () => side({ x: 165, torso: 60, thigh: 70, shin: 8, arm: 48, fore: 46, arrow: "down" }) },
  ],
  backext: [
    { draw: () => side({ x: 170, torso: 110, thigh: 20, shin: 10, arm: 30, fore: 20 }) },
    { draw: () => side({ x: 170, torso: 160, thigh: 16, shin: 8, arm: 20, fore: 10, arrow: "up" }) },
    { draw: () => side({ x: 170, torso: 130, thigh: 18, shin: 8, arm: 24, fore: 14, arrow: "down" }) },
  ],
  pike: [
    { draw: () => side({ x: 190, y: 140, torso: 130, thigh: 50, shin: 20, arm: 150, fore: 160 }) },
    { draw: () => side({ x: 190, y: 145, torso: 115, thigh: 50, shin: 20, arm: 100, fore: 110, arrow: "down" }) },
    { draw: () => side({ x: 190, y: 140, torso: 125, thigh: 50, shin: 20, arm: 140, fore: 150, arrow: "up" }) },
  ],
};

function panel(label, body, index) {
  const x = index * 400;
  return `<g transform="translate(${x} 0)">
    <rect width="400" height="328" fill="${PANEL}"/>
    <svg x="0" y="8" width="400" height="236" viewBox="0 0 400 236">${body}</svg>
    <text x="200" y="268" text-anchor="middle" fill="${LIME}" font-family="Inter, sans-serif" font-size="22" font-weight="700">${index + 1} ${label.toUpperCase()}</text>
  </g>`;
}

function strip(motion) {
  const labels = LABELS[motion];
  const frames = FRAMES[motion];
  const panels = frames.map((frame, index) => panel(labels[index], frame.draw(), index)).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="328" viewBox="0 0 1200 328">
  <defs>
    <marker id="tip" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="${LIME}"/>
    </marker>
  </defs>
  <rect width="1200" height="328" fill="${PANEL}"/>
  ${panels}
  <line x1="400" y1="24" x2="400" y2="300" stroke="#2a3140" stroke-width="1"/>
  <line x1="800" y1="24" x2="800" y2="300" stroke="#2a3140" stroke-width="1"/>
</svg>`;
}

const root = new URL("../public/exercise-guides/", import.meta.url);

for (const id of IDS) {
  const motion = motionOf(id);
  const svg = strip(motion);
  const file = join(root.pathname, id.replaceAll("_", "-"), "overview.webp");
  await mkdir(dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).webp({ quality: 70 }).toFile(file);
  console.log(id, motion);
}
