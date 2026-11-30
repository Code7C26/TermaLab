// Graba tutorial.html cuadro a cuadro con Chrome y le pone la mezcla de audio:
// deja ../Video_tutorial_ingles.mp4 y su portada.
//
// Antes: python3 armar_video.py  (arma linea_de_tiempo.js, los subtítulos y el audio)
// Uso:   NODE_PATH=/ruta/a/node_modules FFMPEG=/ruta/a/ffmpeg node grabar_video.cjs
//        node grabar_video.cjs --cuadros 3,20,45   -> solo guarda esos segundos como PNG

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const puppeteer = require("puppeteer-core");

const FPS = 30;
const W = 1920;
const H = 1080;
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const SRC = path.join(__dirname, "tutorial.html");
const AUDIO = path.join(os.tmpdir(), "termalab_tutorial_audio.wav");
const OUT = path.join(__dirname, "..", "Video_tutorial_ingles.mp4");
const COVER = path.join(__dirname, "..", "Video_tutorial_ingles_portada.png");
const COVER_AT = 5.5;

// --solo-audio: le cambia el audio al video ya grabado (por ejemplo, después de tocar la
// música o el volumen en armar_video.py), sin volver a grabar la imagen.
function replaceAudio() {
  const tmp = OUT.replace(/\.mp4$/, ".tmp.mp4");
  const r = require("child_process").spawnSync(
    FFMPEG,
    ["-y", "-v", "error", "-i", OUT, "-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
     "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", tmp],
    { stdio: "inherit" },
  );
  if (r.status !== 0) throw new Error("ffmpeg no pudo cambiar el audio");
  fs.renameSync(tmp, OUT);
  console.log(`Listo: audio nuevo en ${OUT}`);
}

(async () => {
  if (process.argv.includes("--solo-audio")) return replaceAudio();
  const stills = process.argv.includes("--cuadros")
    ? process.argv[process.argv.indexOf("--cuadros") + 1].split(",").map(Number)
    : null;
  if (!stills && !fs.existsSync(AUDIO)) throw new Error(`Falta el audio: correr antes armar_video.py (${AUDIO})`);

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--allow-file-access-from-files"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.goto("file://" + SRC + "?captura", { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))));
  });
  const duration = await page.evaluate(() => window.DURATION);
  const clip = { x: 0, y: 0, width: W, height: H };

  if (stills) {
    const dir = process.env.TMP_FRAMES || path.join(os.tmpdir(), "tutorial_cuadros");
    fs.mkdirSync(dir, { recursive: true });
    for (const t of stills) {
      await page.evaluate((x) => window.render(x), t);
      const file = path.join(dir, `t_${t.toFixed(2).padStart(6, "0")}.png`);
      await page.screenshot({ path: file, clip });
      console.log(file);
    }
    await browser.close();
    return;
  }

  const ffmpeg = spawn(
    FFMPEG,
    [
      "-y", "-v", "error",
      "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
      "-i", AUDIO,
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv",
      "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-level", "4.1",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
      "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT,
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg salió con ${code}`)))));

  const total = Math.round(duration * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((x) => window.render(x), i / FPS);
    const frame = await page.screenshot({ clip, type: "png" });
    if (!ffmpeg.stdin.write(frame)) await new Promise((r) => ffmpeg.stdin.once("drain", r));
    if (i % 150 === 0) console.log(`cuadro ${i} de ${total}`);
  }
  ffmpeg.stdin.end();
  await page.evaluate((x) => window.render(x), COVER_AT);
  await page.screenshot({ path: COVER, clip });
  await browser.close();
  await done;
  console.log(`Listo: ${OUT} (${total} cuadros, ${duration} s) y ${COVER}`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
