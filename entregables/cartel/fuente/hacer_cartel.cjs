// Genera Cartel_TermaLab_A1.pdf a partir de cartel.html con Chrome (vectorial, fuentes embebidas).
//
// Uso (una sola vez: npm i puppeteer-core en cualquier carpeta y apuntar NODE_PATH ahí):
//   NODE_PATH=/ruta/a/node_modules node hacer_cartel.cjs
// Después, para el mosaico de 8 hojas A4 y la vista previa:
//   python3 mosaico.py        (necesita: pip install pymupdf)
//
// Variables opcionales: CHROME (ruta al ejecutable de Chrome).

const path = require("path");
const puppeteer = require("puppeteer-core");

const CHROME =
  process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SRC = path.join(__dirname, "cartel.html");
const OUT = path.join(__dirname, "..", "Cartel_TermaLab_A1.pdf");

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  await page.goto("file://" + SRC, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  // Aviso si algo se sale de su caja (texto cortado o desbordado).
  const overflow = await page.evaluate(() => {
    const out = [];
    const pageBox = document.querySelector(".page").getBoundingClientRect();
    for (const el of document.querySelectorAll(".page *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > pageBox.right + 0.5 || r.left < pageBox.left - 0.5 || r.bottom > pageBox.bottom + 0.5) {
        out.push(`${el.tagName}.${el.className} fuera de la página`);
      }
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible") {
        out.push(`${el.tagName}.${el.className} desborda`);
      }
    }
    return out;
  });
  if (overflow.length) console.warn("Revisar:", overflow);

  await page.pdf({
    path: OUT,
    width: "594mm",
    height: "841mm",
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  await browser.close();
  console.log("Listo:", OUT);
})();
