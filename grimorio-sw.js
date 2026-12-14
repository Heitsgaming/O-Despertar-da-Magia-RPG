// Grimório: guarda os arquivos do Grimório no celular para abrir sem internet (protótipo 7, 14/12/2026).
// Só cuida do Grimório (grimorio.html e a pasta grimorio/); o resto do site passa direto.
// Com internet, sempre busca a versão nova primeiro; sem internet, usa a guardada.
const CAIXA = "grimorio-p7";
const ARQUIVOS = [
  "grimorio.html", "grimorio/estilo.css", "grimorio/base.js", "grimorio/dados.js", "grimorio/regras.js", "grimorio/mesas.js", "grimorio/app.js",
  "grimorio/manifest.json", "grimorio/delta-horizonte.png", "grimorio/classes-trevas.png", "grimorio/classes-delta.png", "grimorio/icone-180.png", "grimorio/icone-512.png",
  "grimorio/fontes/alegreya-sans-400.woff2", "grimorio/fontes/alegreya-sans-700.woff2",
  "grimorio/fontes/alegreya-sans-sc-700.woff2", "grimorio/fontes/jacquard-12-400.woff2"
];
const DO_GRIMORIO = (u) => { const r = new URL(".", self.location).pathname; return u.pathname === r + "grimorio.html" || u.pathname.startsWith(r + "grimorio/"); };

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CAIXA).then((c) => c.addAll(ARQUIVOS)).catch(() => {}));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith("grimorio-") && k !== CAIXA).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin || !DO_GRIMORIO(u)) return;
  e.respondWith(
    fetch(r).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CAIXA).then((c) => c.put(r, copia)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === "navigate" ? caches.match("grimorio.html") : Response.error())))
  );
});
