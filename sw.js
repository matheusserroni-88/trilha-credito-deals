/* Gerado por tools/gerar_sw.py. Não edite à mão: rode o script depois de mudar o site. */
const VERSAO = "trilha-cf3af69d58c5";
const ARQUIVOS = [
  "./",
  "css/app.css",
  "icons/apple-touch-icon.png",
  "icons/favicon-64.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "index.html",
  "js/app.js",
  "js/audio.js",
  "js/busca.js",
  "js/contas.js",
  "js/conteudo.js",
  "js/ecossistema.js",
  "js/explicadores.js",
  "js/extras.js",
  "js/ferramentas.js",
  "js/glossario.js",
  "js/nativo.js",
  "js/painel.js",
  "js/planilha.js",
  "js/pwa.js",
  "js/quiz.js",
  "js/sessao.js",
  "js/simulado.js",
  "js/ui.js",
  "js/util.js",
  "manifest.webmanifest",
  "thumb.png"
];
const FONTES = "trilha-fontes";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("trilha-") && k !== VERSAO && k !== FONTES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data === "pular") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    const alvo = r.mode === "navigate" ? "index.html" : r;
    e.respondWith(caches.open(VERSAO).then(c => c.match(alvo, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { if (res.ok && r.mode !== "navigate") c.put(r, res.clone()); return res; }).catch(() => r.mode === "navigate" ? c.match("index.html") : Response.error()))));
    return;
  }
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTES).then(c => c.match(r).then(hit => {
      const rede = fetch(r).then(res => { if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || rede;
    })));
  }
});
