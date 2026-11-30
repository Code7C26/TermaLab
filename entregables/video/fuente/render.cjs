// Captura spot.html cuadro a cuadro con Chrome y arma Spot_TermaLab.mp4 con ffmpeg.
//
// Preparación (una sola vez, en cualquier carpeta de trabajo):
//   npm i puppeteer-core            -> y apuntar NODE_PATH a ese node_modules
//   ffmpeg instalado, o: pip install imageio-ffmpeg  (trae un ffmpeg listo)
//
// Uso:
//   NODE_PATH=/ruta/a/node_modules FFMPEG=/ruta/a/ffmpeg node render.cjs
//   node render.cjs --cuadros 0,2.6,7.6      -> solo guarda esos instantes (segundos) como PNG
//
// Variables opcionales: CHROME (ejecutable de Chrome), FFMPEG (por defecto "ffmpeg"),
// TMP_FRAMES (carpeta para los cuadros intermedios; se borra al terminar).

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const puppeteer = require("puppeteer-core");

const FPS = 30;
const W = 1920;
const H = 1080;
const CHROME =
  process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const SRC = path.join(__dirname, "spot.html");
const OUT = path.join(__dirname, "..", "Spot_TermaLab.mp4");
const COVER = path.join(__dirname, "..", "Spot_TermaLab_portada.png");
const COVER_AT = 23.0; // segundo del cuadro que se guarda como portada

async function openPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.goto("file://" + SRC + "?captura", { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))),
    );
  });
  return page;
}

(async () => {
  const stills = process.argv.includes("--cuadros")
    ? process.argv[process.argv.indexOf("--cuadros") + 1].split(",").map(Number)
    : null;

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none"],
  });
  const page = await openPage(browser);
  const duration = await page.evaluate(() => window.DURATION);
  const clip = { x: 0, y: 0, width: W, height: H };

  if (stills) {
    const dir = process.env.TMP_FRAMES || path.join(os.tmpdir(), "spot_cuadros");
    fs.mkdirSync(dir, { recursive: true });
    for (const t of stills) {
      await page.evaluate((x) => window.render(x), t);
      const file = path.join(dir, `t_${t.toFixed(2).padStart(5, "0")}.png`);
      await page.screenshot({ path: file, clip });
      console.log(file);
    }
    await browser.close();
    return;
  }

  const frames = process.env.TMP_FRAMES || fs.mkdtempSync(path.join(os.tmpdir(), "spot_frames_"));
  fs.mkdirSync(frames, { recursive: true });
  const total = Math.round(duration * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((x) => window.render(x), i / FPS);
    await page.screenshot({ path: path.join(frames, `f${String(i).padStart(5, "0")}.png`), clip });
    if (i % 90 === 0) console.log(`cuadro ${i} de ${total}`);
  }
  await page.evaluate((x) => window.render(x), COVER_AT);
  await page.screenshot({ path: COVER, clip });
  await browser.close();

  const args = [
    "-y", "-framerate", String(FPS), "-i", path.join(frames, "f%05d.png"),
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-level", "4.1",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
    "-movflags", "+faststart", "-an", OUT,
  ];
  const r = spawnSync(FFMPEG, args, { stdio: ["ignore", "ignore", "pipe"] });
  if (r.status !== 0) {
    console.error(String(r.stderr).split("\n").slice(-15).join("\n"));
    process.exit(1);
  }
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`Listo: ${OUT} (${total} cuadros, ${duration} s) y ${COVER}`);
})();
