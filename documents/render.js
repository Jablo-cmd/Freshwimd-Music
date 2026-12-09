// Renders an HTML file to A4 PDF + PNG preview next to it.
const { chromium } = require("playwright");
(async () => {
  const f = process.argv[2], base = f.replace(/\.html$/, "");
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 794, height: 1123 } });
  await pg.goto("file://" + f);
  await pg.pdf({ path: base + ".pdf", format: "A4", printBackground: true });
  await pg.screenshot({ path: base + ".png", fullPage: true });
  await br.close();
})();
