/* Mapa do crédito: a etapa-ponte entre a semana 16 e a 17. Como o ecossistema funciona,
   quem faz o quê, como é o dia a dia e onde as vagas aparecem. */
import { esc, fmt } from "./util.js";
import { montarExplicador, pararExplicador, MAPA_XP } from "./explicadores.js";

const FONTES = {
  anbima25: ["ANBIMA", "https://www.anbima.com.br/pt_br/noticias/ofertas-no-mercado-de-capitais-atingem-r-838-8-bilhoes-e-batem-recorde-em-2025-8A2AB2AB9BE369BE019BE74FB44F6E18-00.htm"],
  ca25: ["Capital Aberto", "https://capitalaberto.com.br/opiniao/colunistas/evandro-buccini/2025/08/mercado-de-capitais-assume-protagonismo-no-credito-as-empresas"],
  imbr: ["InfoMoney", "https://www.infomoney.com.br/?p=3229968"],
  imres: ["InfoMoney, resgates de 2026", "https://www.infomoney.com.br/?p=3292446"],
  axios: ["Axios", "https://www.axios.com/2026/08/07/private-credit-pik-distress"],
  anbimag: ["ANBIMA, gestoras", "https://www.anbima.com.br/pt_br/noticias/gestoras-de-credito-privado-lideram-crescimento-da-industria-de-fundos-8A2AB28B985DEB7601987B95199A2129-00.htm"],
  rank: ["Times Brasil", "https://timesbrasil.com.br/empresas-e-negocios/bradesco-volta-a-lideranca-em-renda-fixa-apos-quase-dez-anos/"],
  asa: ["ASA", "https://www.asa.com.br/central-de-conteudos/investimentos/fidcs-patrimonio-liquido"],
  inv: ["InvestNews", "https://investnews.com.br/investimentos/fidcs-enfrentam-aumento-da-inadimplencia-centenas-de-fundos-ja-apresentam-taxa-de-atrasos-acima-de-10/"],
  chaf: ["Chambers, acquisition finance", "https://practiceguides.chambers.com/practice-guides/acquisition-finance-2026/brazil"],
  chpc: ["Chambers, private credit", "https://practiceguides.chambers.com/practice-guides/private-credit-2026/brazil/trends-and-developments/O24434"]
};
const fonte = k => `<a href="${FONTES[k][1]}" target="_blank" rel="noopener">${esc(FONTES[k][0])}</a>`;

const FATOS = [
  ["Mercado de capitais na frente", "Em 2025, o mercado de capitais passou os bancos como maior fonte de crédito às empresas no Brasil, e as ofertas bateram recorde de R$ 838,8 bilhões, quase 90% em títulos de dívida.", ["ca25", "anbima25"]],
  ["Crédito privado não é private credit", "Aqui, crédito privado costuma ser fundo que compra debêntures de empresas grandes e títulos de banco. O private credit americano, de empréstimo negociado direto, se parece mais com os FIDCs e o crédito estruturado.", ["imbr"]],
  ["2026, o primeiro teste", "No Brasil, pedidos de recuperação de grandes emissores, como Raízen e GPA, abriram os spreads e provocaram resgates bilionários. Nos EUA, a inadimplência do private credit medida pela Fitch chegou a um recorde de 6%.", ["imres", "axios"]],
  ["Onde o mercado cresceu", "O número de gestoras focadas em crédito privado quase triplicou desde 2019, e os FIDCs passaram de R$ 1 trilhão de patrimônio em julho de 2026. O crescimento veio com mais atraso em parte das carteiras: em agosto, 15% de uma amostra de FIDCs tinham inadimplência acima de 10% do patrimônio.", ["anbimag", "asa", "inv"]]
];

export const SEG = [
  { n: "Crédito corporativo e risco em banco", o: "Decide quanto o banco empresta a cada empresa, com que garantias e prazos, e acompanha a carteira.",
    q: "Áreas de crédito dos bancos grandes e médios.",
    d: "Lê balanços e projeções, escreve a proposta de crédito, atribui rating interno, defende no comitê e revisa os limites todo ano.",
    e: "Demonstrações, alavancagem, cobertura, capital de giro e um caso de 'você emprestaria?'.", s: "Semanas 1 a 4 e 9 a 11" },
  { n: "DCM e originação", o: "Estrutura e distribui dívida no mercado: debêntures, notas comerciais, CRIs, CRAs e bonds.",
    q: "Bancos de investimento. No 1º semestre de 2026, Bradesco BBI, Itaú BBA e BTG Pactual lideraram o ranking de originação da ANBIMA; também atuam XP, Santander, UBS BB e casas menores.",
    d: "Prepara pitches, acompanha o mercado e precifica (spread sobre o DI ou a NTN-B), coordena a documentação com advogados e monta o livro de ordens.",
    e: "Produtos, precificação, o mercado do mês e como você explicaria uma emissão a um cliente.", s: "Semanas 10 e 12", f: ["rank"] },
  { n: "Leveraged e acquisition finance", o: "Financia aquisições e empresas alavancadas com empréstimos, debêntures e bonds, muitas vezes para fundos de PE.",
    q: "No Brasil ainda é concentrado nos grandes bancos, com fundos de crédito ganhando espaço no middle market e em operações de sponsors.",
    d: "Calcula capacidade de dívida, roda modelos de fluxo e de LBO, prepara cartas de compromisso e participa da sindicalização.",
    e: "Paper LBO, capacidade de dívida, alavancagem e cobertura, e o mercado de crédito do momento.", s: "Semanas 13 e 18", f: ["chaf", "chpc"] },
  { n: "Project finance e infraestrutura", o: "Financia projetos novos, como linhas de transmissão, rodovias e saneamento, dentro de SPEs pagas pelo caixa do próprio projeto.",
    q: "Times de project finance de bancos como Itaú BBA, Santander e BTG, o BNDES e fundos de infraestrutura que compram debêntures incentivadas.",
    d: "Monta o modelo do projeto (CFADS, ICSD, sculpting), acompanha a diligência técnica e de seguros e trabalha em torno dos leilões.",
    e: "ICSD, riscos de obra e de operação, debênture incentivada e leilões.", s: "Semana 18" },
  { n: "Gestoras de crédito privado", o: "Compram debêntures, CRIs, CRAs e títulos bancários para fundos de crédito, do high grade ao high yield.",
    q: "Gestoras independentes e de bancos. No noticiário de 2026 aparecem, por exemplo, Sparta, ASA, JGP, AZ Quest, BTG Asset, Itaú Asset e SulAmérica.",
    d: "Analisa emissores, leva ao comitê, decide preço e tamanho, acompanha a carteira e negocia no mercado secundário.",
    e: "Análise de crédito, leitura de escritura e opinião sobre o mercado, como os spreads e os eventos de 2026.", s: "Semanas 9 a 12 e 20" },
  { n: "Crédito estruturado, FIDC e securitização", o: "Compra carteiras de recebíveis e estrutura operações sob medida, via FIDCs, CRIs e CRAs.",
    q: "Gestoras de FIDC e de crédito estruturado, securitizadoras e as mesas de estruturação dos bancos.",
    d: "Analisa a carteira (inadimplência por safra, concentração), modela a cascata, define critérios de elegibilidade e acompanha o fundo todo mês.",
    e: "Subordinação, cascata de perdas e como você analisaria uma carteira de recebíveis.", s: "Semanas 10 e 19" },
  { n: "Private credit e direct lending", o: "Empresta direto às empresas e negocia termos, garantias e covenants um a um.",
    q: "No Brasil, times de crédito estruturado de gestoras e alguns fundos estrangeiros, que ganharam espaço em 2026 com os bancos mais seletivos. Lá fora, casas como Ares, Apollo, Blackstone, Blue Owl, HPS, Golub e Sixth Street.",
    d: "Origina com sponsors, modela, escreve o memo, leva ao comitê, negocia a documentação e monitora o empréstimo todo trimestre.",
    e: "Um caso de crédito com memo, LBO, estrutura de capital e o que você monitoraria.", s: "Semanas 12, 17 e 20" },
  { n: "Special situations e distressed", o: "Compra dívida de empresas em dificuldade, carteiras inadimplidas e créditos judiciais, ou financia empresas em recuperação.",
    q: "Gestoras especializadas, como a JiveMauá, e braços de casas grandes, como a Enforce, do BTG. A onda de recuperações de 2025 e 2026 aumentou esse mercado.",
    d: "Analisa a estrutura de capital e os cenários de recuperação, lê processos e planos de recuperação e negocia com outros credores.",
    e: "Prioridade entre credores, recuperação esperada e a Lei 11.101.", s: "Próximo passo depois da fase 5" },
  { n: "Agências de rating", o: "Dão notas de risco de crédito a empresas e emissões.",
    q: "Fitch, S&P e Moody's Local, entre outras.",
    d: "Modela, escreve o relatório, leva ao comitê de rating e acompanha os emissores.",
    e: "Metodologia, análise financeira e a diferença entre escala nacional e global.", s: "Semana 11" },
  { n: "Assessoria de reestruturação", o: "Assessora empresas ou credores em renegociações e recuperações extrajudiciais e judiciais.",
    q: "Bancos, boutiques financeiras e consultorias especializadas.",
    d: "Modela o caixa de curto prazo, desenha propostas de pagamento e acompanha as negociações.",
    e: "Fluxo de caixa de 13 semanas, estrutura de capital e recuperação esperada.", s: "Fora da trilha" }
];

const TERMOS = ["analista de crédito", "crédito privado", "crédito estruturado", "FIDC", "securitização", "DCM", "originação", "mercado de capitais", "project finance", "infraestrutura", "financiamento de aquisição", "special situations", "risco de crédito", "rating", "credit analyst", "private credit", "direct lending", "leveraged finance", "acquisition finance", "structured finance"];

let opts = null, parte = "geral";
const PARTES = [["geral", "Visão geral"], ["quem", "Quem é quem"], ["entrar", "Como entrar"]];
export function montarMapa(el, o) {
  opts = o;
  el.innerHTML = `<div class="seg-c" role="tablist" aria-label="Partes do Mapa do crédito">${PARTES.map(([k, l]) => `<button class="btn" type="button" data-mp="${k}" aria-pressed="${k === parte}">${l}</button>`).join("")}</div>
  <div class="mp-pane" data-mpp="geral">
    <div id="xpMapa"></div>
    <h3 class="mh">O que mudou e você precisa saber</h3>
    <div class="fatos">${FATOS.map(([t, x, f]) => `<div class="fato"><b>${esc(t)}</b><p>${esc(x)}</p><p class="lbl">Fonte: ${f.map(fonte).join(", ")}</p></div>`).join("")}</div>
  </div>
  <div class="mp-pane" data-mpp="quem">
    <p class="lbl">Cada bloco é um tipo de vaga. A etiqueta no pé diz onde a trilha cobre aquele assunto.</p>
    <div class="segs">${SEG.map((g, i) => `<div class="seg" style="--sc:var(--f${i % 5 + 1})"><h4>${esc(g.n)}</h4><p>${esc(g.o)}</p><dl><dt>Quem</dt><dd>${esc(g.q)}${g.f ? ` <span class="lbl">(${g.f.map(fonte).join(", ")})</span>` : ""}</dd><dt>Dia a dia</dt><dd>${esc(g.d)}</dd><dt>Na entrevista</dt><dd>${esc(g.e)}</dd></dl><p class="seg-s">${esc(g.s)}</p></div>`).join("")}</div>
  </div>
  <div class="mp-pane" data-mpp="entrar">
    <div class="caixa portas"><h3 class="mh" style="margin-top:0">Portas de entrada, na prática</h3><p>Vaga de estágio com "private credit" no nome é rara no Brasil, e os times são enxutos. As portas que mais abrem são estas:</p>
    <ol><li>Estágio de análise numa gestora de crédito privado ou de crédito estruturado (FIDC).</li><li>DCM ou originação em banco, inclusive em casas médias e menores.</li><li>Crédito corporativo ou risco de crédito num banco grande.</li><li>Agência de rating.</li></ol>
    <p>Direct lending, LevFin e special situations costumam contratar quem já passou dois ou três anos numa dessas. Por isso a trilha cobre a base inteira: a entrevista de qualquer uma delas cobra as semanas 1 a 12.</p></div>
    <div class="caixa"><h3 class="mh" style="margin-top:0">Onde as vagas aparecem</h3>
    <p class="lbl">Termos para alertas de vaga, em português e em inglês. Combine com "estágio" ou "intern".</p>
    <div class="chips">${TERMOS.map(t => `<span>${esc(t)}</span>`).join("")}</div>
    <ul class="canais"><li><b>LinkedIn:</b> alertas com esses termos e acompanhe as casas da sua lista.</li><li><b>Páginas de carreira</b> das gestoras e dos bancos, muitas pela Gupy, e os programas de estágio dos bancos.</li><li><b>Lista-alvo:</b> comece pelas gestoras de crédito associadas à ANBIMA e pelos rankings de originação (ANBIMA) e de securitização (Uqbar), para ver quem está ativo.</li><li><b>Notícias de deals</b> (Valor Pipeline, NeoFeed, Brazil Journal): quem está fazendo operação tende a contratar, e o deal vira assunto na entrevista.</li></ul>
    <p style="margin:12px 0 0">Monte uma lista de 30 casas separadas por segmento e acompanhe quem aparece nas notícias.</p></div>
  </div>
  <div class="wbtns" id="mapaLido"></div>`;
  el.querySelector(".seg-c").addEventListener("click", e => { const b = e.target.closest("[data-mp]"); if (!b) return; if (b.dataset.mp !== "geral") pararExplicador(); parte = b.dataset.mp; mostrarParte(el); });
  mostrarParte(el);
  montarExplicador(el.querySelector("#xpMapa"), MAPA_XP, () => o.feito && o.feito());
  statusMapa();
}
function mostrarParte(el) {
  el.querySelectorAll("[data-mp]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mp === parte ? "true" : "false"));
  el.querySelectorAll("[data-mpp]").forEach(p => { p.hidden = p.dataset.mpp !== parte; });
}
export function statusMapa() {
  const box = document.getElementById("mapaLido"); if (!box || !opts) return;
  const d = opts.lido();
  box.innerHTML = d ? `<button class="btn" id="mapaBtn">Lido em ${esc(fmt(d))}. Desmarcar</button><a class="btn pri" href="#semana" id="mapaGo">Ir para a semana 17</a>` : `<button class="btn pri" id="mapaBtn">Marcar o Mapa como lido</button>`;
  box.querySelector("#mapaBtn").onclick = () => opts.marcar();
  const go = box.querySelector("#mapaGo"); if (go) go.onclick = e => { e.preventDefault(); opts.abrir17(); };
}
