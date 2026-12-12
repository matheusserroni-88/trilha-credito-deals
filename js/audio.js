/* Cartões em áudio: lê a pergunta, espera você responder de cabeça, lê a resposta e a frase em inglês.
   Serve para revisar andando ou no transporte. Usa a voz do Claude ou a do navegador. A tela fica acesa. */
import { esc, shuffle } from "./util.js";
import { PHASES } from "./conteudo.js";
import { abrirPainel } from "./ui.js";
import { telaAcesa } from "./nativo.js";

let ctx, box, lista = [], i = 0, fase = 0, tocando = false, token = 0, cfg = { de: "vencidos", espera: 5, en: true };

export function abrirAudio(c) {
  ctx = c;
  box = abrirPainel("", { titulo: "Ouvir cartões", fechar: parar });
  if (!ctx.tts()) { box.innerHTML = `<p>Este navegador não tem voz disponível. No celular, o Chrome e o Safari costumam ter; no computador, o Chrome e o Edge.</p>`; return; }
  config();
}
function montar() {
  const S = ctx.getS(), cw = ctx.cw(), ph = PHASES.find(p => p.weeks.includes(cw));
  const pool = ctx.pool();
  if (cfg.de === "vencidos") return ctx.due().slice(0, 30);
  if (cfg.de === "semana") return ctx.allCards().filter(c => c.w === cw && !c.sp);
  if (cfg.de === "sp") return ctx.allCards().filter(c => c.sp);
  if (cfg.de === "fase") return ctx.allCards().filter(c => ph && ph.weeks.includes(c.w));
  if (cfg.de === "erros") return pool.filter(c => (S.cards[c.id] && S.cards[c.id].f) > 0).sort((a, b) => S.cards[b.id].f - S.cards[a.id].f).slice(0, 30);
  return shuffle(pool).slice(0, 30);
}
function config() {
  const ops = [["vencidos", "Vencidos hoje"], ["semana", "Semana atual"], ["fase", "Fase atual"], ["erros", "Os que você mais erra"], ["sp", "Nível S&P"], ["mistura", "Mistura dos liberados"]];
  box.innerHTML = `<div class="au"><p>Ouça a pergunta, responda em voz alta durante a pausa e confira com a resposta.</p>
   <div class="scopes" role="group" aria-label="Quais cartões">${ops.map(([k, l]) => `<button class="btn" data-de="${k}" aria-pressed="${cfg.de === k}">${l}</button>`).join("")}</div>
   <div class="scopes" role="group" aria-label="Pausa para pensar">${[3, 5, 8, 12].map(s => `<button class="btn" data-es="${s}" aria-pressed="${cfg.espera === s}">${s} s para pensar</button>`).join("")}</div>
   <label class="chk"><input type="checkbox" id="auEn" ${cfg.en ? "checked" : ""}> Ler também a frase em inglês</label>
   <p class="lbl" id="auN"></p><div class="wbtns"><button class="btn pri" id="auGo">Tocar</button></div></div>`;
  const n = montar().length; box.querySelector("#auN").textContent = n ? `${n} ${n === 1 ? "cartão" : "cartões"} nessa seleção.` : "Nenhum cartão nessa seleção.";
  box.querySelector("#auGo").disabled = !n;
  box.querySelectorAll("[data-de]").forEach(b => b.onclick = () => { cfg.de = b.dataset.de; config(); });
  box.querySelectorAll("[data-es]").forEach(b => b.onclick = () => { cfg.espera = +b.dataset.es; config(); });
  box.querySelector("#auEn").onchange = e => { cfg.en = e.target.checked; };
  box.querySelector("#auGo").onclick = () => { lista = montar(); i = 0; fase = 0; tocar(); };
}
function tela() {
  const c = lista[i]; if (!c) return;
  box.innerHTML = `<div class="au"><div class="ctag"><span>${c.sp || c.w === 0 ? "Nível S&P" : "Semana " + c.w}</span><span>${i + 1} de ${lista.length}</span></div><p class="au-q">${esc(c.q)}</p>
   <div class="au-a" ${fase >= 2 ? "" : "hidden"}><p>${esc(c.a)}</p>${c.en ? `<p class="en" lang="en">${esc(c.en)}</p>` : ""}</div>
   <p class="lbl" id="auSt">${fase === 1 ? "Sua vez: responda em voz alta." : ""}</p>
   <div class="wbtns"><button class="btn pri" id="auPP">${tocando ? "Pausar" : "Continuar"}</button><button class="btn" id="auVolta" ${i ? "" : "disabled"}>Anterior</button><button class="btn" id="auPula">Próximo</button><button class="btn" id="auCfg">Trocar seleção</button></div></div>`;
  box.querySelector("#auPP").onclick = () => tocando ? pausar() : tocar();
  box.querySelector("#auPula").onclick = () => { pausar(); i++; fase = 0; if (i >= lista.length) return final(); tocar(); };
  box.querySelector("#auVolta").onclick = () => { pausar(); i = Math.max(0, i - 1); fase = 0; tocar(); };
  box.querySelector("#auCfg").onclick = () => { pausar(); config(); };
}
const esperar = (ms, t) => new Promise(r => { const fim = Date.now() + ms; const v = () => { if (t !== token || Date.now() >= fim) r(); else setTimeout(v, 150); }; v(); });
async function falar(linhas, t) { if (t !== token) return; try { await ctx.tts().speak(linhas); } catch (e) {} }
async function tocar() {
  const t = ++token; tocando = true; telaAcesa(true); tela();
  while (t === token && i < lista.length) {
    const c = lista[i];
    if (fase === 0) { await falar([{ text: c.q, language: "pt-BR" }], t); if (t !== token) return; fase = 1; tela(); }
    if (fase === 1) { await esperar(cfg.espera * 1000, t); if (t !== token) return; fase = 2; tela(); }
    if (fase === 2) { const l = [{ text: c.a, language: "pt-BR" }]; if (cfg.en && c.en) l.push({ text: c.en, language: "en" }); await falar(l, t); if (t !== token) return; await esperar(1200, t); if (t !== token) return; }
    i++; fase = 0;
    if (i < lista.length) tela();
  }
  if (t === token) { ctx.logAct(1); ctx.save(); final(); }
}
function pausar() { token++; tocando = false; try { ctx.tts().stop(); } catch (e) {} telaAcesa(false); }
function parar() { pausar(); }
function final() {
  tocando = false; telaAcesa(false);
  box.innerHTML = `<div class="au"><p class="qz-big">Fim da seleção.</p><p>Os que você não soube, marque na revisão de cartões ou anote no caderno de erros.</p><div class="wbtns"><button class="btn pri" id="auDnv">Ouvir outra seleção</button></div></div>`;
  box.querySelector("#auDnv").onclick = config;
}
