/* Nível S&P: o conteúdo da preparação para o estágio em ratings na S&P Global (São Paulo).
   Fontes no fim de cada bloco. Números conferidos em dez/2026; confira de novo perto de cada etapa. */

export const SP_DATA = "2026-12-14";

export const FONTES = {
  res25: ["S&P Global, resultados de 2025", "https://press.spglobal.com/2026-02-10-S-P-Global-Reports-Fourth-Quarter-and-Full-Year-2025-Results"],
  res25b: ["BIIA, resumo dos resultados de 2025", "https://www.biia.com/sp-global-reports-fourth-quarter-and-full-year-2025-results/"],
  mob: ["S&P Global, cisão da Mobility", "https://www.sec.gov/Archives/edgar/data/0000064040/000110465926080005/tm2619099d1_ex99-1.htm"],
  nac: ["S&P, sobre a S&P National Ratings Brasil", "https://www.spglobal.com/ratings/pt/products/national-ratings-brasil-produtos-e-servicos"],
  nac2: ["S&P, aviso de 18/8/2025", "https://www.spglobal.com/ratings/en/regulatory/article/-/view/sourceId/3112925"],
  escnac: ["S&P, o que são ratings em escala nacional", "https://www.spglobal.com/ratings/pt/credit-ratings/about/understanding-national-scale-ratings"],
  defin: ["S&P, definições de rating", "https://www.spglobal.com/ratings/en/research/articles/190705-s-p-global-ratings-definitions-504352"],
  metod: ["S&P, como avaliamos empresas não financeiras", "https://www.spglobal.com/content/dam/spglobal/ratings/en/documents/pdfs/how-we-rate-nonfinancial-corporate-entities.pdf"],
  metod24: ["S&P, Corporate Methodology (jan/2024)", "https://www.maalot.co.il/Publications/MT20240412122958.PDF"],
  liq: ["S&P, critério de liquidez", "https://maalot.co.il/Publications/MT20170309124234.pdf"],
  def: ["S&P, estudo global de defaults de 2024", "https://maalot.co.il/Publications/FTS20250331162126.pdf"],
  brsob: ["Investing.com, rating do Brasil (jun/2025)", "https://ng.investing.com/news/world-news/brazils-bbb-credit-ratings-affirmed-by-sp-global-ratings-outlook-stable-93CH-1956274"],
  brsob2: ["IstoÉ, S&P sobre o Brasil", "https://istoe.com.br/sp-rating-pode-aumentar-se-brasil-tiver-superavits-primarios-e-menor-rigidez-no-orcamento"],
  suno: ["Suno, histórico da nota do Brasil", "https://www.suno.com.br/noticias/?p=608539"],
  bb24: ["S&P, análise do Banco do Brasil (dez/2024)", "https://investidor10.com.br/acoes/link_comunicado/BBAS3/4167"],
  bb25: ["S&P, análise do Banco do Brasil (jun/2025)", "https://investidor10.com.br/acoes/link_comunicado/BBAS3/18007"],
  moodysbb2: ["Investidor10, Moody's e o Banco do Brasil", "https://investidor10.com.br/noticias/banco-do-brasil-bbas3-ainda-deve-sofrer-mais-12-meses-de-pressao-alerta-moody-s-124285/"],
  ender: ["Vaga com o endereço do escritório", "https://jobr.pro/job/29177231/student-worker-infrastructure-ratings-analyst-2-year-contract"],
  moodysbb: ["Money Times, Moody's e o Banco do Brasil", "https://moneytimes.com.br/moodys-corta-nota-do-banco-do-brasil-bbas3-mas-mantem-rating-por-expectativa-de-apoio-do-governo-mlim/"],
  brb: ["S&P, BRB em CreditWatch (nov/2025)", "https://investidor10.com.br/acoes/link_comunicado/BSLI3/26870"],
  csn: ["S&P National Ratings, CSN (out/2026)", "https://investidor10.com.br/acoes/link_comunicado/CSNA3/51072/"],
  orizon: ["S&P National Ratings, Orizon (out/2026)", "https://investidor10.com.br/acoes/link_comunicado/ORVR3/50866/"],
  slc: ["S&P National Ratings, SLC Agrícola e CRAs (jul/2026)", "https://api.mziq.com/mzfilemanager/v2/d/a975c39b-3eca-4ad8-9330-2c0a0b8d1060/10ff339c-ef61-af4f-8da0-6515bee84ec1?origin=2"],
  neo: ["S&P, Neoenergia (mar/2026)", "https://api.mziq.com/mzfilemanager/v2/d/2aec7c3f-0df1-4df1-967a-66ab1030fc14/2c55b09f-6bce-a371-9cfd-04f800aac6a1?origin=2"],
  col: ["S&P, Ecopetrol e Colômbia (abr/2026)", "https://files.ecopetrol.com.co/web/esp/documentos/ecopetrol-downgraded-toBB-frombb.pdf"],
  arg: ["Buenos Aires Times, Argentina em B−", "https://batimes.com.ar/news/economy/caputo-cheers-as-s.phtml"],
  chile: ["Rio Times, Chile em A", "https://www.riotimesonline.com/chile-credit-rating-sp-affirms-a-budget-repair-longer-2026/"],
  ecu: ["Rio Times, Equador em B", "https://riotimesonline.com/sp-upgrades-ecuador-to-b-its-first-rating-lift-in-six-years"],
  mex: ["Mexico Business News, México", "https://mexicobusiness.news/policyandeconomy/news/sp-outlook-warning-not-downgrade-franklin-templeton"],
  peru: ["Andina, S&P sobre o Peru", "https://andina.pe/ingles/inicio.aspx/noticia-sp-global-ratings-project-resilient-household-consumption-and-private-investment-in-peru-1083888.aspx"],
  selic: ["Money Times, Copom de dezembro", "https://www.moneytimes.com.br/selic-4-pontos-copom-dezembro-26-lils/"],
  selic2: ["SBT News, Copom", "https://sbtnews.sbt.com.br/noticia/economia/banco-central-mantem-selic-em-13-75-ao-ano-1"],
  tesouro: ["Tesouro Nacional, rating soberano", "https://www.gov.br/tesouronacional/en/federal-public-debt/about-federal-public-debt/sovereign-rating"],
  ca25: ["Capital Aberto, crédito às empresas", "https://capitalaberto.com.br/opiniao/colunistas/evandro-buccini/2025/08/mercado-de-capitais-assume-protagonismo-no-credito-as-empresas"],
  vagaSF: ["Vaga de estágio em finanças estruturadas", "https://www.iagora.com/work/de/angebot/praktikum-brasilien-finanzen/4144703"],
  vagaCR: ["Vaga Credit Ratings Analyst", "https://aplyr.ai/jobs/55e4cba6b8e0/student-worker-credit-ratings-analyst"],
  vagaCR2: ["Requisitos da vaga Credit Ratings Analyst", "https://www.jobleads.com/br/job/student-worker--sao-paulo--ea32e1bb484161ed9e725e88b16e33552"],
  vagaCorp: ["Vaga Corporate Ratings", "https://www.jobleads.com/br/job/student-worker-corporate-rating-analyst--sao-paulo--e3e8ceed71c8efd8117332e394f4d18e7"],
  vagaInfra: ["Vaga Infrastructure Ratings", "https://www.overseasjobs.com/job/details/42765996/student-worker-infrastructure-ratings-analyst-2-year-contract"],
  gd1: ["Glassdoor, estágio em SP (nov/2025)", "https://www.glassdoor.com.br/Entrevista/S-and-P-Global-Entrevista-E1259396-RVW94226570.htm"],
  gd2: ["Glassdoor, Student Worker (fev/2026)", "https://static.glassdoor.com.ar/Interview/S-and-P-Global-Interview-E1259396-RVW81118733.htm"],
  gd3: ["Glassdoor, redação no processo (2023)", "https://static.glassdoor.com.ar/Interview/S-and-P-Global-Interview-E1259396-RVW27256103.htm"],
  gd4: ["Glassdoor, rodada com analista", "https://www.glassdoor.com.br/Entrevista/S-and-P-Global-Entrevista-E1259396-RVW84793238.htm"]
};

/* ---------- RH ---------- */
export const PITCH = {
  pt: "Sou o Matheus, estou no quinto semestre de Administração na PUC-SP e estagio no Bradesco Corporate, em Cash Management, atendendo grandes empresas junto com o gerente de relacionamento. No dia a dia eu vejo o caixa dessas empresas por dentro: como elas recebem, pagam e administram a liquidez. Foi isso que me puxou para crédito, porque a pergunta que mais me interessa é se a empresa consegue pagar o que deve.\n\nFora do estágio, fui atrás disso. Escrevi um parecer de crédito de um projeto de energia solar e, no desafio de research do Goldman Sachs, minha dupla ficou entre as cinco finalistas de setenta, com uma tese sobre a WEG. O que mais me marcou foi mudar a recomendação quando o resultado do trimestre contrariou a nossa premissa principal, e explicar isso para a banca.\n\nQuero estagiar em ratings na S&P porque aqui o crédito é analisado com critérios publicados, decisão em comitê e acompanhamento contínuo, e porque o time cobre muitos setores e estruturas desde o começo. É a base que eu quero construir.",
  en: "I'm Matheus. I'm in my fifth semester of Business Administration at PUC São Paulo, and I'm an intern at Bradesco Corporate, in Cash Management, working with large corporate clients alongside a relationship manager. Day to day, I see how these companies collect, pay and manage their liquidity. That pulled me toward credit, because the question I find most interesting is whether a company can pay back what it owes.\n\nOutside work, I've gone after that. I wrote a credit memo for a solar energy project, and in the Goldman Sachs research challenge my partner and I were one of five finalist pairs out of seventy, with a thesis on WEG. What stayed with me was changing our recommendation when the quarterly results contradicted our main assumption, and explaining that change to the judges.\n\nI want to join S&P Ratings because credit here is analyzed with published criteria, committee decisions and ongoing surveillance, and because the team covers many sectors and structures from day one. That's the foundation I want to build."
};

export const PORQUES = [
  ["Método", "Critérios publicados, decisão em comitê e acompanhamento contínuo. É o melhor lugar para aprender crédito com disciplina, e o método é aberto a quem lê o rating.", "Published criteria, committee decisions and ongoing surveillance: the best place to learn credit with discipline."],
  ["Amplitude", "O time de São Paulo cobre o Brasil e outros países da América do Sul, de empresas e infraestrutura a FIDCs, CRIs e CRAs. Em um ano você vê muitos setores e estruturas.", "The São Paulo team covers Brazil and the rest of South America, from corporates and infrastructure to FIDCs, CRIs and CRAs."],
  ["Momento", "Em 2025, o mercado de capitais passou os bancos como principal fonte de crédito às empresas no Brasil, e quase toda emissão passa por rating. Com Selic de 13,75%, a análise de crédito pesa mais.", "Capital markets became the main source of corporate credit in Brazil in 2025, and almost every issue needs a rating."]
];

export const HISTORIAS = [
  { t: "Mudei de opinião com dados", p: "Para: \"conte uma vez em que mudou de opinião\", \"um desafio analítico\", \"por que ratings\".",
    s: "Na competição de equity research do Goldman Sachs, minha dupla defendia uma recomendação de venda da WEG.",
    ta: "Chegar à final com uma tese que se sustentasse diante da banca.",
    a: "Quando saiu o resultado do segundo trimestre, o lucro caiu 4%, e a tese previa queda de 11%. O pilar principal estava errado. Refizemos o modelo, migramos de venda para neutro e explicamos a mudança abertamente na apresentação, com os gatilhos que nos fariam mudar de novo.",
    r: "Ficamos entre as 5 duplas finalistas de 70. Aprendizado: uma tese, e um rating, têm de acompanhar os dados. É o que um comitê faz.",
    en: "In the Goldman Sachs research challenge, our Sell thesis on WEG relied on earnings falling 11%. Second-quarter results showed a 4% drop, so our main pillar was wrong. We rebuilt the model, moved to Neutral and explained the change openly to the judges, with the triggers that would make us change again. We were one of five finalist pairs out of seventy." },
  { t: "Achei um erro antes de apresentar", p: "Para: \"fale de um erro\", \"atenção a detalhe\", \"ponto forte\".",
    s: "Preparando as respostas para as perguntas da banca na final do mesmo desafio.",
    ta: "Ter respostas que aguentassem perguntas de analistas do próprio Goldman.",
    a: "Conferindo as fontes, vi que uma das nossas respostas tratava a visão do Goldman sobre a WEG como desatualizada. Não era: o banco tinha revisado a recomendação semanas antes. Reescrevemos a resposta e passamos a conferir cada número na fonte original.",
    r: "Não levamos à banca um erro justamente sobre o trabalho deles. Aprendizado: num texto público, cada número precisa de fonte. Em rating, isso vale em dobro.",
    en: "Before the final, while checking sources, I found that one of our prepared answers treated Goldman's own view on WEG as outdated. It wasn't: they had revised it weeks earlier. We rewrote the answer and started checking every number against the original source." },
  { t: "Trabalho em equipe", p: "Para: \"uma dificuldade em equipe\", \"um conflito\", \"como você trabalha em grupo\".",
    s: "No Bradesco, participo de um desafio em grupo apresentado pelo superintendente da área, que termina com um pitch.",
    ta: "Propor uma solução nova de gestão de caixa para clientes corporativos.",
    a: "Nossa primeira ideia era ambiciosa. Antes de aprofundar, validamos com o head e com especialistas da área e descobrimos que o time de produto já desenvolvia algo parecido. Em vez de insistir, mantivemos o que complementava esse trabalho e redirecionamos o grupo para um diferencial que ninguém cobria.",
    r: "Atualize com o resultado do pitch de 17/12. Aprendizado: validar cedo com quem conhece o problema poupa semanas na direção errada.",
    en: "In a team challenge at Bradesco, our first idea overlapped with something the product team was already building. We found out early because we validated it with the head of the area, kept the part that complemented their work and redirected the group to a gap nobody was covering." }
];

export const FRAQUEZA = {
  pt: "Meu espanhol está entre o básico e o intermediário. Como o time de São Paulo cobre outros países da América do Sul, comecei a ler relatórios da S&P em espanhol toda semana e a praticar conversação.",
  en: "My Spanish is between basic and intermediate. Since the São Paulo team covers other South American countries, I've started reading S&P reports in Spanish every week and practicing conversation.",
  nota: "Só diga que começou se tiver começado. Dá tempo neste fim de semana: um relatório em espanhol e 20 minutos de conversa."
};

export const PERGUNTAR = [
  ["Como é uma semana típica de um estagiário no time? De quais etapas do rating ele participa?", "What does a typical week look like for an intern, and which parts of the rating process do interns support?"],
  ["Quais setores ou tipos de operação o time de São Paulo mais cobre hoje?", "Which sectors or asset classes is the São Paulo team most focused on right now?"],
  ["Como quem entra aprende os critérios? Há um treinamento formal?", "How do new joiners learn the criteria? Is there formal training?"],
  ["Desde a criação da S&P National Ratings Brasil, em 2025, como o trabalho se divide entre a escala nacional e a global?", "Since S&P National Ratings Brazil was created in 2025, how is the work split between national and global scale?"],
  ["O que diferencia os estagiários que depois viram analistas?", "What distinguishes the interns who later join as analysts?"],
  ["Quais são as próximas etapas? Há teste técnico ou escrito?", "What are the next steps? Is there a technical or written test?"]
];

export const NAO_DIGA = [
  "Que rating é trampolim para gestora ou private equity.",
  "Qualquer crítica ao Bradesco, a sistemas ou a pessoas. Nem nome de cliente ou dado de operação.",
  "Que a S&P \"recomenda\" ou \"avalia ações\". Rating é opinião sobre crédito, não recomendação de compra.",
  "\"As agências causaram 2008\" como provocação. Se o tema vier, fale das mudanças: critérios públicos, comitês e regulação.",
  "Que não tem perguntas para fazer."
];

/* perguntas do RH: q/en, roteiro r, armadilha x */
export const RH = [
  { id: "r1", q: "Fale um pouco sobre você.", en: "Tell me about yourself.", r: ["Use o pitch: 60 a 90 segundos, do presente para o porquê da S&P.", "Feche com a vaga: \"é a base que eu quero construir\"."], x: "Não recite o currículo em ordem cronológica." },
  { id: "r2", q: "Por que a S&P?", en: "Why S&P?", r: ["Método: critérios publicados, comitê e acompanhamento contínuo.", "Amplitude: Brasil e América do Sul; empresas, infraestrutura, FIDCs, CRIs e CRAs.", "Momento: o mercado de capitais virou a principal fonte de crédito das empresas no Brasil."], x: "\"Empresa renomada\" não diz nada. Diga o que só a S&P oferece." },
  { id: "r3", q: "Por que ratings, e não banco, gestora ou equity research?", en: "Why ratings rather than banking, asset management or equity research?", r: ["No desafio do Goldman você fez equity research e percebeu que o que mais te prendia era o risco: dívida, caixa, o que pode dar errado.", "Rating responde à pergunta que te interessa: a empresa vai pagar, e com que probabilidade?", "Em rating você vê muitos setores e estruturas, com método, desde o começo."], x: "Nada de \"trampolim\"." },
  { id: "r4", q: "Por que sair do Bradesco agora?", en: "Why leave your current internship now?", r: ["Comece pelo que aprendeu: como empresas grandes recebem, pagam e administram a liquidez.", "No Cash Management você fica do lado do produto; quer a análise de crédito em si.", "A vaga é o passo mais direto nessa direção."], x: "Nunca fale mal de sistemas, processos ou pessoas do banco." },
  { id: "r5", q: "O que faz um analista de ratings?", en: "What does a ratings analyst do?", r: ["Analisa emissores e operações pelos critérios da S&P, monta o modelo, escreve a análise e leva a recomendação ao comitê, que decide o rating.", "Depois acompanha: resultados, eventos, revisão pelo menos anual.", "O estagiário coleta dados, alimenta o modelo com as demonstrações, calcula índices, pesquisa setores e prepara material de comitê e de monitoramento."] },
  { id: "r6", q: "Conte uma vez em que você mudou de opinião.", en: "Tell me about a time you changed your mind.", r: ["História 1 (STAR): a tese da WEG, de venda para neutro depois do resultado do trimestre.", "Termine ligando ao comitê de rating: a opinião segue os dados."] },
  { id: "r7", q: "Conte uma dificuldade num trabalho em equipe.", en: "Tell me about a challenge working in a team.", r: ["História 3 (STAR): o desafio em grupo no banco e a validação cedo.", "Fale do que você fez, não só do grupo: \"eu propus validar antes de aprofundar\"."] },
  { id: "r8", q: "Fale de um erro seu e do que aprendeu.", en: "Tell me about a mistake and what you learned.", r: ["História 2: o dado errado achado antes da final.", "Assuma, mostre a correção e o hábito que ficou: conferir cada número na fonte."] },
  { id: "r9", q: "Quais são seus pontos fortes e o que precisa desenvolver?", en: "What are your strengths and weaknesses?", r: ["Forte: rigor com números e fontes (história 2).", "Forte: comunicar em inglês sob pressão, como na final do desafio do Goldman.", "A desenvolver: espanhol, com o plano concreto."], x: "Fraqueza real e com plano. Nada de \"sou perfeccionista\"." },
  { id: "r10", q: "Onde você se vê em cinco anos?", en: "Where do you see yourself in five years?", r: ["Analista de crédito com base sólida: ter passado por comitês, coberto mais de um setor e escrito análises próprias.", "Mostre vontade de crescer na análise."], x: "Não cite outra empresa nem outra carreira." },
  { id: "r11", q: "Qual a sua disponibilidade?", en: "What is your availability?", r: ["30 horas por semana, híbrido, com pelo menos 2 dias no escritório da Faria Lima.", "Formatura: diga a data real.", "A vaga pede 1 ano ou mais. Prometa só o que vai cumprir; se o intercâmbio de 2028 for prioridade, alinhe agora."], x: "Sair no meio do contrato queima a ponte." },
  { id: "r12", q: "Você já leu algum relatório nosso? O que achou?", en: "Have you read any of our reports? What did you think?", r: ["Leia um antes: o comunicado da CSN (out/2026) ou a análise do Banco do Brasil.", "Opinião simples: o relatório mostra o que faria a nota subir ou cair e liga isso a números."] },
  { id: "r13", q: "Que notícia de crédito você acompanhou recentemente?", en: "What credit news have you followed recently?", r: ["Selic mantida em 13,75% em 9/12: juro alto aperta a cobertura de juros e a inadimplência.", "A Moody's cortou a avaliação individual do Banco do Brasil e manteve o rating pelo suporte do governo: perfil individual não é rating final.", "A S&P rebaixou a Colômbia para BB−, e a Ecopetrol caiu junto pelo teto soberano."] },
  { id: "r14", q: "Como estão a Argentina, o Chile e o Equador?", en: "What's the situation in Argentina, Chile and Ecuador?", r: ["Argentina: elevada para B− em jun/2026 (ajuste fiscal, inflação caindo, volta ao mercado); risco político nas eleições de 2027.", "Chile: A estável, a maior nota da América Latina; consolidação fiscal, mas dívida subindo.", "Equador: elevado para B em ago/2026, a primeira alta em seis anos."] },
  { id: "r15", q: "Qual a sua expectativa de bolsa?", en: "What are your compensation expectations?", r: ["Pergunte a faixa do programa e diga que está alinhado.", "Se insistirem, dê uma faixa compatível com o seu estágio atual. O foco é o aprendizado."] },
  { id: "r16", q: "Você tem alguma pergunta para nós?", en: "Do you have any questions for us?", r: ["Escolha 2 ou 3 da lista \"O que perguntar\".", "Feche com as próximas etapas."], x: "Nunca diga que não tem." }
];

/* perguntas técnicas das próximas fases */
export const TEC = [
  { id: "t1", q: "Descreva, de forma sucinta, o processo de análise de crédito.", en: "Briefly describe the credit analysis process.", r: ["1. Risco de negócio: país, setor e posição competitiva.", "2. Risco financeiro: caixa contra dívida (FFO/dívida, dívida/EBITDA, cobertura), com os ajustes.", "3. Liquidez e cronograma de vencimentos.", "4. Política financeira, governança e suporte de grupo ou governo.", "5. A dívida em si: garantias, senioridade, covenants e recuperação esperada.", "Conclusão: probabilidade de default e de perda, no cenário-base e no de estresse."] },
  { id: "t2", q: "Como a S&P chega a um rating? Explique o processo.", en: "How does S&P assign a rating? Walk me through the process.", r: ["Pedido do emissor e contrato; formação do time analítico.", "Informações e reunião com a administração.", "Análise pelos critérios publicados e recomendação do analista.", "Comitê de rating: discussão e voto; decide a maioria.", "Comunicação ao emissor, que pode pedir revisão com informação nova.", "Publicação do rating e do relatório; monitoramento contínuo, com revisão pelo menos anual."] },
  { id: "t3", q: "Quais indicadores você usaria para avaliar uma empresa?", en: "Which metrics would you use to assess a company?", r: ["Alavancagem: dívida/EBITDA e FFO/dívida.", "Cobertura: EBITDA/juros e (FFO + juros)/juros pagos.", "Caixa livre: FOCF/dívida, depois de capex e capital de giro.", "Liquidez: fontes sobre usos em 12 meses e vencimentos.", "Margem e volatilidade do EBITDA ao longo do ciclo."] },
  { id: "t4", q: "Qual a diferença entre escala nacional e escala global?", en: "What is the difference between national and global scale?", r: ["Global: compara emissores de todos os países e inclui o risco do país.", "Nacional (prefixo br): ordena o risco só dentro do Brasil; brAAA é o melhor crédito do país.", "Escala nacional não se compara entre países. Desde 18/8/2025, os ratings br são da S&P National Ratings Brasil."] },
  { id: "t5", q: "Por que o Brasil não é grau de investimento?", en: "Why isn't Brazil investment grade?", r: ["Fraqueza fiscal: déficits altos e dívida pública subindo.", "Crescimento baixo.", "O que sustenta o BB: posição externa forte, câmbio flutuante, banco central autônomo com metas de inflação.", "Para subir: medidas que elevem superávits primários e reduzam a rigidez do orçamento, que a S&P só espera depois das eleições de 2026."] },
  { id: "t6", q: "O que é balança de pagamentos?", en: "What is the balance of payments?", r: ["O registro das transações de um país com o exterior.", "Conta corrente: bens (balança comercial), serviços e rendas (juros, lucros, dividendos).", "Conta financeira: investimento direto, em carteira e outros; as reservas fecham a conta.", "Para crédito: déficit em conta corrente financiado por investimento direto é mais estável do que por capital de curto prazo."] },
  { id: "t7", q: "Por que o Banco do Brasil tem rating BB se o perfil individual é bbb?", en: "Why is Banco do Brasil rated BB if its stand-alone profile is bbb?", r: ["Bancos com operação no Brasil ficam limitados ao rating do país: a exposição a ativos domésticos, inclusive títulos públicos, faz o banco sofrer junto num default do governo.", "Na análise da S&P, aparece como fator adicional de −3 degraus: SACP bbb, rating BB."] },
  { id: "t8", q: "O que é subordinação num FIDC?", en: "What is subordination in a FIDC?", r: ["A parte do fundo que absorve as primeiras perdas: cotas subordinadas e mezanino.", "Com 20% de subordinação, a carteira pode perder 20% antes de a sênior perder algo.", "Quanto maior o estresse que a cota aguenta, maior o rating."] },
  { id: "t9", q: "O que você olharia numa carteira de recebíveis?", en: "What would you look at in a receivables portfolio?", r: ["Atraso e perda por safra, não só o saldo de hoje.", "Concentração por sacado e por cedente.", "Diluição: devoluções, descontos, cancelamentos.", "Prazo médio, qualidade do cedente e do servicer.", "Como a estrutura reage: subordinação, excesso de spread, reservas e gatilhos."] },
  { id: "t10", q: "Uma empresa tem dívida/EBITDA de 2,6x e FFO/dívida de 21%. Por que os índices discordam?", en: "Debt/EBITDA is 2.6x but FFO/debt is 21%. Why do they disagree?", r: ["O FFO desconta juros e impostos pagos; com juro alto, sobra menos caixa para a dívida.", "2,6x é intermediário (2 a 3x); 21% é significativo (20 a 30%).", "Olhe os complementares de cobertura. Se forem fracos, a leitura mais conservadora representa melhor o risco.", "Com Selic a 13,75%, isso é comum no Brasil."] },
  { id: "t11", q: "Qual a diferença entre perspectiva negativa e CreditWatch negativo?", en: "What is the difference between a negative outlook and a negative CreditWatch?", r: ["Perspectiva: direção provável em 6 meses a 2 anos; negativa indica ao menos uma chance em três de rebaixamento.", "CreditWatch: horizonte curto, em geral 90 dias, quando um evento pode mudar o rating; a chance é de cerca de uma em duas.", "Ex.: em nov/2025, a S&P pôs o BRB em CreditWatch negativo por causa de uma investigação de fraude."] },
  { id: "t12", q: "Empresa com rating BB, debênture sem garantia e recuperação estimada de 20%. Qual o rating da debênture?", en: "A BB issuer has an unsecured bond with 20% expected recovery. What is the issue rating?", r: ["Recuperação de 10% a 30% é nota de recuperação 5: um degrau abaixo do emissor.", "Rating da debênture: BB−."] }
];

/* ---------- o case ---------- */
export const CASE = {
  t: "Logística Alfa S.A.",
  sub: "Empresa fictícia, 100% brasileira, sem receita no exterior. Valores em R$ milhões, últimos 12 meses.",
  neg: "Risco de negócio dado pelo enunciado: satisfatório (3). Líder regional, contratos de médio prazo com clientes grandes, mas setor competitivo e cíclico.",
  dados: [["Receita líquida", "5.000"], ["EBITDA", "1.000"], ["Juros líquidos pagos", "360"], ["Impostos pagos", "80"], ["Dívida financeira", "2.400"], ["Arrendamentos (IFRS 16)", "600"], ["Caixa disponível", "400"], ["Linhas comprometidas não sacadas", "400"], ["Vencimentos em 12 meses", "500"], ["Capex", "450"], ["Dividendos", "50"], ["Consumo de capital de giro", "50"]],
  passos: [
    ["Dívida ajustada", "2.400 + 600 − 400 = 2.600. Arrendamento é dívida; o caixa disponível é descontado."],
    ["FFO", "1.000 − 360 − 80 = 560. É o caixa da operação depois de juros e impostos, antes do capital de giro."],
    ["Índices centrais", "FFO/dívida = 560 ÷ 2.600 = 21,5%: significativo (20 a 30%). Dívida/EBITDA = 2.600 ÷ 1.000 = 2,6x: intermediário (2 a 3x)."],
    ["Desempate pelos complementares", "EBITDA/juros = 1.000 ÷ 360 = 2,8x e (FFO + juros)/juros = 920 ÷ 360 = 2,6x: os dois na faixa agressiva. O juro alto consome o caixa, então a leitura que representa melhor o risco é significativo (4)."],
    ["Âncora", "Risco de negócio 3 com risco financeiro 4 dá bbb−/bb+ na matriz. Com o FFO/dívida perto do piso da faixa e a cobertura fraca, fica na nota de baixo: bb+."],
    ["Liquidez", "Fontes: 400 + 560 + 400 = 1.360. Usos: 500 + 450 + 50 + 50 = 1.050. Fontes/usos = 1,3x: adequada (1,2x ou mais), sem teto."],
    ["Modificadores", "Diversificação, estrutura de capital, política financeira e governança neutras; ajuste de comparação 0. SACP: bb+."],
    ["Teto soberano", "Operação 100% no Brasil, sem receita externa: não passa no teste de estresse de default do país. O rating fica limitado ao do Brasil: BB, perspectiva estável, acompanhando o soberano."],
    ["Bônus: a debênture", "Sem garantia, recuperação estimada de 55%: nota de recuperação 3 (50% a 70%), zero degrau. A debênture também fica BB."]
  ],
  pt: "Atribuímos rating BB à Logística Alfa, limitado pelo rating do Brasil. O perfil individual (SACP) é bb+: posição de negócio satisfatória e risco financeiro significativo, com dívida ajustada de 2,6x o EBITDA e FFO/dívida de 21,5%, pressionado por juros altos. A liquidez é adequada, com fontes de 1,3x os usos. A perspectiva estável acompanha a do soberano. Poderíamos rebaixar se o FFO/dívida ficasse abaixo de 20% de forma sustentada ou se a liquidez piorasse.",
  en: "We rate Logística Alfa 'BB', capped by the sovereign rating on Brazil. The stand-alone credit profile is 'bb+', reflecting a satisfactory business risk profile and a significant financial risk profile, with adjusted debt to EBITDA of 2.6x and FFO to debt of 21.5%, weighed down by high interest rates. Liquidity is adequate, with sources covering uses by 1.3x. The stable outlook mirrors the outlook on Brazil. We could lower the rating if FFO to debt stayed below 20% or liquidity weakened."
};

/* ---------- referência técnica ---------- */
export const MATRIZ = [
  ["aaa/aa+", "aa", "a+/a", "a−", "bbb", "bbb−/bb+"],
  ["aa/aa−", "a+/a", "a−/bbb+", "bbb", "bb+", "bb"],
  ["a/a−", "bbb+", "bbb/bbb−", "bbb−/bb+", "bb", "b+"],
  ["bbb/bbb−", "bbb−", "bb+", "bb", "bb−", "b"],
  ["bb+", "bb+", "bb", "bb−", "b+", "b/b−"],
  ["bb−", "bb−", "bb−/b+", "b+", "b", "b−"]
];
export const BRP = ["Excelente", "Forte", "Satisfatório", "Razoável", "Fraco", "Vulnerável"];
export const FRP = ["Mínimo", "Modesto", "Intermediário", "Significativo", "Agressivo", "Muito alavancado"];
/* volatilidade padrão: FFO/dívida (%) e dívida/EBITDA (x), mais os de cobertura */
export const FAIXAS = [
  ["Mínimo", "acima de 60%", "abaixo de 1,5x", "acima de 15x", "acima de 13x"],
  ["Modesto", "45% a 60%", "1,5x a 2x", "10x a 15x", "9x a 13x"],
  ["Intermediário", "30% a 45%", "2x a 3x", "6x a 10x", "6x a 9x"],
  ["Significativo", "20% a 30%", "3x a 4x", "3x a 6x", "4x a 6x"],
  ["Agressivo", "12% a 20%", "4x a 5x", "2x a 3x", "2x a 4x"],
  ["Muito alavancado", "abaixo de 12%", "acima de 5x", "abaixo de 2x", "abaixo de 2x"]
];
export const frpPorFFO = v => v >= 60 ? 0 : v >= 45 ? 1 : v >= 30 ? 2 : v >= 20 ? 3 : v >= 12 ? 4 : 5;
export const frpPorDiv = v => v < 1.5 ? 0 : v < 2 ? 1 : v < 3 ? 2 : v < 4 ? 3 : v < 5 ? 4 : 5;

export const RECUP = [["1+", "100%", "+3"], ["1", "90% a 100%", "+2"], ["2", "70% a 90%", "+1"], ["3", "50% a 70%", "0"], ["4", "30% a 50%", "0"], ["5", "10% a 30%", "−1"], ["6", "0% a 10%", "−2"]];

/* default acumulado, empresas no mundo, 1981–2024 (%): 1, 3 e 5 anos */
export const DEFAULTS = { AAA: [0, 0.13, 0.34], AA: [0.02, 0.11, 0.28], A: [0.05, 0.19, 0.39], BBB: [0.14, 0.67, 1.36], BB: [0.56, 3.12, 5.75], B: [2.93, 10.46, 15.6], "CCC/C": [26.12, 41.32, 46.53] };

/* escada da escala e os soberanos da região (moeda estrangeira, dez/2026) */
export const ESCADA = [["AAA", ["AAA"]], ["AA", ["AA+", "AA", "AA−"]], ["A", ["A+", "A", "A−"]], ["BBB", ["BBB+", "BBB", "BBB−"]], ["BB", ["BB+", "BB", "BB−"]], ["B", ["B+", "B", "B−"]], ["CCC/C", ["CCC+", "CCC", "CCC−", "CC", "C"]]];
export const SOBERANOS = [
  { p: "Chile", r: "A", o: "estável", m: "Reafirmado em 25/9/2026", f: "A maior nota da América Latina. Consolidação fiscal e cobre ajudam, mas a S&P vê a dívida líquida chegando a 41% do PIB em 2029.", src: ["chile"] },
  { p: "México", r: "BBB", o: "negativa", m: "Perspectiva negativa desde mai/2026", f: "Mantido em BBB, com perspectiva negativa: o mercado leu a mudança como cobrança de medidas fiscais mais firmes.", src: ["mex"] },
  { p: "Peru", r: "BBB−", o: "estável", m: "Dois degraus abaixo de 2021", f: "Políticas macro prudentes e posição externa forte compensam a instabilidade política.", src: ["peru"] },
  { p: "Brasil", r: "BB", o: "estável", m: "Subiu de BB− em dez/2023", f: "Déficits altos e dívida subindo, compensados por posição externa forte e câmbio flutuante. T&C BBB−; escala nacional brAAA.", src: ["brsob", "suno"] },
  { p: "Colômbia", r: "BB−", o: "estável", m: "Rebaixada em 8/4/2026", f: "Desequilíbrio fiscal e política fiscal menos previsível. A Ecopetrol caiu junto, pelo teto soberano.", src: ["col"] },
  { p: "Equador", r: "B", o: "estável", m: "Elevado em 14/8/2026", f: "A primeira alta em seis anos, com melhora fiscal e mais estabilidade política.", src: ["ecu"] },
  { p: "Argentina", r: "B−", o: "estável", m: "Elevada em 10/6/2026", f: "Ajuste fiscal, inflação em queda (a S&P projetava 32% em 2026) e liquidez externa melhor. O teste é a eleição de 2027.", src: ["arg"] }
];

/* ---------- cartões do baralho S&P (w: 0, sp: true) ---------- */
const C = (id, q, a, en) => ({ id, w: 0, sp: true, q, a, en });
export const SP_CARDS = [
  C("sp1", "O que é um rating de crédito?", "Uma opinião, olhando para frente, sobre a capacidade e a disposição de um emissor pagar suas dívidas em dia. É uma ordenação relativa do risco de default, não uma garantia nem recomendação de compra ou venda.", "A forward-looking opinion on creditworthiness: a relative ranking of default risk, not a guarantee or a buy or sell recommendation."),
  C("sp2", "Onde fica a linha entre grau de investimento e grau especulativo?", "BBB− para cima é grau de investimento; BB+ para baixo é especulativo. O Brasil é BB, dois degraus abaixo da linha.", "BBB- and above is investment grade; BB+ and below is speculative grade."),
  C("sp3", "O que significam o + e o − na escala?", "Mostram a posição dentro da categoria, de AA a CCC. BB+ é a melhor nota da categoria BB, e BB− a pior. Cada passo é um degrau (notch).", "Pluses and minuses show relative standing within a category; each step is a notch."),
  C("sp4", "Perspectiva ou CreditWatch: qual a diferença?", "Perspectiva: direção provável em 6 meses a 2 anos (positiva, negativa, estável ou em desenvolvimento); positiva ou negativa indica ao menos uma chance em três de mudança. CreditWatch: horizonte curto, em geral 90 dias, quando um evento pode mudar o rating, com chance de cerca de uma em duas.", "An outlook covers six months to two years; a CreditWatch flags a likely change within about 90 days after a specific event."),
  C("sp5", "Quem decide o rating na S&P?", "Um comitê de rating, não o analista sozinho. O analista principal apresenta a análise e a recomendação, o comitê discute e vota, e decide a maioria.", "A rating committee decides by majority vote; the lead analyst presents the analysis and a recommendation."),
  C("sp6", "Quais são as etapas de um rating novo?", "Pedido do emissor e contrato; time analítico; informações e reunião com a administração; análise pelos critérios publicados; comitê; comunicação ao emissor, que pode pedir revisão com informação nova; publicação do rating e do relatório; monitoramento contínuo.", "Request, analysis, management meeting, committee, notification and possible appeal, publication, then surveillance."),
  C("sp7", "Escala nacional ou global?", "Global compara emissores de todos os países e inclui o risco do país. A nacional (prefixo br) ordena o risco só dentro do Brasil: brAAA é o melhor crédito do país, e a escala não se compara com a de outros países. Desde 18/8/2025, os ratings br são da S&P National Ratings Brasil.", "Global scale compares issuers worldwide; the 'br' national scale ranks credit risk only within Brazil."),
  C("sp8", "Por que quase nenhuma empresa brasileira tem rating global acima de BB?", "Pelo risco soberano. A S&P só põe uma empresa acima do rating do país se ela passar num teste de estresse de default do governo, e mesmo assim dentro do limite da avaliação de transferência e conversibilidade (T&C), que no Brasil é BBB−. Bancos costumam ficar limitados ao rating do país.", "Because of sovereign risk: issuers can exceed the sovereign only if they pass a sovereign default stress test, within the T&C limit."),
  C("sp9", "Qual o rating do Brasil na S&P, e por quê?", "BB, perspectiva estável (T&C BBB−; escala nacional brAAA). Subiu de BB− para BB em dez/2023. Pesam os déficits fiscais e a dívida alta; ajudam a posição externa forte, o câmbio flutuante e o banco central autônomo com metas de inflação.", "BB, stable: fiscal deficits and high debt, offset by a strong external position and a flexible exchange rate."),
  C("sp10", "SACP ou ICR?", "SACP é o perfil de crédito individual, escrito em minúsculas (bbb). O ICR é o rating final do emissor, depois do suporte de grupo ou de governo e de limites como o teto soberano. O Banco do Brasil tem SACP bbb e rating BB.", "The SACP is the stand-alone profile; the issuer credit rating adds support and caps such as the sovereign."),
  C("sp11", "Como a S&P chega ao rating de uma empresa?", "Risco de negócio (país, setor e posição competitiva) mais risco financeiro (caixa contra dívida) dão a âncora. Modificadores (diversificação, estrutura de capital, política financeira, liquidez, governança e comparação com pares) levam ao SACP. Suporte de grupo ou governo e o teto soberano levam ao ICR.", "Business risk plus financial risk gives the anchor; modifiers give the SACP; support and caps give the issuer rating."),
  C("sp12", "Quais são os dois índices centrais do risco financeiro?", "FFO/dívida e dívida/EBITDA, com os ajustes da S&P. Complementares: CFO/dívida, FOCF/dívida, DCF/dívida, (FFO + juros)/juros pagos e EBITDA/juros.", "The core ratios are FFO to debt and debt to EBITDA, supported by coverage and payback ratios."),
  C("sp13", "FFO/dívida de 25% e dívida/EBITDA de 3,5x, volatilidade padrão: qual o risco financeiro?", "Significativo (4 de 6): as faixas são 20% a 30% e 3x a 4x.", "Significant: 20-30% FFO to debt and 3-4x debt to EBITDA."),
  C("sp14", "Por que o risco de negócio pesa mais no grau de investimento?", "Em empresas fortes, a posição competitiva sustenta o crédito ao longo do ciclo. No especulativo, quem separa uma nota da outra é a alavancagem. Na matriz, risco de negócio excelente com risco financeiro máximo ainda dá bbb−/bb+.", "Business risk drives investment-grade anchors; financial risk drives speculative-grade anchors."),
  C("sp15", "O que entra na dívida ajustada da S&P?", "Dívida financeira mais arrendamentos, déficit de planos de pensão, a parte de híbridos tratada como dívida e outras obrigações parecidas com dívida, menos o caixa que a S&P considera disponível.", "Reported debt plus leases, pension deficits and debt-like items, minus accessible cash."),
  C("sp16", "O que é FFO?", "Funds from operations: EBITDA menos juros líquidos pagos e impostos correntes. É o caixa da operação antes do capital de giro, disponível para pagar dívida.", "EBITDA minus net cash interest and current taxes."),
  C("sp17", "Como a S&P avalia a liquidez de uma empresa?", "Fontes sobre usos em 12 meses: caixa, FFO e linhas comprometidas contra vencimentos, capex, dividendos e capital de giro. Adequada pede 1,2x ou mais, além de testes qualitativos. Liquidez abaixo de adequada limita o SACP a bb+; fraca, a b−.", "Sources over uses for 12 months; adequate needs at least 1.2x. Less than adequate caps the SACP at bb+, weak at b-."),
  C("sp18", "O que é o rating de recuperação?", "Nota de 1+ a 6 para a recuperação esperada de uma dívida num default. Define quantos degraus a emissão fica acima ou abaixo do emissor: 1+ (100%) +3; 1 (90% a 100%) +2; 2 (70% a 90%) +1; 3 e 4 (30% a 70%) zero; 5 (10% a 30%) −1; 6 (0% a 10%) −2.", "Recovery ratings from 1+ to 6 set the notching of an issue relative to the issuer rating."),
  C("sp19", "Default acumulado em 5 anos por categoria?", "Empresas no mundo, 1981 a 2024: BBB 1,36%; BB 5,75%; B 15,6%; CCC/C 46,5%. Ao descer de categoria no grau especulativo, o risco multiplica.", "Five-year cumulative default rates: BBB 1.36%, BB 5.75%, B 15.6%, CCC/C 46.5%."),
  C("sp20", "Como a S&P analisa um banco?", "Âncora pelo BICRA (risco econômico e do setor bancário do país); depois posição de negócio, capital e rentabilidade, posição de risco, funding e liquidez dão o SACP. Por fim, suporte e o limite do soberano. Banco do Brasil: âncora bb+, posição de negócio muito forte (+2), SACP bbb, rating BB.", "Bank anchor from BICRA, then business position, capital and earnings, risk position, funding and liquidity."),
  C("sp21", "Como se dá rating a um FIDC?", "O rating é das cotas (sênior, mezanino). A S&P olha a carteira (atraso e perda por safra, concentração), o cedente e o servicer, o reforço de crédito (subordinação, excesso de spread, reservas, gatilhos), os riscos legais e de contraparte e um fluxo de caixa sob estresse. O sufixo (sf) marca ratings de finanças estruturadas.", "Tranches are rated on pool performance, credit enhancement, legal and counterparty risks and cash flow stresses; (sf) flags structured finance."),
  C("sp22", "O que é subordinação?", "A parte do fundo que absorve as primeiras perdas (cotas subordinadas ou mezanino). Com 20% de subordinação, a carteira pode perder 20% antes de a sênior perder algo. Quanto maior o estresse que a cota aguenta, maior o rating.", "Subordination absorbs first losses and protects senior notes."),
  C("sp23", "CRI e CRA: o que define o rating?", "Se o lastro é a dívida de uma empresa só, o rating segue o risco dela: em jul/2026, CRAs de risco SLC Agrícola caíram junto com a empresa. Se é uma carteira pulverizada, a análise é de estrutura, como num FIDC.", "Single-obligor CRIs and CRAs follow the obligor's credit; granular pools are analyzed like FIDCs."),
  C("sp24", "Como uma agência de rating ganha dinheiro?", "Quem paga é o emissor (issuer-pays). Há receita de transação (emissões novas) e de não transação (acompanhamento e programas). O conflito é tratado com independência: quem analisa não negocia preço, quem decide é o comitê, os critérios são públicos e há regulação.", "Issuer-pays model, with transaction and non-transaction revenue; independence comes from committees, public criteria and regulation."),
  C("sp25", "Quais são as divisões da S&P Global?", "Desde a cisão da Mobility, em 1/7/2026: Ratings, Market Intelligence, Energy e S&P Dow Jones Indices. Receita de 2025: US$ 15,3 bilhões (+8%). CEO: Martina Cheung.", "Ratings, Market Intelligence, Energy and S&P Dow Jones Indices after the Mobility spin-off."),
  C("sp26", "O que faz um estagiário de ratings?", "Coleta dados, alimenta o modelo com as demonstrações do emissor, calcula índices, prepara material de monitoramento e de comitê, pesquisa setores e apoia relatórios. Em alguns times, assiste a comitês como ouvinte.", "Collects data, inputs financial statements, computes ratios, prepares committee and surveillance material and researches sectors."),
  C("sp27", "O que é default para a S&P?", "Não pagar juros ou principal no prazo, depois do período de cura; pedir recuperação judicial ou falência; ou uma troca de dívida em dificuldade (distressed exchange), em que o credor recebe menos do que foi prometido. As notas são SD (default seletivo) e D.", "Missed payment after any grace period, bankruptcy filing, or a distressed exchange; rated SD or D."),
  C("sp28", "Por que o Banco do Brasil tem SACP bbb e rating BB?", "Porque a S&P limita os bancos que operam no Brasil ao rating do país: a exposição a ativos domésticos, inclusive títulos públicos, faz o banco sofrer junto num default do governo. Na análise, aparece como fator adicional de −3.", "Banks in Brazil are capped at the sovereign because of their exposure to domestic assets."),
  C("sp29", "O que é a avaliação de T&C?", "Transfer and convertibility: o risco de o governo impedir que empresas troquem reais por dólares ou mandem dinheiro para fora para pagar dívida. No Brasil é BBB−; o rating em moeda estrangeira de uma empresa brasileira costuma ficar dentro desse limite.", "The transfer and convertibility assessment caps foreign currency ratings; Brazil's is BBB-."),
  C("sp30", "Ratings S&P na América do Sul (dez/2026)?", "Chile A estável; México BBB negativa; Peru BBB− estável; Brasil BB estável; Colômbia BB− (rebaixada em abr/2026); Equador B (elevado em ago/2026); Argentina B− (elevada em jun/2026).", "Chile A, Mexico BBB, Peru BBB-, Brazil BB, Colombia BB-, Ecuador B, Argentina B-."),
  C("sp31", "Por que a Colômbia foi rebaixada, e o que houve com a Ecopetrol?", "Em 8/4/2026, a S&P cortou a Colômbia de BB para BB− por desequilíbrio fiscal e política fiscal menos previsível. A Ecopetrol caiu junto para BB−, embora o SACP siga bb+: o rating dela é limitado pelo do país.", "Colombia went to BB- on fiscal slippage; Ecopetrol followed, capped by the sovereign despite a bb+ SACP."),
  C("sp32", "Por que a Argentina subiu para B−?", "Em jun/2026, a S&P elevou de CCC+ para B−, estável, pelo ajuste fiscal, a queda da inflação, a melhora da liquidez externa e o acesso a financiamento voluntário. Ainda seis degraus abaixo do grau de investimento.", "Argentina rose to B- on fiscal adjustment, lower inflation and better external liquidity."),
  C("sp33", "Selic e crédito agora (dez/2026)?", "Selic mantida em 13,75% em 9/12, a segunda pausa, depois de cinco cortes de 0,25 ponto desde 15%. Juro alto aperta a cobertura de juros das empresas endividadas e a inadimplência de famílias e do agro.", "The Selic rate is 13.75% after five cuts from 15%; high rates squeeze interest coverage.")
];
