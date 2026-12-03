// Escribe en el HTML el contenido de las listas (Lo último, Academia, Congresos, Divulgación y En medios)
// para que buscadores y vistas previas lo vean sin ejecutar JavaScript. En el navegador, assets/site.js
// vuelve a pintar esas listas igual que antes. Solo usa Node, sin dependencias.
// Uso: node scripts/prerender.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const IDS = ["list-latest", "list-acad", "list-conf", "list-feed", "list-media"];

async function pagina(file, lang) {
  const out = {};
  const el = id => {
    const o = { querySelectorAll: () => [], addEventListener() {}, style: { setProperty() {} }, offsetHeight: 0 };
    Object.defineProperty(o, "innerHTML", { set(v) { out[id] = v; }, get() { return out[id] || ""; } });
    return o;
  };
  const feed = JSON.parse(read("data/feed.json"));
  const ctx = {
    console, URL, Promise, setTimeout,
    location: { hostname: "ivanlopezdiaz.com" },
    addEventListener() {}, scrollTo() {},
    history: { replaceState() {} },
    fetch: async () => ({ ok: true, json: async () => feed }),
    document: {
      currentScript: { src: "https://ivanlopezdiaz.com/" + (lang === "en" ? "en/" : "") + "../assets/site.js" },
      documentElement: { lang, style: { setProperty() {} } },
      getElementById: el,
      querySelector: () => el("_"),
      querySelectorAll: () => [],
      addEventListener() {},
    },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("data/listas.js"), ctx, { filename: "listas.js" });
  vm.runInContext(read("assets/site.js"), ctx, { filename: "site.js" });
  await new Promise(r => setTimeout(r, 50)); // deja que entre data/feed.json

  let html = read(file), cambios = 0;
  for (const id of IDS) {
    if (out[id] == null) throw new Error(`${file}: no se generó ${id}`);
    const re = new RegExp(`(id="${id}"[^>]*>)<!--pre-->[\\s\\S]*?<!--/pre-->`);
    if (!re.test(html)) throw new Error(`${file}: faltan las marcas <!--pre--> en ${id}`);
    html = html.replace(re, (_, a) => `${a}<!--pre-->${out[id]}<!--/pre-->`);
    cambios++;
  }
  fs.writeFileSync(path.join(ROOT, file), html);
  console.log(`${file}: ${cambios} listas escritas`);
}

(async () => {
  await pagina("index.html", "es");
  await pagina("en/index.html", "en");
})().catch(e => { console.error(e.message); process.exit(1); });
