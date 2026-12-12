/* Painel: domínio por fase, cartões por caixa, contas por tipo, simulados e quiz, onde está mais fraco
   e uma recomendação do que fazer agora. Tudo calculado do progresso salvo. */
import { esc, num, today, addDays, fmt } from "./util.js";
import { PHASES, WEEKS } from "./conteudo.js";
import { TIPOS } from "./contas.js";
import { diasAte } from "./sp.js";
const rotS = w => +w === 0 ? "Nível S&P" : "semana " + w;

const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const barra = (rot, v, txt, tom = "") => `<div class="br"><span>${rot}</span><div class="bar"><i style="width:${Math.max(0, Math.min(100, v))}%${tom ? ";background:" + tom : ""}"></i></div><b>${txt}</b></div>`;

export function desenharPainel(el, ctx) {
  const S = ctx.getS(), cards = ctx.allCards(), cw = ctx.cw(), due = ctx.due().length, NW = WEEKS.length;
  const lib = cards.filter(c => S.cards[c.id]), firmes = lib.filter(c => S.cards[c.id].b >= 4);
  const blocos = Object.keys(S.done || {}).filter(k => S.done[k]).length, semanas = Object.keys(S.wk || {}).filter(k => S.wk[k]).length;

  /* sequência de dias com estudo */
  let seq = 0, d = today(); if (!(S.log || {})[d]) d = addDays(d, -1);
  while ((S.log || {})[d] > 0) { seq++; d = addDays(d, -1); }
  let ult30 = 0; for (let k = 0; k < 30; k++) if ((S.log || {})[addDays(today(), -k)] > 0) ult30++;

  /* domínio por fase: cartões na caixa 4 ou mais sobre o total da fase */
  const fases = PHASES.map(p => { const cs = cards.filter(c => p.weeks.includes(c.w)), l = cs.filter(c => S.cards[c.id]), f = cs.filter(c => S.cards[c.id] && S.cards[c.id].b >= 4); return { p, total: cs.length, lib: l.length, firm: f.length }; });
  const spc = cards.filter(c => c.sp), spF = spc.filter(c => S.cards[c.id] && S.cards[c.id].b >= 4).length;
  const caixas = [1, 2, 3, 4, 5, 6].map(b => lib.filter(c => Math.min(6, S.cards[c.id].b) === b).length);
  const maxCx = Math.max(1, ...caixas);

  /* fraquezas: cartões mais errados, semanas com mais erros anotados, contas com pior acerto */
  const piores = lib.filter(c => S.cards[c.id].f > 0).sort((a, b) => S.cards[b.id].f - S.cards[a.id].f).slice(0, 5);
  const errSem = {}; (S.errs || []).forEach(e => { errSem[e.w] = (errSem[e.w] || 0) + 1; });
  const semFracas = Object.entries(errSem).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const ct = S.contas || {}, contas = TIPOS.filter(t => ct[t.id] && ct[t.id].h).map(t => { const h = ct[t.id].h; return { t, a: pct((h.match(/1/g) || []).length, h.length), n: ct[t.id].n }; }).sort((a, b) => a.a - b.a);
  const sims = (S.sims || []).slice(-8), qz = (S.quiz && S.quiz.hist || []).slice(-8);

  /* o que fazer agora */
  /* cada recomendação leva para a aba onde ela se resolve */
  const rec = [];
  const spD = S.sp && S.sp.data ? diasAte(S.sp.data) : -99;
  if (spD >= 0 && spD <= 7) rec.push([`Entrevista na S&P ${spD === 0 ? "hoje" : spD === 1 ? "amanhã" : `em ${spD} dias`}: treine o pitch e as perguntas do RH no Nível S&P.`, "sp"]);
  if (due) rec.push([`Revise os ${due} ${due === 1 ? "cartão vencido" : "cartões vencidos"} antes de qualquer coisa nova.`, "cartoes"]);
  const wk = WEEKS[cw - 1], feitos = wk ? wk.d.filter((_, k) => S.done["w" + cw + "d" + k]).length : 5;
  if (wk && feitos < 5) rec.push([`Semana ${cw}: faltam ${5 - feitos} ${5 - feitos === 1 ? "bloco" : "blocos"} de "${wk.t}".`, "semana"]);
  if (contas.length && contas[0].a < 70) rec.push([`No treino de contas, "${contas[0].t.nome}" está em ${contas[0].a}% de acerto: treine esse tipo.`, "contas"]);
  else if (!contas.length) rec.push(["Faça 5 problemas no treino de contas para o painel saber onde você está.", "contas"]);
  if (piores.length && S.cards[piores[0].id].f >= 2) rec.push([`O cartão que você mais erra: "${piores[0].q}". Explique em voz alta até sair sem travar.`, "cartoes"]);
  if (!sims.length && semanas >= 2) rec.push(["Faça um simulado: 8 perguntas, 90 segundos cada.", "simulado"]);
  if (!rec.length) rec.push(["Em dia. Faça um quiz relâmpago ou uma sabatina da fase.", "sabatina"]);

  el.innerHTML = `<div class="pn-kpis">
    <div><span class="num">${semanas}<small>/${NW}</small></span><span class="lbl">semanas concluídas</span></div>
    <div><span class="num">${blocos}<small>/${NW * 5}</small></span><span class="lbl">blocos feitos</span></div>
    <div><span class="num">${firmes.length}<small>/${lib.length}</small></span><span class="lbl">cartões firmes (caixa 4+)</span></div>
    <div><span class="num">${seq}</span><span class="lbl">${seq === 1 ? "dia seguido" : "dias seguidos"}; ${ult30} nos últimos 30</span></div></div>
   <div class="pn-rec"><h3>O que fazer agora</h3><ol>${rec.slice(0, 4).map(([r, aba]) => `<li><a href="#${aba}">${esc(r)}</a></li>`).join("")}</ol></div>
   <div class="pn-grid">
    <div><h3>Domínio por fase</h3>${fases.map(f => barra(`Fase ${f.p.n}: ${esc(f.p.short)}`, pct(f.firm, f.total), `${f.firm}/${f.total}`, `var(--f${f.p.n})`)).join("")}${spc.length ? barra("Nível S&P", pct(spF, spc.length), `${spF}/${spc.length}`, "var(--red)") : ""}<p class="lbl">Cartão firme é o que já subiu até a caixa 4: você acertou várias vezes, com intervalos crescentes.</p></div>
    <div><h3>Cartões por caixa</h3><div class="pn-cx">${caixas.map((n, k) => `<div><i style="height:${Math.round(n / maxCx * 100)}%"></i><b>${n}</b><span>${k + 1}</span></div>`).join("")}</div><p class="lbl">${lib.length ? `${lib.length} liberados. Caixa 1 é o que ainda não fixou.` : "Os cartões liberam quando você conclui a semana."}</p></div>
    <div><h3>Contas: pior acerto primeiro</h3>${contas.length ? contas.slice(0, 6).map(x => barra(esc(x.t.nome), x.a, x.a + "%", x.a < 60 ? "var(--bad)" : "var(--f2)")).join("") : `<p class="lbl">Sem dados ainda.</p>`}</div>
    <div><h3>Simulados e quiz</h3>${sims.length ? sims.map(s => barra(`Simulado ${fmt(s.d)}`, s.p, s.p + "%")).join("") : `<p class="lbl">Nenhum simulado ainda.</p>`}${qz.length ? `<p class="lbl" style="margin-top:10px">Quiz relâmpago: recorde de ${S.quiz.best} acertos; últimos: ${qz.map(q => q.p).join(", ")}.</p>` : ""}</div>
    <div><h3>Onde você mais erra</h3>${piores.length ? `<ol class="pn-l">${piores.map(c => `<li>${esc(c.q)} <span class="lbl">(${S.cards[c.id].f} ${S.cards[c.id].f === 1 ? "erro" : "erros"}, ${rotS(c.w)})</span></li>`).join("")}</ol>` : `<p class="lbl">Nenhum cartão errado ainda.</p>`}${semFracas.length ? `<p class="lbl">Semanas com mais anotações no caderno de erros: ${semFracas.map(([w, n]) => `${rotS(w)} (${n})`).join(", ")}.</p>` : ""}</div>
   </div>`;
}
