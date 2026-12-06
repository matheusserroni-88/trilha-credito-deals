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
export function abrirPainel(html, { titulo = "", fechar = null, largo = false } = {}) {
  const ov = document.getElementById("ovl"); if (!ov) return null;
  antes = document.activeElement; aoFechar = fechar;
  ov.innerHTML = `<div class="ovl-box${largo ? " largo" : ""}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="ovl-top"><b>${esc(titulo)}</b><button class="btn sm" type="button" data-x aria-label="Fechar">Fechar</button></div><div class="ovl-in">${html}</div></div>`;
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

/* baixa um texto como arquivo */
export function baixar(nome, texto, tipo = "text/plain") {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo + ";charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* tira acentos e caixa, para busca e comparação */
export const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
