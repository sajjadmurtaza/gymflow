import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

const RAW = "/Users/sajjad/.cursor/projects/Users-sajjad-work/assets";
const OUT = new URL("../public/exercise-guides/", import.meta.url);

/** Real photo strips. Do not overwrite preacher-curl or machine-chest-press. */
const JOBS = [
  ["barbell-curl", "barbell-curl-raw.png", ["Arms long", "Curl", "Lower"]],
  ["dumbbell-curl", "dumbbell-curl-raw.png", ["Arms long", "Curl", "Lower"]],
  ["barbell-squat", "barbell-squat-raw.png", ["Stand tall", "Sit", "Stand"]],
  ["lat-pulldown", "lat-pulldown-raw.png", ["Arms up", "Pull down", "Return"]],
  ["barbell-deadlift", "barbell-deadlift-raw.png", ["Set the bar", "Stand", "Lower"]],
  ["romanian-deadlift", "romanian-deadlift-raw.png", ["Stand tall", "Hinge", "Stand"]],
  ["barbell-bench-press", "barbell-bench-press-raw.png", ["At the chest", "Press", "Return"]],
  ["dumbbell-bench-press", "dumbbell-bench-press-raw.png", ["At the chest", "Press", "Return"]],
  ["pushup", "pushup-raw.png", ["Straight body", "Lower", "Press"]],
  ["pull-up", "pull-up-raw.png", ["Hang", "Pull", "Lower"]],
  ["seated-cable-row", "seated-cable-row-raw.png", ["Arms long", "Pull", "Reach"]],
  ["dumbbell-row", "dumbbell-row-raw.png", ["Arm long", "Pull", "Lower"]],
  ["floor-row", "floor-row-raw.png", ["Arms long", "Pull", "Reach"]],
  ["floor-crunch", "floor-crunch-raw.png", ["Ribs down", "Curl up", "Lower"]],
  ["lateral-raise", "lateral-raise-raw.png", ["Arms down", "Raise", "Lower"]],
  ["shoulder-press-machine", "shoulder-press-machine-raw.png", ["At the shoulders", "Press", "Lower"]],
  ["leg-press", "leg-press-raw.png", ["Knees bent", "Press", "Return"]],
  ["cable-curl", "cable-curl-raw.png", ["Arms long", "Curl", "Lower"]],
  ["tricep-pushdown", "tricep-pushdown-raw.png", ["Elbows in", "Press down", "Return"]],
  ["dips", "dips-raw.png", ["Arms bent", "Press up", "Lower"]],
  ["superman-raise", "superman-raise-raw.png", ["Arms long", "Lift", "Lower"]],
  ["bodyweight-squat", "bodyweight-squat-raw.png", ["Stand tall", "Sit", "Stand"]],
  ["glute-bridge", "glute-bridge-raw.png", ["Hips down", "Lift hips", "Lower"]],
  ["barbell-shrug", "barbell-shrug-raw.png", ["Arms long", "Shrug", "Lower"]],
  ["calf-raise", "calf-raise-raw.png", ["Heels down", "Rise", "Lower"]],
  ["leg-extension", "leg-extension-raw.png", ["Knee bent", "Straighten", "Bend"]],
  ["leg-curl", "leg-curl-raw.png", ["Leg long", "Curl heel", "Lower"]],
  ["face-pull", "face-pull-raw.png", ["Arms long", "Pull to face", "Reach"]],
  ["cable-fly", "cable-fly-raw.png", ["Arms open", "Bring in", "Open"]],
  ["overhead-tricep-extension", "overhead-tricep-extension-raw.png", ["Elbow up", "Extend", "Bend"]],
  ["back-extension-raise", "back-extension-raise-raw.png", ["Hinge down", "Lift chest", "Lower"]],
  ["treadmill-walk", "treadmill-walk-raw.png", ["Stand tall", "Step", "Stride"]],
  ["bike-cycle", "bike-cycle-raw.png", ["Seat set", "Pedal", "Smooth"]],
  ["cable-chest-press", "cable-chest-press-raw.png", ["At the chest", "Press", "Return"]],
  ["kelso-shrug", "kelso-shrug-raw.png", ["Chest down", "Shrug", "Lower"]],
  ["pike-pushup", "pike-pushup-raw.png", ["Hips high", "Lower head", "Press"]],
];

/** Same posture, reused until a separate photo exists. Still a person, never a drawing. */
const COPIES = [
  ["hammer-curl", "dumbbell-curl"],
  ["single-arm-dumbbell-row", "dumbbell-row"],
  ["cable-row", "seated-cable-row"],
  ["barbell-row", "dumbbell-row"],
  ["cable-lateral-raise", "lateral-raise"],
  ["dumbbell-shrug", "barbell-shrug"],
  ["smith-squat", "barbell-squat"],
  ["hack-squat", "barbell-squat"],
  ["dumbbell-romanian-deadlift", "romanian-deadlift"],
  ["smith-bench-press", "barbell-bench-press"],
  ["incline-dumbbell-press", "dumbbell-bench-press"],
  ["diamond-pushup", "pushup"],
  ["dumbbell-overhead-press", "shoulder-press-machine"],
  ["ab-crunch-machine", "floor-crunch"],
  ["dumbbell-goblet-squat", "bodyweight-squat"],
  ["pec-deck-fly", "cable-fly"],
  ["bodyweight-curl", "cable-curl"],
];

const WIDTH = 1200;
const PHOTO = 456;
const FOOT = 56;

function footer(labels) {
  const cells = labels
    .map((label, index) => {
      const x = index * (WIDTH / labels.length) + WIDTH / labels.length / 2;
      return `<text x="${x}" y="36" text-anchor="middle" fill="#c8f24a" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700">${index + 1}  ${label.toUpperCase()}</text>`;
    })
    .join("");
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${FOOT}"><rect width="100%" height="100%" fill="#10141a"/>${cells}</svg>`,
  );
}

for (const [id, file, labels] of JOBS) {
  const dest = join(OUT.pathname, id, "overview.webp");
  await mkdir(dirname(dest), { recursive: true });
  const photo = await sharp(join(RAW, file)).resize(WIDTH, PHOTO, { fit: "cover", position: "centre" }).toBuffer();
  await sharp({
    create: { width: WIDTH, height: PHOTO + FOOT, channels: 3, background: "#10141a" },
  })
    .composite([
      { input: photo, top: 0, left: 0 },
      { input: footer(labels), top: PHOTO, left: 0 },
    ])
    .webp({ quality: 72 })
    .toFile(dest);
  console.log(id);
}

for (const [id, source] of COPIES) {
  const dest = join(OUT.pathname, id, "overview.webp");
  await mkdir(dirname(dest), { recursive: true });
  await copyFile(join(OUT.pathname, source, "overview.webp"), dest);
  console.log(id, "from", source);
}
