import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CLIENT_DIR = path.resolve(__dirname, "..");
const IMG_DIR = path.join(CLIENT_DIR, "public", "img");
const VIDEO_DIR = path.join(CLIENT_DIR, "public", "video");

const CLIP_DURATION = 6.5; // seconds per image
const FADE_DURATION = 1.0; // seconds per crossfade
const FPS = 30;
const MAX_MP4_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_MOBILE_BYTES = 4 * 1024 * 1024; // 4 MB
const MIN_WIDTH = 1280;
const MAX_IMAGES = 8;

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const EXCLUDED_NAMES = new Set(["logo.png", "hero-poster.jpg"]);

function resolveBinary(name) {
  try {
    if (name === "ffmpeg") {
      const ffmpegPath = require("ffmpeg-static");
      if (ffmpegPath && fs.existsSync(ffmpegPath)) return ffmpegPath;
    }
    if (name === "ffprobe") {
      const ffprobeStatic = require("ffprobe-static");
      if (ffprobeStatic?.path && fs.existsSync(ffprobeStatic.path)) return ffprobeStatic.path;
    }
  } catch {
    // Fallback to system PATH / WinGet
  }

  const check = spawnSync(name, ["-version"], { encoding: "utf8" });
  if (check.status === 0) return name;

  // Check common WinGet / LocalAppData ffmpeg locations on Windows
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA || "";
    const wingetLinks = path.join(localAppData, "Microsoft", "WinGet", "Links", `${name}.exe`);
    if (fs.existsSync(wingetLinks)) return wingetLinks;

    const localFfmpegDir = path.join(localAppData, "ffmpeg");
    if (fs.existsSync(localFfmpegDir)) {
      const found = findExeRecursive(localFfmpegDir, `${name}.exe`);
      if (found) return found;
    }

    const packagesDir = path.join(localAppData, "Microsoft", "WinGet", "Packages");
    if (fs.existsSync(packagesDir)) {
      for (const pkg of fs.readdirSync(packagesDir)) {
        if (!pkg.toLowerCase().includes("ffmpeg")) continue;
        const pkgPath = path.join(packagesDir, pkg);
        const found = findExeRecursive(pkgPath, `${name}.exe`);
        if (found) return found;
      }
    }
  }
  throw new Error(`${name} not found in PATH or WinGet packages. Please install FFmpeg first.`);
}

function findExeRecursive(dir, targetName) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const hit = findExeRecursive(full, targetName);
      if (hit) return hit;
    } else if (entry.name.toLowerCase() === targetName.toLowerCase()) {
      return full;
    }
  }
  return null;
}

function probeImage(ffprobeBin, filePath) {
  const out = execFileSync(
    ffprobeBin,
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height",
      "-of",
      "json",
      filePath,
    ],
    { encoding: "utf8" }
  );
  const parsed = JSON.parse(out);
  const stream = parsed.streams?.[0];
  if (!stream?.width || !stream?.height) return null;
  return { width: Number(stream.width), height: Number(stream.height) };
}

function probeMedia(ffprobeBin, filePath) {
  const out = execFileSync(
    ffprobeBin,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration,size:stream=codec_name,width,height,r_frame_rate",
      "-of",
      "json",
      filePath,
    ],
    { encoding: "utf8" }
  );
  return JSON.parse(out);
}

function selectImages(ffprobeBin) {
  if (!fs.existsSync(IMG_DIR)) {
    throw new Error(`Image directory not found: ${IMG_DIR}`);
  }

  const files = fs
    .readdirSync(IMG_DIR)
    .filter((name) => {
      const ext = path.extname(name).toLowerCase();
      return IMAGE_EXTS.has(ext) && !EXCLUDED_NAMES.has(name.toLowerCase());
    })
    .sort();

  const inspected = [];
  for (const name of files) {
    const fullPath = path.join(IMG_DIR, name);
    const dims = probeImage(ffprobeBin, fullPath);
    if (!dims) continue;
    const isLandscape = dims.width > dims.height;
    inspected.push({
      name,
      fullPath,
      width: dims.width,
      height: dims.height,
      isLandscape,
      pixels: dims.width * dims.height,
    });
  }

  console.log("\nInspected images in client/public/img:");
  for (const img of inspected) {
    console.log(`  - ${img.name}: ${img.width}x${img.height} (${img.isLandscape ? "landscape" : "portrait/square"})`);
  }

  // Prefer landscape images >= MIN_WIDTH; fall back to any landscape if fewer than 6
  let selected = inspected.filter((img) => img.isLandscape && img.width >= MIN_WIDTH);
  if (selected.length < 6) {
    selected = inspected.filter((img) => img.isLandscape);
  }
  selected = selected.slice(0, MAX_IMAGES);

  if (selected.length < 2) {
    throw new Error(`Need at least 2 landscape images in ${IMG_DIR}, found ${selected.length}.`);
  }

  console.log(`\nSelected ${selected.length} images for hero video:`);
  selected.forEach((img, idx) => {
    console.log(`  ${idx + 1}. ${img.name} (${img.width}x${img.height})`);
  });

  return selected;
}

function buildFilterComplex(images) {
  const framesPerClip = Math.round(CLIP_DURATION * FPS);
  const fadeFrames = Math.round(FADE_DURATION * FPS);
  const filters = [];

  images.forEach((_, idx) => {
    const mode = idx % 4;
    let zoomExpr;
    let xExpr;
    let yExpr;

    if (mode === 0) {
      // Slow zoom-in (1.0 -> 1.15)
      zoomExpr = `1.0+0.15*(on/${framesPerClip})`;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `ih/2-(ih/zoom/2)`;
    } else if (mode === 1) {
      // Slow zoom-out (1.15 -> 1.0)
      zoomExpr = `1.15-0.15*(on/${framesPerClip})`;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `ih/2-(ih/zoom/2)`;
    } else if (mode === 2) {
      // Gentle left-to-right pan at subtle 1.12 zoom
      zoomExpr = `1.12`;
      xExpr = `(iw-iw/zoom)*(on/${framesPerClip})`;
      yExpr = `ih/2-(ih/zoom/2)`;
    } else {
      // Gentle right-to-left pan at subtle 1.12 zoom
      zoomExpr = `1.12`;
      xExpr = `(iw-iw/zoom)*(1-on/${framesPerClip})`;
      yExpr = `ih/2-(ih/zoom/2)`;
    }

    const base =
      `[${idx}:v]scale=3840:2160:force_original_aspect_ratio=increase:flags=lanczos,` +
      `crop=3840:2160,setsar=1,` +
      `zoompan=z='${zoomExpr}':x='${xExpr}':y='${yExpr}':d=${framesPerClip}:s=1920x1080:fps=${FPS},` +
      `format=yuv420p,settb=1/${FPS}`;

    if (idx === 0) {
      filters.push(`${base},split=2[c0a][c0b]`);
      // c0_head: first FADE_DURATION seconds; c0_tail: remaining (CLIP_DURATION - FADE_DURATION) seconds
      filters.push(`[c0a]trim=start_frame=0:end_frame=${fadeFrames},setpts=PTS-STARTPTS[c0_head]`);
      filters.push(`[c0b]trim=start_frame=${fadeFrames},setpts=PTS-STARTPTS[c0_tail]`);
    } else {
      filters.push(`${base}[c${idx}]`);
    }
  });

  // Chain xfade transitions: c0_tail -> c1 -> ... -> c(N-1) -> c0_head (seamless loop)
  let currentLabel = "c0_tail";
  let currentDuration = CLIP_DURATION - FADE_DURATION;

  for (let i = 1; i < images.length; i++) {
    const offset = Number((currentDuration - FADE_DURATION).toFixed(3));
    const nextLabel = `xf${i}`;
    filters.push(
      `[${currentLabel}][c${i}]xfade=transition=fade:duration=${FADE_DURATION}:offset=${offset}[${nextLabel}]`
    );
    currentLabel = nextLabel;
    currentDuration = offset + CLIP_DURATION;
  }

  // Final crossfade back into c0_head so last frame transitions seamlessly into frame 0
  const finalOffset = Number((currentDuration - FADE_DURATION).toFixed(3));
  filters.push(
    `[${currentLabel}][c0_head]xfade=transition=fade:duration=${FADE_DURATION}:offset=${finalOffset}[looped]`
  );

  // Subtle cinematic color grade + soft vignette (no blur, no text, no watermark)
  filters.push(
    `[looped]eq=contrast=1.06:saturation=1.10:brightness=0.01,` +
      `colorbalance=rs=0.03:gs=0.01:bs=-0.03:rm=0.02:bm=-0.02,` +
      `vignette=PI/6,format=yuv420p[outv]`
  );

  return filters.join(";\n");
}

function runFfmpeg(ffmpegBin, args, label) {
  console.log(`\nRunning ${label}...`);
  execFileSync(ffmpegBin, args, { stdio: "inherit" });
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function main() {
  const ffmpegBin = resolveBinary("ffmpeg");
  const ffprobeBin = resolveBinary("ffprobe");

  fs.mkdirSync(VIDEO_DIR, { recursive: true });

  const images = selectImages(ffprobeBin);
  const filterComplex = buildFilterComplex(images);
  const inputArgs = images.flatMap((img) => ["-loop", "1", "-t", String(CLIP_DURATION), "-i", img.fullPath]);

  const heroMp4 = path.join(VIDEO_DIR, "hero.mp4");
  const heroWebm = path.join(VIDEO_DIR, "hero.webm");
  const heroMobileMp4 = path.join(VIDEO_DIR, "hero-mobile.mp4");
  const heroPoster = path.join(IMG_DIR, "hero-poster.jpg");

  // 1. Encode hero.mp4 (1920x1080, 30fps, H.264, yuv420p, crf 21, preset slow, +faststart)
  let crf = 21;
  while (crf <= 28) {
    runFfmpeg(
      ffmpegBin,
      [
        "-y",
        ...inputArgs,
        "-filter_complex",
        filterComplex,
        "-map",
        "[outv]",
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        String(crf),
        "-preset",
        "slow",
        "-movflags",
        "+faststart",
        heroMp4,
      ],
      `hero.mp4 (CRF ${crf})`
    );
    const size = fs.statSync(heroMp4).size;
    if (size <= MAX_MP4_BYTES) break;
    console.log(`hero.mp4 is ${formatMB(size)} (> 10 MB). Re-encoding with higher CRF...`);
    crf += 2;
  }

  // 2. Encode hero-mobile.mp4 (1280x720, crf 24, under 4 MB) from hero.mp4 for speed & consistency
  let mobileCrf = 24;
  while (mobileCrf <= 30) {
    runFfmpeg(
      ffmpegBin,
      [
        "-y",
        "-i",
        heroMp4,
        "-vf",
        "scale=1280:720:flags=lanczos",
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        String(mobileCrf),
        "-preset",
        "slow",
        "-movflags",
        "+faststart",
        heroMobileMp4,
      ],
      `hero-mobile.mp4 (CRF ${mobileCrf})`
    );
    const size = fs.statSync(heroMobileMp4).size;
    if (size <= MAX_MOBILE_BYTES) break;
    console.log(`hero-mobile.mp4 is ${formatMB(size)} (> 4 MB). Re-encoding with higher CRF...`);
    mobileCrf += 2;
  }

  // 3. Encode hero.webm (VP9, 1920x1080) from hero.mp4
  runFfmpeg(
    ffmpegBin,
    [
      "-y",
      "-i",
      heroMp4,
      "-an",
      "-c:v",
      "libvpx-vp9",
      "-crf",
      "30",
      "-b:v",
      "0",
      "-row-mt",
      "1",
      "-deadline",
      "good",
      "-cpu-used",
      "2",
      heroWebm,
    ],
    "hero.webm (VP9)"
  );

  // 4. Extract sharp poster frame from first second
  runFfmpeg(
    ffmpegBin,
    ["-y", "-ss", "0.5", "-i", heroMp4, "-frames:v", "1", "-q:v", "2", heroPoster],
    "hero-poster.jpg"
  );

  // 5. Print summary & ffprobe verification
  console.log("\n=== Build Complete ===");
  for (const file of [heroMp4, heroWebm, heroMobileMp4, heroPoster]) {
    const stat = fs.statSync(file);
    const info = probeMedia(ffprobeBin, file);
    const v = info.streams?.[0] || {};
    const dur = info.format?.duration ? `${Number(info.format.duration).toFixed(2)}s` : "frame";
    console.log(
      `  ${path.relative(CLIENT_DIR, file)}: ${formatMB(stat.size)} | ${v.width}x${v.height} | ${v.codec_name} | ${dur}`
    );
  }
}

main();
