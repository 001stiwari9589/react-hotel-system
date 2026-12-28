import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMG_DIR = path.resolve(__dirname, "..", "img");

const IMAGES = [
  "hotel-01.jpg",
  "hotel-02.jpg",
  "hotel-03.jpg",
  "hotel-04.jpg",
  "hotel-06.jpg",
  "hotel-08.jpg",
].map((name) => path.join(IMG_DIR, name));

const CLIP_DURATION = 4.5;
const FADE_DURATION = 1.0;
const FPS = 30;
const FRAMES = Math.round(CLIP_DURATION * FPS);
const FADE_FRAMES = Math.round(FADE_DURATION * FPS);

const check = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
if (check.status !== 0) {
  throw new Error("ffmpeg binary not found in PATH.");
}
const ffmpegBin = "ffmpeg";

const filters = [];
IMAGES.forEach((_, idx) => {
  const mode = idx % 4;
  let zoomExpr = `1.0+0.12*(on/${FRAMES})`;
  let xExpr = `iw/2-(iw/zoom/2)`;
  let yExpr = `ih/2-(ih/zoom/2)`;

  if (mode === 1) {
    zoomExpr = `1.12-0.12*(on/${FRAMES})`;
  } else if (mode === 2) {
    zoomExpr = `1.10`;
    xExpr = `(iw-iw/zoom)*(on/${FRAMES})`;
  } else if (mode === 3) {
    zoomExpr = `1.10`;
    xExpr = `(iw-iw/zoom)*(1-on/${FRAMES})`;
  }

  const base =
    `[${idx}:v]scale=2560:1440:force_original_aspect_ratio=increase:flags=lanczos,` +
    `crop=2560:1440,setsar=1,` +
    `zoompan=z='${zoomExpr}':x='${xExpr}':y='${yExpr}':d=${FRAMES}:s=1920x1080:fps=${FPS},` +
    `format=yuv420p,settb=1/${FPS}`;

  if (idx === 0) {
    filters.push(`${base},split=2[c0a][c0b]`);
    filters.push(`[c0a]trim=start_frame=0:end_frame=${FADE_FRAMES},setpts=PTS-STARTPTS[c0_head]`);
    filters.push(`[c0b]trim=start_frame=${FADE_FRAMES},setpts=PTS-STARTPTS[c0_tail]`);
  } else {
    filters.push(`${base}[c${idx}]`);
  }
});

let cur = "c0_tail";
let dur = CLIP_DURATION - FADE_DURATION;
for (let i = 1; i < IMAGES.length; i++) {
  const offset = Number((dur - FADE_DURATION).toFixed(3));
  const next = `xf${i}`;
  filters.push(`[${cur}][c${i}]xfade=transition=fade:duration=${FADE_DURATION}:offset=${offset}[${next}]`);
  cur = next;
  dur = offset + CLIP_DURATION;
}
const finalOffset = Number((dur - FADE_DURATION).toFixed(3));
filters.push(`[${cur}][c0_head]xfade=transition=fade:duration=${FADE_DURATION}:offset=${finalOffset}[looped]`);
filters.push(`[looped]eq=contrast=1.05:saturation=1.08:brightness=0.01,vignette=PI/6,format=yuv420p[outv]`);

const inputArgs = IMAGES.flatMap((p) => ["-loop", "1", "-t", String(CLIP_DURATION), "-i", p]);
const mp4Out = path.join(__dirname, "hero-luxury-hotel.mp4");
const webmOut = path.join(__dirname, "hero-luxury-hotel.webm");

console.log("Building hero-luxury-hotel.mp4...");
execFileSync(
  ffmpegBin,
  [
    "-y",
    ...inputArgs,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "[outv]",
    "-an",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "23",
    "-preset",
    "medium",
    "-movflags",
    "+faststart",
    mp4Out,
  ],
  { stdio: "inherit" }
);

console.log("Building hero-luxury-hotel.webm...");
execFileSync(
  ffmpegBin,
  [
    "-y",
    "-i",
    mp4Out,
    "-an",
    "-c:v",
    "libvpx-vp9",
    "-crf",
    "32",
    "-b:v",
    "0",
    "-row-mt",
    "1",
    "-deadline",
    "good",
    "-cpu-used",
    "4",
    webmOut,
  ],
  { stdio: "inherit" }
);

for (const f of [mp4Out, webmOut]) {
  const mb = (fs.statSync(f).size / (1024 * 1024)).toFixed(2);
  console.log(`Generated ${path.basename(f)}: ${mb} MB`);
}
