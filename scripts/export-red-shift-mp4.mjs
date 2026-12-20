import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const brandDir = path.join(repoRoot, "public/brand-assets/red-shift-racing");
const outName = process.env.RSR_OUTPUT || "red-shift-logo-animation.mp4";
const outMp4 = path.join(brandDir, outName);
const svgPath = path.join(brandDir, "red-shift-logo-animated.svg");

const LOOP_SEC = 3;
const LOOPS = Number(process.env.RSR_LOOPS || "2");
const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const durationSec = LOOP_SEC * LOOPS;
const frameCount = FPS * durationSec;

const chrome =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  process.env.CHROME_PATH ||
  "/usr/local/bin/google-chrome";

async function main() {
  const puppeteer = await import("puppeteer-core");

  const framesDir = fs.mkdtempSync(path.join(os.tmpdir(), "rsr-frames-"));
  const htmlDir = fs.mkdtempSync(path.join(os.tmpdir(), "rsr-html-"));
  const svgMarkup = fs.readFileSync(svgPath, "utf8");
  const htmlDoc = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" />
<style>html,body{margin:0;width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:#191919}</style>
</head><body>${svgMarkup}</body></html>`;
  const htmlPath = path.join(htmlDir, "export.html");
  fs.writeFileSync(htmlPath, htmlDoc);
  const fileUrl = `file://${htmlPath}`;

  const browser = await puppeteer.default.launch({
    executablePath: chrome,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--font-render-hinting=none",
      `--window-size=${WIDTH},${HEIGHT}`,
    ],
    defaultViewport: { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 },
  });

  try {
    const page = await browser.newPage();
    await page.goto(fileUrl, { waitUntil: "load", timeout: 60_000 });
    await page.evaluate(() => document.fonts?.ready);
    await new Promise((r) => setTimeout(r, 150));

    const frameDelayMs = 1000 / FPS;
    for (let i = 0; i < frameCount; i++) {
      const framePath = path.join(framesDir, `frame-${String(i).padStart(5, "0")}.png`);
      await page.screenshot({ path: framePath, type: "png", captureBeyondViewport: false });
      if (i < frameCount - 1) {
        await new Promise((r) => setTimeout(r, frameDelayMs));
      }
    }

    const ffmpeg = spawnSync(
      "ffmpeg",
      [
        "-y",
        "-framerate",
        String(FPS),
        "-i",
        path.join(framesDir, "frame-%05d.png"),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-crf",
        "18",
        outMp4,
      ],
      { encoding: "utf8" },
    );

    if (ffmpeg.status !== 0) {
      console.error(ffmpeg.stderr);
      process.exit(ffmpeg.status ?? 1);
    }
  } finally {
    await browser.close();
    fs.rmSync(framesDir, { recursive: true, force: true });
    fs.rmSync(htmlDir, { recursive: true, force: true });
  }

  const stat = fs.statSync(outMp4);
  const probe = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      outMp4,
    ],
    { encoding: "utf8" },
  );
  const duration = probe.stdout.trim();

  console.log(
    JSON.stringify({
      path: outMp4,
      bytes: stat.size,
      durationSec: duration,
      fps: FPS,
      loops: LOOPS,
      frames: frameCount,
    }),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});