// Captura las pantallas de la app en inglés para el video tutorial.
//
// Abre la web publicada en un celular simulado. Las pantallas del modo vinculado
// (módulo online, cocción, aviso, corte) usan un módulo inventado: los pedidos a
// /api/v1 se responden acá mismo con datos de cada escena y nunca llegan al
// servidor. El modo demostración usa el servidor real (no guarda nada).
//
// Uso (puppeteer-core instalado en cualquier carpeta):
//   NODE_PATH=/ruta/a/node_modules node capturar_app.cjs
// Deja los PNG y cajas.json (posición de botones) en capturas/.

const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const SITE = "https://termalab.termalab-cocina.workers.dev/";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = path.join(__dirname, "capturas");
const VIEW = { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const ANDROID =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

// Módulo inventado: no existe en el servidor.
const FAKE = { id: "k7m2qp", key: "HXQ49WRB", name: "Main module" };
const TYPED_CODE = "k7m2qp-HXQ4-9WRB";
const TARGET = 74;
const MIN = 60_000;

let scene = null; // estado que devuelve la API simulada

function status(now) {
  const s = scene;
  return {
    deviceId: FAKE.id,
    deviceName: FAKE.name,
    temperature: s.temperature,
    probe: "ok",
    connected: s.connected ?? true,
    measuredAt: new Date(now - (s.secondsAgo ?? 1) * 1000).toISOString(),
    target: TARGET,
    active: s.active ?? false,
    startedAt: s.active ? new Date(now - s.cookingMinutes * MIN).toISOString() : null,
    startTemperature: s.active ? 8 : null,
    reached: s.reached ?? false,
    reachedAt: s.reached ? new Date(now - 2000).toISOString() : null,
  };
}

// Historial de los últimos 3 minutos subiendo a ritmo parejo: así la app ya puede estimar los minutos.
function history(now) {
  const s = scene;
  if (!s.active || !s.ratePerMin) return { points: [] };
  const points = [];
  for (let back = 180; back >= 15; back -= 15) {
    points.push({
      t: new Date(now - back * 1000 - (s.secondsAgo ?? 1) * 1000).toISOString(),
      temperature: Math.round((s.temperature - (s.ratePerMin * back) / 60) * 10) / 10,
    });
  }
  return { points };
}

async function openPage(browser, { ua = ANDROID, pairing = null } = {}) {
  const page = await browser.newPage();
  await page.setUserAgent(ua);
  await page.setViewport(VIEW);
  const cdp = await page.createCDPSession();
  await cdp.send("Network.setBypassServiceWorker", { bypass: true });
  await page.evaluateOnNewDocument(
    (pairingJson) => {
      localStorage.setItem("termalab.lang", "en");
      if (pairingJson) localStorage.setItem("termalab.pairing", pairingJson);
      else localStorage.removeItem("termalab.pairing");
    },
    pairing ? JSON.stringify(pairing) : "",
  );
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (!url.pathname.startsWith("/api/v1/")) return request.continue();
    const now = Date.now();
    const json = (body, code = 200) =>
      request.respond({ status: code, contentType: "application/json", body: JSON.stringify(body) });
    const base = `/api/v1/devices/${FAKE.id}`;
    if (url.pathname === base) return json(status(now));
    if (url.pathname === `${base}/history`) return json(history(now));
    if (url.pathname === `${base}/session`) return json(status(now));
    if (url.pathname === "/api/v1/push/key") return json({ publicKey: null });
    return json({ error: "no disponible en la captura" }, 404);
  });
  await page.goto(SITE, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function tab(page, label) {
  await page.evaluate((text) => {
    const button = [...document.querySelectorAll(".bottom-nav button")].find((b) => b.textContent.includes(text));
    button.click();
  }, label);
  await new Promise((r) => setTimeout(r, 600));
}

async function clickText(page, selector, text) {
  await page.evaluate(
    (sel, txt) => [...document.querySelectorAll(sel)].find((el) => el.textContent.includes(txt)).click(),
    selector,
    text,
  );
  await new Promise((r) => setTimeout(r, 500));
}

async function waitText(page, text, timeout = 15_000) {
  await page.waitForFunction((t) => document.body.innerText.includes(t), { timeout }, text);
  await new Promise((r) => setTimeout(r, 700));
}

// Cajas (en puntos de la pantalla de 390 × 844) de los elementos que el video resalta.
async function boxes(page, wanted) {
  return page.evaluate((list) => {
    const out = {};
    for (const [name, selector, text] of list) {
      const el = [...document.querySelectorAll(selector)].find((e) => !text || e.textContent.includes(text));
      if (!el) continue;
      const r = el.getBoundingClientRect();
      out[name] = { x: r.x, y: r.y, w: r.width, h: r.height };
    }
    return out;
  }, wanted);
}

const ALL_BOXES = [
  ["badge", ".cloud-badge"],
  ["chicken", ".preset-row button", "Chicken"],
  ["presets", ".preset-row"],
  ["target", ".target-control"],
  ["gauge", ".temperature-gauge"],
  ["message", ".temperature-message"],
  ["primary", ".primary-button"],
  ["navMeasure", ".bottom-nav button", "Measure"],
  ["navAccount", ".bottom-nav button", "Account"],
  ["codeInput", "#pairCode"],
  ["pairButton", ".pair-form .small-button"],
  ["pushButton", ".setting-row .small-button", "Turn on"],
  ["pushRow", ".setting-row", "Alerts on this phone"],
  ["installHint", ".install-hint"],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--hide-scrollbars", "--force-color-profile=srgb", "--lang=en-US"],
  });
  const result = {};
  const shot = async (page, name) => {
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    result[name] = await boxes(page, ALL_BOXES);
    console.log("listo:", name);
  };

  // Modo vinculado, antes de empezar: pollo a 74 °C.
  scene = { temperature: 8.1 };
  let page = await openPage(browser, { pairing: FAKE });
  await waitText(page, "Module online");
  await clickText(page, ".preset-row button", "Chicken");
  await shot(page, "01_medir_listo");
  await tab(page, "Account");
  await shot(page, "02_cuenta_vinculada");
  await page.close();

  // Cocinando: va por la mitad y estima los minutos.
  scene = { temperature: 41.3, active: true, cookingMinutes: 11, ratePerMin: 3 };
  page = await openPage(browser, { pairing: FAKE });
  await waitText(page, "min to go at this rate");
  await shot(page, "03_cocinando");
  await page.close();

  // Faltan menos de 5 °C: «Almost there».
  scene = { temperature: 69.6, active: true, cookingMinutes: 21, ratePerMin: 3 };
  page = await openPage(browser, { pairing: FAKE });
  await waitText(page, "Almost there");
  await shot(page, "04_falta_poco");
  await page.close();

  // Llegó al objetivo.
  scene = { temperature: 74.2, active: true, cookingMinutes: 23, ratePerMin: 3, reached: true };
  page = await openPage(browser, { pairing: FAKE });
  await waitText(page, "Target reached!");
  await shot(page, "05_listo");
  await page.close();

  // Se cortó la conexión del módulo: muestra la última lectura.
  scene = { temperature: 72.1, active: true, cookingMinutes: 22, connected: false, secondsAgo: 25 };
  page = await openPage(browser, { pairing: FAKE });
  await waitText(page, "No connection to the module");
  await shot(page, "06_sin_conexion");
  await page.close();

  // Sin módulo vinculado: cuenta con el código escrito (inventado, no se envía).
  page = await openPage(browser);
  await tab(page, "Account");
  await page.type("#pairCode", TYPED_CODE, { delay: 20 });
  await page.evaluate(() => document.activeElement.blur());
  await new Promise((r) => setTimeout(r, 300));
  await shot(page, "07_cuenta_codigo");
  await page.close();

  // iPhone sin instalar: aviso de Compartir → Agregar a inicio.
  page = await openPage(browser, { ua: IPHONE });
  await tab(page, "Account");
  await page.evaluate(() => document.querySelector(".install-hint")?.scrollIntoView({ block: "center" }));
  await new Promise((r) => setTimeout(r, 400));
  await shot(page, "08_iphone_instalar");
  await page.close();

  // Modo demostración andando.
  page = await openPage(browser);
  await shot(page, "09_demo_inicio");
  await clickText(page, ".primary-button", "Start demo");
  await new Promise((r) => setTimeout(r, 6000));
  await shot(page, "10_demo_andando");
  await page.close();

  await browser.close();
  fs.writeFileSync(path.join(OUT, "cajas.json"), JSON.stringify({ viewport: VIEW, shots: result }, null, 1));
  console.log("Capturas en", OUT);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
