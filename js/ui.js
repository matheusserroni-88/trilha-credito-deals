/* Peças de interface compartilhadas: aviso rápido (toast) e painel sobreposto (busca, atalhos). */
import { esc } from "./util.js";

let tTimer = null;
export function toast(msg, acao, fn, ms = 6000) {
  const el = document.getElementById("toast"); if (!el) return;
  el.innerHTML = `<span>${esc(msg)}</span>${acao ? `<button class="btn sm pri" type="button">${esc(acao)}</button>` : ""}<button class="btn sm" type="button" aria-label="Fechar aviso">×</button>`;
  el.hidden = false;
  const [a, x] = acao ? el.querySelectorAll("button") : [null, el.querySelector("button")];
  if (a) a.onclick = () => { el.hidden = true; fn && fn(); };
  x.onclick = () => { el.hidden = true; };
  clearTimeout(tTimer); if (ms) tTimer = setTimeout(() => { el.hidden = true; }, ms);
}

let aoFechar = null, antes = null;
export function abrirPainel(html, { titulo = "", fechar = null, largo = false, classe = "" } = {}) {
  const ov = document.getElementById("ovl"); if (!ov) return null;
  if (!ov.hidden) fecharPainel();
  antes = document.activeElement; aoFechar = fechar;
  ov.innerHTML = `<div class="ovl-box${largo ? " largo" : ""}${classe ? " " + classe : ""}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="ovl-top"><b>${esc(titulo)}</b><button class="btn sm" type="button" data-x aria-label="Fechar">Fechar</button></div><div class="ovl-in">${html}</div></div>`;
  ov.hidden = false; document.documentElement.classList.add("ovl-on");
  ov.querySelector("[data-x]").onclick = fecharPainel;
  ov.onclick = e => { if (e.target === ov) fecharPainel(); };
  return ov.querySelector(".ovl-in");
}
export function fecharPainel() {
  const ov = document.getElementById("ovl"); if (!ov || ov.hidden) return;
  ov.hidden = true; ov.innerHTML = ""; document.documentElement.classList.remove("ovl-on");
  const f = aoFechar; aoFechar = null; if (f) f();
  if (antes && antes.focus) try { antes.focus(); } catch (e) {}
}
export const painelAberto = () => { const ov = document.getElementById("ovl"); return !!(ov && !ov.hidden); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && painelAberto()) { e.preventDefault(); fecharPainel(); } });

/* confete curto para comemorar uma semana concluída; some sozinho e respeita o movimento reduzido */
export function festejar() {
  try { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) {}
  const c = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  c.width = W * dpr; c.height = H * dpr; c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95";
  document.body.appendChild(c);
  const g = c.getContext("2d"); if (!g) { c.remove(); return; } g.scale(dpr, dpr);
  const cores = ["#f2a65e", "#93b6a0", "#8db4e2", "#b9a5ea", "#ec968b", "#ece1cf"];
  const ps = Array.from({ length: 150 }, () => ({ x: W / 2 + (Math.random() - .5) * 160, y: H * .38, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 5, r: Math.random() * 3, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: cores[(Math.random() * cores.length) | 0] }));
  const t0 = performance.now(), dur = 2300;
  const quadro = t => {
    const dt = t - t0; g.clearRect(0, 0, W, H); g.globalAlpha = Math.max(0, 1 - dt / dur);
    for (const p of ps) { p.vy += .34; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
    if (dt < dur) requestAnimationFrame(quadro); else c.remove();
  };
  requestAnimationFrame(quadro);
}

/* baixa um texto como arquivo */
export function baixar(nome, texto, tipo = "text/plain") {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo + ";charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* tira acentos e caixa, para busca e comparação */
export const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
