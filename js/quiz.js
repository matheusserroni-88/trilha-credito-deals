/* Quiz relâmpago: 60 segundos de múltipla escolha com os cartões liberados. As alternativas erradas vêm de
   cartões da mesma fase, para obrigar a ler de verdade. No fim, os errados podem voltar para a caixa 1. */
import { esc, shuffle, today } from "./util.js";
import { PHASES } from "./conteudo.js";
import { abrirPainel, fecharPainel } from "./ui.js";

const corta = (t, n = 230) => { t = String(t); if (t.length <= n) return t; const c = t.slice(0, n); const p = c.lastIndexOf(". "); return (p > 90 ? c.slice(0, p + 1) : c.replace(/\s+\S*$/, "") + "…"); };
const faseDe = w => (PHASES.find(p => p.weeks.includes(w)) || {}).n;

let ctx, box, pool = [], fila = [], idx = 0, pontos = 0, combo = 0, melhor = 0, erros = [], fim = 0, tick = null, travado = false, atual = null;

export function abrirQuiz(c) {
  ctx = c; pool = ctx.pool();
  if (pool.length < 4) { box = abrirPainel(`<p>O quiz precisa de pelo menos 4 cartões liberados. Conclua a primeira semana e volte.</p>`, { titulo: "Quiz relâmpago" }); return; }
  box = abrirPainel("", { titulo: "Quiz relâmpago", fechar: parar });
  inicio();
}
function parar() { clearInterval(tick); tick = null; document.removeEventListener("keydown", teclas); }
function inicio() {
  const S = ctx.getS(), q = S.quiz || {};
  box.innerHTML = `<div class="qz"><p class="qz-big">60 segundos. Quantas você acerta?</p><p>Cada pergunta tem 4 respostas; as erradas são de cartões da mesma fase. Use 1 a 4 no teclado.</p>${q.best ? `<p class="lbl">Seu recorde: ${q.best} acertos.</p>` : ""}<div class="wbtns"><button class="btn pri" id="qzGo">Começar</button></div></div>`;
  box.querySelector("#qzGo").onclick = comecar;
  box.querySelector("#qzGo").focus();
}
function comecar() {
  fila = shuffle(pool); idx = 0; pontos = 0; combo = 0; melhor = 0; erros = []; fim = Date.now() + 60000; travado = false;
  document.addEventListener("keydown", teclas);
  clearInterval(tick); tick = setInterval(() => { const r = Math.max(0, Math.ceil((fim - Date.now()) / 1000)); const t = box.querySelector("#qzT"); if (t) t.textContent = r + " s"; if (r <= 0) acabar(); }, 250);
  pergunta();
}
function pergunta() {
  if (idx >= fila.length) { fila = fila.concat(shuffle(pool)); }
  const c = fila[idx++], f = faseDe(c.w);
  const mesma = pool.filter(x => x.id !== c.id && faseDe(x.w) === f && x.a !== c.a), outras = pool.filter(x => x.id !== c.id && x.a !== c.a);
  const distr = shuffle(mesma).slice(0, 3); if (distr.length < 3) distr.push(...shuffle(outras.filter(x => !distr.includes(x))).slice(0, 3 - distr.length));
  const ops = shuffle([c, ...distr]);
  atual = { c, ops };
  box.innerHTML = `<div class="qz"><div class="qz-top"><span class="num" id="qzT">${Math.max(0, Math.ceil((fim - Date.now()) / 1000))} s</span><span>${pontos} ${pontos === 1 ? "acerto" : "acertos"}${combo > 1 ? `, ${combo} seguidos` : ""}</span></div>
   <p class="qz-q">${esc(c.q)}</p><div class="qz-ops">${ops.map((o, i) => `<button class="qz-op" data-i="${i}"><span class="num">${i + 1}</span><span>${esc(corta(o.a))}</span></button>`).join("")}</div></div>`;
  box.querySelectorAll(".qz-op").forEach(b => b.onclick = () => responder(+b.dataset.i));
  travado = false;
}
function responder(i) {
  if (travado || !atual) return; travado = true;
  const ok = atual.ops[i] === atual.c, bs = box.querySelectorAll(".qz-op");
  bs.forEach((b, k) => { if (atual.ops[k] === atual.c) b.classList.add("ok"); else if (k === i) b.classList.add("no"); });
  if (ok) { pontos++; combo++; melhor = Math.max(melhor, combo); } else { combo = 0; erros.push(atual.c); }
  setTimeout(() => { if (Date.now() < fim) pergunta(); }, ok ? 350 : 1400);
}
function teclas(e) { if (/^[1-4]$/.test(e.key) && atual && !travado) { e.preventDefault(); responder(+e.key - 1); } }
function acabar() {
  parar();
  const S = ctx.getS(); S.quiz = S.quiz || { best: 0, hist: [] };
  const recorde = pontos > (S.quiz.best || 0); if (recorde) S.quiz.best = pontos;
  S.quiz.hist = (S.quiz.hist || []).concat([{ d: today(), p: pontos, e: erros.length }]).slice(-30);
  ctx.logAct(1); ctx.save();
  const uniq = [...new Map(erros.map(c => [c.id, c])).values()];
  box.innerHTML = `<div class="qz"><p class="qz-big">${pontos} ${pontos === 1 ? "acerto" : "acertos"}${recorde ? ", recorde novo" : ""}.</p><p>Maior sequência: ${melhor}. ${uniq.length ? `Você errou ${uniq.length}:` : "Nenhum erro."}</p>
   ${uniq.map(c => `<div class="qz-err"><p><b>${esc(c.q)}</b></p><p>${esc(c.a)}</p></div>`).join("")}
   <div class="wbtns">${uniq.length ? `<button class="btn pri" id="qzRev">Voltar os errados para a revisão de amanhã</button>` : ""}<button class="btn" id="qzDnv">Jogar de novo</button><button class="btn" id="qzSair">Fechar</button></div></div>`;
  const rv = box.querySelector("#qzRev"); if (rv) rv.onclick = () => { uniq.forEach(c => ctx.wrong(c.id)); ctx.save(); ctx.refresh(); rv.disabled = true; rv.textContent = "Feito: voltam amanhã"; };
  box.querySelector("#qzDnv").onclick = comecar; box.querySelector("#qzSair").onclick = fecharPainel;
}
