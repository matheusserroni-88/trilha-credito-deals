/* Busca em tudo: abas, semanas, cartões, glossário, frases, materiais, ferramentas, treino de contas,
   explicadores e o Mapa do crédito. Abre com "/" ou Ctrl+K. */
import { esc } from "./util.js";
import { WEEKS, MAT } from "./conteudo.js";
import { GLOSS, FRASES } from "./glossario.js";
import { EXPL } from "./explicadores.js";
import { F } from "./ferramentas.js";
import { TIPOS } from "./contas.js";
import { SEG } from "./ecossistema.js";
import { abrirPainel, fecharPainel, norm } from "./ui.js";
import { ABAS } from "./abas.js";
import { RH as SP_RH, TEC as SP_TEC } from "./sp_dados.js";

let ctx = null, idx = null;
function indexar() {
  const it = [];
  ABAS.forEach(a => it.push({ g: "Abas", t: a.nome, x: a.d, go: () => ctx.ir(a.id) }));
  WEEKS.forEach(w => it.push({ g: "Semanas", t: `Semana ${w.n}: ${w.t}`, x: [w.g, ...w.d.map(d => d[1]), ...w.q, w.en].join(" "), go: () => ctx.openWeek(w.n) }));
  EXPL.forEach((sc, i) => it.push({ g: "Explicadores", t: sc.t, x: `semana ${i + 1} ` + sc.n.join(" "), go: () => ctx.openWeek(i + 1) }));
  ctx.allCards().forEach(c => it.push({ g: "Cartões", t: c.q, x: c.a + " " + (c.en || ""), mais: `<p>${esc(c.a)}</p>${c.en ? `<p class="en" lang="en">${esc(c.en)}</p>` : ""}<p class="lbl">${c.sp || c.w === 0 ? "Nível S&P" : "Semana " + c.w}</p>` }));
  SP_RH.concat(SP_TEC).forEach(x => it.push({ g: "Entrevista S&P", t: x.q, x: x.en + " " + x.r.join(" "), mais: `<ul>${x.r.map(r => `<li>${esc(r)}</li>`).join("")}</ul><p class="lbl" lang="en">${esc(x.en)}</p>` }));
  GLOSS.forEach(([pt, en, d]) => it.push({ g: "Glossário", t: `${pt} · ${en}`, x: d, mais: `<p>${esc(d)}</p>`, fala: en }));
  FRASES.forEach(([q, f]) => it.push({ g: "Frases de entrevista", t: f, x: q, mais: `<p class="lbl">${esc(q)}</p>`, fala: f }));
  F.forEach(f => it.push({ g: "Ferramentas", t: f.nome, x: f.campos.map(c => c[1]).join(" ") + " semanas " + f.sem.join(" "), go: () => ctx.ferramenta(f.id) }));
  TIPOS.forEach(t => it.push({ g: "Treino de contas", t: t.nome, x: "conta problema exercício " + (t.sp ? "nível S&P rating" : "semana " + t.w), go: () => ctx.conta(t.id) }));
  SEG.forEach(s => it.push({ g: "Mapa do crédito", t: s.n, x: [s.o, s.q, s.d, s.e].join(" "), go: () => ctx.ir("#mapa") }));
  Object.values(MAT).forEach(m => it.push({ g: "Materiais", t: m.t, x: `${m.s} ${m.k}`, url: m.u }));
  it.forEach(x => { x.nt = norm(x.t); x.nx = norm(x.x); });
  return it;
}
function trecho(x, termo) {
  const n = norm(x), p = n.indexOf(termo); if (p < 0) return x.slice(0, 150) + (x.length > 150 ? "…" : "");
  const a = Math.max(0, p - 60); return (a ? "…" : "") + x.slice(a, a + 170) + (a + 170 < x.length ? "…" : "");
}
export function abrirBusca(c, inicial = "") {
  ctx = c; idx = indexar();
  const box = abrirPainel(`<input class="bs-in" id="bsIn" type="search" placeholder="Ex.: covenant, FIDC, WACC, sculpting" aria-label="Buscar na trilha" autocomplete="off"><div class="bs-res" id="bsRes"></div>`, { titulo: "Buscar na trilha", largo: true });
  const inp = box.querySelector("#bsIn"), res = box.querySelector("#bsRes");
  let ach = [];
  const rodar = () => {
    const termos = norm(inp.value).split(/\s+/).filter(Boolean);
    if (!termos.length) { res.innerHTML = `<p class="lbl">Busque um conceito, uma sigla ou uma palavra em inglês. Enter abre o primeiro resultado.</p>`; ach = []; return; }
    ach = idx.map(x => { let s = 0; for (const t of termos) { const a = x.nt.includes(t), b = x.nx.includes(t); if (!a && !b) return null; s += a ? 10 : 3; } if (x.nt.startsWith(termos[0])) s += 5; return { x, s }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 40).map(o => o.x);
    if (!ach.length) { res.innerHTML = `<p>Nada encontrado.</p>`; return; }
    const ordem = [...new Set(ach.map(x => x.g))];
    res.innerHTML = ordem.map(g => `<h4>${esc(g)}</h4>` + ach.filter(x => x.g === g).map(x => { const k = ach.indexOf(x); return `<div class="bs-it"><button class="bs-b" data-k="${k}"><b>${esc(x.t)}</b><span>${esc(trecho(x.x, termos[0]))}</span></button><div class="bs-mais" hidden></div></div>`; }).join("")).join("");
    res.querySelectorAll(".bs-b").forEach(b => b.onclick = () => abrir(ach[+b.dataset.k], b));
  };
  const abrir = (x, b) => {
    if (x.url) { window.open(x.url, "_blank", "noopener"); return; }
    if (x.go) { fecharPainel(); x.go(); return; }
    const m = b.parentElement.querySelector(".bs-mais");
    if (m.hidden) { m.innerHTML = x.mais + (x.fala && ctx.tts() ? `<button class="lnk" type="button">ouvir</button>` : ""); m.hidden = false; const f = m.querySelector(".lnk"); if (f) f.onclick = () => ctx.speak(x.fala, "en"); } else m.hidden = true;
  };
  inp.addEventListener("input", rodar);
  inp.addEventListener("keydown", e => { if (e.key === "Enter" && ach.length) { e.preventDefault(); const b = res.querySelector(".bs-b"); abrir(ach[0], b); } });
  inp.value = inicial; rodar(); setTimeout(() => inp.focus(), 30);
}
