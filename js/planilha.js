/* Micro Excel: uma planilha pequena com fórmulas, para ver cada conceito montado como no Excel.
   Aceita fórmulas em português ou em inglês: SOMA/SUM, MÉDIA/AVERAGE, MÍNIMO/MIN, MÁXIMO/MAX, SE/IF,
   ABS, ARRED/ROUND, POTÊNCIA/POWER, VPL/NPV, TIR/IRR; separador ; ou , ; referências com ou sem $. */
import { esc, num } from "./util.js";

/* Modelos: cada célula é [conteúdo, formato, tipo]. formato: "", "%", "x", "R$", "R$2". tipo: "lb" rótulo, "in" premissa, "out" fórmula, "nt" nota */
const L = (t) => [t, "", "lb"], I = (v, f = "") => [v, f, "in"], O = (v, f = "") => [v, f, "out"], N = (t) => [t, "", "nt"];
export const MODELOS = {
 credito: { cols: 3, rows: 16, nota: "Premissas em azul, fórmulas em preto. Clique numa célula para ver a fórmula.", c: {
  A1: L("Premissas"), A2: L("EBITDA"), B2: I("1000", "R$"), A3: L("Dívida bruta"), B3: I("3500", "R$"), A4: L("Caixa"), B4: I("800", "R$"),
  A5: L("Despesa de juros"), B5: I("420", "R$"), A6: L("Covenant: dívida líquida/EBITDA máxima"), B6: I("3,5", "x"), A7: L("Teste: queda do EBITDA"), B7: I("20%", "%"),
  A9: L("Resultados"), A10: L("Dívida líquida"), B10: O("=B3-B4", "R$"), C10: N("dívida menos caixa"),
  A11: L("Dívida líquida/EBITDA"), B11: O("=B10/B2", "x"), A12: L("Cobertura de juros"), B12: O("=B2/B5", "x"),
  A13: L("Folga até quebrar o covenant"), B13: O("=1-B10/(B6*B2)", "%"), C13: N("quanto o EBITDA pode cair"),
  A14: L("Alavancagem no teste"), B14: O("=B10/(B2*(1-B7))", "x"), A15: L("Quebra o covenant?"), B15: O('=SE(B14>B6;"sim";"não")') } },
 ev: { cols: 3, rows: 16, nota: "Repare em B13 e B14: cada múltiplo usa EV e EBITDA da mesma base. B15 mistura as bases e sai errado.", c: {
  A1: L("Premissas"), A2: L("Valor de mercado (equity value)"), B2: I("6000", "R$"), A3: L("Dívida financeira"), B3: I("3000", "R$"), A4: L("Caixa"), B4: I("1500", "R$"),
  A5: L("Passivo de arrendamento"), B5: I("4000", "R$"), A6: L("Minoritários"), B6: I("0", "R$"), A7: L("EBITDA com aluguel como custo"), B7: I("1200", "R$"), A8: L("Aluguel anual"), B8: I("500", "R$"),
  A10: L("EV sem arrendamentos"), B10: O("=B2+B3+B6-B4", "R$"), A11: L("EV com arrendamentos"), B11: O("=B10+B5", "R$"), A12: L("EBITDA depois do IFRS 16"), B12: O("=B7+B8", "R$"),
  A13: L("EV/EBITDA, base pré-IFRS 16"), B13: O("=B10/B7", "x"), A14: L("EV/EBITDA, base pós-IFRS 16"), B14: O("=B11/B12", "x"), A15: L("Misturado (errado)"), B15: O("=B10/B12", "x"), C15: N("parece barato por erro") } },
 dcf: { cols: 6, rows: 21, nota: "O $ trava a referência ao copiar a fórmula para o lado, como no Excel. B21 confere o EV com a função VPL.", c: {
  A1: L("Premissas"), A2: L("FCFF do ano 1"), B2: I("500", "R$"), A3: L("Crescimento, anos 2 a 5"), B3: I("8%", "%"), A4: L("g na perpetuidade"), B4: I("5%", "%"),
  A5: L("WACC"), B5: I("14%", "%"), A6: L("Dívida líquida"), B6: I("2000", "R$"), A7: L("Ações (milhões)"), B7: I("550"),
  A9: L("Ano"), B9: I("1"), C9: I("2"), D9: I("3"), E9: I("4"), F9: I("5"),
  A10: L("FCFF"), B10: O("=B2", "R$"), C10: O("=B10*(1+$B$3)", "R$"), D10: O("=C10*(1+$B$3)", "R$"), E10: O("=D10*(1+$B$3)", "R$"), F10: O("=E10*(1+$B$3)", "R$"),
  A11: L("Fator de desconto"), B11: O("=1/(1+$B$5)^B9"), C11: O("=1/(1+$B$5)^C9"), D11: O("=1/(1+$B$5)^D9"), E11: O("=1/(1+$B$5)^E9"), F11: O("=1/(1+$B$5)^F9"),
  A12: L("Valor presente"), B12: O("=B10*B11", "R$"), C12: O("=C10*C11", "R$"), D12: O("=D10*D11", "R$"), E12: O("=E10*E11", "R$"), F12: O("=F10*F11", "R$"),
  A14: L("Soma dos valores presentes"), B14: O("=SOMA(B12:F12)", "R$"), A15: L("Valor terminal no ano 5"), B15: O("=F10*(1+B4)/(B5-B4)", "R$"),
  A16: L("Valor presente do terminal"), B16: O("=B15*F11", "R$"), A17: L("EV"), B17: O("=B14+B16", "R$"), A18: L("Equity value"), B18: O("=B17-B6", "R$"),
  A19: L("Preço por ação"), B19: O("=B18/B7", "R$2"), A20: L("Peso do terminal no EV"), B20: O("=B16/B17", "%"), A21: L("Conferência com VPL"), B21: O("=VPL(B5;B10:F10)+B16", "R$") } },
 lbo: { cols: 7, rows: 26, nota: "A linha 19 monta o fluxo do equity para a TIR do Excel e supõe saída no ano 5. As linhas 22 a 25 abrem de onde veio o ganho.", c: {
  A1: L("Premissas"), A2: L("EBITDA na entrada"), B2: I("100", "R$"), A3: L("Múltiplo de entrada"), B3: I("10", "x"), A4: L("Dívida na compra (% do EV)"), B4: I("60%", "%"),
  A5: L("Crescimento do EBITDA ao ano"), B5: I("8,45%", "%"), A6: L("Anos até a saída"), B6: I("5"), A7: L("Múltiplo de saída"), B7: I("10", "x"), A8: L("Dívida na saída"), B8: I("300", "R$"),
  A10: L("EV na entrada"), B10: O("=B2*B3", "R$"), A11: L("Dívida na entrada"), B11: O("=B10*B4", "R$"), A12: L("Equity na entrada"), B12: O("=B10-B11", "R$"),
  A13: L("EBITDA na saída"), B13: O("=B2*(1+B5)^B6", "R$"), A14: L("EV na saída"), B14: O("=B13*B7", "R$"), A15: L("Equity na saída"), B15: O("=B14-B8", "R$"),
  A16: L("MOIC"), B16: O("=B15/B12", "x"), A17: L("TIR pela conta"), B17: O("=B16^(1/B6)-1", "%"),
  A18: L("Ano"), B18: I("0"), C18: I("1"), D18: I("2"), E18: I("3"), F18: I("4"), G18: I("5"),
  A19: L("Fluxo do equity"), B19: O("=-B12", "R$"), C19: I("0", "R$"), D19: I("0", "R$"), E19: I("0", "R$"), F19: I("0", "R$"), G19: O("=B15", "R$"),
  A20: L("TIR pela função"), B20: O("=TIR(B19:G19)", "%"),
  A22: L("Ganho por crescer o EBITDA"), B22: O("=(B13-B2)*B3", "R$"), A23: L("Ganho por pagar dívida"), B23: O("=B11-B8", "R$"), A24: L("Ganho de múltiplo"), B24: O("=(B7-B3)*B13", "R$"),
  A25: L("Soma dos ganhos"), B25: O("=SOMA(B22:B24)", "R$"), C25: O("=B15-B12", "R$"), D25: N("confere") } },
 ad: { cols: 3, rows: 17, nota: "Troque o mix de pagamento nas linhas 4 a 6 e veja o resultado virar.", c: {
  A1: L("Premissas"), A2: L("P/L do comprador"), B2: I("20", "x"), A3: L("P/L pago pelo alvo, com prêmio"), B3: I("12", "x"), A4: L("Pago em ações"), B4: I("100%", "%"),
  A5: L("Pago com dívida"), B5: I("0%", "%"), A6: L("Pago com caixa"), B6: I("0%", "%"), A7: L("Juros da dívida nova"), B7: I("15%", "%"), A8: L("Rendimento do caixa"), B8: I("13%", "%"), A9: L("IR e CS"), B9: I("34%", "%"),
  A11: L("Rendimento do lucro do alvo"), B11: O("=1/B3", "%"), A12: L("Custo das ações"), B12: O("=1/B2", "%"), A13: L("Custo da dívida depois do IR"), B13: O("=B7*(1-B9)", "%"),
  A14: L("Custo do caixa depois do IR"), B14: O("=B8*(1-B9)", "%"), A15: L("Custo médio da compra"), B15: O("=(B4*B12+B5*B13+B6*B14)/(B4+B5+B6)", "%"),
  A16: L("Resultado"), B16: O('=SE(B15<B11;"accretive";"dilutive")') } },
 emprestimo: { cols: 8, rows: 22, nota: "A linha 20 é o fluxo do credor por 100 de face: paga 100 menos o OID, recebe juros e o principal no ano igual à vida esperada (use anos inteiros, até 6). B21 é a TIR exata.", c: {
  A1: L("Premissas"), A2: L("Taxa base (CDI ou SOFR)"), B2: I("14%", "%"), A3: L("Spread"), B3: I("4%", "%"), A4: L("OID e taxas na entrada"), B4: I("2%", "%"),
  A5: L("Vida esperada (anos)"), B5: I("4"), A6: L("Probabilidade de default ao ano"), B6: I("3%", "%"), A7: L("Perda dado o default (LGD)"), B7: I("40%", "%"),
  A8: L("Alavancagem do fundo (dívida/capital)"), B8: I("1", "x"), A9: L("Custo da dívida do fundo"), B9: I("15%", "%"),
  A11: L("Resultados"), A12: L("Retorno all-in (aproximação)"), B12: O("=B2+B3+B4/B5", "%"), A13: L("Perda esperada (PD × LGD)"), B13: O("=B6*B7", "%"),
  A14: L("Retorno depois das perdas"), B14: O("=B12-B13", "%"), A15: L("Prêmio sobre a taxa base"), B15: O("=B14-B2", "%"),
  A16: L("Default anual que zera o prêmio"), B16: O("=(B3+B4/B5)/B7", "%2"), A17: L("Retorno sobre o capital do fundo"), B17: O("=B14+B8*(B14-B9)", "%"), C17: N("só melhora se B14 > B9"),
  A19: L("Ano"), B19: I("0"), C19: I("1"), D19: I("2"), E19: I("3"), F19: I("4"), G19: I("5"), H19: I("6"),
  A20: L("Fluxo do credor (por 100)"), B20: O("=-(100-B4*100)"), C20: O("=SE(C19<$B$5;($B$2+$B$3)*100;SE(C19=$B$5;($B$2+$B$3)*100+100;0))"), D20: O("=SE(D19<$B$5;($B$2+$B$3)*100;SE(D19=$B$5;($B$2+$B$3)*100+100;0))"), E20: O("=SE(E19<$B$5;($B$2+$B$3)*100;SE(E19=$B$5;($B$2+$B$3)*100+100;0))"), F20: O("=SE(F19<$B$5;($B$2+$B$3)*100;SE(F19=$B$5;($B$2+$B$3)*100+100;0))"), G20: O("=SE(G19<$B$5;($B$2+$B$3)*100;SE(G19=$B$5;($B$2+$B$3)*100+100;0))"), H20: O("=SE(H19<$B$5;($B$2+$B$3)*100;SE(H19=$B$5;($B$2+$B$3)*100+100;0))"),
  A21: L("TIR exata, antes das perdas"), B21: O("=TIR(B20:H20)", "%"), A22: L("Diferença para a aproximação"), B22: O("=B21-B12", "%"), C22: N("a aproximação ignora o desconto composto") } },
 capacidade: { cols: 7, rows: 24, nota: "Juros sobre a dívida do começo do ano. O caixa livre (EBITDA menos capex, impostos e juros) amortiza a dívida: é o cash sweep. B13 pega o menor dos dois limites.", c: {
  A1: L("Premissas"), A2: L("EBITDA atual"), B2: I("200", "R$"), A3: L("Alavancagem máxima (dívida/EBITDA)"), B3: I("3,5", "x"), A4: L("Cobertura mínima (EBITDA/juros)"), B4: I("2", "x"),
  A5: L("Juros da dívida"), B5: I("16%", "%"), A6: L("Capex e impostos (% do EBITDA)"), B6: I("30%", "%"), A7: L("Crescimento do EBITDA"), B7: I("8%", "%"),
  A8: L("Caixa livre usado para amortizar"), B8: I("100%", "%"), A9: L("Múltiplo pago (EV/EBITDA)"), B9: I("8", "x"),
  A11: L("Limite pela alavancagem"), B11: O("=B2*B3", "R$"), A12: L("Limite pela cobertura"), B12: O("=B2/(B4*B5)", "R$"), A13: L("Dívida máxima"), B13: O("=MÍNIMO(B11;B12)", "R$"),
  A14: L("Quem trava"), B14: O('=SE(B12<B11;"cobertura";"alavancagem")'), A15: L("Preço pago (EV)"), B15: O("=B2*B9", "R$"), A16: L("Equity do comprador"), B16: O("=B15-B13", "R$"), C16: O("=B16/B15", "%"),
  A18: L("Ano"), B18: I("0"), C18: I("1"), D18: I("2"), E18: I("3"), F18: I("4"), G18: I("5"),
  A19: L("EBITDA"), B19: O("=B2", "R$"), C19: O("=B19*(1+$B$7)", "R$"), D19: O("=C19*(1+$B$7)", "R$"), E19: O("=D19*(1+$B$7)", "R$"), F19: O("=E19*(1+$B$7)", "R$"), G19: O("=F19*(1+$B$7)", "R$"),
  A20: L("Juros"), C20: O("=B23*$B$5", "R$"), D20: O("=C23*$B$5", "R$"), E20: O("=D23*$B$5", "R$"), F20: O("=E23*$B$5", "R$"), G20: O("=F23*$B$5", "R$"),
  A21: L("Capex e impostos"), C21: O("=C19*$B$6", "R$"), D21: O("=D19*$B$6", "R$"), E21: O("=E19*$B$6", "R$"), F21: O("=F19*$B$6", "R$"), G21: O("=G19*$B$6", "R$"),
  A22: L("Amortização"), C22: O("=MÁXIMO(0;MÍNIMO(B23;(C19-C20-C21)*$B$8))", "R$"), D22: O("=MÁXIMO(0;MÍNIMO(C23;(D19-D20-D21)*$B$8))", "R$"), E22: O("=MÁXIMO(0;MÍNIMO(D23;(E19-E20-E21)*$B$8))", "R$"), F22: O("=MÁXIMO(0;MÍNIMO(E23;(F19-F20-F21)*$B$8))", "R$"), G22: O("=MÁXIMO(0;MÍNIMO(F23;(G19-G20-G21)*$B$8))", "R$"),
  A23: L("Dívida no fim do ano"), B23: O("=B13", "R$"), C23: O("=B23-C22", "R$"), D23: O("=C23-D22", "R$"), E23: O("=D23-E22", "R$"), F23: O("=E23-F22", "R$"), G23: O("=F23-G22", "R$"),
  A24: L("Dívida/EBITDA"), B24: O("=B23/B19", "x"), C24: O("=C23/C19", "x"), D24: O("=D23/D19", "x"), E24: O("=E23/E19", "x"), F24: O("=F23/F19", "x"), G24: O("=G23/G19", "x") } },
 icsd: { cols: 3, rows: 16, nota: "Com caixa constante, o serviço da dívida é constante. A dívida máxima é o valor presente desse serviço pelo prazo: B9 é o fator que faz essa conta.", c: {
  A1: L("Premissas"), A2: L("Caixa disponível para a dívida (CFADS) por ano"), B2: I("100", "R$"), A3: L("ICSD mínimo"), B3: I("1,3", "x"), A4: L("Juros da dívida"), B4: I("12%", "%"),
  A5: L("Prazo da dívida (anos)"), B5: I("15"), A6: L("Investimento do projeto"), B6: I("900", "R$"),
  A8: L("Serviço da dívida máximo por ano"), B8: O("=B2/B3", "R$"), A9: L("Fator de anuidade"), B9: O("=(1-1/(1+B4)^B5)/B4"), C9: N("valor presente de 1 por ano"),
  A10: L("Dívida máxima"), B10: O("=B8*B9", "R$"), C10: N("valor presente do serviço"), A11: L("Dívida/investimento"), B11: O("=B10/B6", "%"), A12: L("Equity dos acionistas"), B12: O("=B6-B10", "R$"),
  A13: L("Ano 1: juros"), B13: O("=B10*B4", "R$"), A14: L("Ano 1: amortização"), B14: O("=B8-B13", "R$"), A15: L("Ano 1: ICSD"), B15: O("=B2/(B13+B14)", "x"),
  A16: L("ICSD com caixa 10% menor"), B16: O("=B2*(1-10%)/B8", "x") } },
 tranches: { cols: 3, rows: 16, nota: "As perdas sobem de baixo para cima: primeiro o colchão, depois a subordinada, a mezanino e só então a sênior. A coluna C mostra quanto cada cota perdeu do próprio valor.", c: {
  A1: L("Premissas"), A2: L("Carteira de recebíveis"), B2: I("100", "R$"), A3: L("Cota sênior"), B3: I("70", "R$"), A4: L("Cota mezanino"), B4: I("15", "R$"),
  A5: L("Cota subordinada"), B5: I("15", "R$"), A6: L("Perda da carteira"), B6: I("20%", "%"), A7: L("Excesso de spread que absorve perdas"), B7: I("3", "R$"),
  A9: L("Perda total"), B9: O("=B2*B6", "R$"), A10: L("Colchão antes da subordinada"), B10: O("=B7+MÁXIMO(0;B2-B3-B4-B5)", "R$"), C10: N("excesso de spread e carteira acima das cotas"),
  A11: L("Perda que passa do colchão"), B11: O("=MÁXIMO(0;B9-B10)", "R$"),
  A12: L("Perda da subordinada"), B12: O("=MÍNIMO(B5;B11)", "R$"), C12: O("=SE(B5>0;B12/B5;0)", "%"),
  A13: L("Perda da mezanino"), B13: O("=MÍNIMO(B4;B11-B12)", "R$"), C13: O("=SE(B4>0;B13/B4;0)", "%"),
  A14: L("Perda da sênior"), B14: O("=MÍNIMO(B3;B11-B12-B13)", "R$"), C14: O("=SE(B3>0;B14/B3;0)", "%"),
  A15: L("Subordinação da sênior"), B15: O("=(B4+B5+MÁXIMO(0;B2-B3-B4-B5))/B2", "%"), A16: L("Perda da carteira que a sênior aguenta"), B16: O("=(B10+B4+B5)/B2", "%") } },
 livre: { cols: 8, rows: 20, nota: "Planilha livre. Comece com = para fórmulas. Funções: SOMA, MÉDIA, MÍNIMO, MÁXIMO, SE, ARRED, POTÊNCIA, VPL, TIR.", c: {
  A1: L("Teste aqui"), A2: I("100"), A3: I("250"), A4: O("=SOMA(A2:A3)") } }
};

/* ---------- motor de fórmulas ---------- */
const ERR = e => ({ err: e });
const isErr = x => x && typeof x === "object" && "err" in x;
const COL = i => String.fromCharCode(65 + i);
export function parseNum(raw) {
  let s = String(raw).trim(); if (s === "") return null;
  const pct = s.endsWith("%"); if (pct) s = s.slice(0, -1).trim();
  if (/^-?[\d.]+,\d+$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d+,\d+$/.test(s)) s = s.replace(",", ".");
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) return undefined;
  const v = parseFloat(s); return pct ? v / 100 : v;
}
function tokens(src) {
  const t = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    const m = src.slice(i).match(/^(\$?[A-Za-z]{1,2}\$?\d+)(:(\$?[A-Za-z]{1,2}\$?\d+))?/);
    if (m && !/^[A-Za-zÀ-ú]+\(/.test(src.slice(i, i + m[0].length + 1))) { t.push(m[2] ? { k: "rng", a: m[1].replace(/\$/g, "").toUpperCase(), b: m[3].replace(/\$/g, "").toUpperCase() } : { k: "ref", a: m[1].replace(/\$/g, "").toUpperCase() }); i += m[0].length; continue; }
    const f = src.slice(i).match(/^([A-Za-zÀ-úÇç.]+)\s*\(/);
    if (f) { t.push({ k: "fn", n: f[1].toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "") }); i += f[0].length; continue; }
    const n = src.slice(i).match(/^\d+([.,]\d+)?/);
    if (n) { t.push({ k: "num", v: parseFloat(n[0].replace(",", ".")) }); i += n[0].length; continue; }
    if (c === '"') { const j = src.indexOf('"', i + 1); if (j < 0) throw "#VALOR!"; t.push({ k: "str", v: src.slice(i + 1, j) }); i = j + 1; continue; }
    const two = src.slice(i, i + 2);
    if (["<=", ">=", "<>"].includes(two)) { t.push({ k: "op", v: two }); i += 2; continue; }
    if ("+-*/^%()<>=;,&".includes(c)) { t.push({ k: c === "(" || c === ")" ? c : (c === ";" || c === ",") ? "sep" : "op", v: c }); i++; continue; }
    throw "#NOME?";
  }
  return t;
}
const FN = {
  SOMA: a => a.flat().filter(x => typeof x === "number").reduce((s, x) => s + x, 0),
  MEDIA: a => { const v = a.flat().filter(x => typeof x === "number"); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : ERR("#DIV/0!"); },
  MINIMO: a => Math.min(...a.flat().filter(x => typeof x === "number")),
  MAXIMO: a => Math.max(...a.flat().filter(x => typeof x === "number")),
  ABS: a => Math.abs(a[0]), ARRED: a => { const p = Math.pow(10, a[1] || 0); return Math.round(a[0] * p) / p; },
  POTENCIA: a => Math.pow(a[0], a[1]),
  VPL: a => { const r = a[0], v = a.slice(1).flat().filter(x => typeof x === "number"); return v.reduce((s, x, i) => s + x / Math.pow(1 + r, i + 1), 0); },
  TIR: a => { const v = a.flat().filter(x => typeof x === "number"); if (!v.some(x => x > 0) || !v.some(x => x < 0)) return ERR("#NÚM!"); const f = r => v.reduce((s, x, i) => s + x / Math.pow(1 + r, i), 0); let lo = -0.99, hi = 10; if (f(lo) * f(hi) > 0) return ERR("#NÚM!"); for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; }
};
const ALIAS = { SUM: "SOMA", AVERAGE: "MEDIA", MIN: "MINIMO", MAX: "MAXIMO", ROUND: "ARRED", POWER: "POTENCIA", NPV: "VPL", IRR: "TIR", IF: "SE" };

export function criarMotor(cells) {
  const cache = new Map(), stack = new Set();
  const addr = a => { const m = a.match(/^([A-Z]+)(\d+)$/); return { c: m[1].charCodeAt(0) - 65, r: +m[2] }; };
  function valor(a) {
    if (cache.has(a)) return cache.get(a);
    if (stack.has(a)) return ERR("#CIRC!");
    const raw = (cells[a] && cells[a][0]) || ""; let v;
    if (raw === "") v = null;
    else if (raw[0] !== "=") { const n = parseNum(raw); v = n === undefined ? raw : n; }
    else { stack.add(a); try { v = avaliar(raw.slice(1)); } catch (e) { v = ERR(typeof e === "string" ? e : "#VALOR!"); } stack.delete(a); }
    cache.set(a, v); return v;
  }
  function faixa(a, b) { const p = addr(a), q = addr(b), out = []; for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) { const v = valor(COL(c) + r); if (isErr(v)) throw v.err; out.push(v); } return out; }
  function avaliar(src) {
    const t = tokens(src); let i = 0;
    const peek = () => t[i], next = () => t[i++];
    const nume = x => { if (isErr(x)) throw x.err; if (x === null) return 0; if (typeof x === "number") return x; if (typeof x === "boolean") return x ? 1 : 0; const n = parseNum(x); if (n === undefined || n === null) throw "#VALOR!"; return n; };
    function prim() {
      const k = next(); if (!k) throw "#VALOR!";
      if (k.k === "num") return k.v; if (k.k === "str") return k.v;
      if (k.k === "ref") { const v = valor(k.a); if (isErr(v)) throw v.err; return v; }
      if (k.k === "rng") return faixa(k.a, k.b);
      if (k.k === "op" && k.v === "-") return -nume(pot());
      if (k.k === "op" && k.v === "+") return nume(pot());
      if (k.k === "(") { const v = comp(); if (!peek() || next().k !== ")") throw "#VALOR!"; return v; }
      if (k.k === "fn") {
        const nome = ALIAS[k.n] || k.n, args = [];
        if (peek() && peek().k !== ")") { args.push(comp()); while (peek() && peek().k === "sep") { next(); args.push(comp()); } }
        if (!peek() || next().k !== ")") throw "#VALOR!";
        if (nome === "SE") return args[0] ? args[1] : (args.length > 2 ? args[2] : false);
        const f = FN[nome]; if (!f) throw "#NOME?";
        const ar = args.map(x => Array.isArray(x) ? x : (typeof x === "number" ? x : nume(x)));
        const r = f(ar); if (isErr(r)) throw r.err; if (typeof r === "number" && !Number.isFinite(r)) throw "#NÚM!"; return r;
      }
      throw "#VALOR!";
    }
    function post() { let v = prim(); while (peek() && peek().k === "op" && peek().v === "%") { next(); v = nume(v) / 100; } return v; }
    function pot() { let v = post(); while (peek() && peek().k === "op" && peek().v === "^") { next(); v = Math.pow(nume(v), nume(post())); } return v; }
    function mul() { let v = pot(); while (peek() && peek().k === "op" && (peek().v === "*" || peek().v === "/")) { const o = next().v, b = nume(pot()); if (o === "/" && b === 0) throw "#DIV/0!"; v = o === "*" ? nume(v) * b : nume(v) / b; } return v; }
    function add() { let v = mul(); while (peek() && peek().k === "op" && (peek().v === "+" || peek().v === "-" || peek().v === "&")) { const o = next().v, b = mul(); v = o === "&" ? String(v ?? "") + String(b ?? "") : o === "+" ? nume(v) + nume(b) : nume(v) - nume(b); } return v; }
    function comp() { let v = add(); while (peek() && peek().k === "op" && ["<", ">", "<=", ">=", "=", "<>"].includes(peek().v)) { const o = next().v, b = add(), x = typeof v === "string" ? v : nume(v), y = typeof b === "string" ? b : nume(b); v = o === "<" ? x < y : o === ">" ? x > y : o === "<=" ? x <= y : o === ">=" ? x >= y : o === "=" ? x === y : x !== y; } return v; }
    const v = comp(); if (i < t.length) throw "#VALOR!"; return v;
  }
  return { valor };
}
export function mostrar(v, f) {
  if (isErr(v)) return v.err;
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "VERDADEIRO" : "FALSO";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return "#VALOR!";
  if (f === "%") return num(v * 100, 1) + "%";
  if (f === "%2") return num(v * 100, 2) + "%";
  if (f === "x") return num(v, 2) + "x";
  if (f === "R$") return num(v, Math.abs(v) < 100 && v % 1 ? 1 : 0);
  if (f === "R$2") return "R$ " + num(v, 2);
  return Math.abs(v) >= 1000 || v % 1 === 0 ? num(v, v % 1 ? 1 : 0) : num(v, 4).replace(/0+$/, "").replace(/,$/, "");
}

/* ---------- tela ---------- */
export function montarPlanilha(el, id, salvo, aoMudar) {
  const M = MODELOS[id]; let cells = JSON.parse(JSON.stringify(salvo || M.c)), sel = "B2", verF = false;
  if (!cells[sel]) sel = "A1";
  el.innerHTML = `<div class="xl"><div class="xl-bar"><span class="xl-ad" aria-live="polite"></span><span class="xl-fx">fx</span><input class="xl-in" aria-label="Conteúdo da célula" spellcheck="false" autocomplete="off"></div>
   <div class="xl-wrap"><table class="xl-g"></table></div>
   <div class="xl-ctl"><label class="chk"><input type="checkbox" class="xl-vf"> Mostrar fórmulas</label><button class="btn" type="button" data-r>Restaurar o modelo</button></div>
   <p class="lbl">${esc(M.nota)} Fórmulas em português, com ; entre argumentos; no Excel em inglês, use SUM, NPV, IRR, IF e vírgula.</p></div>`;
  const g = el.querySelector(".xl-g"), inp = el.querySelector(".xl-in"), ad = el.querySelector(".xl-ad");
  function desenhar() {
    const mot = criarMotor(cells); let h = `<thead><tr><th></th>${Array.from({ length: M.cols }, (_, c) => `<th>${COL(c)}</th>`).join("")}</tr></thead><tbody>`;
    for (let r = 1; r <= M.rows; r++) {
      h += `<tr><th>${r}</th>`;
      for (let c = 0; c < M.cols; c++) {
        const a = COL(c) + r, cel = cells[a], raw = cel ? cel[0] : "", tipo = cel ? cel[2] : "", f = cel ? cel[1] : "";
        const txt = verF && raw.startsWith("=") ? raw : mostrar(mot.valor(a), f), isNum = !(verF && raw.startsWith("=")) && typeof mot.valor(a) === "number";
        h += `<td data-a="${a}" class="${tipo}${a === sel ? " sel" : ""}${isNum ? " n" : ""}" tabindex="-1">${esc(txt)}</td>`;
      }
      h += `</tr>`;
    }
    g.innerHTML = h + `</tbody>`;
    ad.textContent = sel; inp.value = cells[sel] ? cells[sel][0] : "";
  }
  function gravar() {
    const v = inp.value.trim(), old = cells[sel];
    if (v === (old ? old[0] : "")) return;
    if (v === "") delete cells[sel]; else cells[sel] = [v, old ? old[1] : "", old && old[2] !== "lb" && old[2] !== "nt" ? (v.startsWith("=") ? "out" : old[2] === "out" ? "in" : old[2]) : (v.startsWith("=") ? "out" : parseNum(v) === undefined ? "lb" : "in")];
    aoMudar && aoMudar(cells);
  }
  function mover(dc, dr) { const m = sel.match(/^([A-Z])(\d+)$/), c = Math.max(0, Math.min(M.cols - 1, m[1].charCodeAt(0) - 65 + dc)), r = Math.max(1, Math.min(M.rows, +m[2] + dr)); sel = COL(c) + r; }
  g.addEventListener("pointerdown", e => { const td = e.target.closest("td[data-a]"); if (!td) return; e.preventDefault(); gravar(); sel = td.dataset.a; desenhar(); inp.focus(); inp.select(); });
  inp.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); gravar(); mover(e.key === "Tab" ? (e.shiftKey ? -1 : 1) : 0, e.key === "Enter" ? (e.shiftKey ? -1 : 1) : 0); desenhar(); inp.focus(); inp.select(); }
    else if (e.key === "Escape") { inp.value = cells[sel] ? cells[sel][0] : ""; inp.select(); }
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !inp.value.startsWith("=")) { e.preventDefault(); gravar(); mover(0, e.key === "ArrowDown" ? 1 : -1); desenhar(); inp.focus(); inp.select(); }
  });
  inp.addEventListener("blur", () => { gravar(); desenhar(); });
  el.querySelector(".xl-vf").onchange = e => { verF = e.target.checked; desenhar(); };
  el.querySelector("[data-r]").onclick = () => { cells = JSON.parse(JSON.stringify(M.c)); aoMudar && aoMudar(null); desenhar(); };
  desenhar();
}
