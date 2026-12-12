# Trilha de crédito, valuation e deals

Site de estudo de 20 semanas para entrevistas de crédito, private credit, DCM, ECM, private equity e M&A, com um nível extra para o processo de estágio em ratings na S&P Global.

**Endereço:** https://matheusserroni-88.github.io/trilha-credito-deals/

## Como o site se organiza

Cada seção é uma aba, com o conteúdo e os recursos dela juntos. No computador, as abas ficam no menu lateral; no celular, quatro atalhos ficam na barra de baixo e o resto em "Mais". Enquanto o processo da S&P estiver ativo (até 30 dias depois da data da entrevista), a barra mostra Hoje, Nível S&P, Semana e Cartões; depois, volta a Hoje, Semana, Cartões e Contas. O endereço acompanha a aba (`#cartoes`, `#contas`, `#mapa`...), então o voltar do navegador funciona e dá para abrir direto numa aba.

| Grupo | Abas |
|---|---|
| Estudar | Hoje, Nível S&P, Semana, Trilha, Mapa do crédito |
| Praticar | Cartões, Contas, Simulado, Sabatina, Inglês |
| Apoio | Ferramentas, Caderno de erros, Painel |
| Referência | Materiais, Smart Fit, Método, Ajustes |

O visual é parente do Atlas de Paisagens: fundo azul-noite (ou areia, no tema claro), brasa como cor de ação e uma cor por fase, que acompanha a trilha do mapa às semanas. Títulos em Fraunces, texto em Figtree e rótulos em DM Mono, servidos pelo próprio site para funcionar offline (licença SIL OFL, em `fonts/`). Ícones do Lucide (licença ISC).

## O que esta versão faz

- **App no celular e no computador:** dá para instalar (no iPhone, Compartilhar e depois "Adicionar à Tela de Início") e funciona offline.
- **Semana a semana:** explicador animado com narração, os 5 blocos com material gratuito, perguntas para responder sem olhar e folha da semana para imprimir.
- **Cartões com revisão espaçada:** opção de escrever a resposta antes de ver, quiz relâmpago de 60 segundos e cartões em áudio (pergunta, pausa para pensar, resposta e a frase em inglês) com a tela acesa.
- **Treino de contas:** 26 tipos de problema (6 do Nível S&P) com números novos a cada vez, da margem EBITDA ao ICSD e à cascata de um FIDC, com resolução passo a passo. Os tipos que você mais erra aparecem mais.
- **Simulado de entrevista** com tempo e autocorreção; o botão "Pedir correção ao Claude" leva tudo para uma conversa nova.
- **Sabatina e feedback de inglês:** fora do Claude, o botão monta o pedido completo e abre o claude.ai.
- **Ferramentas com micro Excel:** 9 calculadoras, cada uma com a mesma conta montada em planilha, e a planilha livre.
- **Painel:** domínio por fase, cartões por caixa, contas por tipo, simulados, onde você mais erra e o que fazer agora.
- **Sessão guiada:** 10 minutos de cartões, 25 de bloco novo e 5 de caderno de erros, com contagem, aviso na troca e tela acesa.
- **Busca em tudo** (tecla / ou Ctrl+K), atalhos (tecla ?), tema claro ou escuro, Mapa do crédito, materiais e dossiê da Smart Fit.
- **Progresso:** fica no navegador. Para levar a outro aparelho, use "Exportar arquivo" ou "Copiar código" na aba Ajustes. O lembrete diário vai para a agenda em .ics ou pelo Google Agenda.

A voz e o ditado usam os do próprio navegador (Chrome e Edge no computador; Chrome e Safari no celular).

Existe também uma versão dentro do Claude (https://claude.ai/artifact/XCdg7TCepyxY7JGSvMz7bi), com a sabatina e o feedback rodando na própria página e o progresso salvo na conta. Ela é separada: não recebeu as novidades desta versão, e o progresso das duas não se mistura.

## Nível S&P

Aba liberada desde já, fora das 20 semanas, para o estágio em ratings na S&P Global em São Paulo. A data da entrevista fica editável no Plano, e a faixa no topo do Hoje conta os dias.

- **Plano:** contagem regressiva, etapas do processo, agenda dos dias até a entrevista, como deve ser a conversa, a cola para imprimir e um campo para anotar tudo depois.
- **RH:** pitch editável em português e inglês com cronômetro, as 3 razões para a S&P, histórias no formato STAR, ponto a desenvolver, 16 perguntas prováveis com roteiro, o que perguntar e o que não dizer.
- **A S&P, Ratings, Metodologia, Estruturados e América do Sul:** a empresa e o time de São Paulo pelas vagas, a escala com o default de cada categoria, perspectiva e CreditWatch, como nasce um rating, escala nacional e teto soberano, a matriz de âncora interativa, faixas do risco financeiro, liquidez, bancos (o caso Banco do Brasil), recuperação, a cascata de perdas de um FIDC e os ratings soberanos da região.
- **Treino:** simulado de RH e técnico com cronômetro (português ou inglês), o case da Logística Alfa passo a passo e atalhos para os 33 cartões da S&P, os 6 tipos de conta da S&P e a sabatina no escopo "Entrevista S&P".

Os cartões da S&P entram na revisão diária aos poucos (9 por dia) e podem sair dela pela chave no Treino. O conteúdo fica em `js/sp_dados.js`, com as fontes de cada número.

## As fases

1. Contábil com olho de caixa (semanas 1 a 4)
2. Valuation (5 a 8)
3. Crédito e estrutura de capital (9 a 12)
4. Deals: LBO, private equity, M&A e ECM (13 a 16)
5. Crédito a fundo (17 a 20): private credit e direct lending; leveraged, acquisition e project finance; structured finance (securitização, FIDC, CRI e CRA); e private credit de novo, mais a fundo, com o caso final

Entre a 16 e a 17 fica a ponte **Mapa do crédito**: como o ecossistema funciona, quem faz o quê, o dia a dia de cada área e onde as vagas aparecem.

## Estrutura

```
index.html            esqueleto: menu lateral, topo e barra de abas do celular, e uma <section class="view"> por aba
css/app.css           todo o visual (tema escuro, que é o padrão, e claro)
js/app.js             estado, sincronização com a conta, mapa, semana, cartões, sabatina, hub de inglês, erros
js/abas.js            as abas: lista, menu lateral, barra do celular, folha "Mais", navegação pelo endereço e selos
js/icones.js          ícones embutidos (Lucide)
js/conteudo.js        fases, semanas, cartões, materiais e o dossiê da Smart Fit  ← edite aqui o conteúdo
js/explicadores.js    20 explicadores animados (um por semana), o do Mapa do crédito e o player com narração
js/ferramentas.js     9 calculadoras (covenant, ponte EV/IFRS 16, DCF, paper LBO, accretion/dilution, retorno de um empréstimo,
                      capacidade de dívida, dívida pelo ICSD e cascata de perdas), cada uma com o modo "Como fica no Excel"
js/ecossistema.js     o Mapa do crédito (a ponte entre as semanas 16 e 17)
js/sp.js              a aba Nível S&P: plano, RH, partes técnicas, matriz, cascata do FIDC, simulado e case
js/sp_dados.js        o conteúdo do Nível S&P (pitch, histórias, perguntas, cartões, soberanos, fontes)  ← edite aqui
js/contas.js          treino de contas: geradores de problema, conferência e resolução
js/quiz.js            quiz relâmpago
js/audio.js           cartões em áudio
js/painel.js          painel de progresso
js/sessao.js          sessão guiada
js/busca.js           busca em tudo
js/extras.js          tema, impressão, backup, lembrete e atalhos
js/nativo.js          voz, ditado e tela acesa do navegador; atalho para abrir pedidos no Claude
js/pwa.js             instalação, offline e aviso de versão nova
js/ui.js              avisos e painéis sobrepostos
sw.js                 service worker (gerado por tools/gerar_sw.py)
manifest.webmanifest  dados do app instalável; ícones em icons/
fonts/                Fraunces, Figtree e DM Mono (woff2) e as licenças
js/planilha.js        micro Excel: motor de fórmulas, os 9 modelos montados em células e a planilha livre
js/simulado.js        simulado de entrevista com tempo e correção
js/glossario.js       71 termos português e inglês e 18 frases prontas de entrevista
js/util.js            datas, números e texto seguro
```

## Micro Excel

Cada ferramenta tem dois modos: a calculadora e a mesma conta montada numa planilha (premissas em azul, fórmulas em preto). Dá para editar qualquer célula, ver a fórmula na barra ou com "Mostrar fórmulas" e restaurar o modelo original. A "Planilha livre" serve para testes do zero.

Fórmulas começam com `=` e aceitam nomes em português ou inglês: SOMA/SUM, MÉDIA/AVERAGE, MÍNIMO/MIN, MÁXIMO/MAX, ABS, ARRED/ROUND, POTÊNCIA/POWER, VPL/NPV, TIR/IRR e SE/IF, com `;` ou `,` entre argumentos, referências com `$`, intervalos `A1:B3`, `%`, `&` e comparações. Erros seguem o Excel: `#DIV/0!`, `#NOME?`, `#VALOR!`, `#NÚM!` e `#CIRC!` para referência circular. As edições ficam salvas por ferramenta.

## Inglês

Uma aba só, com quatro partes: pergunta da semana (com tempo, ditado e feedback do Claude), vocabulário em repetição espaçada (71 termos, revisões em 1, 3, 7, 15 e 30 dias), frases prontas de entrevista e o glossário com busca.

## Onde o progresso fica

No `localStorage` do navegador, na chave `trilha-credito-deals-v1`. Nada sai do aparelho. Na versão do Claude, o progresso fica na base de dados do artifact, no documento `state/main`.

## Recursos do navegador e do Claude

Fora do Claude, a página usa a voz (`speechSynthesis`), o ditado (`SpeechRecognition`) e a tela acesa (`Wake Lock`) do navegador, e as partes de IA abrem uma conversa nova no claude.ai com o pedido pronto. Dentro do Claude, usa `db`, `user`, `sample`, `tts` e `dictation`.

## Depois de editar

Rode `python3 tools/gerar_sw.py`. Ele refaz o `sw.js` com a lista de arquivos e uma versão nova; sem isso, o app instalado continua mostrando a versão antiga. Quem estiver com o site aberto vê o aviso "Há uma versão nova" e atualiza com um toque.

## Rodar localmente

```
python3 -m http.server 8000
```
e abra `http://localhost:8000`. Módulos ES não carregam por `file://`.

## Como editar um explicador

Cada cena em `js/explicadores.js` tem título (`t`), narração por passo (`n`) e elementos (`e`). Cada elemento começa com `[tipo, passo]` e aparece naquele passo. O cabeçalho do arquivo lista os tipos (caixa, coluna, texto, seta, caminho, barra, linha, destaque, círculo). O desenho usa uma tela de 480 × 340.
