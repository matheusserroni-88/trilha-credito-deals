/* Treino de contas: problemas com números sorteados, conferência com tolerância, resolução passo a passo
   e escolha adaptativa (o que você mais erra aparece mais). Cada tipo abre na semana em que o assunto entra. */
import { esc, num, today } from "./util.js";

const R = (a, b, p = 1) => { const n = Math.round((b - a) / p); return +(a + p * Math.floor(Math.random() * (n + 1))).toFixed(6); };
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const f0 = x => num(x, 0), f1 = x => num(x, 1), f2 = x => num(x, 2);
const pc = (x, d = 1) => num(x, d) + "%";
const B = x => `<b>${x}</b>`;

const FX = ["mínimo", "modesto", "intermediário", "significativo", "agressivo", "muito alavancado"];
function faixaFFO(v) { const k = v >= 60 ? 0 : v >= 45 ? 1 : v >= 30 ? 2 : v >= 20 ? 3 : v >= 12 ? 4 : 5; return FX[k] + [" (acima de 60%)", " (45% a 60%)", " (30% a 45%)", " (20% a 30%)", " (12% a 20%)", " (abaixo de 12%)"][k]; }
function faixaDiv(v) { const k = v < 1.5 ? 0 : v < 2 ? 1 : v < 3 ? 2 : v < 4 ? 3 : v < 5 ? 4 : 5; return FX[k] + [" (abaixo de 1,5x)", " (1,5x a 2x)", " (2x a 3x)", " (3x a 4x)", " (4x a 5x)", " (acima de 5x)"][k]; }

/* r: resposta na unidade mostrada; u: unidade; d: casas para mostrar; tol: tolerância absoluta */
const T = [
  { id: "margem", w: 1, nome: "Margem EBITDA", gen() {
      const rec = R(400, 3000, 50), m = R(8, 35, 1), e = rec * m / 100;
      return { q: `Receita líquida de ${B("R$ " + f0(rec) + " mi")} e EBITDA de ${B("R$ " + f1(e) + " mi")}. Qual a margem EBITDA?`, r: e / rec * 100, u: "%", d: 1, tol: 0.15,
        p: [`Margem = EBITDA ÷ receita = ${f1(e)} ÷ ${f0(rec)}`, `= ${pc(m)}`], why: "Margem é a primeira pergunta sobre qualquer empresa: quanto da receita vira caixa operacional." }; } },
  { id: "ciclo", w: 3, nome: "Ciclo de caixa", gen() {
      const pmr = R(20, 90, 5), pme = R(10, 120, 5), pmp = R(20, 90, 5);
      return { q: `Prazo médio de recebimento de ${B(pmr + " dias")}, de estoque de ${B(pme + " dias")} e de pagamento a fornecedores de ${B(pmp + " dias")}. Qual o ciclo de caixa?`, r: pmr + pme - pmp, u: "dias", d: 0, tol: 0.5,
        p: [`Ciclo de caixa = recebimento + estoque − pagamento`, `= ${pmr} + ${pme} − ${pmp} = ${pmr + pme - pmp} dias`], why: "Ciclo longo é caixa preso no giro: a empresa precisa de capital de giro (e de crédito) para crescer." }; } },
  { id: "alav", w: 4, nome: "Dívida líquida/EBITDA", gen() {
      const e = R(80, 600, 10), d = Math.round(e * R(1.5, 4.5, 0.1) / 10) * 10, c = Math.round(d * R(0.1, 0.4, 0.05) / 5) * 5, dl = d - c;
      return { q: `Dívida bruta de ${B("R$ " + f0(d) + " mi")}, caixa de ${B("R$ " + f0(c) + " mi")} e EBITDA de ${B("R$ " + f0(e) + " mi")}. Qual a alavancagem (dívida líquida/EBITDA)?`, r: dl / e, u: "x", d: 2, tol: 0.06,
        p: [`Dívida líquida = ${f0(d)} − ${f0(c)} = ${f0(dl)}`, `Dívida líquida ÷ EBITDA = ${f0(dl)} ÷ ${f0(e)} = ${f2(dl / e)}x`], why: "É o número que aparece em todo covenant e em toda conversa de crédito." }; } },
  { id: "cob", w: 4, nome: "Cobertura de juros", gen() {
      const e = R(100, 800, 10), d = Math.round(e * R(1.5, 4, 0.1) / 10) * 10, r = R(10, 18, 0.5), j = d * r / 100;
      return { q: `EBITDA de ${B("R$ " + f0(e) + " mi")} e dívida de ${B("R$ " + f0(d) + " mi")} a ${B(pc(r))} ao ano. Qual a cobertura de juros (EBITDA/juros)?`, r: e / j, u: "x", d: 2, tol: 0.06,
        p: [`Juros = ${f0(d)} × ${pc(r)} = ${f1(j)}`, `Cobertura = ${f0(e)} ÷ ${f1(j)} = ${f2(e / j)}x`], why: "Com juro alto, a cobertura costuma apertar antes da alavancagem." }; } },
  { id: "ponte", w: 5, nome: "Ponte equity → EV", gen() {
      const pr = R(8, 60, 0.5), n = R(100, 900, 10), d = R(200, 3000, 50), c = R(50, 900, 10), m = pick([0, 0, R(20, 200, 10)]), mc = pr * n, ev = mc + d - c + m;
      return { q: `Ação a ${B("R$ " + f2(pr))}, ${B(f0(n) + " milhões")} de ações, dívida de ${B("R$ " + f0(d) + " mi")}, caixa de ${B("R$ " + f0(c) + " mi")}${m ? ` e minoritários de ${B("R$ " + f0(m) + " mi")}` : ""}. Qual o EV, em R$ mi?`, r: ev, u: "R$ mi", d: 0, tol: Math.max(1, ev * 0.005),
        p: [`Valor de mercado = ${f2(pr)} × ${f0(n)} = ${f0(mc)}`, `EV = valor de mercado + dívida − caixa${m ? " + minoritários" : ""} = ${f0(mc)} + ${f0(d)} − ${f0(c)}${m ? " + " + f0(m) : ""} = ${f0(ev)}`], why: "EV é o valor do negócio para todos os financiadores; equity é só a parte do acionista." }; } },
  { id: "acao", w: 6, nome: "Valor por ação a partir do EV", gen() {
      const ev = R(2000, 20000, 100), d = R(300, 6000, 100), c = R(100, 2000, 50), n = R(200, 1500, 10), eq = ev - d + c;
      return { q: `Seu DCF deu EV de ${B("R$ " + f0(ev) + " mi")}. A empresa tem dívida de ${B("R$ " + f0(d) + " mi")}, caixa de ${B("R$ " + f0(c) + " mi")} e ${B(f0(n) + " milhões")} de ações. Quanto vale cada ação, em R$?`, r: eq / n, u: "R$", d: 2, tol: Math.max(0.02, eq / n * 0.01),
        p: [`Equity = EV − dívida + caixa = ${f0(ev)} − ${f0(d)} + ${f0(c)} = ${f0(eq)}`, `Por ação = ${f0(eq)} ÷ ${f0(n)} = R$ ${f2(eq / n)}`], why: "O DCF de FCFF dá o EV; para chegar ao preço, você desce pela ponte." }; } },
  { id: "fcff", w: 6, nome: "Fluxo de caixa livre da firma (FCFF)", gen() {
      const ebit = R(100, 900, 10), t = 34, da = R(20, 200, 5), cx = R(40, 300, 5), nwc = R(-30, 60, 5), v = ebit * (1 - t / 100) + da - cx - nwc;
      return { q: `EBIT de ${B("R$ " + f0(ebit) + " mi")}, alíquota de ${B(t + "%")}, depreciação de ${B("R$ " + f0(da) + " mi")}, capex de ${B("R$ " + f0(cx) + " mi")} e ${nwc >= 0 ? "aumento" : "redução"} do capital de giro de ${B("R$ " + f0(Math.abs(nwc)) + " mi")}. Qual o FCFF, em R$ mi?`, r: v, u: "R$ mi", d: 1, tol: Math.max(0.6, Math.abs(v) * 0.01),
        p: [`NOPAT = ${f0(ebit)} × (1 − ${t}%) = ${f1(ebit * 0.66)}`, `FCFF = NOPAT + depreciação − capex − variação do giro`, `= ${f1(ebit * 0.66)} + ${f0(da)} − ${f0(cx)} ${nwc >= 0 ? "− " + f0(nwc) : "+ " + f0(-nwc)} = ${f1(v)}`], why: "Aumento de giro consome caixa; redução libera. É onde mais se erra o sinal." }; } },
  { id: "wacc", w: 7, nome: "WACC", gen() {
      const we = R(40, 85, 5), ke = R(13, 22, 0.5), kd = R(10, 17, 0.5), t = 34, v = we / 100 * ke + (1 - we / 100) * kd * (1 - t / 100);
      return { q: `Estrutura de ${B(we + "% equity")} e ${B((100 - we) + "% dívida")}. Custo do equity de ${B(pc(ke))}, custo da dívida de ${B(pc(kd))} antes do IR e alíquota de ${B(t + "%")}. Qual o WACC?`, r: v, u: "%", d: 1, tol: 0.15,
        p: [`Dívida depois do IR = ${pc(kd)} × (1 − ${t}%) = ${pc(kd * 0.66, 2)}`, `WACC = ${we}% × ${pc(ke)} + ${100 - we}% × ${pc(kd * 0.66, 2)} = ${pc(v, 2)}`], why: "O benefício fiscal dos juros é o motivo de a dívida entrar no WACC depois do IR." }; } },
  { id: "gordon", w: 7, nome: "Valor terminal (Gordon)", gen() {
      const fcf = R(50, 600, 10), g = R(3, 6, 0.5), wacc = R(10, 15, 0.5), tv = fcf * (1 + g / 100) / ((wacc - g) / 100);
      return { q: `FCFF do último ano projetado de ${B("R$ " + f0(fcf) + " mi")}, crescimento na perpetuidade de ${B(pc(g))} e WACC de ${B(pc(wacc))}. Qual o valor terminal, em R$ mi (no último ano projetado)?`, r: tv, u: "R$ mi", d: 0, tol: Math.max(2, tv * 0.01),
        p: [`Fluxo do ano seguinte = ${f0(fcf)} × (1 + ${pc(g)}) = ${f1(fcf * (1 + g / 100))}`, `Valor terminal = ${f1(fcf * (1 + g / 100))} ÷ (${pc(wacc)} − ${pc(g)}) = ${f0(tv)}`], why: "O valor terminal costuma ser mais da metade do EV: pequenas mudanças em g e no WACC mexem muito." }; } },
  { id: "vp", w: 7, nome: "Valor presente", gen() {
      const vf = R(100, 2000, 50), r = R(8, 18, 1), n = R(2, 6, 1), v = vf / Math.pow(1 + r / 100, n);
      return { q: `Quanto vale hoje ${B("R$ " + f0(vf) + " mi")} recebidos daqui a ${B(n + " anos")}, descontados a ${B(pc(r, 0))} ao ano?`, r: v, u: "R$ mi", d: 1, tol: Math.max(0.6, v * 0.01),
        p: [`Fator = (1 + ${pc(r, 0)})^${n} = ${num(Math.pow(1 + r / 100, n), 4)}`, `Valor presente = ${f0(vf)} ÷ ${num(Math.pow(1 + r / 100, n), 4)} = ${f1(v)}`], why: "Todo valuation e todo preço de título é isso, repetido." }; } },
  { id: "ytm", w: 10, nome: "Yield aproximado de um título", gen() {
      const c = R(8, 16, 0.5), pr = R(88, 104, 0.5), n = R(3, 8, 1), y = (c + (100 - pr) / n) / ((100 + pr) / 2) * 100;
      return { q: `Título com cupom de ${B(pc(c))} ao ano, ${B(n + " anos")} até o vencimento, negociado a ${B(f1(pr) + "% do valor de face")}. Qual o yield aproximado?`, r: y, u: "%", d: 1, tol: 0.2,
        p: [`Aproximação: (cupom + (100 − preço) ÷ anos) ÷ média entre 100 e o preço`, `= (${f1(c)} + ${f1(100 - pr)} ÷ ${n}) ÷ ${f2((100 + pr) / 2)} = ${pc(y, 2)}`], why: "Abaixo do par, o yield passa do cupom; acima do par, fica abaixo." }; } },
  { id: "folga", w: 9, nome: "Folga do covenant", gen() {
      const e = R(100, 700, 10), cov = pick([3, 3.5, 4]), dl = Math.round(e * R(1.2, cov - 0.4, 0.1) / 10) * 10, min = dl / cov, q = (1 - min / e) * 100;
      return { q: `Dívida líquida de ${B("R$ " + f0(dl) + " mi")}, EBITDA de ${B("R$ " + f0(e) + " mi")} e covenant de dívida líquida/EBITDA de no máximo ${B(f1(cov) + "x")}. Quanto o EBITDA pode cair até quebrar o covenant?`, r: q, u: "%", d: 1, tol: 0.25,
        p: [`EBITDA mínimo = ${f0(dl)} ÷ ${f1(cov)} = ${f1(min)}`, `Queda máxima = 1 − ${f1(min)} ÷ ${f0(e)} = ${pc(q)}`], why: "É a primeira conta do analista ao olhar um covenant: quanta folga existe." }; } },
  { id: "moic", w: 13, nome: "MOIC e TIR", gen() {
      const e0 = R(200, 1500, 50), m = pick([1.5, 2, 2.5, 3, 3.5]), n = pick([3, 4, 5]), e1 = e0 * m, tir = (Math.pow(m, 1 / n) - 1) * 100, perguntaTir = Math.random() < 0.6;
      return perguntaTir
        ? { q: `O fundo pôs ${B("R$ " + f0(e0) + " mi")} de equity e vendeu por ${B("R$ " + f0(e1) + " mi")} depois de ${B(n + " anos")}, sem dividendos no meio. Qual a TIR aproximada?`, r: tir, u: "%", d: 1, tol: 0.6,
            p: [`MOIC = ${f0(e1)} ÷ ${f0(e0)} = ${f1(m)}x`, `TIR = ${f1(m)}^(1/${n}) − 1 = ${pc(tir)}`, `Atalhos: 2x em 3 anos ≈ 26%, 2x em 5 anos ≈ 15%, 3x em 5 anos ≈ 25%`], why: "Em entrevista de PE, dá para estimar a TIR de cabeça com esses atalhos." }
        : { q: `Entrada com ${B("R$ " + f0(e0) + " mi")} de equity e saída com ${B("R$ " + f0(e1) + " mi")}. Qual o MOIC?`, r: m, u: "x", d: 1, tol: 0.06, p: [`MOIC = ${f0(e1)} ÷ ${f0(e0)} = ${f1(m)}x`], why: "MOIC não enxerga o tempo; por isso sempre vem junto com a TIR." }; } },
  { id: "lbo", w: 14, nome: "Paper LBO", gen() {
      const e0 = R(80, 300, 10), mult = R(6, 10, 0.5), lev = R(3, 5, 0.5), g = R(3, 10, 1), n = 5, e5 = e0 * Math.pow(1 + g / 100, n), d0 = e0 * lev, pago = R(0.2, 0.6, 0.1), d5 = d0 * (1 - pago), ev0 = e0 * mult, ev5 = e5 * mult, eq0 = ev0 - d0, eq5 = ev5 - d5, moic = eq5 / eq0;
      return { q: `Compra por ${B(f1(mult) + "x")} um EBITDA de ${B("R$ " + f0(e0) + " mi")}, com dívida de ${B(f1(lev) + "x")} o EBITDA. O EBITDA cresce ${B(pc(g, 0))} ao ano por 5 anos, ${B(f0(pago * 100) + "%")} da dívida é paga e a saída é pelo mesmo múltiplo. Qual o MOIC?`, r: moic, u: "x", d: 2, tol: 0.06,
        p: [`Entrada: EV = ${f0(ev0)}, dívida = ${f0(d0)}, equity = ${f0(eq0)}`, `EBITDA no ano 5 = ${f0(e0)} × (1 + ${pc(g, 0)})^5 = ${f1(e5)}`, `Saída: EV = ${f1(ev5)}, dívida = ${f1(d5)}, equity = ${f1(eq5)}`, `MOIC = ${f1(eq5)} ÷ ${f0(eq0)} = ${f2(moic)}x`], why: "Os três motores do retorno: crescer o EBITDA, pagar dívida e (quando dá) vender por múltiplo maior." }; } },
  { id: "acrecao", w: 15, nome: "Accretion/dilution em ações", gen() {
      const plc = R(10, 25, 1), pla = R(8, 30, 1), ya = 100 / pla, ka = 100 / plc;
      return { q: `O comprador negocia a ${B(f0(plc) + "x")} lucro e paga ${B(f0(pla) + "x")} o lucro do alvo, tudo em ações novas. Qual o rendimento do lucro do alvo pelo preço pago (lucro ÷ preço)?`, r: ya, u: "%", d: 1, tol: 0.15,
        p: [`Rendimento do alvo = 1 ÷ ${f0(pla)} = ${pc(ya)}`, `Custo das ações do comprador = 1 ÷ ${f0(plc)} = ${pc(ka)}`, ya > ka ? `${pc(ya)} > ${pc(ka)}: a compra aumenta o LPA (accretive)` : ya < ka ? `${pc(ya)} < ${pc(ka)}: a compra reduz o LPA (dilutive)` : `Iguais: o LPA não muda`], why: "Regra de bolso: comprar com ações de P/L maior do que o P/L pago tende a ser accretive." }; } },
  { id: "allin", w: 17, nome: "Retorno all-in de um empréstimo", gen() {
      const b = R(10, 15, 0.25), s = R(2.5, 6.5, 0.25), o = R(1, 3, 0.5), n = pick([3, 4, 5]), v = b + s + o / n;
      return { q: `Empréstimo a ${B("CDI + " + pc(s, 2))} com CDI de ${B(pc(b, 2))}, OID de ${B(pc(o))} e vida esperada de ${B(n + " anos")}. Qual o retorno all-in aproximado, ao ano?`, r: v, u: "%", d: 2, tol: 0.06,
        p: [`OID ao ano = ${pc(o)} ÷ ${n} = ${pc(o / n, 2)}`, `All-in = ${pc(b, 2)} + ${pc(s, 2)} + ${pc(o / n, 2)} = ${pc(v, 2)}`], why: "É assim que o credor compara empréstimos com taxas e descontos diferentes." }; } },
  { id: "perda", w: 17, nome: "Retorno depois da perda esperada", gen() {
      const y = R(14, 20, 0.5), pd = R(1, 6, 0.5), lgd = pick([30, 40, 50, 60]), el = pd * lgd / 100, v = y - el;
      return { q: `Empréstimo com retorno all-in de ${B(pc(y))}, probabilidade de default de ${B(pc(pd))} ao ano e perda dado o default de ${B(lgd + "%")}. Qual o retorno depois da perda esperada?`, r: v, u: "%", d: 2, tol: 0.06,
        p: [`Perda esperada = ${pc(pd)} × ${lgd}% = ${pc(el, 2)}`, `Retorno líquido = ${pc(y)} − ${pc(el, 2)} = ${pc(v, 2)}`], why: "O retorno que importa para o fundo é depois das perdas, não o cupom." }; } },
  { id: "capdiv", w: 18, nome: "Capacidade de dívida", gen() {
      const e = R(100, 600, 10), lev = R(2.5, 4.5, 0.5), cov = pick([1.5, 2, 2.5]), r = R(12, 18, 1), dl = e * lev, dc = e / (cov * r / 100), v = Math.min(dl, dc);
      return { q: `EBITDA de ${B("R$ " + f0(e) + " mi")}. O credor aceita no máximo ${B(f1(lev) + "x")} dívida/EBITDA e exige cobertura de juros de pelo menos ${B(f1(cov) + "x")}, com juros de ${B(pc(r, 0))}. Qual a dívida máxima, em R$ mi?`, r: v, u: "R$ mi", d: 0, tol: Math.max(2, v * 0.01),
        p: [`Pela alavancagem: ${f0(e)} × ${f1(lev)} = ${f0(dl)}`, `Pela cobertura: ${f0(e)} ÷ (${f1(cov)} × ${pc(r, 0)}) = ${f0(dc)}`, `Vale o menor: ${f0(v)} (trava ${dc < dl ? "a cobertura" : "a alavancagem"})`], why: "LevFin e acquisition finance sempre testam os dois limites." }; } },
  { id: "icsd", w: 18, nome: "Dívida de um projeto pelo ICSD", gen() {
      const cf = R(40, 300, 5), ic = pick([1.2, 1.25, 1.3, 1.35, 1.4]), r = pick([10, 11, 12]), n = pick([10, 12, 15]), fat = (1 - Math.pow(1 + r / 100, -n)) / (r / 100), ds = cf / ic, v = ds * fat;
      return { q: `Projeto com caixa para a dívida (CFADS) de ${B("R$ " + f0(cf) + " mi")} por ano, ICSD mínimo de ${B(f2(ic) + "x")}, ${B(n + " anos")} de prazo e juros de ${B(pc(r, 0))}. O fator de anuidade é ${B(num(fat, 3))}. Qual a dívida máxima, em R$ mi?`, r: v, u: "R$ mi", d: 0, tol: Math.max(2, v * 0.01),
        p: [`Serviço máximo por ano = ${f0(cf)} ÷ ${f2(ic)} = ${f1(ds)}`, `Dívida = ${f1(ds)} × ${num(fat, 3)} = ${f0(v)}`], why: "Em project finance a dívida sai do caixa do projeto, não do EBITDA da empresa." }; } },
  { id: "tranche", w: 19, nome: "Perda nas cotas de um FIDC", gen() {
      const sub = R(10, 25, 5), mez = R(5, 15, 5), sen = 100 - sub - mez, p = R(5, 45, 1), pede = Math.random() < 0.5;
      const lsub = Math.min(sub, p), lmez = Math.min(mez, p - lsub), lsen = Math.max(0, p - sub - mez);
      return pede
        ? { q: `FIDC de ${B("R$ 100 mi")}: sênior ${B(sen)}, mezanino ${B(mez)} e subordinada ${B(sub)}. A carteira perde ${B(p + "%")}. Quanto a cota sênior perde, em R$ mi?`, r: lsen, u: "R$ mi", d: 0, tol: 0.3,
            p: [`Perda total = ${p}`, `Subordinada absorve ${f0(lsub)}, mezanino absorve ${f0(lmez)}`, `Sênior perde ${f0(lsen)}`], why: "As perdas sobem de baixo para cima; a sênior só perde depois de tudo abaixo dela." }
        : { q: `FIDC de ${B("R$ 100 mi")}: sênior ${B(sen)}, mezanino ${B(mez)} e subordinada ${B(sub)}. Qual a perda máxima da carteira, em %, sem a sênior perder nada?`, r: sub + mez, u: "%", d: 0, tol: 0.3,
            p: [`Abaixo da sênior: mezanino + subordinada = ${mez} + ${sub} = ${sub + mez}`, `É a subordinação da sênior: ${sub + mez}% da carteira`], why: "O índice de subordinação mede exatamente esse colchão." }; } },
  /* ---------- Nível S&P (w: 0): liberados desde já, filtro próprio ---------- */
  { id: "spffo", w: 0, sp: true, nome: "FFO/dívida (S&P)", gen() {
      const e = R(300, 2000, 50), j = Math.round(e * R(0.15, 0.35, 0.01) / 5) * 5, t = Math.round(e * R(0.03, 0.1, 0.01) / 5) * 5, ffo = e - j - t, alvo = pick([9, 16, 25, 37, 52, 70]), d = Math.round(ffo / (alvo / 100) / 10) * 10, v = ffo / d * 100;
      return { q: `EBITDA de ${B("R$ " + f0(e) + " mi")}, juros líquidos pagos de ${B("R$ " + f0(j) + " mi")}, impostos pagos de ${B("R$ " + f0(t) + " mi")} e dívida ajustada de ${B("R$ " + f0(d) + " mi")}. Qual o FFO/dívida?`, r: v, u: "%", d: 1, tol: 0.3,
        p: [`FFO = EBITDA − juros pagos − impostos pagos = ${f0(e)} − ${f0(j)} − ${f0(t)} = ${f0(ffo)}`, `FFO/dívida = ${f0(ffo)} ÷ ${f0(d)} = ${pc(v)}`, `Na volatilidade padrão: ${faixaFFO(v)}`], why: "É um dos dois índices centrais do risco financeiro na S&P. Com juro alto, o FFO encolhe antes do EBITDA." }; } },
  { id: "spaj", w: 0, sp: true, nome: "Dívida ajustada/EBITDA (S&P)", gen() {
      const df = R(600, 4000, 50), l = R(50, 800, 10), pe = pick([0, 0, R(20, 150, 10)]), c = Math.min(R(100, 900, 10), Math.round((df + l) * 0.4 / 10) * 10), aj = df + l + pe - c, e = Math.max(25, Math.round(aj / pick([1.2, 1.8, 2.5, 3.4, 4.4, 5.8]) / 5) * 5), v = aj / e;
      return { q: `Dívida financeira de ${B("R$ " + f0(df) + " mi")}, arrendamentos de ${B("R$ " + f0(l) + " mi")}${pe ? `, déficit do plano de pensão de ${B("R$ " + f0(pe) + " mi")}` : ""}, caixa disponível de ${B("R$ " + f0(c) + " mi")} e EBITDA de ${B("R$ " + f0(e) + " mi")}. Qual a dívida ajustada/EBITDA?`, r: v, u: "x", d: 2, tol: 0.05,
        p: [`Dívida ajustada = ${f0(df)} + ${f0(l)}${pe ? ` + ${f0(pe)}` : ""} − ${f0(c)} = ${f0(aj)}`, `÷ EBITDA ${f0(e)} = ${f2(v)}x`, `Na volatilidade padrão: ${faixaDiv(v)}`], why: "A S&P soma à dívida o que funciona como dívida (arrendamentos, pensão) e desconta o caixa disponível." }; } },
  { id: "spfrp", w: 0, sp: true, nome: "Nível de risco financeiro (S&P)", gen() {
      const k = Math.floor(Math.random() * 6), cf = [70, 52, 37, 25, 16, 8][k], rf = [8, 5, 5, 3, 3, 3][k], cd = [1.0, 1.75, 2.5, 3.5, 4.5, 6.0][k], rd = [0.3, 0.15, 0.3, 0.3, 0.3, 0.8][k];
      const f = R(cf - rf, cf + rf, 1), d = R(cd - rd, cd + rd, 0.1), nomes = ["mínimo", "modesto", "intermediário", "significativo", "agressivo", "muito alavancado"];
      return { q: `FFO/dívida de ${B(pc(f, 0))} e dívida/EBITDA de ${B(f1(d) + "x")}, num setor de volatilidade padrão. Em qual nível de risco financeiro a empresa cai, de 1 (mínimo) a 6 (muito alavancado)?`, r: k + 1, u: "nível", d: 0, tol: 0,
        p: [`FFO/dívida de ${pc(f, 0)}: ${faixaFFO(f)}`, `Dívida/EBITDA de ${f1(d)}x: ${faixaDiv(d)}`, `Nível ${k + 1}, ${nomes[k]}`], why: "Com o risco de negócio, esse nível define a âncora na matriz." }; } },
  { id: "sprec", w: 0, sp: true, nome: "Degraus pela recuperação (S&P)", gen() {
      const escala = ["CCC", "CCC+", "B−", "B", "B+", "BB−", "BB", "BB+", "BBB−", "BBB"], icr = pick(["B−", "B", "B+", "BB−", "BB"]);
      const tab = [["1+", 100, 100, 3], ["1", 90, 99, 2], ["2", 70, 89, 1], ["3", 50, 69, 0], ["4", 30, 49, 0], ["5", 10, 29, -1], ["6", 0, 9, -2]], [nota, a, b, dg] = pick(tab), rec = R(a, b, 1), novo = escala[escala.indexOf(icr) + dg];
      return { q: `Emissor com rating ${B(icr)}. A debênture tem recuperação estimada de ${B(rec + "%")} num default. Quantos degraus ela fica acima (+) ou abaixo (−) do emissor? Ex.: 1, 0 ou -1.`, r: dg, u: "degraus", d: 0, tol: 0,
        p: [`Recuperação de ${rec}% é nota ${nota} (${a === b ? "100%" : `${a}% a ${b + 1 > 100 ? 100 : b + 1}%`})`, `Nota ${nota}: ${dg > 0 ? "+" + dg : dg === 0 ? "zero" : "−" + (-dg)} ${Math.abs(dg) === 1 ? "degrau" : "degraus"}`, `Rating da debênture: ${novo}`], why: "Quanto mais o credor recupera num default, mais a emissão sobe em relação ao emissor." }; } },
  { id: "spliq", w: 0, sp: true, nome: "Liquidez: fontes/usos (S&P)", gen() {
      const ve = R(200, 1200, 50), cp = R(150, 800, 10), dv = R(0, 200, 10), cg = R(0, 150, 10), us = ve + cp + dv + cg, alvo = us * pick([0.9, 1.1, 1.35, 1.7, 2.3]), cx = Math.round(alvo * R(0.2, 0.45, 0.05) / 10) * 10, li = pick([0, Math.round(alvo * R(0.1, 0.25, 0.05) / 10) * 10]), ffo = Math.max(10, Math.round((alvo - cx - li) / 10) * 10), fo = cx + ffo + li, v = fo / us;
      return { q: `Para os próximos 12 meses: caixa de ${B("R$ " + f0(cx) + " mi")}, FFO esperado de ${B("R$ " + f0(ffo) + " mi")}${li ? ` e linhas comprometidas não sacadas de ${B("R$ " + f0(li) + " mi")}` : ""}; vencimentos de dívida de ${B("R$ " + f0(ve) + " mi")}, capex de ${B("R$ " + f0(cp) + " mi")}, dividendos de ${B("R$ " + f0(dv) + " mi")} e capital de giro de ${B("R$ " + f0(cg) + " mi")}. Quanto dá fontes/usos?`, r: v, u: "x", d: 2, tol: 0.03,
        p: [`Fontes = ${f0(cx)} + ${f0(ffo)}${li ? ` + ${f0(li)}` : ""} = ${f0(fo)}`, `Usos = ${f0(ve)} + ${f0(cp)} + ${f0(dv)} + ${f0(cg)} = ${f0(us)}`, `Fontes/usos = ${f2(v)}x: ${v >= 2 ? "na faixa de excepcional (2x ou mais), sujeita aos outros testes" : v >= 1.5 ? "na faixa de forte (1,5x ou mais)" : v >= 1.2 ? "adequada (1,2x ou mais)" : v >= 1 ? "abaixo de adequada: o SACP fica limitado a bb+" : "usos maiores que as fontes: tende a fraca, com SACP limitado a b−"}`], why: "Liquidez abaixo de adequada põe teto no rating, por melhor que seja o resto." }; } },
  { id: "spsf", w: 0, sp: true, nome: "FIDC: cobertura da perda (S&P)", gen() {
      const pe = R(2, 8, 0.5), sb = R(10, 40, 1), v = sb / pe;
      return { q: `A carteira de um FIDC tem perda esperada de ${B(pc(pe))} no cenário-base, e a cota sênior tem ${B(sb + "%")} de subordinação abaixo dela. Quantas vezes a subordinação cobre a perda esperada?`, r: v, u: "x", d: 1, tol: 0.06,
        p: [`Cobertura = subordinação ÷ perda esperada = ${sb} ÷ ${f1(pe)}`, `= ${f1(v)} vezes`], why: "Quanto mais vezes o colchão cobre a perda do cenário-base, maior o estresse que a cota aguenta, e maior o rating. Os múltiplos exigidos por nota dependem do tipo de ativo e do critério." }; } }
];
export const TIPOS = T.map(t => ({ id: t.id, w: t.w, nome: t.nome, sp: !!t.sp }));

/* lê números no jeito brasileiro ou americano: 1.234,5 / 1234.5 / 18,5% / R$ 300 */
function leituras(s) {
  let t = String(s || "").trim().replace(/[−–]/g, "-").replace(/r\$|x|%|mi|dias|anos|degraus|degrau|n[ií]vel|\s/gi, "");
  if (!t) return [];
  if (t.includes(",")) return [Number(t.replace(/\./g, "").replace(",", "."))];
  /* "3.825" pode ser 3,825 (ponto decimal) ou 3825 (ponto de milhar): vale a leitura que fizer sentido */
  if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) return [Number(t.replace(/\./g, "")), Number(t)];
  return [Number(t)];
}
export const lerNumero = s => { const l = leituras(s); return l.length ? l[0] : NaN; };
export const confere = (s, prob) => leituras(s).some(v => Number.isFinite(v) && Math.abs(v - prob.r) <= prob.tol + 1e-9);
export const gerar = id => { const t = T.find(x => x.id === id); return t ? Object.assign({ tipo: id, nome: t.nome, w: t.w, sp: !!t.sp }, t.gen()) : null; };

let ctx = null, root = null, filtro = "atual", fixo = "", prob = null, estado = "pergunta", seq = 0, sessao = { n: 0, ok: 0 };
const fmtR = p => (p.u === "R$" ? "R$ " + num(p.r, p.d) : p.u === "degraus" ? (p.r > 0 ? "+" : "") + num(p.r, 0) + (Math.abs(p.r) === 1 ? " degrau" : " degraus") : p.u === "nível" ? "nível " + num(p.r, 0) : num(p.r, p.d) + (p.u === "%" ? "%" : p.u === "x" ? "x" : " " + p.u));

function elegiveis() {
  const cw = ctx.cw();
  return T.filter(t => filtro === "tudo" ? true : filtro === "sp" ? t.sp : filtro === "credito" ? t.sp || (t.w >= 9 && t.w <= 12) || t.w >= 17 || ["alav", "cob"].includes(t.id) : !t.sp && t.w <= cw);
}
function sortear() {
  const S = ctx.getS(), st = S.contas || {}, ts = fixo ? T.filter(t => t.id === fixo) : elegiveis();
  if (!ts.length) return null;
  const pesos = ts.map(t => { const h = (st[t.id] && st[t.id].h) || ""; const n = h.length, erros = (h.match(/0/g) || []).length; return (n ? 1 + 4 * erros / n : 3) * (prob && prob.tipo === t.id && ts.length > 1 ? 0.3 : 1); });
  let x = Math.random() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ts.length; i++) { x -= pesos[i]; if (x <= 0) return gerar(ts[i].id); }
  return gerar(ts[ts.length - 1].id);
}
function registrar(ok) {
  const S = ctx.getS(); S.contas = S.contas || {};
  const st = S.contas[prob.tipo] = S.contas[prob.tipo] || { n: 0, ok: 0, h: "" };
  st.n++; if (ok) st.ok++; st.h = (st.h + (ok ? "1" : "0")).slice(-10); st.d = today();
  sessao.n++; if (ok) sessao.ok++; seq = ok ? seq + 1 : 0;
  ctx.logAct(1); ctx.save();
}

export function montarContas(el, c) { root = el; ctx = c; prob = sortear(); estado = "pergunta"; desenhar(); }
export function novoProblema(tipo) { fixo = tipo || ""; prob = sortear(); estado = "pergunta"; desenhar(); }
/* abre o treino já num filtro (o Nível S&P usa "sp") */
export function filtrarContas(f) { filtro = f; fixo = ""; prob = sortear(); estado = "pergunta"; if (root) desenhar(); }
const rotT = t => t.sp ? "Nível S&P" : "semana " + t.w;

function desenhar() {
  const S = ctx.getS(), st = S.contas || {}, opcoes = elegiveis();
  const seg = [["atual", "Até a semana atual"], ["credito", "Só crédito"], ["sp", "Nível S&P"], ["tudo", "Tudo"]];
  let h = `<div class="ct-top"><div class="scopes" role="group" aria-label="Quais contas">${seg.map(([k, l]) => `<button class="btn" data-f="${k}" aria-pressed="${filtro === k}">${l}</button>`).join("")}</div>
   <label class="ct-sel">Tipo <select id="ctTipo"><option value="">Misturado, puxando o que você erra</option>${opcoes.map(t => `<option value="${t.id}" ${fixo === t.id ? "selected" : ""}>${esc(t.nome)} (${rotT(t)})</option>`).join("")}</select></label></div>`;
  if (!prob) h += `<p>Nenhum tipo liberado nesse filtro ainda.</p>`;
  else {
    h += `<div class="ct-card"><div class="ctag"><span>${esc(prob.nome)}, ${rotT(prob)}</span><span>${sessao.n ? `${sessao.ok} de ${sessao.n} nesta sessão${seq > 1 ? `, ${seq} seguidas` : ""}` : "valendo"}</span></div>
     <p class="ct-q">${prob.q}</p>
     <form class="ct-f" id="ctForm" autocomplete="off"><input id="ctIn" inputmode="decimal" aria-label="Sua resposta" placeholder="Sua resposta" ${estado !== "pergunta" ? "disabled" : ""}><span class="ct-u">${esc(prob.u)}</span>
     ${estado === "pergunta" ? `<button class="btn pri">Conferir</button><button class="btn" type="button" id="ctVer">Não sei: ver resolução</button>` : `<button class="btn pri" type="button" id="ctProx">Próximo</button>`}</form>
     <div id="ctRes">${estado === "pergunta" ? "" : resolucao()}</div></div>`;
  }
  const tipos = T.filter(t => st[t.id] && st[t.id].n);
  if (tipos.length) h += `<div class="ct-st"><p class="lbl">Seu aproveitamento por tipo (últimas 10)</p>${tipos.map(t => { const x = st[t.id], hh = x.h || "", a = hh.length ? Math.round((hh.match(/1/g) || []).length / hh.length * 100) : 0; return `<div class="br"><span>${esc(t.nome)}</span><div class="bar"><i style="width:${a}%"></i></div><b>${a}%</b></div>`; }).join("")}</div>`;
  root.innerHTML = h;
  root.querySelectorAll("button[data-f]").forEach(b => b.onclick = () => { filtro = b.dataset.f; fixo = ""; prob = sortear(); estado = "pergunta"; desenhar(); });
  const sel = root.querySelector("#ctTipo"); if (sel) sel.onchange = () => novoProblema(sel.value);
  const f = root.querySelector("#ctForm"); if (!f) return;
  const inp = root.querySelector("#ctIn");
  f.onsubmit = e => { e.preventDefault(); if (estado !== "pergunta") return; const v = inp.value.trim(); if (!v) { inp.focus(); return; } const ok = confere(v, prob); registrar(ok); estado = ok ? "certo" : "errado"; prob.resp = v; desenhar(); const p = root.querySelector("#ctProx"); if (p) p.focus(); };
  const ver = root.querySelector("#ctVer"); if (ver) ver.onclick = () => { registrar(false); estado = "errado"; prob.resp = ""; desenhar(); const p = root.querySelector("#ctProx"); if (p) p.focus(); };
  const pr = root.querySelector("#ctProx"); if (pr) pr.onclick = () => { prob = sortear(); estado = "pergunta"; desenhar(); const i2 = root.querySelector("#ctIn"); if (i2) i2.focus({ preventScroll: true }); };
}
function resolucao() {
  const ok = estado === "certo";
  return `<div class="ct-r ${ok ? "ok" : "no"}"><p class="ct-v">${ok ? "Certo. " : prob.resp ? `Não: você respondeu ${esc(prob.resp)}. ` : ""}Resposta: <b>${esc(fmtR(prob))}</b></p>
   <ol class="ct-p">${prob.p.map(x => `<li>${x}</li>`).join("")}</ol><p class="ct-why">${esc(prob.why)}</p></div>`;
}
