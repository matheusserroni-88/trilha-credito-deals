"""Gera o sw.js com a lista de arquivos do site e uma versão tirada do conteúdo deles.
Rode depois de editar qualquer arquivo:  python3 tools/gerar_sw.py
Assim o app instalado percebe a mudança e oferece "Atualizar agora"."""
import hashlib, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
fora = {"sw.js", "README.md", ".nojekyll", ".gitignore"}
arqs = sorted(str(p.relative_to(raiz)).replace("\\", "/") for p in raiz.rglob("*")
              if p.is_file() and ".git" not in p.parts and "tools" not in p.parts and p.name not in fora)
h = hashlib.sha256()
for a in arqs: h.update(a.encode()); h.update((raiz / a).read_bytes())
versao = "trilha-" + h.hexdigest()[:12]
lista = ",\n  ".join(f'"{a}"' for a in ["./"] + arqs)
sw = f'''/* Gerado por tools/gerar_sw.py. Não edite à mão: rode o script depois de mudar o site. */
const VERSAO = "{versao}";
const ARQUIVOS = [
  {lista}
];
const FONTES = "trilha-fontes";

self.addEventListener("install", e => {{
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)));
}});
self.addEventListener("activate", e => {{
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("trilha-") && k !== VERSAO && k !== FONTES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener("message", e => {{ if (e.data === "pular") self.skipWaiting(); }});
self.addEventListener("fetch", e => {{
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {{
    const alvo = r.mode === "navigate" ? "index.html" : r;
    e.respondWith(caches.open(VERSAO).then(c => c.match(alvo, {{ ignoreSearch: true }}).then(hit => hit || fetch(r).then(res => {{ if (res.ok && r.mode !== "navigate") c.put(r, res.clone()); return res; }}).catch(() => r.mode === "navigate" ? c.match("index.html") : Response.error()))));
    return;
  }}
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {{
    e.respondWith(caches.open(FONTES).then(c => c.match(r).then(hit => {{
      const rede = fetch(r).then(res => {{ if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }}).catch(() => hit);
      return hit || rede;
    }})));
  }}
}});
'''
(raiz / "sw.js").write_text(sw, encoding="utf-8")
print(versao, len(arqs), "arquivos")
