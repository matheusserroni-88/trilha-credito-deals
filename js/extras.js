/* Tema, impressão, backup do progresso, lembrete na agenda e a lista de atalhos. */
import { esc, today, fmt } from "./util.js";
import { WEEKS, MAT, PHASES } from "./conteudo.js";
import { abrirPainel, fecharPainel, baixar, toast } from "./ui.js";
import { ico } from "./icones.js";

/* ---------- tema ---------- */
/* escuro é o padrão; claro e automático (segue o aparelho) ficam em Ajustes e no botão do menu */
const TEMAS = { auto: "automático", claro: "claro", escuro: "escuro" };
export function iniciarTema() {
  let t = "escuro"; try { t = localStorage.getItem("trilha-tema") || "escuro"; } catch (e) {}
  if (!TEMAS[t]) t = "escuro";
  const mq = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
  const aplicar = () => {
    const claro = t === "claro" || (t === "auto" && !!mq && mq.matches);
    document.documentElement.dataset.theme = claro ? "light" : "dark";
    document.querySelectorAll('[data-acao="tema"]').forEach(b => { const r = `Tema ${TEMAS[t]}. Trocar`; b.setAttribute("aria-label", r); b.title = r; b.innerHTML = ico(t === "escuro" ? "moon" : t === "claro" ? "sun" : "sun-moon"); });
    document.querySelectorAll("[data-tema-op]").forEach(b => b.setAttribute("aria-pressed", b.dataset.temaOp === t ? "true" : "false"));
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = claro ? "#f3ede3" : "#0a141d";
  };
  const usar = v => { t = v; try { localStorage.setItem("trilha-tema", t); } catch (e) {} aplicar(); };
  aplicar();
  if (mq && mq.addEventListener) mq.addEventListener("change", () => { if (t === "auto") aplicar(); });
  document.querySelectorAll('[data-acao="tema"]').forEach(b => { b.onclick = () => usar(t === "escuro" ? "claro" : t === "claro" ? "auto" : "escuro"); });
  document.querySelectorAll("[data-tema-op]").forEach(b => { b.onclick = () => usar(b.dataset.temaOp); });
}

/* ---------- impressão ---------- */
export function imprimir(html) {
  const a = document.getElementById("printArea"); a.innerHTML = html;
  const r = document.documentElement; r.classList.add("imprimindo");
  const tirar = () => { r.classList.remove("imprimindo"); a.innerHTML = ""; window.removeEventListener("afterprint", tirar); };
  window.addEventListener("afterprint", tirar);
  setTimeout(() => window.print(), 60);
}
const cartoesHtml = cs => cs.map(c => `<div class="pr-c"><p class="pr-q">${esc(c.q)}</p><p>${esc(c.a)}</p>${c.en ? `<p class="pr-en">${esc(c.en)}</p>` : ""}</div>`).join("");
export function imprimirSemana(n, ctx) {
  const w = WEEKS[n - 1], cs = ctx.allCards().filter(c => c.w === n);
  imprimir(`<h1>Semana ${n}: ${esc(w.t)}</h1><p><b>Objetivo:</b> ${esc(w.g)}</p>
   <h2>Os 5 blocos</h2><ol>${w.d.map(d => { const ks = (Array.isArray(d[2]) ? d[2] : [d[2]]).filter(k => k && MAT[k]); return `<li><b>${d[0]}:</b> ${esc(d[1])}${ks.map(k => `<br><small>${esc(MAT[k].t)}: ${esc(MAT[k].u)}</small>`).join("")}</li>`; }).join("")}</ol>
   <h2>Responda sem olhar</h2><ol>${w.q.map(q => `<li>${esc(q)}</li>`).join("")}</ol><p><b>Inglês:</b> ${esc(w.en)}</p>
   ${cs.length ? `<h2>Cartões da semana</h2>${cartoesHtml(cs)}` : ""}<p class="pr-rod">Trilha de crédito, valuation e deals. Impresso em ${fmt(today())}.</p>`);
}
export function imprimirFase(ctx) {
  const cw = ctx.cw(), ph = PHASES.find(p => p.weeks.includes(cw)) || PHASES[0], cs = ctx.allCards().filter(c => ph.weeks.includes(c.w));
  imprimir(`<h1>Fase ${ph.n}: ${esc(ph.name)}</h1><p>Semanas ${ph.weeks[0]} a ${ph.weeks[ph.weeks.length - 1]}. Leia a pergunta, responda em voz alta e só depois leia a resposta.</p>
   ${ph.weeks.map(n => { const c = cs.filter(x => x.w === n); return c.length ? `<h2>Semana ${n}: ${esc(WEEKS[n - 1].t)}</h2>${cartoesHtml(c)}` : ""; }).join("")}<p class="pr-rod">Impresso em ${fmt(today())}.</p>`);
}

/* ---------- backup ---------- */
const empacotar = S => JSON.stringify({ app: "trilha-credito-deals", formato: 1, exportado: new Date().toISOString(), estado: S });
function desempacotar(txt) {
  let o; try { o = JSON.parse(txt); } catch (e) { return null; }
  const s = o && o.estado ? o.estado : o;
  if (!s || s.v !== 1 || typeof s.cards !== "object" || typeof s.done !== "object") return null;
  return { s, quando: o.exportado || "" };
}
const codificar = txt => "TRILHA1:" + btoa(unescape(encodeURIComponent(txt)));
const decodificar = c => { c = String(c || "").trim(); if (!c.startsWith("TRILHA1:")) return null; try { return decodeURIComponent(escape(atob(c.slice(8)))); } catch (e) { return null; } };
export function iniciarBackup(ctx) {
  const msg = t => { const m = document.getElementById("bkMsg"); if (m) m.textContent = t; };
  const aplicar = (pac, origem) => {
    if (!pac) { msg("Esse conteúdo não é um progresso válido da trilha."); return; }
    const q = pac.quando ? ` (exportado em ${new Date(pac.quando).toLocaleString("pt-BR")})` : "";
    if (!confirm(`Substituir o progresso deste aparelho pelo ${origem}${q}? O progresso atual daqui será trocado.`)) return;
    ctx.substituir(pac.s); msg("Progresso importado."); toast("Progresso importado.");
  };
  const nome = () => `trilha-progresso-${today()}.json`;
  document.getElementById("bkExp").onclick = () => { baixar(nome(), empacotar(ctx.getS()), "application/json"); msg("Arquivo baixado. Importe no outro aparelho."); };
  const arq = document.getElementById("bkArq");
  document.getElementById("bkImp").onclick = () => arq.click();
  arq.onchange = () => { const f = arq.files && arq.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => aplicar(desempacotar(String(r.result)), "do arquivo"); r.readAsText(f); arq.value = ""; };
  document.getElementById("bkCop").onclick = async () => { const c = codificar(empacotar(ctx.getS())); try { await navigator.clipboard.writeText(c); msg("Código copiado. No outro aparelho, use Colar código."); } catch (e) { const box = abrirPainel(`<p>Copie o código abaixo:</p><textarea class="bk-t" readonly>${esc(c)}</textarea>`, { titulo: "Código do progresso" }); const t = box.querySelector("textarea"); t.focus(); t.select(); } };
  document.getElementById("bkCol").onclick = () => {
    const box = abrirPainel(`<p>Cole aqui o código copiado no outro aparelho (começa com TRILHA1:).</p><textarea class="bk-t" id="bkTxt"></textarea><div class="wbtns"><button class="btn pri" id="bkOk">Importar</button></div>`, { titulo: "Colar progresso" });
    box.querySelector("#bkOk").onclick = () => { const txt = decodificar(box.querySelector("#bkTxt").value); fecharPainel(); aplicar(txt ? desempacotar(txt) : null, "do código"); };
    setTimeout(() => box.querySelector("#bkTxt").focus(), 30);
  };
}

/* ---------- lembrete ---------- */
const DIAS = [["MO", "Seg"], ["TU", "Ter"], ["WE", "Qua"], ["TH", "Qui"], ["FR", "Sex"], ["SA", "Sáb"], ["SU", "Dom"]];
const SITE = "https://matheusserroni-88.github.io/trilha-credito-deals/";
export function iniciarLembrete() {
  const box = document.getElementById("lmDias"); if (!box) return;
  let sel = ["MO", "TU", "WE", "TH", "FR"];
  try { const s = JSON.parse(localStorage.getItem("trilha-lembrete") || "null"); if (s && s.dias) { sel = s.dias; document.getElementById("lmHora").value = s.hora || "07:30"; } } catch (e) {}
  const salvar = () => { try { localStorage.setItem("trilha-lembrete", JSON.stringify({ dias: sel, hora: document.getElementById("lmHora").value })); } catch (e) {} };
  const desenhar = () => {
    box.innerHTML = DIAS.map(([k, l]) => `<button class="btn sm" type="button" data-d="${k}" aria-pressed="${sel.includes(k)}">${l}</button>`).join("");
    box.querySelectorAll("button").forEach(b => b.onclick = () => { const k = b.dataset.d; sel = sel.includes(k) ? sel.filter(x => x !== k) : sel.concat(k); if (!sel.length) sel = [k]; salvar(); desenhar(); });
    google();
  };
  const inicio = () => {
    const [h, m] = (document.getElementById("lmHora").value || "07:30").split(":").map(Number), d = new Date(); d.setDate(d.getDate() + 1); d.setHours(h, m, 0, 0);
    for (let i = 0; i < 7; i++) { if (sel.includes(DIAS[(d.getDay() + 6) % 7][0])) break; d.setDate(d.getDate() + 1); }
    return d;
  };
  const p2 = n => String(n).padStart(2, "0"), local = d => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`;
  const regra = () => `FREQ=WEEKLY;BYDAY=${DIAS.map(x => x[0]).filter(k => sel.includes(k)).join(",")}`;
  const titulo = "Trilha de crédito: 40 minutos", desc = "10 min de cartões, 25 min de bloco novo e 5 min de caderno de erros. " + SITE;
  function google() {
    const a = document.getElementById("lmGoogle"), d0 = inicio(), d1 = new Date(d0.getTime() + 40 * 60000), tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo";
    a.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(titulo)}&details=${encodeURIComponent(desc)}&dates=${local(d0)}/${local(d1)}&ctz=${encodeURIComponent(tz)}&recur=${encodeURIComponent("RRULE:" + regra())}`;
  }
  document.getElementById("lmHora").onchange = () => { salvar(); google(); };
  document.getElementById("lmIcs").onclick = () => {
    const d0 = inicio(), agora = new Date(), z = x => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const esc2 = s => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Trilha de credito//PT-BR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
      `UID:trilha-${Date.now()}@matheusserroni-88.github.io`, `DTSTAMP:${z(agora)}`, `DTSTART:${local(d0)}`, "DURATION:PT40M", `RRULE:${regra()}`,
      `SUMMARY:${esc2(titulo)}`, `DESCRIPTION:${esc2(desc)}`, `URL:${SITE}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Hora da trilha", "TRIGGER:-PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    baixar("lembrete-trilha.ics", ics, "text/calendar"); toast("Arquivo do lembrete baixado: abra para pôr na agenda.");
  };
  desenhar();
}

/* ---------- atalhos ---------- */
export function abrirAtalhos() {
  const L = [["/ ou Ctrl+K", "buscar em tudo"], ["?", "esta lista"], ["Esc", "fechar painel, busca ou quiz"], ["Espaço", "mostrar a resposta do cartão"], ["1 / 2", "errei / acertei no cartão"], ["1 a 4", "escolher a resposta no quiz relâmpago"], ["Enter", "conferir e seguir no treino de contas"], ["Ctrl+Enter", "enviar resposta na sabatina"], ["Setas", "andar pelas células no micro Excel"]];
  abrirPainel(`<dl class="at">${L.map(([k, d]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(d)}</dd>`).join("")}</dl>`, { titulo: "Atalhos de teclado" });
}
