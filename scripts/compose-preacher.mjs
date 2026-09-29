import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

const RAW = "/Users/sajjad/.cursor/projects/Users-sajjad-work/assets";
const frames = [
  ["preacher-1-setup.png", "1  SETUP", "Upper arms on pad"],
  ["preacher-2-bottom.png", "2  BOTTOM", "Don't lock"],
  ["preacher-3-curl.png", "3  CURL", "Elbows stay down"],
  ["preacher-4-return.png", "4  LOWER", "Control it"],
];

const WIDTH = 1600;
const HEIGHT = 800;
const COL = WIDTH / frames.length;
const FOOT = 96;
const PHOTO = HEIGHT - FOOT;
const LIME = "#c8f24a";

function footer() {
  const cells = frames
    .map(([, title, note], index) => {
      const x = index * COL + COL / 2;
      return `<text x="${x}" y="${PHOTO + 36}" text-anchor="middle" fill="${LIME}" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700">${title}</text>
        <text x="${x}" y="${PHOTO + 66}" text-anchor="middle" fill="#d7dde6" font-family="Arial, Helvetica, sans-serif" font-size="16">${note}</text>`;
    })
    .join("");
  const rules = [1, 2, 3].map((index) => `<line x1="${index * COL}" y1="0" x2="${index * COL}" y2="${HEIGHT}" stroke="#2a3140" stroke-width="2"/>`).join("");
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <rect x="0" y="${PHOTO}" width="${WIDTH}" height="${FOOT}" fill="#10141a"/>
      ${cells}
      ${rules}
      <g fill="none" stroke="${LIME}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="${2 * COL + 310}" y1="460" x2="${2 * COL + 310}" y2="280"/>
        <path d="M${2 * COL + 296} 304 L${2 * COL + 310} 276 L${2 * COL + 324} 304"/>
        <line x1="${3 * COL + 310}" y1="280" x2="${3 * COL + 310}" y2="460"/>
        <path d="M${3 * COL + 296} 436 L${3 * COL + 310} 464 L${3 * COL + 324} 436"/>
      </g>
      <g fill="${LIME}">
        <circle cx="${COL + 210}" cy="330" r="7"/>
        <circle cx="${2 * COL + 175}" cy="310" r="7"/>
      </g>
    </svg>`,
  );
}

const layers = [];
for (let index = 0; index < frames.length; index += 1) {
  const photo = await sharp(join(RAW, frames[index][0])).resize(COL, PHOTO, { fit: "cover", position: "attention" }).toBuffer();
  layers.push({ input: photo, left: index * COL, top: 0 });
}
layers.push({ input: footer(), left: 0, top: 0 });

const dest = new URL("../public/exercise-guides/preacher-curl/overview.webp", import.meta.url);
await mkdir(dirname(dest.pathname), { recursive: true });
await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: "#10141a" } })
  .composite(layers)
  .webp({ quality: 76 })
  .toFile(dest.pathname);

const formDir = new URL("../public/form/preacher_curl/", import.meta.url);
const names = ["setup.webp", "start.webp", "curl.webp", "return.webp"];
for (let index = 0; index < names.length; index += 1) {
  await sharp(join(RAW, frames[index][0])).webp({ quality: 76 }).toFile(join(formDir.pathname, names[index]));
}

const meta = await sharp(dest.pathname).metadata();
console.log(dest.pathname, meta.width, meta.height);
