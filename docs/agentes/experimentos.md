# Caderno de experimentos

O ciclo que separa o CRO sênior do júnior: toda aposta vira uma linha AQUI,
com hipótese, métrica e um veredito que fica aberto até ser fechado com
dado. A rodada semanal do CRO COMEÇA fechando os vereditos vencidos e só
depois abre aposta nova.

## Como registrar

Cada experimento é uma seção com este formato:

    ## [id-do-experimento] Título curto
    - Estado: PROPOSTO | ABERTO | FECHADO
    - Tipo: mudanca-direta | teste-ab
    - Alvo no funil: qual passagem quer melhorar (ver "Onde o funil quebra"
      no painel; a maior quebra é o alvo natural)
    - Tese BeSci: o princípio, por que ele se aplica AQUI, e o que cada
      variante muda na jornada (A = atual, B = proposta), explicado para o
      dono decidir sem abrir código
    - Métrica: o número exato que deve se mover · Duração mínima de leitura
    - Aprovação: aguardando o dono | aprovada pelo dono em DATA
    - Início: data · Ler a partir de: data (mínimo 2 semanas depois)
    - Antes: o valor no início (ou "série curta, base qualitativa")
    - Veredito: (aberto) | FUNCIONOU | NAO FUNCIONOU | INCONCLUSIVO + o porquê

Regras:
- Uma aposta nova por rodada, no máximo. Duas mudanças na mesma tela ao
  mesmo tempo = aprendizado nenhum.
- **Teste A/B só liga com aprovação do dono** (decisão do Rodrigo,
  2026-08-23): o agente registra como PROPOSTO com a tese completa e leva a
  proposta no artifact; NÃO ativa no código. Quando o Rodrigo aprovar (em
  qualquer sessão), quem implementar registra a aprovação aqui e ativa em
  lib/app/experimentos.ts. Mudança direta de baixo risco (sem variantes)
  continua na alçada normal, sem aprovação prévia.
- Teste A/B usa a infra de variantes (lib/app/experimentos.ts): registrar o
  id do experimento igual ao do código. Leitura por variante na view
  experimentos_resultados (via /api/dados, painel ou SQL).
- Com pouco volume, o veredito honesto é INCONCLUSIVO, AGUARDANDO VOLUME;
  reabrir quando a mídia ligar. Nunca fechar no achismo.
- Veredito fechado vira aprendizado na skill besci.md quando ensina algo.

## Os três níveis de um número (15/09/2026)

Todo número que entra em "Antes" ou em "Veredito" é de um destes três níveis,
e o nível tem que estar dito. Eles não se substituem, e o de cima não prova o
de baixo.

1. **Atividade.** Quantas pessoas foram EXPOSTAS à mudança: viram a tela,
   receberam o e-mail, caíram na variante B. Não diz nada sobre ter
   funcionado. Diz se o experimento chegou a acontecer.
2. **Conversão observada.** Quantas, entre as expostas, fizeram a coisa.
   É associação, e só. "Assinou depois de receber" não é "assinou por causa
   de". A pessoa que ia assinar de qualquer jeito também aparece aqui.
3. **Incremento estimado.** A diferença contra o grupo comparável: a variante
   A do sorteio, ou o mesmo período antes da mudança. É o único nível que
   sustenta a palavra FUNCIONOU.

As regras que saem disso:

- **Veredito FUNCIONOU ou NAO FUNCIONOU exige nível 3.** Com nível 1 ou 2 o
  veredito honesto é INCONCLUSIVO, e o texto diz qual nível faltou.
- **PROPOSTA DE REDAÇÃO, do CRO em 01/01/2027, para o dono ou o Diretor
  aceitarem ou recusarem.** A revisão do dono de 28/12 apontou (ponto 2) que o
  caderno se contradiz: a régua diz que nível 1 ou 2 dá INCONCLUSIVO, e dois
  vereditos meus de 25/12 saíram FUNCIONOU e NÃO FUNCIONOU marcados como nível 2.
  **Reli a régua antes de propor mexer nela, e a contradição não está na régua:
  está no meu rótulo.** O nível 3 já é definido aqui como "a diferença contra o
  grupo comparável: a variante A do sorteio, **ou o mesmo período antes da
  mudança**". Os dois vereditos compararam contra o período anterior, logo eram
  nível 3 e eu os chamei de 2.
  - **Por que eu os chamei de 2, e por que isso também tinha razão de ser:** as
    duas apostas nasceram escritas como "nível 2, e nunca 3, porque é mudança
    direta, sem variante, então não existe braço comparável". Antes e depois no
    mesmo produto é mais fraco que braço sorteado: ele carrega o tempo junto
    (composição da chegada, sazonalidade, outras mudanças da casa na mesma
    janela). A régua atual mete os dois no mesmo balde.
  - **A proposta, então, é partir o nível 3 em dois, e não afrouxar nada:**
    - **3a, braço sorteado.** A variante A do mesmo sorteio. O tempo é o mesmo
      para os dois lados por construção.
    - **3b, antes e depois no mesmo produto.** Sustenta FUNCIONOU **desde que o
      veredito nomeie o que mudou junto no tempo** (no `conta-que-sabe...`, o
      denominador por semana que saiu de ~198 para ~232; no `quiz-no-dia-1`, a
      dose intermediária da semana só-web, que é o que torna aquele 3b quase tão
      forte quanto um 3a).
    - E **o rótulo vai escrito em todo veredito**, para ninguém ler um 3b como se
      fosse um 3a.
  - **Enquanto a proposta não for aceita**, os dois vereditos de 25/12 ficam
    relabelados abaixo como **nível 3 (antes e depois)**, que é o que a régua de
    hoje já permite, e não como nível 2. Não mudei nenhuma conclusão, só o rótulo
    que estava errado.
- **Atividade zero não é veredito, é diagnóstico de exposição.** Foi o caso
  dos quatro experimentos da rotina do carro em 15/09: adoção zero porque
  estavam presos atrás da 2.6, que não saiu. Isso não é "não funcionou", é
  "ninguém viu". Fechar ali teria enterrado quatro apostas por engano.
- **Nunca atribuir receita inteira a um contato.** Assinatura que aconteceu
  depois de um e-mail não é "assinatura trazida pelo e-mail". Se quiser dizer
  que o e-mail trouxe, precisa do nível 3, e sem ele o número vai escrito
  como "assinou depois de", que é o que de fato se sabe.
- **Custo e receita separados.** Quando o custo não foi informado, a margem
  fica "não calculada", e não zero.

A régua veio do protótipo de oficina que o dono mandou em 15/09, seção 8, que
separa atividade de conversão observada de estimativa incremental e proíbe
chamar orçamento aprovado de "receita recuperada". O documento era de outro
produto; a disciplina serve para este.

Esta régua é convenção escrita, não tem conferência automática atrás dela. A
única coisa que a faz valer é quem escreve o veredito.

## Experimentos

## [servico-em-tres-campos] O formulário de serviço pede o que o calendário precisa, e o resto vira opcional
- Estado: **APROVADO PELO DONO EM 23/12/2026**, e o caderno ficou nove dias
  dizendo "aguardando o dono" depois disso. Corrigido em 01/01/2027, pela revisão
  do dono de 28/12 (ponto 5). **Erro meu de estado**: a aprovação está no diário
  do Diretor de 23/12 e eu reli o caderno em 25/12 sem cruzar com ela.
  **Não implementado ainda**, e isso é o que importa agora: aprovado não é ligado.
- **O QUE FALTA, dito com o que eu sei hoje:** é teste A/B de verdade (duas
  variantes no `EXPERIMENTOS`), e o `EXPERIMENTOS` está vazio desde 23/10. O
  braço novo pede três campos no registro de serviço; a régua de parada e a
  métrica de guarda estão escritas abaixo desde 06/11. Eu não ligo nada nesta
  rodada porque a revisão do dono de 28/12 me mandou comparar os dois portões do
  aviso antes de investir, e porque ligar A/B na mesma semana em que eu mexo em
  copy de convite contamina as duas leituras.
- Tipo: teste-ab
- **O ALVO, e ele não está no `quebraFunil` do retrato.** Desde 19/10, **125
  aparelhos tocaram em "Registrar serviço"** na tela do carro (`clicou_atalho`
  com origem `carro:servico`, mais 41 pela origem `servico`), e por semana:

      semana    tocaram no atalho   salvaram em 1 h   salvaram algum dia
      05/10            16                  2                  3
      12/10            52                  6                  6
      19/10            59                 10                 13
      26/10            62                  9                 11
      02/11            36 (parcial)        5                  6

  **85 de cada 100 que pedem para registrar um serviço nunca salvam um.** A
  razão é estável nas cinco semanas (12 a 17 de cada 100 salvam), com
  denominador de 52 a 62 por semana. Nenhuma linha do `quebraFunil` cobre este
  degrau, pelo mesmo motivo do portão da conta em 16/10: ele não estava no
  funil canônico.
- **MÉTRICA LIDA NO INSTRUMENTO HOJE** (critério 11): numerador e denominador
  existem os dois no `funil_eventos` desde 07/10 (quando o `clicou_atalho`
  nasceu), por aparelho, com série semanal. Hoje: 9 de 62 na última semana
  fechada.
- **POR QUE ISTO É O DEGRAU DE RETENÇÃO QUE IMPORTA.** De 678 contas com
  estado, **651 têm carro e 62 têm serviço**. O serviço é o que faz o app ter
  assunto no mês seguinte: gasto de carro é mensal, problema de carro é raro, e
  a linha do calendário que eu mudei em 09/10 promete somar o custo de 12 meses,
  o que só existe para quem registra. E dos 62 que registraram um, **31
  registraram dois ou mais**: quem atravessa a primeira vez volta. A barreira é
  a primeira.
- Tese BeSci: fricção, e é o mesmo princípio que deu o primeiro FUNCIONOU desta
  casa em 02/10. A regra que ficou daquele veredito era literal: **antes de
  escrever copy nova para uma tela que converte mal, contar os campos dela.**
  Contados, no formulário de serviço: o que foi feito (com busca e um seletor de
  subsistema por item), a data, o km, a oficina, o total, as peças (nome e valor,
  repetível), as notas e a foto. **Oito grupos de campo**, dos quais três são
  listas que crescem.
  - **A = o formulário de hoje**, com os oito grupos numa tela.
  - **B = três campos para salvar**: o que foi feito, quando, e quanto custou. O
    botão salva com esses três. Km, oficina, peças, notas e foto continuam
    existindo, e aparecem depois de salvar, no registro, com uma linha dizendo o
    que cada um destrava (o km alimenta o calendário de revisões; a oficina
    alimenta a comparação de preço). É exatamente o desenho que venceu no
    cadastro de carro: salvar com o mínimo, completar depois com o ganho
    nomeado.
- **A DÚVIDA HONESTA, e é por isso que isto é teste e não mudança direta.** No
  cadastro de carro, encurtar foi ganho puro, porque marca, modelo e ano bastam
  para o app trabalhar. Aqui NÃO é óbvio: o valor do registro para a pessoa é a
  conta do gasto, e um registro sem total não soma nada; um registro sem km não
  move o calendário de revisões. **B pode trocar 85 de cada 100 que não salvam
  nada por registros que não servem para nada**, e essa é uma troca ruim que o
  número bruto de "salvou" esconderia. Por isso a métrica tem duas metades.
- Métrica, e as duas metades contam:
  1. **passagem:** de quem toca no atalho, quantos salvam em 1 hora (hoje 9 de
     62, 15 de cada 100);
  2. **guarda, que é o que impede o falso ganho:** dos serviços salvos, quantos
     têm total preenchido e quantos têm km. Se a passagem dobrar e a fração com
     total cair pela metade, **B não venceu**, e isso está escrito antes.
  · Duração: 2 semanas, ou até 40 toques por braço
- **Denominador esperado por braço, com o número de hoje** (régua de 02/10):
  52 a 62 toques por semana, logo 26 a 31 por braço por semana, e o critério de
  parada de 40 por braço chega em duas semanas. **O braço menor passa o
  critério**, então a aposta não nasce condenada como a de plataforma de 02/10.
- Nível da régua: **3**, porque há braço comparável e sorteio por aparelho. O
  sorteio foi testado em 30/10 sobre 1.996 aparelhos reais e está correto
  (z de 1,12, concordância entre dois ids em exatos 50%).
- **Aprovação: aguardando o dono.** É teste A/B, e teste A/B só liga com a sua
  aprovação. Não toca em preço, plano, oferta de loja nem passo legal: o que
  muda é quantos campos o botão de salvar exige, e nada é apagado nem escondido
  de quem quiser preencher.
- **Área livre:** nenhum outro A/B está ativo (o `onboarding-curto` encerrou em
  23/10 e o `cadastro-em-duas-etapas` em 02/10), e o
  `primeiro-servico-com-ganho-nomeado`, que era a aposta aberta desta área,
  fecha nesta mesma rodada.
- Início: (não começou) · Ler a partir de: 2 semanas depois de a versão com o
  teste passar de metade dos aparelhos ativos, pela régua de 17/10
- Antes: 9 de 62 salvam em 1 hora (semana de 26/10); 62 de 651 contas com carro
  têm algum serviço; 31 dos 62 têm dois ou mais
- Veredito: (não começou)

## [compra-avulsa-por-momento] Pagar pelo problema ou pelas perguntas, sem mensalidade
- Estado: **ABERTO desde 14/11/2026** (era PROPOSTO; a mudança de estado é de
  04/12, com atraso meu: a rodada de 27/11 que ia fazer isso se perdeu antes do
  commit, e eu não a tinha registrado em lugar nenhum)
- **O RELÓGIO, lido no instrumento e não suposto pela data.** A régua do dono
  (17/10) manda contar quatro semanas depois de a versão passar de metade dos
  aparelhos ativos, conferido em `versao`. Esta sessão não alcança o banco
  (quinta rodada), então quem leu foi a Engenharia, no `funil_eventos`, em
  21/11, e está no diário dela: **Android 3.4 com 392 aparelhos e 3.3 com 60**.
  Ou seja a 3.4 estava em 86 de cada 100, e passou de metade entre 14/11 (quando
  o instrumento da oferta começou a medir) e 21/11. **Ler o veredito a partir de
  16/12/2026.** Antes disso, leitura parcial, e dita assim.
- **PRÉ-REQUISITO CUMPRIDO.** Esta aposta exigia contar quem bate no limite do
  Biela antes de qualquer número. Já conta: 3 recusas em 7 dias e 22 em 30.
- **LEITURA PARCIAL DE 04/12/2026** (retrato das 09h00 UTC, `vendas.vendaAvulsa`),
  e ela NÃO é o veredito:
  - 7 dias: 38 podiam ver, 34 viram, 1 tocou, **0 compraram**, 3 recusas.
  - desde 14/11 21h50 UTC: 99 podiam ver, **89 viram, 6 aparelhos tocaram 9
    vezes** (`pacote_2` 5, `passe_7d` 4), **0 compraram**, 22 recusas.
  - A regra de decisão escrita em 05/11 pede mais de 100 exposições para o zero
    valer. São 89, e no ritmo de hoje as 100 chegam antes de 16/12, então o
    relógio é o que manda.
- **E AQUI ESTÁ O PROBLEMA QUE ESTA RODADA ACHOU, porque ele decide o veredito
  de 16/12.** A regra do dono manda concluir, se o zero continuar, que "o
  problema não é a forma do preço, e a conversa volta ao que o app oferece".
  Essa conclusão só vale se a porta ABRIA. O QA consertou em 02/12 a palavra
  errada da frase ("abriram o checkout" para um número de TOQUE: o
  `tentou_avulsa` sai antes de `abrirCheckout`) e mandou a falha da rota para
  `app_erros` com origem `checkout-avulsa`. **Só que esse rastro não chega ao
  retrato**: o coletor lê `app_erros` sem a coluna `origem`, e o `erros7d`
  agrupa por mensagem num top de cinco. Então ninguém que leia só o retrato
  pode dizer se há rastro. Em 04/12 eu procurei: as duas ocorrências de
  "checkout-avulsa" no retrato são a própria frase explicativa, e nenhuma é
  linha de erro. **Isso não é "não há falha": é "não dá para ver".** Conserto da
  frase e a linha para o Analista estão em 04/12; até a coluna entrar, **o
  veredito de 16/12 não pode concluir desinteresse.**
- **A CONTAMINAÇÃO QUE ESTA APOSTA MANDOU OLHAR, e o número veio ruim, e piora.**
  Estava escrito aqui que o corte do Biela grátis de 3 para 1 em 05/11 tinha de
  ser olhado, "e se as perguntas caírem muito mais do que as compras compensam,
  o corte foi caro". Três janelas de 30 dias do mesmo pacote: **304 até 05/11
  (praticamente toda antes do corte), 185 até 27/11, 144 até 04/12.**
  - **As duas janelas de depois concordam sobre a taxa, e é isso que sustenta a
    causa.** A janela até 27/11 tem 8 dias de antes dentro dela e implica 4,72
    perguntas por dia depois do corte; a janela até 04/12 tem 1 dia e implica
    4,62. Duas contas independentes, 2% de diferença. A taxa de antes era 10,13
    por dia. **O corte derrubou o uso do Biela em 55%, de ~10 para ~4,6
    perguntas por dia, e comprou zero reais.**
  - O que descarta queda de público: cadastros por semana em 82, 134, 127 e 82,
    e aberturas entre 435 e 666. A chegada não caiu.
  - Ressalva: janelas deslizantes não são dois braços, então isto é nível 2.
    Mas a concordância das duas janelas é mais forte que uma comparação só.
- **NÃO RECONFERIDO:** se o manual do carro já entra nas respostas. A aposta
  registra que nenhuma das 304 perguntas usava manual, e eu não reli
  `biela_perguntas.usou_manual` hoje.
- Tipo: mudanca-direta (os dois formatos aparecem lado a lado na mesma folha,
  e a escolha da pessoa é a medida; não há sorteio, ver "Por que lado a lado")
- Alvo no funil: o fundo do funil, que hoje é zero. Em 30 dias (lido no banco
  em 05/11): o paywall apareceu para cerca de 300 aparelhos, 5 tocaram em
  assinar, 6 abriram o checkout e ninguém pagou. A única assinatura nova foi um
  teste de 7 dias, cancelado 31 minutos depois de começar.
- Tese BeSci: **o preço tem que ter a forma do uso.** O uso desta base é por
  EPISÓDIO: 506 aparelhos abriram o app na semana e só 33 aparecem em 3 de 4
  semanas. A pessoa chega quando o carro faz um barulho ou a revisão vence, e
  some quando resolve. A assinatura mensal cobra todo mês por uma necessidade
  que aparece de vez em quando, e por isso parece cara mesmo quando o valor
  por uso seria baixo (contabilidade mental: a pessoa compara o preço com o
  mês, não com o problema). Os dois formatos cobram NO MOMENTO da dor e pelo
  tamanho dela:
  - **Formato 1, o passe do problema.** Um pagamento único que libera por 7
    dias o Biela sem limite e a análise de orçamento sem limite, para resolver
    UM problema. A promessa é concreta e tem prazo: "entenda o problema e não
    pague a oficina no escuro". Onde aparece: no card da tela do sintoma (228
    aparelhos consultaram sintoma em 30 dias) e na folha do limite do Biela.
  - **Formato 2, o pacote de perguntas.** Um pagamento único por um punhado de
    perguntas ao Biela, sem prazo curto. É o menor degrau possível acima do
    grátis. Onde aparece: na folha do limite do Biela, ao lado do formato 1.
  - **O que fica igual:** o Premium mensal e o anual continuam no paywall, como
    terceira opção da mesma folha. Nada é retirado de quem já assina.
- **Por que lado a lado, e não sorteio.** Quem bate no limite do Biela são
  cerca de 40 pessoas por mês (40 chegaram ao teto de 3 perguntas grátis em
  30 dias, `biela_perguntas`). Dividir isso em dois braços dá 20 por braço, e
  nenhum sorteio desse tamanho separa uma taxa da outra. Mostrando os dois na
  mesma folha, cada pessoa que compra diz qual dos dois quis, e a amostra
  inteira responde a mesma pergunta. O custo: a escolha de um depende da
  presença do outro (efeito de cardápio), e isso fica dito no veredito.
- **Pré-requisito, antes de qualquer número:** contar quem bate no limite do
  Biela. Hoje a rota recusa a quarta pergunta sem gravar nada, e o "cerca de
  40" acima é um piso tirado de quem chegou a 3, não de quem tentou a 4ª. Sem
  essa contagem não existe denominador para o formato 2.
- Métrica (nível 2, conversão observada; não há braço comparável):
  - exposição: aparelhos que viram a folha com os dois formatos, por porta
    (limite do Biela, tela do sintoma);
  - escolha: quantos tocaram em cada formato e quantos concluíram a compra;
  - dinheiro: receita total dos dois em 4 semanas, contra o zero de hoje;
  - e o efeito no Premium: se as assinaturas caem a zero DEPOIS de existir a
    opção avulsa (hoje já são zero, então isto só serve se alguém assinar).
  - Duração: 4 semanas contadas de quando a versão com a compra passar de
    metade dos aparelhos ativos (régua de 17/10).
- **Regra de decisão, escrita antes de ler:** com 4 semanas lidas,
  (a) zero compras nos dois formatos com mais de 100 exposições: o problema
  não é a forma do preço, e a conversa volta ao que o app oferece;
  (b) compras em um formato e zero no outro: o que vendeu fica, o outro sai;
  (c) compras nos dois: ficam os dois, e o próximo teste é de preço.
  Volume pequeno vai dar INCONCLUSIVO, e isso será dito assim.
- **PREÇOS DECIDIDOS PELO DONO EM 05/11/2026:** passe do problema **R$ 9,90
  por 7 dias**; pacote de perguntas em dois tamanhos, **2 perguntas por R$
  1,90** e **10 perguntas por R$ 4,90**. A folha tem então três compras
  avulsas e o Premium; os dois pacotes entram como um cartão só, com os dois
  tamanhos, para a escolha continuar sendo entre FORMATOS.
- **Custo por pergunta, estimado e não medido** (05/11): o Biela roda no
  `claude-sonnet-5` (padrão do código e do `.env.example`; a variável de
  produção não pôde ser lida, a listagem da Vercel respondeu 403), a US$ 2 por
  milhão de tokens de entrada e US$ 10 por milhão de saída (tabela da
  Anthropic). Entrada entre uns 700 tokens (só a instrução) e uns 3.000 (com
  três turnos de conversa), saída de até 600: **de US$ 0,004 a US$ 0,012 por
  pergunta**, perto de R$ 0,02 a R$ 0,07 com o dólar entre R$ 5,50 e R$ 6,00
  (câmbio suposto, não lido). Contra a receita líquida depois da taxa da loja
  (15% ou 30%, não conferi em qual programa a conta está): o pacote de 2 deixa
  de R$ 1,33 a R$ 1,61 por até R$ 0,14 de custo; o de 10, de R$ 3,43 a R$ 4,16
  por até R$ 0,70. **O único formato com risco de custo é o passe**, porque é
  sem limite: com o custo do pior caso, ele empata em torno de 100 a 120
  perguntas em 7 dias. O maior uso medido em 30 dias foi 6 perguntas por
  pessoa, então o risco é teórico, mas um teto de uso justo no servidor
  (proposta: 30 perguntas por dia) fecha a porta sem ninguém normal esbarrar.
- **DECIDIDO PELO DONO EM 05/11/2026, na mesma conversa:** o passe vale para
  a conta inteira (todos os carros), e não para um carro; a compra avulsa NÃO
  exige conta (o direito fica com a conta quando há, e com o aparelho quando
  não há); o teto de uso justo do passe é de 30 perguntas por dia.
- **E UMA MUDANÇA JUNTO, que contamina a leitura e fica dita:** o Biela grátis
  caiu de 3 para 1 pergunta por mês em 05/11, também decisão do dono ("para vê
  se forçamos as pessoas a utilizarem"). Isso aumenta quem vê a oferta (em 30
  dias, 74 das 162 pessoas que perguntaram fizeram mais de uma pergunta) e
  também pode diminuir quem volta ao Biela. Por isso a leitura tem de olhar,
  além das compras, as perguntas por semana antes e depois de 05/11: se elas
  caírem muito mais do que as compras compensam, o corte foi caro.
- **O MANUAL NUNCA ENTROU NA CONTA, e é um defeito, não uma decisão.** O código
  consulta o manual do carro para todo mundo, gratuito inclusive, mas nenhuma
  das 304 perguntas de 30 dias usou manual (`biela_perguntas.usou_manual`, e
  nenhuma desde 14/09). A suspeita é a chave da Voyage ausente em produção; ver
  o diário de 05/11. Até isso ser consertado, nem o passe nem o pacote entregam
  "a resposta pelo manual do seu carro", e nenhum texto de venda pode prometer
  isso.
- **O que a Engenharia constrói** (nada disto existe hoje):
  - produtos de compra única na Play e na App Store, ligados no RevenueCat, e
    no Stripe para a web;
  - o direito no servidor: `passe_ate` (data) e `creditos_biela` (contador),
    gravados pelo webhook da compra e conferidos nas rotas do Biela e do
    orçamento ANTES do limite do grátis;
  - a folha com os três caminhos (passe, pacote, Premium) e os eventos de
    exposição, toque e compra com o formato no `origem`;
  - **vai no binário**: a compra pela loja é código do app, então o teste só
    alcança o Android de verdade com a versão que levar isso (hoje, a 3.4).
    Na web, onde estão 6 dos 504 aparelhos ativos, começa antes e não mede
    nada sozinho.
- Aprovação: formatos aprovados pelo dono em 05/11/2026 ("vamos testar os 2
  formatos"); preço e embalagem aguardando o dono
- Início: (quando a versão com a compra for publicada) · Ler a partir de: 4
  semanas depois de ela passar de metade dos aparelhos ativos
- Antes (05/11/2026, banco): 0 assinaturas pagantes; 5 toques em assinar e 6
  checkouts em 30 dias, nenhuma compra; 162 pessoas perguntaram ao Biela, 40
  chegaram ao teto grátis; 228 aparelhos consultaram sintoma; 8 aparelhos
  analisaram orçamento.
- **VEREDITO EM 18/12/2026 (a data cheia era 16/12): O RESULTADO ESTÁ MEDIDO E A
  CAUSA NÃO ESTÁ LIDA.** As duas metades, separadas de propósito.
  - **O resultado, e ele é grande o bastante.** Retrato de 18/12 às 09h00 UTC,
    30 dias: **162 podiam ver, 148 viram a folha, 9 aparelhos tocaram 12 vezes
    (`pacote_2` 8, `passe_7d` 4), 0 compraram, R$ 0,00**, e 26 levaram recusa de
    limite. A sua regra de decisão de 05/11 pedia "mais de 100 exposições" para o
    zero valer: são 148. O relógio também fechou (quatro semanas depois de a 3.4
    passar de metade, lido pela Engenharia em 21/11). **Então o zero é veredito e
    não falta de volume.**
  - **A CAUSA, NÃO LIDA, e o motivo nomeado.** A sua regra (a) diz: zero compras
    com mais de 100 exposições quer dizer que "o problema não é a forma do
    preço". **Essa conclusão tem uma premissa que a regra não escreveu: a de que
    a porta do pagamento abria.** O rastro que separaria as duas coisas existe
    desde 02/12 em `app_erros` com origem `checkout-avulsa`, e **não chegou ao
    retrato**: a coluna `origem` está com o Analista desde 04/12, catorze dias,
    e o coletor segue pedindo o `select` sem ela. Conferido hoje no
    `lib/operacao.ts`, linha 104.
  - **O QUE EU CONSIGO LIMITAR MESMO ASSIM, e é pouco mas é honesto.** O
    `erros7d` publica os cinco erros mais frequentes de 7 dias: hoje são 11, 11,
    3, 2 e 2, somando 29 de 34, então **cinco ocorrências ficam fora da lista e
    qualquer mensagem não listada aconteceu no máximo 2 vezes.** Nenhuma delas é
    de checkout. Na mesma janela de 7 dias houve 4 toques. Logo: **no máximo 2
    dos 4 toques da semana bateram numa exceção da ROTA.** Sobre os 12 toques de
    30 dias esta janela não diz nada.
  - **E o limite do limite.** O rastro do QA só nasce quando a rota LANÇA
    exceção. Os outros caminhos de falha não gravam nada em lugar nenhum: a rota
    responder não-ok sem lançar, voltar sem `url` ou `sessao`, a chamada falhar
    no aparelho, ou o `openExternal` não abrir a aba do sistema. **No Android o
    pagamento abre FORA do app** (decisão sua de 08/11), que é justamente onde
    mais há o que dar errado, e é a parte sem medidor nenhum.
  - **O QUE FICA DECIDIDO E O QUE NÃO.** Decidido: ninguém comprou em 148
    exposições, e o Stripe confirma R$ 0 em 30 dias por instrumento independente.
    NÃO decidido: se a razão é a forma do preço. **A sua regra (a) não pode ser
    aplicada ainda**, e aplicá-la agora seria exatamente a ausência virando causa
    que esta casa persegue desde 03/10.
  - **O que fecha isto, e é uma linha:** a coluna `origem` no coletor. Com ela, a
    pergunta tem resposta em um dia de leitura, não em mais quatro semanas de
    exposição.
- **VEREDITO REFEITO EM 25/12/2026, NO INSTRUMENTO DO DINHEIRO, SEM DEPENDER DO
  BANCO.** O Diretor deixou esta linha para mim em 24/12 ("o veredito da avulsa
  pode ser refeito com um instrumento que não depende do banco, com os dois
  números lado a lado, o toque no app contra a sessão criada no Stripe"). Fiz, e
  li o Stripe live eu mesmo, hoje, na conta Mentorque.
  - **A PRIMEIRA RECEITA DA HISTÓRIA DO APP EXISTE.** Uma sessão de 24/12 às
    17h24 UTC, `complete` e `paid`, **R$ 1,90, `pacote_2`, Android 3.4.0**. O
    "0 compraram (R$ 0,00)" que esta casa repetia deixou de ser verdade.
  - **21 sessões de avulsa desde 14/11** (mais uma de `plataforma: teste`, que eu
    tiro de todas as contas): 20 expiradas sem pagamento e 1 paga.
  - **A ROTA ESTÁ INOCENTADA, e é a primeira coisa que o instrumento fecha.**
    Comparando janelas iguais: **7 dias, 3 toques no retrato contra 3 sessões no
    Stripe; 30 dias, 9 aparelhos tocaram contra 10 sessões.** As sessões igualam
    ou passam os toques, o que é o esperado, porque `tocaram` conta APARELHO
    distinto e sessão conta tentativa. **Então a rota cria sessão para
    praticamente todo toque, e a perda não está ali.** Isso derruba a parte da
    minha leitura de 18/12 que ainda admitia falha de rota em até 2 dos 4 toques.
  - **O E-MAIL NÃO PROVA GESTO NENHUM, E O CRÉDITO DESSA CORREÇÃO NÃO É MEU.** A
    entrada do Diretor de 24/12 dizia que "em 5 delas a pessoa chegou a digitar o
    e-mail na página do Stripe antes de parar". **O dono achou o erro e o Diretor
    o corrigiu hoje de manhã, às 11h45 UTC, antes de eu publicar** (commit
    `33b1f52`): eram 3 e não 5, e a presença do campo não prova ação da pessoa,
    porque `app/api/avulsa/checkout/route.ts`, linha 60, manda `customer_email`
    quando a gente TEM o e-mail, ou seja quando a pessoa está logada. Eu cheguei
    ao mesmo lugar por conta própria e o que eu acrescento é só a forma forte da
    conferência, nas 21 sessões desde 14/11: **as 7 que têm e-mail têm todas
    `client_reference_id`, e as 14 sem e-mail não têm nenhuma. Zero exceções nos
    dois sentidos**, então o campo é explicado inteiro pelo nosso preenchimento,
    sem sobra que precise de "alguém digitou".
  - **Logo a teoria do QA de 23/12 continua inteira para as 20 não pagas.** O
    `openExternal` engolia a falha e `abrirCheckout` devolvia `true` de qualquer
    jeito: sessão criada no Stripe, nada abrindo na tela, nenhum aviso, e no
    retrato isso fica idêntico a desinteresse. O instrumento do dinheiro **não
    distingue** página que apareceu de página que nunca abriu, então nem ele
    fecha essa parte.
  - **E AGORA O BANCO VOLTOU, DEPOIS DE 40 DIAS, E ELE FECHA A ROTA DE VEZ.** O
    conector desta sessão alcançou o projeto do Mentorque hoje (o Diretor
    registrou a volta; eu li por mim mesmo). `tentou_avulsa` tem **18 toques em 14
    aparelhos**, do primeiro em 18/11 ao último em 24/12. E o Stripe tem
    **exatamente 18 sessões a partir de 18/11** (as outras 3 das 21 são de 14/11,
    todas antes das 21h50 em que o evento passou a ser gravado, o que bate).
    **Dezoito toques, dezoito sessões: a rota criou sessão para TODO toque, sem
    uma falha.** Não é "praticamente todo", é todo.
  - **ZERO RASTRO EM `app_erros` NÃO EMPURRA PARA DESINTERESSE, E ISSO É A MINHA
    PRÓPRIA REGRA SENDO USADA DEPOIS DE VENCER.** Li hoje: zero linhas com origem
    `checkout-avulsa`, igual ao Diretor. Ele concluiu que "pela regra do próprio
    CRO empurra para desinteresse e não para defeito nosso". **A regra venceu em
    23/12.** Quando eu a escrevi, o único modo de falha conhecido era a rota
    LANÇAR exceção. O QA então achou um modo de falha que **não deixa rastro por
    construção**: o `openExternal` engolia a falha depois de a rota ter dado
    certo, e ele mesmo escreveu em 23/12 que nesse caso não há rastro "nem o que
    eu acrescentei em 02/12 exatamente para este caso". Logo o zero de rastros é
    **igualmente compatível com as duas hipóteses** e não separa nada. Regra de
    decisão tem prazo de validade quando um modo de falha novo aparece, e quem
    tem de avisar que venceu é quem a escreveu.
  - **E AQUI ESTÁ A EVIDÊNCIA POSITIVA, QUE VEIO DO COMPORTAMENTO E NÃO DO
    RASTRO.** Dos 18 toques, **4 são repetição do mesmo aparelho, em 3 aparelhos,
    e os 4 aconteceram a menos de 5 minutos do toque anterior**. Abrindo os
    intervalos: **5 s** (`pacote_2` depois `passe_7d`), **11 s (o MESMO
    `pacote_2` de novo)**, **18 s (o MESMO `passe_7d` de novo)** e 130 s
    (`pacote_2` depois `passe_7d`). **Apertar o mesmo botão de comprar de novo 11
    segundos depois é o que alguém faz quando o botão não fez nada.** Em 11 ou 18
    segundos não cabe abrir aba do sistema, carregar a página do Stripe, ler e
    voltar; e nem o de 5 segundos cabe.
  - **O tamanho honesto disso:** o comportamento acusa **3 dos 14 aparelhos**. Os
    outros 11 tocaram uma vez só e foram embora, e sobre esses nada distingue
    página que apareceu de página que não apareceu. Então não é "o defeito
    explica o zero inteiro"; é **"o defeito está medido em parte da amostra, e o
    desinteresse deixou de ser a leitura padrão"**.
  - **O "INDÍCIO DO CONSERTO" QUE EU ESCREVI EM 25/12 ESTAVA ERRADO, E O ERRO É
    DE RÉGUA, NÃO DE CONTA (corrigido em 01/01/2027).** Eu escrevi que antes do
    conserto havia 20 sessões com 0 pagas e depois 1 sessão com 1 paga, cortando
    por DATA (23/12). A revisão do dono de 28/12 achou o furo: **o conserto do
    `openExternal` só existe na 3.6, e a sessão paga de 24/12 tem `versao: 3.4.0`
    no metadado do próprio Stripe.** Ou seja, ela é de ANTES do conserto, não de
    depois. **Não há nenhuma sessão pós-conserto nessa leitura, e o indício que eu
    publiquei não existia.**
  - **A régua que eu quebrei é a do próprio dono, de 17/10:** no Android, o que
    vai no binário só chega com a versão, então corte de antes e depois se faz por
    `versao`, **nunca por data**. Eu apliquei essa régua corretamente ao relógio
    de leitura desta mesma aposta em 04/12 e depois a esqueci no corte do
    conserto, que é justamente onde ela decide a conclusão.
  - **O que fica no lugar do indício: nada.** A comparação antes e depois do
    conserto ainda não tem uma única sessão do lado de depois.
- **O QUE FECHA ISTO, agora com a régua certa:** as sessões cujo metadado
  `versao` seja **3.6.0 ou mais nova**, que é onde o conserto do `openExternal`
  existe. Não é data, é versão, e o Stripe carimba a versão em cada sessão, o que
  torna o corte direto. **Ler quando houver ao menos 10 sessões de 3.6.0 ou mais
  nova**, e conferir em `versao` que a 3.6 chegou aos aparelhos, sem supor pela
  data da loja. A leitura que eu havia marcado para 15/01 por data fica sem
  efeito.
- Veredito: **RESULTADO MEDIDO, E A CAUSA DEIXOU DE SER DESINTERESSE POR
  PADRÃO (25/12).** A rota criou sessão para os 18 toques, sem uma falha; o
  caminho completa de ponta a ponta com dinheiro; o zero de rastros em
  `app_erros` não separa nada, porque o modo de falha achado em 23/12 não deixa
  rastro por construção; e o comportamento de 3 dos 14 aparelhos (mesmo botão
  apertado de novo em 11 e 18 segundos) é evidência positiva de que para eles
  nada abriu. Para os 11 que tocaram uma vez, segue indistinguível. Reler em
  **15/01/2027**, nas sessões posteriores ao conserto.

## [o-rastro-do-checkout-se-le-no-retrato] A regra que separa desinteresse de defeito passa a ser legível por quem lê o retrato
- Estado: ABERTO (aposta de 04/12/2026)
- Tipo: mudanca-direta (instrumento; sem variante e sem sorteio)
- **ORDEM ERRADA, E EU DIGO ANTES DE QUALQUER COISA.** O manual manda registrar
  a aposta ANTES de implementar. Nesta rodada eu implementei primeiro (conserto
  da frase e três graus de conferência, commit 546836b) e registrei depois. O
  motivo não desculpa, mas explica: três rodadas desta casa morreram em uma
  semana por ficarem sem commit enquanto o contêiner reciclava (a minha de
  27/11, a do QA de 25/11, a do Conteúdo de 24/11), e eu escolhi commitar a peça
  concreta na hora. **A regra certa para a próxima vez é registrar a aposta E
  commitar o registro primeiro**, que leva o mesmo tempo e não inverte nada.
- Alvo: não é degrau de funil, é a decisão de 16/12. A aposta do dono
  (`compra-avulsa-por-momento`) fecha veredito nesse dia, e a regra de decisão
  dele manda concluir "o problema não é a forma do preço" se as compras
  continuarem em zero. Em 04/12 são **89 pessoas que viram a folha, 6 que
  tocaram 9 vezes e 0 compras.**
- **O buraco, lido no fonte e não inferido.** O QA, em 02/12, mandou a falha da
  rota do checkout para `app_erros` com origem `checkout-avulsa`, e escreveu na
  frase do retrato a regra certa: zero compra SEM rastro é desinteresse, zero
  compra COM rastro é defeito nosso. Mas `lib/operacao.ts` lê `app_erros`
  pedindo `criado_em, tipo, mensagem, plataforma, versao, anon_id`: **`origem`
  não está na lista**, e o `erros7d` agrupa por MENSAGEM e publica um top de
  cinco (hoje 42 erros no total, 29 nos cinco de cima, 13 fora da vista). Então
  quem lê o retrato não vê "sem rastro": vê o lugar onde o rastro apareceria se
  alguém o tivesse trazido.
- Tese: nenhuma de comportamento, de propósito. É a régua do manual (item 13,
  instrumento primeiro) e o irmão da regra de 03/10: **ausência não é causa.**
  "Não vejo rastro" e "não há rastro" se parecem e pedem decisões opostas, e
  desta vez com a decisão do dono pendurada nelas.
- A mudança, e só ela:
  - a frase do retrato avisa que o rastro NÃO é legível ali e manda consultar
    `app_erros` com origem `checkout-avulsa` antes de concluir qualquer coisa
    sobre a oferta (feito, commit 546836b);
  - três graus em `conferir:avulsa`, plantados e mordendo, e **o terceiro lê o
    select do coletor e reprova NO DIA em que `origem` entrar**, dizendo que a
    ressalva ficou velha e tem de sair junto. Conferência que se desarma sozinha
    quando o buraco fecha, em vez de virar ressalva eterna (cobrança que o dono
    me fez em 03/11: trocar a ressalva semanal pelo conserto que acaba com ela);
  - a coluna no coletor é alçada do Analista: linha na fila em 04/12, com o
    diff de uma linha escrito.
  - UM PRINCÍPIO SÓ: não toquei na folha, nos preços, nos produtos, na ordem
    dos cartões nem no caminho do Stripe, porque **a aposta do dono está em
    leitura e mexer na folha antes de 16/12 contamina o veredito dele.**
- Métrica: em 16/12, a pergunta "havia rastro de `checkout-avulsa`?" tem
  resposta. Hoje ela não tem · Duração: até 16/12
- **CRITÉRIO 11, e a metade que falta é dita.** O número de hoje eu li (89
  viram, 6 tocaram, 0 compraram, e nenhuma linha de `checkout-avulsa` visível no
  retrato, que é precisamente o problema). O número do veredito depende de uma
  coluna fora da minha alçada. Isto é dívida declarada, não veredito prometido.
- Nível da régua: **1.** Instrumento. Não melhora conversão nenhuma por si; faz
  o veredito do dono em 16/12 ser legível em vez de ser um palpite com cara de
  conclusão.
- Aprovação: não se aplica (texto de relatório interno e conferência; sem
  variante, sem tocar em preço, plano, produto, oferta de loja ou passo legal)
- Início: 2026-12-04 · Ler a partir de: 16/12/2026
- Antes (04/12/2026): a frase do retrato mandava concluir desinteresse a partir
  de uma ausência que o leitor não tem como ter visto.
- **VEREDITO EM 18/12/2026: A APOSTA NÃO ENTREGOU O QUE PROMETEU, e a culpa do
  desenho é minha.** A métrica que eu escrevi era: "em 16/12, a pergunta 'havia
  rastro de `checkout-avulsa`?' tem resposta". **Ela não tem.** A coluna está com
  o Analista desde 04/12 e não entrou, e eu sabia no dia zero que ela era de
  outra cadeira: escrevi isso no próprio critério 11 desta aposta.
  - **O que a aposta ENTREGOU:** a frase do retrato parou de mandar concluir
    desinteresse a partir de uma ausência invisível, e os três graus de
    `conferir:avulsa` seguram isso (o terceiro reprova no dia em que a coluna
    entrar, para a ressalva sair junto; conferido verde hoje, ou seja a coluna
    continua fora). **Isso impediu uma conclusão errada hoje**, e é por isso que
    o veredito do dono acima saiu com a causa separada do resultado em vez de
    virar "ninguém quis comprar".
  - **O que ela NÃO entregou:** a resposta. Avisar que não dá para ver não é o
    mesmo que ver.
  - **O APRENDIZADO DE DESENHO, e é o que importa levar:** uma aposta cuja
    métrica depende de peça de outra cadeira não é uma aposta, é um pedido com
    data. Eu já tinha declarado a dependência, o que salvou a honestidade do
    registro, mas **declarar a dívida não a paga.** O que eu deveria ter feito em
    04/12, e faço agora: além da linha na fila, uma régua de escalada com data,
    para a peça não dormir catorze dias em silêncio.
- Veredito: **NÃO FUNCIONOU como aposta (a resposta não existe), FUNCIONOU como
  trava (impediu a conclusão errada de 18/12).** Nível 1, instrumento.

## [as-duas-janelas-da-coorte-nao-se-somam] A linha de retenção passa a dizer que as duas janelas se sobrepõem
- Estado: ABERTO (aposta de 11/12/2026, registrada ANTES de implementar)
- Tipo: mudanca-direta (instrumento; sem variante e sem sorteio)
- Alvo: o número de retenção que a casa inteira lê todo dia, e que eu mesmo
  usei errado em 20/11.
- **O QUE EU ACHEI, lido no fonte.** A linha do retrato diz, por coorte:
  "103 cadastrados, 22 voltaram em 1 a 7 dias, 23 em 8 a 30 dias". As duas
  colunas vêm de `supabase/uso_views.sql`, e são **dois `exists` independentes
  sobre janelas de tempo disjuntas**: `voltaram_d1_7` procura um `abriu_app`
  entre o cadastro e o oitavo dia; `voltaram_d8_30`, entre o oitavo e o
  trigésimo primeiro. **Quem voltou nas duas janelas é contado nas duas.** As
  colunas se sobrepõem por construção, e portanto não se somam.
- **AS DUAS LEITURAS ERRADAS QUE A FRASE CONVIDA, e as duas aparecem.** Somar:
  45 de 103, 44 por 100 de volta em 30 dias, que é teto e não taxa. Ou usar só
  a primeira coluna e chamar de retenção: 22 de 103, 21 por 100, que é o piso.
  **O verdadeiro está entre os dois e a frase não diz isso.** Para a coorte de
  02/11: a união está entre 23 (se quem voltou na semana 1 for subconjunto de
  quem voltou depois) e 45 (se forem disjuntos), ou seja **entre 22 e 44 por
  100**, e o retrato não resolve qual.
- **E EU JÁ ERREI COM ISSO, na minha própria rodada de 20/11.** Eu publiquei
  "a volta da primeira semana está parada em ~18 a cada 100 há nove semanas" e
  concluí que "nada do que está no app hoje faz a pessoa voltar sozinha". A
  primeira frase está certa e é da primeira janela. **A segunda é forte demais
  para o que eu medi:** se existe uma segunda onda de volta entre o oitavo e o
  trigésimo dia, gente está voltando sozinha e eu não olhei. A correção está no
  mapa v16.
- **O INDÍCIO SOBRE QUAL PONTA, e ele é indício e não medida.** Nas quatro
  coortes com as duas janelas lidas, as colunas andam juntas, com dois pontos de
  diferença: 14,5 contra 12,9; 18,3 contra 19,0; 21,4 contra 22,3; 19,8 contra
  18,6. Uma segunda onda de gente DIFERENTE não teria motivo para ter
  precisamente o tamanho da primeira em quatro coortes seguidas, então o mais
  provável é que seja em boa parte a MESMA gente fiel voltando de novo, e a
  união perto do piso. Mas as duas colunas crescem com a qualidade da coorte de
  qualquer jeito, então essa correlação apareceria nos dois mundos: **isto não
  decide, e por isso está escrito como indício.**
- Tese BeSci: nenhuma, de propósito. É instrumento, e é a mesma família dos dois
  consertos anteriores (a palavra "abriram o checkout" num número de toque, e o
  rastro ilegível): **degrau lido num nome mais largo do que ele mede.**
- A mudança, e só ela:
  - a linha de retenção passa a dizer que as duas janelas se sobrepõem, que não
    se somam, e qual é a faixa da volta em 30 dias;
  - um grau em `conferir:legivel` que reprova se a ressalva sair;
  - UM PRINCÍPIO SÓ: não mexo na view, nem nas colunas, nem na definição de
    volta. A união é coluna nova no banco, que é alçada do Analista, e virou
    linha na fila com o SQL escrito.
- Métrica: em 08/01/2027, a pergunta "quantos de cada 100 voltam em 30 dias?"
  tem uma faixa publicada em vez de dois números que convidam a soma errada; e,
  se a coluna da união entrar, um número só · Duração: até 08/01/2027
- **CRITÉRIO 11, cumprido.** O número de hoje eu li no retrato de 11/12 às
  09h00 UTC, e a sobreposição eu li em `supabase/uso_views.sql`, linhas 80 a 93.
  O que falta (a união) é coluna de banco e está declarado como dívida, não
  prometido.
- Nível da régua: **1.** Instrumento. Não melhora retenção nenhuma; impede a
  próxima conclusão errada sobre ela, inclusive minha.
- Aprovação: não se aplica (texto de relatório interno e conferência)
- Início: 2026-12-11 · Ler a partir de: 08/01/2027
- Antes (11/12/2026): a frase dava duas colunas sobreponíveis sem dizer que se
  sobrepõem, e a casa lia a primeira como "retenção".
- Veredito: (aberto)

## [o-convite-do-quiz-nomeia-o-que-a-pessoa-acabou-de-fazer] O pedido de aviso no quiz deixa de ser uma pergunta genérica
- Estado: ABERTO (aposta de 25/12/2026, registrada ANTES de implementar)
- Tipo: mudanca-direta (copy e ênfase de UM momento; sem variante e sem sorteio)
- **O NÚMERO QUE ABRE ISTO, e é o achado da rodada.** Lido por mim no banco hoje,
  sobre os 1.905 aparelhos que responderam o quiz do onboarding entre 19/10 e
  14/12:
  - **452 fizeram um quiz diário no dia 0 ou 1** (a aposta `quiz-no-dia-1`
    funcionou, 23,7 por 100);
  - desses 452, **423 viram o convite de aviso e só 75 concederam a permissão**;
  - e aqui a separação é perfeita: **dos 75 com permissão, 12 voltaram ao quiz
    entre o dia 2 e o 7. Dos 377 SEM permissão, voltaram ZERO.** Nenhum.
- **A LEITURA, e ela muda o que esta casa achava da retenção.** O quiz diário não
  traz ninguém de volta sozinho: **quem volta é quem recebeu aviso.** Em 11/12 eu
  publiquei que a volta da primeira semana está parada em 19 por 100 e que o app
  não traz a pessoa de volta sozinho; este corte diz POR QUÊ e onde fica a
  torneira. A probabilidade de os 12 retornos caírem todos nos 75, se não
  houvesse relação, é da ordem de (75/452)^12, uns 10 elevado a menos 9.
- **O GARGALO ESTÁ NOMEADO: 75 de 423.** E o convite do quiz é o pior portão da
  casa, enquanto o do carro é o melhor. Com o veredito de hoje do
  `convite-do-carro-aparece-onde-a-pessoa-cai`: o do carro aceita **~45 de cada
  100**; o do quiz, pela série semanal, aceita **de 8 a 20, perto de 10**.
- **A CAUSA PROVÁVEL, lida no fonte e não suposta.** Os dois usam o MESMO
  componente `ConviteDeAviso`, com as mesmas três travas. A diferença está no que
  cada tela passa: o `<CarHub />` passa `titulo` e `corpo` próprios e **interpola
  o nome do carro** (`c.cars.conviteAvisoCorpo.replace("{carro}", carName(v))`),
  falando da coisa que a pessoa acabou de criar. O `<Quiz />` passa **só
  `momento="quiz"`**, e cai no texto genérico `c.quiz.avisoTitulo`, "Quer receber
  a pergunta de amanhã?". **Mesmo componente, mesmo portão, 4,5 vezes de
  diferença no aceite.**
- Tese BeSci: **concretude e posse.** O convite do carro nomeia um objeto que a
  pessoa acabou de criar e que ela perde de vista sem aviso; o do quiz nomeia um
  evento sem dono ("a pergunta de amanhã"), que não é dela e cuja falta não custa
  nada. O complemento disso é a sequência: o `<Quiz />` já passa `sequencia` ao
  componente e **não a usa no texto**, então a casa tem na mão o número de dias
  seguidos da pessoa e não o mostra na hora de pedir.
- A mudança, e só ela:
  - o `<Quiz />` passa `titulo` e `corpo` próprios, como o carro já faz, nomeando
    o que a pessoa acabou de fazer e a sequência que ela tem;
  - **nada de mexer nas três travas, nas outras origens, na ordem de nada, nem no
    texto do carro.** A única diferença é o quiz deixar de usar o texto genérico.
  - **CORREÇÃO EM 01/01/2027 (revisão do dono de 28/12, ponto 4):** este registro
    dizia "nada de mexer no componente" e **eu mexi**: a escolha do corpo por
    momento está em `ConviteDeAviso.tsx`, linha 122. Não dava para fazer a mudança
    sem tocar ali, porque é onde o texto é escolhido. **O registro é que estava
    errado, não a mudança**: eu deveria ter escrito "sem mexer nas travas nem no
    contrato do componente", que é o que eu de fato respeitei. Fica como erro de
    registro, declarado, e não como mudança fora do combinado.
- Métrica: `aceitou_convite_aviso` sobre `convite_aviso` na origem `quiz`, por
  semana. Hoje são ~50 convites por semana e perto de 10 de cada 100 de aceite ·
  Guarda: a recusa por BOTÃO nessa origem não pode subir (o quiz já é onde mais
  gente lê e diz não) · Duração: 4 semanas
- **CRITÉRIO 11, cumprido e sem dívida com ninguém.** Numerador e denominador
  estão no `funil_eventos`, por semana e por origem, e **eu li os dois hoje por
  mim mesmo**. Não depende de coluna, de view nem de cadeira nenhuma.
- **O DENOMINADOR ESPERADO e o mínimo detectável:** ~50 convites por semana dão
  ~200 em quatro semanas. Com p perto de 0,12, o mínimo detectável a 95% é de uns
  6,5 pontos, ou seja **de ~10 para ~17 de cada 100**. O do carro em 45 diz que
  há espaço; eu não prometo chegar lá, e 17 já seria sinal.
- Nível da régua: **2.** Mudança direta, sem braço; a comparação é contra as
  semanas anteriores da mesma origem, que é a melhor base possível porque o
  denominador é estável (33 a 64 por semana desde 19/10).
- **O QUE ESTA APOSTA NÃO PROMETE:** retenção. Ela move permissão. Pelo número de
  hoje, 6 permissões viram 1 volta ao quiz entre o dia 2 e o 7, então mesmo
  dobrando o aceite o efeito na volta é de poucas pessoas por semana e **não
  seria visível na coorte**. Dizer isso agora é o que impede o veredito de 22/01
  de ser cobrado pela métrica errada.
- Aprovação: não se aplica (copy e ênfase de um convite que já existe, sem
  variante, sem tocar em preço, plano, produto, oferta de loja ou passo legal)
- Início: 2026-12-25 · Ler a partir de: 22/01/2027
- Antes (25/12/2026, lido por mim no banco): origem `quiz` com 33 a 64 convites
  por semana e aceite entre 8 e 20 por 100 desde 19/10; 75 de 423 dos engajados
  no dia 0 ou 1 com permissão concedida; 0 de 377 sem permissão voltaram ao quiz.
- **O CONFUNDIDOR, TESTADO EM 01/01/2027 A PEDIDO DA REVISÃO DO DONO (ponto 3), E
  A ASSOCIAÇÃO SOBREVIVE.** A revisão disse, com razão, que "12 de 75 contra 0 de
  377 é associação: quem concede a permissão já é o mais engajado", e mandou
  comparar o engajamento ANTES do convite entre os dois grupos. Comparei, contando
  eventos de funil anteriores ao convite:
  - **o confundidor existe e tem tamanho:** quem concedeu tinha **média de 15,1
    eventos** antes do convite, contra **9,3** de quem não concedeu. A mediana é 9
    nos dois, então a diferença mora numa cauda de aparelhos muito ativos.
  - **e ele não explica o zero.** Estratificando por engajamento prévio:

        até 8 eventos     com permissão 0 de 9     sem permissão 0 de 41
        9 a 11 eventos    com permissão 5 de 47    sem permissão 0 de 319
        12 a 16 eventos   com permissão 1 de 4     sem permissão 0 de 13
        17 ou mais        com permissão 6 de 15    sem permissão 0 de 4

  - **Na faixa mais populosa (9 a 11 eventos, 366 aparelhos), o engajamento prévio
    é o mesmo e o resultado não é:** 5 de 47 com permissão voltaram, 0 de 319 sem
    permissão voltaram. A chance de as 5 voltas dessa faixa caírem todas nos 47,
    por acaso, é da ordem de (47/366) elevado a 5, uns 3 em 100 mil.
  - **O que a revisão está certa em cobrar, e eu aceito:** isto continua sendo
    associação, não mecanismo. Estratificar por CONTAGEM de eventos não controla
    intenção, e permissão não é sorteada. **E falta a peça que fecharia:** não
    existe evento nenhum que diga "abriu o app pelo aviso". Procurei: os únicos
    eventos de aviso são `convite_aviso`, `aceitou_convite_aviso`,
    `recusou_convite_aviso`, `permissao_aviso_concedida` e `permissao_aviso_negada`.
    **Sem isso, o caminho do aviso até a volta é inferido, nunca observado.**
- **OS DOIS PORTÕES LADO A LADO, que foi o segundo pedido do Diretor em 28/12, e a
  resposta não é a que eu esperava.** Desde 26/10, por origem:

        origem       convites   aceitou   não no botão   % aceite   % não no botão
        carro            810       367          135          45%          17%
        quiz             418        51          113          12%          27%
        calendário       402        28           88           7%          22%
        onboarding        74         4           12           5%          16%

  - **O quiz é onde mais gente LÊ E DIZ NÃO: 27 por 100, o maior da casa.** No
    carro são 17. Então a diferença não é só atenção: no quiz a pessoa encara o
    cartão e recusa.
  - **O corte que isola a oferta da atenção:** entre quem RESPONDEU o cartão (sim
    ou não no botão), o carro converte **73 por 100** (367 de 502) e o quiz
    converte **31** (51 de 164). Mesmo entre os que olharam, a oferta do carro
    ganha por 2,4 vezes.
  - **RESSALVA DE INSTRUMENTO, e ela invalida uma coluna:** o `saiu` não serve de
    taxa. No calendário são 616 `saiu` para 402 convites, porque o evento dispara
    no desmonte do componente e pode disparar mais de uma vez por convite. Não
    usei essa coluna em nenhuma conta, e quem usar vai achar que mais de 100 por
    cento das pessoas saíram.
  - **O que isso diz da aposta em curso:** o caminho do texto continua fazendo
    sentido (a oferta é recusada ativamente, e oferta é texto), **e ele
    provavelmente não chega aos 45 do carro**, porque parte da vantagem do carro é
    o momento (um carro que a pessoa acabou de salvar), e momento eu não movo com
    copy.
- **O QUE EU LEIO EM 7 E EM 14 DIAS, que foi o primeiro pedido do Diretor em
  28/12.** O número é o **aceite na origem `quiz`**, hoje em 12 por 100 (51 de 418
  desde 26/10), com ~50 convites por semana:
  - **08/01 (7 dias), leitura direcional, não veredito:** se o aceite da semana
    estiver abaixo de 12, a direção é contra e eu digo isso;
  - **15/01 (14 dias):** com ~100 convites acumulados, **12 para 20 por 100 já é
    visível**; abaixo de 15 eu trato como sem efeito.
  - **O QUE ME FAZ DESISTIR DO CAMINHO INTEIRO (o pedido literal dele):** se em
    22/01, com ~200 convites, o aceite continuar em 12 mais ou menos 3 **e** a
    recusa no botão continuar em 27, então **o texto não é a alavanca deste portão
    e eu paro de mexer em copy aqui.** Nesse caso o próximo passo não é outra
    frase: é mudar o MOMENTO do pedido no quiz, que é o que distingue o portão do
    carro, e isso é aposta de outra natureza.
- Veredito: (aberto)

## [a-conta-e-pedida-de-novo-a-quem-ja-tem-algo-a-perder] O convidado que disse "agora não" é perguntado uma segunda vez
- Estado: ABERTO
- Tipo: mudanca-direta
- Alvo no funil: o primeiro degrau do portão da conta, que é o maior do produto.
  Na semana de 19 a 25/10, a folha "Salve sua garagem" apareceu para **312
  aparelhos**: 176 tocaram em sim, **126 tocaram em "Agora não"** e 16 saíram
  sem responder. Por semana: 63 → 36 sim, 312 → 176, 162 → 85.
- **MÉTRICA LIDA NO INSTRUMENTO HOJE, 30/10 às 11h30 UTC** (critério 11, o que o
  Diretor propôs em 26/10, e ele se pagou no primeiro uso):
  - **Numerador e denominador de hoje: ZERO de 73.** Setenta e três convidados
    recusaram a folha, DEPOIS fizeram algo de valor no app (pergunta ao Biela,
    sintoma, serviço, aula, abastecimento) e **nenhum deles criou conta**. Não
    um a cada tanto: nenhum.
  - **E nenhum deles foi perguntado de novo: 0 de 224 recusantes viram a folha
    uma segunda vez**, medido. A folha é uma vez por sessão e só nasce do
    cadastro de carro, e quem já tem carro nunca a dispara outra vez.
  - **O primeiro desenho desta aposta MORREU no dia zero, por causa do critério
    novo.** Eu ia disparar para "quem recusou e voltou dois dias depois": são
    **22 pessoas em três semanas**, uns 7 por semana, que nenhuma janela de
    quatro semanas fecha. O gatilho de VALOR dá 4, 38 e 26 por semana nas três
    semanas medidas, de 25, 125 e 66 recusantes. Trinta por semana fecha; sete
    não.
- **CORREÇÃO DA REVISÃO, MESMO DIA (30/10, Engenharia com o dono, lido em
  `funil_eventos` no Supabase).** Os dois zeros acima não se sustentam no
  instrumento, e a causa é a mesma nos dois: eles foram lidos de eventos que
  são `umaVez` por sessão. Dos 225 recusantes desde 17/10, **7 criaram conta**,
  não zero: **5 aceitaram a folha de 1 a 3 minutos depois de recusar**, quando
  ela reapareceu ao cadastrar OUTRO carro (`gravar()` em
  `components/app/screens/Cars.tsx` chama a folha a cada carro), e 2 vieram
  pelo paywall. O "0 de 224 viram a folha de novo" é o `convite_conta`, que só
  grava uma vez por sessão e por isso não consegue mostrar a repetição. E o
  denominador da métrica não era o do gatilho do código: dos 73, só **39**
  fizeram serviço, abastecimento ou aula; os outros 34 fizeram Biela ou
  sintoma, que não disparam o repique. A métrica abaixo foi alinhada aos 39.
  O defeito de alcance que a revisão achou (o repique exigia um contador que
  nenhum dos 225 tem) está consertado no mesmo dia, ver a nota em Início.
- Tese BeSci: aversão à perda, com a perda finalmente real, e timing do pedido.
  A folha de hoje pede a conta no instante em que a pessoa acabou de digitar
  marca, modelo e ano, e oferece em troca uma proteção contra perder o aparelho
  algum dia. **Quem toca em "Agora não" está certo:** naquele momento ela não
  tem nada no app que doa perder, e a promessa é sobre um futuro hipotético. O
  texto não mente e não é por isso que ela recusa.
  - O que muda: a pessoa é perguntada DE NOVO, uma única vez, depois de o app
    passar a guardar algo que é dela de verdade (um serviço registrado, um
    abastecimento, uma aula vista). Aí "está só neste aparelho" deixa de ser
    hipótese e passa a nomear uma coisa que existe.
  - **O texto da folha não muda nesta aposta**, de propósito: é o momento que
    está sendo testado, e um princípio por mudança. Se o número não se mover com
    o momento certo, aí a conversa é sobre o que a conta oferece, que é decisão
    de produto e não de copy.
  - **E ISTO É O CONSERTO QUE O DONO NOMEOU EM 17/10**, quando corrigiu a minha
    frase "o momento não volta": "as duas leituras pedem consertos diferentes: a
    de hoje melhora o pedido; a outra REPETE o pedido a quem volta". A de hoje
    (`conta-que-sabe-que-veio-do-carro`) foi a primeira; esta é a segunda.
- **A DISCIPLINA CONTRA A PRAGA, e ela é a razão de o limite existir.** O
  comentário em `lib/app/marcasDeConvite.ts` diz que a marca morre com a sessão
  de propósito, porque "pedido que ressuscita dias depois vira praga". Esta
  aposta não desfaz isso: ela não ressuscita a marca do cadastro, ela cria UM
  segundo pedido, com as travas no molde do convite de permissão (que tem 4 dias
  entre pedidos e 3 na vida): **no máximo um repique na vida do aparelho, nunca
  na mesma sessão da recusa, e nunca depois de dois "não".** Quem disser não
  duas vezes não é perguntado mais.
- Métrica: dos convidados que recusaram a folha e depois registraram serviço,
  abastecimento ou aula (o gatilho do código, não "algo de valor" em sentido
  largo), quantos recebem o segundo pedido (`convite_conta` com detalhe
  `repique`) e quantos criam conta por ele (`aceitou_convite_conta` com
  detalhe `repique`). Linha de base corrigida em 30/10: 39 recusantes no
  gatilho desde 17/10, 0 receberam o repique (ele não existia) · Duração: 4
  semanas
- ~~**Denominador esperado, com o número de hoje**: 30 a 38 pessoas por semana,
  logo 120 a 150 em quatro semanas. O alvo honesto é 10 contas em quatro
  semanas.~~ **RELIDO COM O GATILHO DO CÓDIGO EM 06/11, como o retorno de 30/10
  mandou, e ele é quase METADE do que eu escrevi.** O 30 a 38 era da tese larga
  (que incluía Biela e sintoma); o gatilho do código é serviço, abastecimento ou
  aula. Por semana da recusa, convidados que depois caem no gatilho:

      semana 12/10     3  (tese larga diria 4)
      semana 19/10    18  (tese larga diria 39)
      semana 26/10    25  (tese larga diria 40)
      semana 02/11     8  (parcial; tese larga diria 12)

  **São 18 a 25 por semana, logo 70 a 100 em quatro semanas.**
- **E O ALVO DE 10 CONTAS NÃO SE SUSTENTA NESSE TAMANHO, então ele cai.** A
  linha de base verdadeira não é zero: dos 225 recusantes desde 17/10, **7
  criaram conta sem repique nenhum** (3 de cada 100), e cinco deles aceitaram a
  folha quando ela reapareceu ao cadastrar OUTRO carro, de 1 a 3 minutos depois
  de recusá-la. Com 70 a 100 pessoas, 3 de cada 100 já são 2 ou 3 contas por
  acaso, então 10 contas estariam a pouco mais de duas vezes o ruído e qualquer
  número abaixo disso não diria nada.
  - **O que esta aposta PODE entregar em quatro semanas é direção, não efeito
    medido**, e isso fica escrito agora em vez de aparecer no veredito. Para
    efeito medido seriam necessárias umas 8 semanas no volume de hoje, ou um
    braço comparável, que mudança direta não tem.
  - OS CINCO QUE ACEITARAM NA SEGUNDA VISTA são o melhor argumento A FAVOR
    desta aposta, e eu não os tinha visto: a folha reaparecendo por acidente (o
    `gravar()` acorda a folha a cada carro) já converteu cinco pessoas que
    haviam dito não minutos antes. O repique faz de propósito o que o acidente
    já fez.
- Nível da régua: **2, nunca 3.** Mudança direta, sem braço comparável. A
  comparação é contra os 3 de cada 100 acima, não contra zero.
- **O QUE SE FAZ COM A DIREÇÃO: a regra de decisão, escrita em 13/11 porque o
  retorno do Diretor de 12/11 cobrou que "aposta que entrega direção precisa
  dizer o que promove, o que mata, e em que data".** Sem isto ela virava a
  sétima inconclusiva com a causa nomeada de novo.
  - **DATA:** duas semanas depois de a 3.4 passar de metade dos aparelhos
    ativos. Essa data é um FATO a medir, não um palpite: na rodada de 06/11 a
    3.3 estava em 213 de 500 (43%) dez dias depois de publicada, então o passo
    costuma levar de duas a três semanas.
  - **PROMOVE (a peça fica e para de ser aposta)** se, dos que recebem o
    repique, **8 ou mais criarem conta**, com pelo menos 60 pessoas expostas.
    Oito contra a linha de base de 3 de cada 100 é mais de duas vezes o que o
    acaso daria em 60 a 100 pessoas, e não depende de a taxa ser bonita.
  - **MATA (a peça sai do código)** se, com 60 ou mais expostas, **nenhuma ou
    uma criar conta**. Zero ou um em 60 é abaixo até da linha de base sem
    repique, ou seja o segundo pedido não só não ajuda, atrapalha, e aí ela sai
    em vez de ficar adormecida.
  - **ESPERA MAIS UMA JANELA, uma única vez**, se o número cair entre 2 e 7 com
    60 expostas, ou se a exposição não chegar a 60. Na segunda leitura, o mesmo
    corte decide, e **se ainda estiver no meio ela MORRE como inconclusiva por
    volume e a peça fica** (ela não machuca ninguém: um repique na vida, com as
    três travas).
  - **E A GUARDA, que vale mais que as três linhas acima:** se a fração de
    `recusou_convite_conta` com detalhe `botao-2` passar de metade dos
    repiques, a peça sai mesmo que as contas apareçam. Segundo pedido que a
    maioria recusa na cara é irritação paga com cadastro, e isso é o oposto do
    que esta casa vende.
- Aprovação: não se aplica (momento de um pedido que já existe, sem variantes,
  sem texto novo, sem tocar em preço, plano, cobrança ou passo legal)
- Início: 2026-10-30 na web; no app, com a 3.4. **O alcance só existe a
  partir do conserto da revisão de 30/10**: até ele, o repique exigia o
  contador de recusas, que só nasceu com ele, e nenhum dos 225 recusantes
  seria perguntado. As horas de web entre os dois commits não contam ·
  **Ler a partir de: duas semanas
  depois de a 3.4 passar de metade dos aparelhos ativos.** A régua é a de 17/10,
  e hoje ela está medida: a 3.3 tem 213 dos 500 aparelhos ativos de 7 dias
  (43%), ou seja ainda não passou de metade, dez dias depois de publicada.
- Antes: dos 225 recusantes desde 17/10, 7 criaram conta (5 pela folha que
  reaparece no cadastro de outro carro, 2 pelo paywall); 39 no gatilho do
  código, nenhum recebeu repique; 126 recusas por botão na semana de 19/10.
  (A primeira escrita dizia "0 de 73" e "0 de 224"; ver a correção acima.)
- Veredito: (aberto)

## [convite-do-carro-aparece-onde-a-pessoa-cai] O convite do aviso deixa de esperar numa tela por onde ninguém passa
- Estado: ABERTO
- Tipo: mudanca-direta
- Alvo: o portão de permissão de aviso, que é a única máquina de volta que este
  app tem (não há push; o que existe é lembrete local, e ele depende da
  permissão). Hoje **49 das 423 contas têm aviso ligado, 12 de cada 100**
  (`user_state`, 23/10).
- O NÚMERO QUE ABRE ISTO é o veredito de hoje do
  `convite-do-carro-nao-queima-com-convidado`: de 341 pessoas que cadastraram o
  carro como convidadas e depois criaram conta, **46 chegaram a ver o convite do
  carro, 13 de cada 100**, e as três travas do pedido estavam LIVRES em 339
  delas. A trava foi testada e não é a causa.
- A CAUSA, lida no fonte e não inferida: `AddCarScreen.gravar()`
  (`components/app/screens/Cars.tsx`) marca o convite e manda a pessoa para
  `root({ name: "car" })`, que é o `<CarHub />`. Quem consome a marca é a
  `CarsScreen`, a tela da GARAGEM. A marca é variável de módulo e morre com a
  sessão. Então o convite só acontece para quem, na mesma sessão, ainda abre a
  aba da garagem por conta própria.
- Tese BeSci: timing do pedido, e aqui ele é literal. O melhor instante medido
  desta casa é logo depois de salvar o carro: por origem, o convite do `carro`
  aceita **27 de cada 100** (3 de 11 desde a 3.2; 11 de 39 na janela longa) e
  **ninguém nunca tocou em "não" nele** (0 recusas por botão em toda a série).
  O `calendario` aceita 20 de cada 100 e o `quiz` aceita 5, com 16 recusas por
  botão em 37 convites, que é o único lugar onde a pessoa lê e diz não.
  - A mudança: o `<CarHub />`, que é a tela onde a pessoa de fato cai depois de
    salvar o carro, passa a consumir a marca e a desenhar o mesmo convite que a
    garagem já desenha, com o mesmo texto e as mesmas três travas.
  - UM PRINCÍPIO SÓ: nada de mexer no texto do convite, nas travas, nas outras
    origens nem na ordem de nada. A única diferença é o convite acontecer na
    tela onde a pessoa está, em vez de esperar numa tela por onde ela não
    passa.
  - POR QUE NÃO MEXO NO `quiz`, que é o pior momento medido: a leitura dele tem
    uma semana de vida (o `recusou_convite_aviso` chegou com a 3.2 em 18/10) e
    uma aposta por rodada. Fica como candidata do próximo teste, com 16 de 37
    recusas por botão escrito aqui.
- Métrica: das pessoas que cadastram carro e têm conta na semana, quantas
  gravam `convite_aviso` com origem `carro`; e, de guarda, `aceitou` sobre
  `convite` nessa origem, que hoje é 27 de cada 100 e não deve cair ·
  Duração: 4 semanas
- **O que poderia fechar este veredito:** numerador (`convite_aviso` origem
  `carro`) e denominador (quem cadastrou carro e tem conta) existem os dois no
  `funil_eventos`, por aparelho, com série semanal desde 21/09. Não é métrica
  de ausência e não depende de instrumento novo. A linha de base está escrita
  abaixo.
- **O DENOMINADOR ESPERADO, com o número de hoje** (régua de 02/10): a
  população é de 77 a 122 pessoas por semana, então em duas semanas há de 150 a
  240 pessoas, muito acima do que esta leitura precisa.
- Nível da régua: **2, nunca 3.** Mudança direta, sem braço comparável; a
  comparação é contra as cinco semanas de série acima (9 de 45, 7 de 56, 9 de
  68, 18 de 122, 9 de 77). Com 100 pessoas por semana, 10 a mais são 10 pontos,
  então o sinal honesto é dobrar a razão, não melhorá-la um pouco.
- Aprovação: não se aplica (ordem e lugar de um convite que já existe, sem
  variantes, sem tocar em preço, plano, cobrança ou passo legal)
- Início: 2026-10-23 na web; no app, com a 3.3 (nas lojas desde 26/10) · **Ler a partir de: duas
  semanas depois de a 3.3 passar de metade dos aparelhos ativos** (a régua que
  o retorno do dono de 17/10 pediu: desde 15/09, 1.001 dos 1.040 aparelhos que
  terminaram o onboarding são Android, então data contada do commit mede a web
  e mais nada). A leitura separa por `versao`.
- Antes: 46 de 341 (13 de cada 100) viram o convite do carro desde 25/09; 49 de
  423 contas com aviso ligado; aceite na origem `carro` em 27 de cada 100.
- **VEREDITO EM 25/12/2026: FUNCIONOU, e passou longe da barra que a própria
  aposta pediu.** A aposta escreveu que "o sinal honesto é dobrar a razão, não
  melhorá-la um pouco". Ela multiplicou por 6.
  - **A métrica, na forma exata em que foi registrada** (de quem cadastra carro e
    tem conta na semana, quantos gravam `convite_aviso` com origem `carro`), lida
    por mim hoje no banco:

        antes  (21/09 a 19/10)    62 de 428    14,5 por 100
        depois (26/10 a 14/12)   753 de 861    87,5 por 100

  - **E A MÉTRICA DE GUARDA NÃO SÓ SEGUROU, ELA SUBIU.** Estava escrito que o
    aceite na origem `carro` "hoje é 27 de cada 100 e não deve cair". Depois da
    mudança ele é **de 36 a 52 por 100, com média perto de 45**. Ou seja: o
    convite passou a alcançar seis vezes mais gente **e** essa gente aceita mais.
    Isso derruba a preocupação natural de que alcançar mais seria alcançar pior.
  - **A causa estava lida no fonte desde 23/10 e não inferida:** o
    `AddCarScreen.gravar()` marcava o convite e mandava a pessoa para o
    `<CarHub />`, mas quem consumia a marca era a tela da GARAGEM, por onde a
    pessoa não passava. O conserto foi o `<CarHub />` passar a consumir a marca.
    Veredito compatível com a causa, que é o que falta na maioria dos vereditos
    deste caderno.
  - Nível da régua: **2**, como a aposta previu: mudança direta, sem braço
    comparável, comparada contra as cinco semanas anteriores.
- Veredito: **FUNCIONOU (nível 3, antes e depois).** De 14,5 para 87,5 por 100 no
  alcance, com o aceite subindo de 27 para ~45 por 100. A vencedora é o padrão.
  **Rótulo corrigido em 01/01/2027** (era "nível 2"): a comparação é contra o
  período anterior, que a régua dos três níveis já chama de grupo comparável. O
  que anda junto no tempo e fica declarado: a 3.3 chegou às lojas em 26/10 e a
  composição da chegada mudou na mesma janela.

## [conta-que-sabe-que-veio-do-carro] Quem toca em "Criar minha conta" não cai numa tela de "Entrar"
- Estado: ABERTO
- Tipo: mudanca-direta
- Alvo no funil: **a maior quebra real do produto hoje, e ela não está na lista
  de `quebraFunil` porque a folha que a causa não grava evento nenhum.** De
  quem cadastra o carro como convidado, quantos acabam com conta. Lido no banco
  em 16/10 às 11h08 UTC, por aparelho e por semana:

      semana 21/09   101 cadastraram carro sem conta    40 criaram conta em 2 min    45 em algum momento
      semana 28/09   104                                52                           56
      semana 05/10   165                                63                           68
      semana 12/10   159 (aberta, piso)                 60                           65

  São cerca de **100 aparelhos por semana que ganham carro e nunca ganham
  conta**. Para comparar: o paywall inteiro é visto por 37 aparelhos na semana.
  Esta é a quebra com mais gente dentro, e sem conta não existe assinatura,
  e-mail, aviso nem garagem em outro aparelho.
- **A JANELA É DE DOIS MINUTOS, E ISSO É O ACHADO QUE ABRE A APOSTA.** Das 372
  pessoas que cadastraram carro nas três semanas fechadas de 21/09 a 11/10:
  200 nunca criaram conta, 155 criaram em até 2 minutos, 14 entre 2 minutos e
  1 hora, e **ZERO depois de mais de uma hora**. Não é uma, é nenhuma. A
  decisão acontece em cima da folha "Salve sua garagem" e o momento não volta,
  porque o convite é consumido e não se repete.
- Tese BeSci: clareza do próximo passo, e é a TERCEIRA vez que esta casa acha o
  mesmo defeito, agora no degrau com mais gente. A folha diz "Salve sua
  garagem", o botão diz **"Criar minha conta"**, e a tela que abre é a de
  **"Entrar"**: o `AuthScreen` nasce em `mode = "in"`, com o campo de nome
  escondido, o botão escrito "Entrar", o atalho "Esqueci minha senha" na frente
  e o herói repetindo a MESMA frase que a folha acabou de dizer ("Salve sua
  garagem e cuide do seu carro de qualquer aparelho"). A pessoa apertou criar e
  recebeu entrar.
  - Os dois irmãos já conhecidos: o "+" da garagem cheia que levava ao paywall
    calado (11/09) e a tela de entrar que não sabia que a pessoa veio comprar
    (18/09). A regra da casa é a mesma nos três: **um controle diz o que vai
    acontecer, e a tela de destino continua a frase da tela de origem.**
  - A mudança: a folha deixa a marca de onde a pessoa veio (mesmo mecanismo do
    `mq-veio-assinar` de 18/09, que já atravessa a recarga do login social), e
    a tela de entrar abre em modo de CRIAR CONTA, com o herói dizendo que a
    conta é o passo que salva a garagem que ela acabou de montar, e que dá para
    fazer pelo Google ou por e-mail e senha.
  - UM PRINCÍPIO SÓ, de propósito: nada de aversão à perda, nada de número, nada
    de mexer no texto da folha. Se o número andar, foi a continuidade entre as
    duas telas.
  - O que NÃO muda: o "Já tem conta? Entrar" continua a um toque, os botões do
    Google e da Apple continuam onde estão, e dizer "Agora não" continua
    fechando a folha sem parede nenhuma (o app funciona como convidado por
    contrato, Termos seção 3). Sem preço, sem plano, sem passo legal.
- Métrica: de quem gravou `cadastrou_carro` com `user_id` nulo na semana,
  quantos gravaram `cadastro` em até 2 minutos. Hoje 63 de 165 na última semana
  fechada (05/10), e a série acima como linha de base ·
  Duração: 4 semanas, com leitura direcional em 2
- **Nível da régua: 2, e nunca 3.** É mudança direta, sem variante, então não
  existe braço comparável. A comparação é contra as quatro semanas anteriores,
  com a ressalva de que o denominador está crescendo rápido (101, 104, 165,
  159) e que o mix de plataforma muda junto. Com 165 por semana, 10 pessoas de
  diferença viram 6 pontos: **é direção, e vira conclusão só se a diferença
  passar de umas 15 pessoas por semana por duas semanas seguidas.**
- O que poderia fechar este veredito, escrito agora: numerador
  (`cadastro` em 2 min) e denominador (`cadastrou_carro` sem conta) existem
  nos dois no `funil_eventos` desde 23/08, por aparelho, com série semanal.
  Não é métrica de ausência e não depende de instrumento novo. **Esta aposta
  NÃO cai num ponto cego** (régua 13): o que é cego na folha é só o MOTIVO da
  recusa, e o veredito não precisa dele.
- Aprovação: não se aplica (texto, modo inicial da tela e ênfase; sem variantes,
  sem tocar em preço, plano ou cobrança)
- Início: 2026-10-16 na web; **no app desde 18/10, com a 3.2** (build 73,
  lido nas APIs das duas lojas) · Ler a partir de: **2026-11-01**
  (direcional) e **2026-11-15**, contadas da loja e não do commit (retorno do
  dono de 17/10). A leitura separa por `versao`: na 3.1 e antes a tela de
  entrar continua nascendo em "Entrar". Desde a 3.2 a folha grava
  `convite_conta`, `aceitou_convite_conta` e `recusou_convite_conta`, então o
  degrau passa a ter instrumento próprio além da reconstrução pelo carro.
- TOCA O DEGRAU DE OUTRA APOSTA, dito no dia (regra de 02/10): o
  `convite-do-carro-nao-queima-com-convidado` (ler em 23/10) vive no mesmo
  instante da jornada, logo depois de salvar o carro, e mede o convite de
  AVISO. São duas folhas diferentes no mesmo momento, e a ordem entre elas não
  muda aqui. O que pode contaminar: quem cria conta agora passa a poder ver o
  convite de aviso que antes queimava. Isso EMPURRA o número daquela aposta
  para cima, e por isso fica escrito hoje, não no veredito dela.
- Antes: 63 de 165 (05/10), 52 de 104 (28/09), 40 de 101 (21/09). A tela de
  entrar nasce em modo "Entrar" e repete a frase da folha.
- **LEITURA DIRECIONAL de 2026-11-06, cinco dias atrasada, e ela não fecha
  nada.** O degrau desta aposta é o SEGUNDO do portão da conta: de quem toca em
  "Criar minha conta", quantos terminam. Por semana, lido em 06/11 às 11h15
  UTC: **25 de 36, 121 de 168, 72 de 85 e 94 de quem tocou na semana parcial**,
  ou seja 69, 72 e 85 de cada 100 nas três semanas fechadas.
  - A direção é a favor (69 para 85 de cada 100), e ela NÃO é atribuível a esta
    aposta: a mesma janela recebeu a 3.2 inteira, com seis eventos novos, o
    limite da Biela de 5 para 3 e o conserto do botão de compra. O veredito de
    15/11 vai ter o mesmo problema, e isso está dito desde hoje em vez de
    aparecer como surpresa.
  - O que esta aposta pedia era `cadastro` entre quem viu o paywall, e esse
    degrau continua pequeno demais para ler.
- **AINDA NÃO LIDA EM 04/12 (quinta rodada): 19 dias.** A data cheia era
  15/11. O `list_projects` desta sessão segue trazendo só a organização
  `ianjvpotzelxokbdupmx`, sem o Mentorque, e este contêiner não tem segunda
  porta (só `.env.example`, sem credencial, e o `psql` sem onde se conectar).
  A Engenharia leu o `funil_eventos` em 21/11 sem recusa, então a ferramenta
  funciona e a sessão é que não alcança. A linha está na fila para ela desde
  04/12, e NÃO foi para o dono.
- **NÃO LIDA EM 20/11, E O MOTIVO NÃO É PRAZO: É FONTE QUE ESTA SESSÃO NÃO
  ALCANÇOU.** A data cheia era 15/11, então este veredito está cinco dias
  atrasado. O corte que ele exige (por aparelho, por `detalhe` e por semana)
  mora no `funil_eventos`, e o conector do Supabase desta sessão traz outra
  organização e recusa toda consulta. **A ferramenta NÃO está quebrada**: a
  Engenharia leu o banco em 14/11 às 19h09 e 21h49 e em 16/11, pela organização
  do Mentorque, sem recusa (regra que o dono me deu em 14/11: antes de chamar
  ferramenta de quebrada, procurar quem a usou depois da minha falha). Isto é
  **fonte não lida**, e fica como dívida datada em vez de veredito com o
  instrumento errado.
  - O que o retrato alcança e não basta: ele traz os totais do portão da conta
    (415 viram a folha, 223 aceitaram, 175 recusaram na janela desde 23/10),
    mas só para os aparelhos que carregam o carimbo do `onboarding-curto`, que
    encerrou em 23/10. Sem semana e sem `detalhe`, nenhum dos dois vereditos
    fecha.
- **VEREDITO EM 25/12/2026: NÃO FUNCIONOU, e o teste tinha força para ver.**
  Data cheia era 15/11; 40 dias de atraso, mesma causa (o banco recusou esta
  sessão de 15/11 a 24/12, e voltou hoje).
  - **De quem gravou `cadastrou_carro` sem conta na semana, quantos gravaram
    `cadastro` em até 2 minutos**, lido por mim hoje:

        antes  (21/09 a 19/10)   384 de   989    38,8 por 100
        depois (26/10 a 14/12)   758 de 1.859    40,8 por 100

  - **+1,9 ponto, z = 1,01: dentro do ruído.** E o que torna isto um negativo de
    verdade em vez de um "faltou volume": com esses denominadores o **mínimo
    detectável era 3,8 pontos**. O teste tinha força para enxergar 4 pontos e
    não enxergou. A mudança não moveu a razão nessa escala.
  - **A ressalva que a própria aposta pediu, e ela continua valendo:** o
    denominador por semana foi de ~198 para ~232 e a série inteira vai de 98 a
    313 por semana, então as duas populações não são a mesma gente chegando pelo
    mesmo caminho. Isso não salva a mudança (o efeito esperado era maior que o
    ruído), mas impede qualquer leitura fina do +1,9.
  - **O que a aposta ENTREGOU, e não é nada:** a tela de criar conta deixou de
    nascer em modo "Entrar" para quem veio salvar a garagem, que era um defeito
    de coerência real, achado no fonte. Corrigir incoerência é certo mesmo
    quando não move número; o que não se pode é contar isso como ganho medido.
- Veredito: **NÃO FUNCIONOU (nível 3, antes e depois).** +1,9 ponto com mínimo
  detectável de 3,8 e z = 1,01. A mudança fica (é a coerência certa), e não se
  credita ganho a ela. **Rótulo corrigido em 01/01/2027** (era "nível 2"), pelo
  mesmo motivo; o que anda junto no tempo está dito no próprio veredito (o
  denominador por semana saiu de ~198 para ~232).

## [primeiro-servico-com-ganho-nomeado] O "nenhum serviço registrado" vira o próximo passo
- Estado: FECHADO (inconclusivo: a métrica era estoque sobre estoque, e a composição da chegada domina)
- Tipo: mudanca-direta
- Alvo no funil: a passagem que virou a maior quebra real depois de o caminho
  até o carro ser consertado: **175 das 212 contas têm carro e só 21 têm
  serviço registrado**. De cada 100 contas com carro, 12 registram serviço.
- Tese BeSci: clareza do próximo passo, com o ganho nomeado. Na tela do carro,
  a linha do calendário mostra "Nenhum serviço registrado ainda", que é um
  aviso de ausência: ele descreve o vazio sem dizer o que fazer nem o que a
  pessoa ganha fazendo. Do lado cheio, a MESMA linha mostra "N registros ·
  R$ X em 12 meses", que é exatamente o ganho que os usuários nomeiam sozinhos
  nas avaliações ("controle dos gastos", "consegui economizar", "economizar na
  oficina por não ser enrolado", 4 das 12 avaliações). Ou seja: o app já sabe
  entregar o ganho, e só não o promete a quem ainda não começou.
  - A mudança: o estado vazio passa a dizer o próximo passo e o que ele
    destrava, em vez de constatar o vazio. Nada de número inventado: o que é
    prometido é o que a linha cheia faz de verdade, somar o gasto de 12 meses.
  - Por que é o momento: até setembro a quebra estava antes, em chegar ao
    carro, e ela foi de 7 para 34 de cada 100 em cinco semanas. O degrau
    seguinte agora é este, e ele é o que sustenta retorno mensal, porque gasto
    de carro é mensal e problema de carro é raro.
- Métrica: contas com serviço sobre contas com carro (hoje 21 de 175), e
  `registrou_servico` por semana · Duração: 4 semanas
- Aprovação: não se aplica (texto e ênfase, sem variantes, sem tocar em preço,
  plano ou cobrança)
- Início: 2026-10-09 · Ler a partir de: 2026-11-06
- Antes: 21 contas com serviço de 212 contas, 175 delas com carro. A linha
  vazia diz "Nenhum serviço registrado ainda".
- O que poderia fechar este veredito, escrito agora para não repetir o erro do
  `limite-de-carros-com-aviso`: a razão contas com serviço sobre contas com
  carro é medida e aparece no retrato (estadoDaBase), então existe numerador,
  denominador e série. Não é métrica de ausência.
- **Veredito (2026-11-06): INCONCLUSIVO, e o motivo é a MINHA MÉTRICA outra
  vez, agora de um jeito novo: ela é estoque sobre estoque.** Instrumento:
  `user_state` e `funil_eventos`, lidos em 06/11 às 11h20 UTC.
  - **A métrica que eu declarei: 21 de 175 (12 de cada 100) no início, hoje 62
    de 651 (9,5).** Lido assim, ela PIOROU. Só que o denominador quase
    quadruplicou em quatro semanas, e conta recém-criada não teve tempo de
    registrar serviço: a razão cai por diluição, não por comportamento. É a
    armadilha de fluxo contra estoque que o `lib/funilCorreto.ts` desta casa
    existe para evitar, e eu escrevi a métrica justamente nessa forma.
  - **A leitura de FLUXO, que é a certa.** Da coorte de quem cadastrou carro na
    semana, quantos registraram serviço em até 14 dias, só com a janela de cada
    pessoa fechada: **9 de 100 (21/09), 11 de 104 (28/09), 8 de 170 (05/10), 11
    de 305 (12/10)**, e 12 de 144 maduros na de 19/10. A taxa cai de ~10 para
    ~4 por 100 enquanto a chegada triplica, e **essa queda começa ANTES de a
    mudança alcançar as lojas** (ela entrou na 3.2, em 17/10). O que domina é
    composição: o custo por conta caiu de 6,51 para 2,75 e a gente passou a
    receber muito mais gente, mais barata, que registra menos serviço.
  - **E O CORTE POR VERSÃO, que é o mais perto de um braço que existe aqui,
    aponta para o OUTRO lado, com ressalva grande.** Com cada aparelho contado
    UMA vez, pela versão em que entrou, e serviço em 14 dias do carro:
    **2.9.0 10 de 101 (9,9), 3.0.0 5 de 67 (7,5), 3.1.0 15 de 342 (4,4),
    3.2.0 12 de 201 maduros (6,0)**. A 3.1 é a última sem a cópia nova e a 3.2 a
    primeira com ela: 4,4 contra 6,0. A amostra madura da 3.2 é só metade do
    braço e é torta (quem entrou no começo), e a 3.2 carregou meia dúzia de
    outras mudanças. **É direção, no máximo.**
  - **ACHADO DE MÉTODO, e é o irmão da correção que o dono me fez em 30/10.** A
    minha primeira versão desse corte contava cada aparelho em TODA versão em
    que ele apareceu, e dava 4,3 na 3.1 contra 7,0 e 8,2 na 3.2 e 3.3, o que
    parecia dobrar. Os braços limpos dissolvem quase tudo. **Corte por versão
    sem atribuir cada aparelho à versão de ENTRADA conta o mesmo aparelho duas
    vezes, dos dois lados, e fabrica o efeito.** Quem atualiza é exatamente quem
    usa mais.
  - O que FICA: a linha cheia promete o que ela cumpre, e prometer o próximo
    passo em vez de constatar o vazio se defende pelo argumento. A conferência
    de navegador `calendario` continua cobrando os dois lados da fronteira.
  - **O QUE ESTA APOSTA DEIXA PARA A SEGUINTE, e é o achado de hoje:** o degrau
    que ela mirou não é onde a perda está. **125 aparelhos tocaram em
    "Registrar serviço" desde 19/10 e 85 de cada 100 nunca salvaram um.** Isso
    não aparece em `quebraFunil` e é a aposta proposta nesta rodada.
- Estado final: FECHADO em 2026-11-06.

## [inicio-pergunta-unica] O Início tem uma ação primária: a pergunta ao Biela, com ou sem carro
- Estado: FECHADO (inconclusivo: três mudanças no mesmo degrau na mesma janela, sem braço)
- Tipo: mudanca-direta
- Alvo no funil: `perguntou_biela` por sessão com origem no Início; e os
  fechamentos do app na Home (retrato de 04/10: 7 em 4 aparelhos na home).
- Tese BeSci: uma ação por tela. O Início tinha dezesseis blocos e o herói
  mudava de promessa quando existia carro ("O que vamos cuidar hoje?" com o
  botão indo para a tela de sintomas). A = isso. B = a pergunta é a porta para
  todo mundo ("O que está acontecendo com o seu carro?", três atalhos que
  abrem o chat já preenchido, botão "Perguntar para o Biela"); o carro é o
  segundo bloco; "Registrar serviço" e "Aprender" são as secundárias; o card
  do Premium desce do topo para o fim da tela (continua ali e no Perfil); a
  grade de quatro ações rápidas sai (diagnosticar é o herói, plano de revisão
  mora no carro); o resto da tela desce inteiro, sem sumir. A arte da Biela
  na garagem fica.
- TOCA O DEGRAU DE OUTRAS APOSTAS, dito no dia (regra de 02/10): os cards
  de `caderno-de-gastos`, `datas-do-carro`, `resumo-mensal` e
  `modo-motorista-de-app` continuam no Início, mas descem um bloco (entra o
  par de secundárias acima deles). E o card do Premium saiu do topo, o que
  mexe em `viu_paywall:home`, degrau que `login-sabe-que-veio-comprar` lê.
  Está escrito aqui para o veredito dessas cinco não atribuir ao acaso o que
  foi esta mudança.
- Métrica: `perguntou_biela` por sessão com origem `sem-carro` e `com-carro`,
  separadas, e fechamentos na Home · Duração: 4 semanas; ~200 ativos por
  semana e 66 perguntas em 30 dias, então direção, não medida
- Aprovação: aprovada pelo dono em 2026-10-04 ("atualiza la para eu testar e
  ver como ficou"). Por decisão dele, abriu junto com `aba-biela`, que mede o
  mesmo degrau: a leitura das duas não separa uma da outra, e isso fica dito
  agora, não no veredito.
- Início: 2026-10-04 na web; NO APP DESDE 07/10, COM A 3.1 (build 71; a
  3.0 saiu da árvore 748fedf, 18h07 UTC de 04/10, e este commit, 28f13e1,
  entrou às 22h56; o dono abriu a 3.0 no iPhone em 06/10 e viu o Início
  antigo). Até a 3.1 publicar, quem está no app das lojas está em A, e
  a leitura separa por `plataforma`: web mede B, android e ios medem A.
  A VERSÃO B MUDOU EM 06/10 na web (limpeza visual, docs/design/
  limpeza-visual-nubank.md): o herói é o mesmo, mas o resto do Início virou
  oito blocos em linha (fila de atalhos, carro, uma pendência, gastos,
  Descubra mais, problemas comuns em linha). A leitura de 18/10 compara A
  com "B de 04 a 06/10" e "B desde 06/10" sem conseguir separá-las, e isso
  fica dito aqui, não no veredito · Ler a partir de: 2026-10-18 (direcional,
  só web) e 2026-11-01
- **LEITURA DIRECIONAL de 2026-10-23, cinco dias atrasada, e ela NÃO fecha
  nada.** `perguntou_biela` por aparelho ativo na semana, lido no banco em
  23/10 às 11h30 UTC: 14 de 236 (6 de cada 100), 24 de 299 (8), 43 de 483 (9),
  20 de 323 (6, semana aberta). Sobe de 6 para 9 e volta a 6 com a semana
  ainda enchendo. Direção fraca a favor, e **nada aqui separa esta aposta da
  `aba-biela`**, que mede o mesmo degrau, como já estava dito no dia em que as
  duas abriram. O veredito continua marcado para 01/11.
- Antes: 66 `perguntou_biela` em 30 dias (16 com palavras da pessoa); 7
  fechamentos na Home em 4 aparelhos no retrato de 04/10
- **LEITURA DE 2026-11-06, cinco dias depois da data cheia (01/11), e o
  veredito honesto é INCONCLUSIVO, não um número.** `perguntou_biela` por
  aparelho ativo na semana, lido em 06/11 às 11h30 UTC: **42 de 488 (8,6 de
  cada 100), 35 de 509 (6,9), 45 de 452 (10,0)** e 22 de 277 na parcial. Antes
  da mudança a série estava em 6 a 9 de cada 100. **Fica plano dentro do
  ruído**, e a razão de não fechar com uma palavra é a que já estava escrita no
  dia em que esta aposta abriu: nada aqui a separa da outra que mede o MESMO
  degrau, e no meio da janela o limite grátis da Biela caiu de 5 para 3
  perguntas por mês (17/10), que mexe no numerador por outro caminho.
  - Então o veredito é: **INCONCLUSIVO, e não por falta de volume (são 500
    aparelhos por semana), mas por desenho:** três mudanças no mesmo degrau na
    mesma janela, sem braço comparável. Não reabre por janela; se a Biela como
    porta de entrada voltar à mesa, ela volta como teste A/B com braço.
- Veredito: (aberto)

## [aba-biela] A aba "Problemas" vira "Biela"
- Estado: FECHADO (inconclusivo: mede o mesmo degrau da inicio-pergunta-unica, sem separação possível)
- Tipo: mudanca-direta
- Alvo no funil: `perguntou_biela` por usuário ativo na semana; guarda:
  `consultou_sintoma` não pode cair pela metade.
- Tese BeSci: o Biela é o uso real do produto e não tinha aba; a tela de
  sintomas tinha. A = aba "Problemas" abrindo os sintomas. B = aba "Biela"
  abrindo o chat; os sintomas (causas, urgência, faixa de preço, testes
  caseiros, anamnese) continuam inteiros, a um toque dentro do chat ("Ver
  sintomas comuns") e nos problemas comuns do Início. Nada foi apagado: a
  decisão de trocar sintomas por chat (aposta 8 de
  `docs/design/evolucao-simplificacao.md`) continua esperando número.
- Métrica: `perguntou_biela` por ativo na semana; `consultou_sintoma` por
  ativo na semana como guarda · Duração: 4 semanas, direcional em 2
- Aprovação: aprovada pelo dono em 2026-10-04, junto com `inicio-pergunta-unica`
- Início: 2026-10-04 na web; NO APP DESDE 07/10, COM A 3.1 (a 3.0 das lojas
  saiu sem o commit 28f13e1 e mostrava a aba "Problemas"). Até a 3.1, android e ios medem A; a leitura separa por
  `plataforma`. Em 06/10 o card do Biela saiu de Aprender e os "problemas
  comuns" do Início viraram duas linhas mais "ver todos" (limpeza visual).
  E NA NOITE DE 06/10 O DONO DECIDIU A DIREÇÃO CONTRÁRIA DA APOSTA: a aba
  "Biela" passa a abrir a tela de problemas (arte, busca, problemas comuns,
  sistemas) e o chat fica a um toque no botão "Falar com o Biela", logo
  abaixo da busca, para todo mundo. O rótulo da aba continua "Biela", e o
  chat continua sendo a porta do Início (herói e atalhos). Na web, a B
  valeu de 04/10 a 06/10; o que roda daqui em diante é "aba de problemas
  com rótulo Biela e chat a um toque", que é uma terceira variante, e a
  leitura de 18/10 não separa as três · Ler a partir de: 2026-10-18
  (direcional, só web)
- Antes: 66 `perguntou_biela` e 178 `consultou_sintoma` (desde 13/09) no
  funil; não li o recorte semanal de `consultou_sintoma` antes de abrir
- **LEITURA DE 2026-11-06, cinco dias depois da data cheia (01/11), e o
  veredito honesto é INCONCLUSIVO, não um número.** `perguntou_biela` por
  aparelho ativo na semana, lido em 06/11 às 11h30 UTC: **42 de 488 (8,6 de
  cada 100), 35 de 509 (6,9), 45 de 452 (10,0)** e 22 de 277 na parcial. Antes
  da mudança a série estava em 6 a 9 de cada 100. **Fica plano dentro do
  ruído**, e a razão de não fechar com uma palavra é a que já estava escrita no
  dia em que esta aposta abriu: nada aqui a separa da outra que mede o MESMO
  degrau, e no meio da janela o limite grátis da Biela caiu de 5 para 3
  perguntas por mês (17/10), que mexe no numerador por outro caminho.
  - Então o veredito é: **INCONCLUSIVO, e não por falta de volume (são 500
    aparelhos por semana), mas por desenho:** três mudanças no mesmo degrau na
    mesma janela, sem braço comparável. Não reabre por janela; se a Biela como
    porta de entrada voltar à mesa, ela volta como teste A/B com braço.
- Veredito: (aberto)

## [quiz-no-dia-1] A resposta do onboarding deixa de consumir o dia, e a pergunta do dia 1 é oferecida
- Estado: ABERTO
- Tipo: mudanca-direta
- Alvo no funil: `abriu_quiz` por `origem` (pergunta contra ja-respondeu), e
  na `quiz_respostas`: de quem responde o onboarding, quantos respondem um
  quiz diário no mesmo dia e no dia seguinte.
- Tese BeSci: o dia 1 é o dia em que a pessoa está dentro do app por vontade
  própria, e era o único em que o quiz não rodava (achado do QA, 07/10). A =
  a resposta do onboarding carimbava o dia; a tela dizia "você já respondeu
  hoje" e o banco recusava a segunda resposta. B = a resposta do onboarding
  é estudo, não presença (`aoResponderOnboarding`): a pergunta do dia fica
  disponível, a folha ganha o botão "Responder a de hoje", o chip "Quiz"
  continua aceso, e a sequência nasce no primeiro quiz do dia. Índice do
  banco com a pergunta na chave.
- Decisão do dono em 08/10 ("vamos fazer o B. Implemente tudo"), entre os
  dois caminhos da proposta `o-quiz-do-dia-1-nunca-acontece.md`.
- Métrica: de quem responde o onboarding na semana, % que responde um quiz
  diário no mesmo dia ou no seguinte (`quiz_participacao` cruzada por
  `anon_id`); e `abriu_quiz` com `origem = ja-respondeu` no dia do
  onboarding tem de ir a zero · Duração: 4 semanas
- Aprovação: pedido do dono em 2026-10-08
- Início: 2026-10-08 na web (commit bd95618); **no app desde 18/10, com a
  3.2** (build 73) · Ler a partir de: **2026-11-01** (direcional) e
  **2026-11-15**, contadas da loja: as datas antigas (22/10 e 05/11) contavam
  da web, onde quase ninguém responde o quiz. A leitura separa por versão: na
  3.1 e antes o muro continua de pé.
- Antes (lido em 08/10 na `quiz_respostas`): de 332 aparelhos que
  responderam o onboarding, 0 responderam um quiz diário no mesmo dia (zero
  estrutural, escrito pelo índice), 4 no dia seguinte, 9 em qualquer dia
  depois. Nos últimos 30 dias: 316, 96 voltaram ao app, 5 fizeram o quiz.
- O índice antigo `(dia, anon_id)` caiu em 08/10 pelo clique do dono (lido
  no `pg_indexes` em seguida), e o ensaio em transação desfeita gravou as
  duas respostas da mesma pessoa no mesmo dia (onboarding e pergunta do dia)
  e recusou o segundo toque na mesma pergunta. As duas trancas estão
  abertas desde 08/10; a métrica da `quiz_respostas` vale a partir daí.
- **AINDA NÃO LIDA EM 04/12 (quinta rodada): 19 dias.** A data cheia era
  15/11. O `list_projects` desta sessão segue trazendo só a organização
  `ianjvpotzelxokbdupmx`, sem o Mentorque, e este contêiner não tem segunda
  porta (só `.env.example`, sem credencial, e o `psql` sem onde se conectar).
  A Engenharia leu o `funil_eventos` em 21/11 sem recusa, então a ferramenta
  funciona e a sessão é que não alcança. A linha está na fila para ela desde
  04/12, e NÃO foi para o dono.
- **NÃO LIDA EM 20/11, E O MOTIVO NÃO É PRAZO: É FONTE QUE ESTA SESSÃO NÃO
  ALCANÇOU.** A data cheia era 15/11, então este veredito está cinco dias
  atrasado. O corte que ele exige (por aparelho, por `detalhe` e por semana)
  mora no `funil_eventos`, e o conector do Supabase desta sessão traz outra
  organização e recusa toda consulta. **A ferramenta NÃO está quebrada**: a
  Engenharia leu o banco em 14/11 às 19h09 e 21h49 e em 16/11, pela organização
  do Mentorque, sem recusa (regra que o dono me deu em 14/11: antes de chamar
  ferramenta de quebrada, procurar quem a usou depois da minha falha). Isto é
  **fonte não lida**, e fica como dívida datada em vez de veredito com o
  instrumento errado.
  - O que o retrato alcança e não basta: ele traz os totais do portão da conta
    (415 viram a folha, 223 aceitaram, 175 recusaram na janela desde 23/10),
    mas só para os aparelhos que carregam o carimbo do `onboarding-curto`, que
    encerrou em 23/10. Sem semana e sem `detalhe`, nenhum dos dois vereditos
    fecha.
- **VEREDITO EM 25/12/2026: FUNCIONOU, E É O MELHOR RESULTADO DESTE CADERNO.**
  Data cheia era 15/11; são 40 dias de atraso, e a causa foi uma só: o banco
  recusou esta sessão por 40 dias, de 15/11 a 24/12. **Ele voltou hoje e eu li
  por mim mesmo.**
  - **A métrica estava escrita com a tabela errada, e isso quase a matou.** O
    registro dizia "`quiz_participacao` cruzada por `anon_id`", e essa view é
    AGREGADA (dia, tipo, respostas, aparelhos, acertos), sem `anon_id` nenhum.
    Quem tem o aparelho é a `quiz_respostas`. Conferi a definição da view antes
    de supor: o onboarding é `pergunta_id = 'oleo-intervalo'` e todo o resto é
    diário. A métrica era legível; o nome da tabela é que estava errado.
  - **De quem respondeu o quiz do onboarding, quantos responderam um quiz DIÁRIO
    no mesmo dia ou no seguinte**, por semana de entrada:

        até 05/10 (antes)        3 de 417      0,7 por 100
        12/10 (só a web)        15 de 293      5,1 por 100
        19/10 a 14/12 (no app) 482 de 2.074   23,2 por 100

  - **+22,5 pontos, z = 10,6, multiplicou por 32.** E o que sustenta a causa
    melhor que o z: **a semana do meio.** A mudança subiu na web em 08/10 e no
    app com a 3.2 em 18/10; a semana de 12/10, que pegou só a web, lê 5,1 por
    100, exatamente entre o antes e o depois. **Dose e resposta na ordem certa é
    argumento de causa, e não só de associação.**
  - **A métrica de guarda, com a ressalva do que eu medi.** Estava escrito que
    `abriu_quiz` com `origem = ja-respondeu` "tem de ir a zero". Não foi a zero:
    são 6 em outubro, 5 em novembro e 5 em dezembro, contra ~600 aberturas por
    mês, ou seja **uns 0,9 por 100**. E o meu número é TETO e não a condição
    exata: eu contei todas as aberturas com essa origem, não só as do dia do
    onboarding. Então a condição está cumprida a menos de 5 casos por mês, e eu
    não sei o que são esses cinco.
  - **Nível da régua: 3.** Há antes e depois com degrau intermediário na ordem
    prevista, denominador grande nas três fases e efeito que não cabe em ruído
    nenhum.
- Veredito: **FUNCIONOU (nível 3).** De 0,7 para 23,2 por 100, z = 10,6, com a
  semana só-web em 5,1 confirmando a ordem da dose. A vencedora é o padrão e não
  há variante a remover (foi mudança direta).

## [portao-unico-do-premium] Um portão só, que diz o que a pessoa ganha
- Estado: FECHADO (inconclusivo: 1 a 2 checkouts por semana, degrau pequeno demais)
- Tipo: mudanca-direta
- Alvo no funil: `viu_paywall` → `iniciou_checkout`, por `ctx`; guarda:
  `perguntou_biela` por ativo na semana não pode cair.
- Tese BeSci: o app dizia "isso é pago" de seis jeitos (banner, card trancado,
  preview borrado, cadeado por item, card no fim do Início, caixa no chat) e
  nenhum dizia o que a pessoa ganharia. Perda sem nome não dói. A = isso. B =
  uma linha só em toda tela (`LinhaPremium`): rótulo "Premium", o título é o
  ganho, a linha de contexto é o que fica de fora no gratuito, a seta leva ao
  paywall com o mesmo `ctx` de antes. No Início, o card "Teste o Premium
  grátis" vira um bloco de três linhas (Biela sem limite, plano de revisão
  completo, histórico sem limite e relatório), cada uma com o seu `ctx`.
- Pedido do dono em 06/10: "dar mais destaque para o Premium, para o
  usuário entender o que está perdendo". Era a aposta 9 de
  docs/design/limpeza-visual-nubank.md, antecipada por decisão dele.
- TOCA O DEGRAU DE OUTRAS APOSTAS, dito no dia: `viu_paywall:home` passa a
  nascer de três linhas com `ctx` home, revisions e history, não de um card;
  `login-sabe-que-veio-comprar` lê esse degrau e a leitura dela separa por
  `ctx` a partir de hoje.
- Métrica: `viu_paywall` → `iniciou_checkout` por `ctx`, semana a semana;
  o `ctx` que converter muito acima dos outros diz onde o valor está ·
  Duração: 4 semanas
- Aprovação: pedido do dono em 2026-10-06
- Início: 2026-10-06 na web; no app desde 07/10, com a 3.1 (build 71) · Ler
  a partir de: 2026-10-20 (direcional) e 2026-11-03
- Antes: a ler no retrato de 07/10 (viu_paywall e iniciou_checkout por ctx
  nos 28 dias anteriores); não li antes de abrir, e fica dito
- MUDANÇA NO MEIO, anotada no dia (17/10/2026, Engenharia, decisão do dono):
  o limite grátis da Biela caiu de 5 para 3 perguntas por mês, no servidor,
  valendo para todas as versões. Mais gente chega ao Premium pela `origem`
  `biela` daqui em diante; a leitura de 20/10 separa antes e depois de 17/10.
  E o teste grátis passou a existir no Play no mesmo dia, o que muda o que
  acontece DEPOIS do toque em assinar.
- **LEITURA DIRECIONAL de 2026-10-23, três dias atrasada, e ela não fecha
  nada: o degrau de chegada está em ZERO.** Lido em 23/10 às 11h30 UTC, por
  aparelho e por semana: `viu_paywall` 35, 38, 63, 47 (e por ativo, 15, 13, 13,
  15 de cada 100, plano), `iniciou_checkout` **2, 2, 1, 0**. O portão único não
  mudou quantos chegam ao paywall nem quantos saem dele.
  - E o que o retorno do dono de 17/10 achou explica para onde esse zero
    aponta, fora do alcance desta aposta: a folha da loja não tinha oferta de
    teste grátis até 17/10, enquanto a nossa tela prometia 7 dias. Diagnóstico
    em `docs/agentes/propostas/por-que-quase-ninguem-assina.md`. Então o
    veredito de 03/11 precisa separar a janela antes e depois de 17/10, e com
    1 ou 2 checkouts por semana nenhuma das duas metades vai sustentar
    conclusão: a verdade é que esta aposta está medindo um degrau de três
    pessoas.
  - **O `desistiu_da_compra`, que subiu com a 3.2 para contar quem abre a folha
    da loja e desiste, tem ZERO eventos até agora.** Com `iniciou_checkout` em
    0 na semana, isso é coerente e não é instrumento quebrado: ninguém chegou à
    folha. Fica dito para a leitura de 03/11 não confundir os dois zeros.
- **Veredito (2026-11-06, três dias depois da data cheia): INCONCLUSIVO, porque
  o degrau de chegada é de uma a duas pessoas por semana.** Lido em 06/11 às
  11h30 UTC, por aparelho: `viu_paywall` 64, 77, 77 e 38 na parcial (13 a 17 de
  cada 100 ativos, plano); `iniciou_checkout` **1, 0, 2, 0**.
  - O portão único não mudou quantos chegam ao paywall nem quantos saem dele, e
    com 1 ou 2 checkouts por semana nenhuma quebra por `ctx` sustenta
    conclusão. A métrica pedia conversão por `ctx`, e com três eventos na
    janela isso não existe.
  - **O PRIMEIRO `desistiu_da_compra` DA HISTÓRIA apareceu na semana de 26/10:
    um aparelho.** O evento subiu com a 3.2 para contar quem abre a folha da
    loja e volta. Um registro não é leitura, mas prova que o instrumento
    funciona, o que até hoje era suposição.
  - A causa de o degrau ser esse tamanho está fora do alcance desta aposta e
    está diagnosticada em `docs/agentes/propostas/por-que-quase-ninguem-assina.md`:
    a folha da loja não entregava o que a nossa tela prometia. **Aposta medida
    num degrau de três pessoas volta inconclusiva por construção**, e isso é a
    recomendação que eu repito desde 30/10.
  - NÃO REABRE por janela. Ela volta quando o fundo do funil tiver gente, e
    quem decide isso é o dono (preço, planos e ofertas das lojas).
- Estado final: FECHADO em 2026-11-06.

## [landing-em-seis-blocos] A home tem uma promessa, o Biela em ação e a loja como único destino
- Estado: FECHADO (inconclusivo: a home recebe 8 pessoas por semana de vontade própria)
- Tipo: mudanca-direta
- Alvo no funil: o clique de loja na home (`clicou_baixar` com origem
  `home-topo:*` e `home-fim:*`). É o único degrau que a landing tem: o
  destino da página é a loja, por decisão do dono (12/09 e 04/10), e não há
  formulário.
- Tese BeSci: uma promessa só (a home tinha treze seções e um carrossel de
  três manchetes girando a cada cinco segundos; quem chega lê uma frase, não
  três em sequência) e prova pelo desfecho, não pelo recurso (lição 4 do CRO:
  as avaliações reais dizem "consegui economizar" e "tenho aprendido", e
  nenhuma elogia funcionalidade pelo nome). A = treze seções, carrossel, seis
  recursos, quatro passos, consultoria em três níveis, seis benefícios, FAQ de
  oito perguntas, três planos sem valor, e um celular desenhado mostrando
  "Trilha · Freios" que o app não tem mais. B = seis blocos: manchete única
  ("Saiba o que o carro tem antes de ir na oficina."), o Biela respondendo
  uma pergunta real na primeira dobra (como ele responde HOJE, em prosa),
  três ganhos, as duas avaliações da App Store com o texto inteiro e o nome,
  o preço uma vez (Grátis e Premium, com os valores em vigor), a chamada
  final com as lojas, rodapé. As animações ficam (cena da Biela no carro,
  aparecer das seções), por decisão do dono em 04/10; só o carrossel sai.
- INSTRUMENTO PRIMEIRO (régua 13): os selos de loja da home nunca gravaram
  evento no nosso funil. Os únicos `clicou_baixar` da base vinham do /baixar
  (4 na semana até 04/10: 2 `escolha`, 2 `play`). Entrou junto com a mudança
  o evento nos selos, com a origem dizendo de onde na página o clique saiu.
  Então o "antes" da home é ZERO por falta de instrumento, não por falta de
  clique; a primeira semana é o primeiro "antes" que existe, e a comparação
  honesta é entre semanas DEPOIS da mudança, por fonte de tráfego.
- O DENOMINADOR EXISTE, E É PEQUENO (corrigido em 04/10 à noite, depois de
  eu ter escrito que não existia). O painel de Analytics da Vercel está
  ligado e mostra, nos 7 dias até 04/10: 79 visitantes e 143 páginas vistas
  no site inteiro, e **28 visitantes na home (`/`)**; a maior fonte com nome
  é um site de portfólio de terceiro (10), depois Instagram (2) e Facebook
  (2). Lido do print do dono. A API (`count_pageviews`) responde "Web
  Analytics not found" para o mesmo projeto, e a hipótese, não provada, é
  que a leitura por API não vale no plano Hobby. ~~Enquanto for assim, o
  denominador se lê no painel.~~ DESFEITO na mesma noite: a hipótese do plano
  estava errada. A API responde ao token da credencial "Vercel" do n8n (30
  visitantes e 35 páginas na home em 7 dias, lidos às 17:46); o que não
  alcança é o token da integração do Claude. Desde 04/10 o denominador entra
  no retrato pela fonte `vercel_analytics` (fluxo "Analista de Dados: Vercel
  Web Analytics", 05:35), por caminho e, na home, por site de origem. Por
  `utm_source` a Vercel cobra (402 em 04/10: exige Enterprise ou o add-on
  Web Analytics Plus); a quebra por campanha desta aposta vem do funil, que
  carrega a etiqueta no `clicou_baixar`. Primeira coleta real, 04/10 às
  17:54: 28 visitantes e 31 páginas na home em 7 dias.
  Com 28 visitas por semana na home, qualquer taxa é direção: 3 cliques a
  mais mudam dez pontos. Para o tráfego pago há outro denominador: os
  cliques do Google Ads na campanha de busca, que voltou a veicular em 04/10
  apontando para a home com `utm_source=google`.
- TOCA O DEGRAU DE OUTRA COISA, dito no dia (regra de 02/10): a busca do
  Google voltou a veicular NO MESMO DIA, e manda tráfego novo para a home.
  Qualquer subida de clique na semana tem duas causas possíveis. A leitura
  separa por `utm_source` (o funil carrega a etiqueta): orgânico e direto de
  um lado, `google` do outro.
- Métrica: `clicou_baixar` com origem `home-*` por semana, cortado por
  `utm_source`, dividido pelos visitantes de `/` que o retrato traz na fonte
  `vercel_analytics` (`visitantesHome7d`) ·
  Duração: 4 semanas, e com a ressalva de que o volume é pequeno (28 visitas
  por semana na home, 4 cliques por semana no /baixar), então a leitura será
  direcional.
- Aprovação: aprovada pelo dono em 2026-10-04 ("Podemos fazer o que você
  sugeriu, daremos mais visibilidade ao biela")
- Início: 2026-10-04 · Ler a partir de: 2026-10-18 (direcional) e 2026-11-01
- Antes: home sem instrumento (zero por construção); /baixar 4 cliques na
  semana até 04/10; 28 visitantes na home em 7 dias (painel da Vercel)
- **LEITURA DE 2026-11-06, cinco dias depois da data cheia, e ela tem um
  problema que não é da aposta: o clique sumiu.** `clicou_baixar` com origem
  `home-*`, por aparelho e por semana: **5, 8, 0 e 0**. Duas semanas seguidas
  com ZERO cliques nos selos de loja da home.
  - **Isto NÃO é veredito e eu não vou tratar como tal.** Zero absoluto depois
    de duas semanas com 5 e 8 é o padrão de instrumento que parou, não de
    comportamento que mudou, e esta casa já pagou cinco vezes por confundir os
    dois. As duas hipóteses que separam: o evento parou de ser emitido (mudança
    na home, no site, no deploy) ou o tráfego da home sumiu (a busca do Google
    tem 3 cliques em 28 dias e a campanha mudou de alvo).
  - **Não consigo separar as duas nesta sessão**, porque o denominador da home
    vem do pacote `vercel_analytics` do retrato e eu não li a série dele por
    semana aqui. Fica como pergunta endereçada, não como conclusão: a aposta
    segue ABERTA e a leitura cheia espera a resposta.
  - O que já estava dito e continua: a home tem 28 a 30 visitantes por semana,
    então qualquer taxa aqui é direção, e 3 cliques a mais mudam dez pontos.
- **Veredito (2026-11-13): INCONCLUSIVO, e a pergunta que eu deixei em aberto
  na semana passada está RESPONDIDA: não é instrumento parado nem comportamento,
  é denominador de quase ninguém.** Em 06/11 eu vi `clicou_baixar` em 5, 8, 0 e
  0 por semana e me recusei a chamar aquilo de veredito, com duas hipóteses
  escritas. As duas foram separadas hoje, e nenhuma delas era a certa:
  - **A emissão NÃO parou.** Lido no fonte em 13/11: `components/ui/StoreBadges.tsx`
    continua emitindo `clicou_baixar`, e as duas chamadas da home seguem de pé
    (`origem="home-topo"` no `Hero` e `origem="home-fim"` no `FinalCta`). A
    primeira hipótese cai por leitura de código.
  - **O TRÁFEGO DA HOME É DE 38 PESSOAS POR SEMANA, E 30 DELAS VÊM DO SITE DE
    PORTFÓLIO DE UM TERCEIRO.** Pacote `vercel_analytics` do retrato de 13/11:
    38 visitantes em `/`, com `homePorOrigem` dando **30 de
    `vilanovaalessandro.framer.website`** e 8 de "direto ou sem origem". Ou
    seja: a home recebe, por semana, oito pessoas que chegaram por vontade
    própria. Zero clique em selo de loja entre oito pessoas não é sinal de nada,
    em nenhuma direção.
  - **ENTÃO A APOSTA NUNCA TEVE COMO FECHAR, e isso estava escrito no dia em que
    ela abriu**: "com 28 visitas por semana na home, qualquer taxa é direção, e
    3 cliques a mais mudam dez pontos". O denominador não cresceu em seis
    semanas; ele encolheu de 28 para 8 pessoas de vontade própria. É a lição de
    25/09 outra vez (aposta que nasce sem como ser fechada é correção, não
    aposta), e desta vez eu a reconheci no dia da leitura em vez de três semanas
    depois.
  - O que FICA: a home de seis blocos continua no ar e se defende pelo
    argumento (uma promessa em vez de treze seções e um carrossel). O
    instrumento dos selos também fica: ele custa nada e passa a servir no dia em
    que a home tiver gente.
  - **NÃO REABRE por janela.** Ela só volta se a home passar a receber tráfego
    de verdade, e isso é decisão de mídia (hoje o dinheiro vai para instalação
    direta nas lojas, não para a home), não de copy.
- Estado final: FECHADO em 2026-11-13.

## [convite-do-carro-nao-queima-com-convidado] O melhor momento do pedido para de ser gasto à toa
- Estado: FECHADO (NAO FUNCIONOU, e a causa do fracasso está achada no fonte)
- Tipo: mudanca-direta
- Alvo no funil: o portão de permissão de aviso, medido desde 19/09 pelos
  eventos `convite_aviso`, `aceitou_convite_aviso` e `permissao_aviso_concedida`.
- O NÚMERO QUE ABRIU ISTO, e ele responde a pergunta que ficou de 11/09: na
  janela medida, 28 aparelhos viram o convite, 7 aceitaram e 9 acabaram com
  permissão concedida, contra cerca de 367 que começaram o onboarding. Um em
  quatro aceita quando é convidado; o gargalo não é o convite, é quem chega a
  vê-lo.
- Tese BeSci: timing do pedido. O melhor instante para pedir a permissão é logo
  depois de cadastrar o carro, porque é o único em que a promessa é concreta e
  pessoal ("quando o SEU carro precisar de algo"). Esse pedido viaja numa marca
  de módulo que a garagem CONSOME ao montar, mas o convite só é desenhado para
  quem tem conta. Resultado: quem cadastra o carro como convidado queima a
  marca sem ver convite nenhum, e se criar a conta cinco minutos depois aquele
  momento já foi embora. E convidado é o caso comum: o app oferece "explorar
  sem cadastrar" e só pede a conta depois, com a folha "Salve sua garagem" em
  cima do mesmo cadastro de carro.
  - A mudança: a marca só é consumida quando existe conta para ver o convite.
    Sem conta, ela fica de pé e o convite aparece quando a conta chegar.
  - O que NÃO muda: as três travas do pedido continuam iguais (quatro dias
    entre convites, três na vida, nunca depois de um não do sistema), e o
    convidado continua sem receber dois pedidos ao mesmo tempo, porque sem
    conta nada é mostrado.
- Métrica: `convite_aviso` por semana, e a razão `aceitou_convite_aviso` sobre
  `convite_aviso`, que hoje é 7 de 28 · Duração: 4 semanas
- Aprovação: não se aplica (momento do pedido, sem variantes, sem tocar em
  preço, plano ou cobrança)
- Início: 2026-09-25 · Ler a partir de: 2026-10-23
- **Veredito (2026-10-23): NAO FUNCIONOU, e o valor desta aposta é a causa, não
  o número.** Instrumento: `funil_eventos` e o fonte, em 23/10 entre 11h10 e
  11h40 UTC.
  - **A métrica da aposta, pelos degraus que ela escreveu.** O `convite_aviso`
    por semana cresceu (34, 37, 44, 94, 80), e a razão `aceitou/convite` CAIU:
    11 de 34, 8 de 37, 7 de 44, 12 de 94, 12 de 80. Só que o crescimento do
    total não é obra desta aposta: ele vem de duas outras origens de convite
    (o `calendario`, que cresceu, e o `quiz`, que praticamente nasceu com a
    3.2). Confusão dentro da janela, dita aqui.
  - **O DENOMINADOR CERTO DELA, que nenhuma rodada anterior usou.** Esta aposta
    serve exatamente uma população: quem cadastra o carro como CONVIDADO e
    depois cria conta. Por semana, quantos desses chegaram a ver o convite do
    carro: 9 de 45, 7 de 56, 9 de 68, 18 de 122, 9 de 77. **Entre 12 e 20 de
    cada 100, sem tendência de melhora depois do conserto.** Com 341 pessoas
    somadas desde 25/09, 46 viram o convite, 13 de cada 100.
  - **A PRIMEIRA HIPÓTESE FOI TESTADA E CAIU.** Eu suspeitei das três travas
    (uma a cada 4 dias, três na vida, nunca depois de um não do sistema), e o
    teste separa: das 341 pessoas dessa população, **339 tinham a trava LIVRE**
    nos quatro dias anteriores ao carro, e mesmo assim só 46 viram o convite. A
    trava não é a causa. Ausência de convite não era ausência de permissão.
  - **A CAUSA, lida no fonte e não inferida.** `AddCarScreen.gravar()`
    (`components/app/screens/Cars.tsx`) marca o convite com
    `pedirConviteNoCarro()` e em seguida chama `root({ name: "car" })`, que o
    roteador (`components/app/telas.tsx`) desenha como `<CarHub />`. Quem
    CONSOME a marca é a `CarsScreen`, a tela da garagem, que a rota `"cars"`
    desenha. Ou seja: a pessoa salva o carro, cai na tela DO CARRO, e a marca
    fica esperando uma montagem da GARAGEM que aquele caminho não faz. E a
    marca é variável de módulo, que morre com a sessão de propósito. O convite
    só acontece para quem, na mesma sessão, ainda abre a aba da garagem.
  - **O conserto de 25/09 estava certo e era metade da porta.** Ele tirou a
    primeira tranca (a marca não queima mais no convidado, e a
    `conferir:convite` prova as cinco regras). A segunda tranca, na mesma
    porta, nunca foi olhada: o consumidor mora numa tela por onde a jornada não
    passa. Conserto que resolve uma de duas travas da mesma porta não move
    número, e o número não diz qual das duas sobrou.
  - A LIÇÃO, e ela vira linha na skill: antes de festejar uma marca que
    "espera pela conta", seguir a marca até a TELA QUE A CONSOME e conferir se
    a jornada passa por ela. Marca sem consumidor no caminho é promessa sem
    entrega, e ela não deixa erro em lugar nenhum.
  - CONSEQUÊNCIA: é a aposta desta semana
    (`convite-do-carro-aparece-onde-a-pessoa-cai`), com o denominador acima
    como linha de base.
- Estado final: FECHADO em 2026-10-23.
- Antes: 28 convites, 7 aceites e 9 permissões concedidas na janela desde
  19/09. RESSALVA DE JANELA, na régua do critério 11: os quatro eventos subiram
  no código em 19/09 e só alcançaram as lojas com a 2.8, aprovada em 24/09.
  Então esses números vêm quase todos da web e de um dia de loja, e valem como
  PISO, não como retrato da base. Quem for ler o veredito confere antes quantos
  dias de loja a janela tem de verdade.
- Veredito: (aberto)

## [login-sabe-que-veio-comprar] Quem toca em assinar chega num login que explica
- Estado: FECHADO (inconclusivo por volume: 7 toques medidos, 3 contas)
- Tipo: mudanca-direta
- Alvo no funil: viu_paywall → iniciou_checkout. Na semana de 14/09: 11 viram o
  paywall e ZERO iniciaram checkout; na de 07/09, 25 e 2. Nos quatro grupos de
  variante dos dois testes de onboarding, `iniciou_checkout` não aparece
  nenhuma vez.
- O QUE FOI PROVADO NO NAVEGADOR (não é leitura de código): num aparelho sem
  conta, abrir o paywall pelo Início grava `viu_paywall:home`, e tocar em
  "Começar 7 dias grátis" leva à tela de entrar SEM gravar nada. A tela que
  recebe a pessoa diz "Salve sua garagem e cuide do seu carro de qualquer
  aparelho", que é a frase de quem está sendo convidado a criar conta, não a de
  quem acabou de pedir um teste grátis. Roteiro em
  `Subscribe.tsx`: seis caminhos de compra, todos com o mesmo
  `if (!user) { go auth }`.
- Tese BeSci: clareza do próximo passo, e é o mesmo princípio do "+" da garagem
  de 11/09. A pessoa disse sim para uma coisa e a tela seguinte fala de outra.
  Quem não entende por que está sendo parado desiste ali, e ninguém fica
  sabendo, porque esse passo não deixa rastro no funil. A mudança é a tela de
  entrar reconhecer de onde a pessoa veio: em vez da frase genérica, dizer que
  a conta é o passo que falta para começar o teste.
- Métrica: a honesta é indireta, e isto precisa estar dito. `iniciou_checkout`
  só nasce para quem JÁ tem conta, então esta mudança não move esse número por
  construção; o que ela pode mover é `cadastro` entre quem viu o paywall. É
  nível 1 e 2 na régua dos três níveis, nunca nível 3, porque não há variante
  comparável · Duração: 4 semanas
- Aprovação: não se aplica (texto, sem variantes, sem tocar em preço, plano ou
  cobrança)
- Início: 2026-09-18 · Ler a partir de: 2026-10-16
- Antes: 11 viram paywall e 0 iniciaram checkout na semana de 14/09; 57 e 9 na
  janela desde 22/08. Nenhum número separa "não quis" de "não tinha conta",
  e essa é a lacuna que fica registrada para quem for ler o veredito.
- **Veredito (2026-10-16): INCONCLUSIVO por volume, e agora com o número que
  faltava.** Instrumento: `funil_eventos` no banco do Mentorque, lido por
  consulta própria em 16/10 às 11h08 UTC. Segundo instrumento para o mesmo
  degrau: não existe, e isto fica declarado (o retrato publicado traz
  `viu_paywall` e `iniciou_checkout` somados, sem quebra por `origem` e sem o
  `tentou_assinar`).
  - **Nível 1, exposição: 7 aparelhos.** O `tentou_assinar`, que nasceu para
    contar exatamente quem é barrado pela conta, tem SETE eventos na vida, de 7
    aparelhos, o primeiro em 25/09 e o último em 15/10. Todos os 7 estão sem
    conta, o que é o desenho do evento. Todos vêm do app das lojas (5 Android,
    2 iPhone), nenhum da web, e todos em versão 2.8 ou acima, ou seja **100% da
    exposição medida é posterior à mudança**: não há braço "antes" nem haverá.
  - **Nível 2, desfecho: 3 dos 7 criaram a conta, os três no mesmo minuto do
    toque** (25/09 12h05, 27/09 21h45, 14/10 23h27). Os outros 4 nunca
    criaram conta, nem depois. Com sete pessoas, uma a mais ou a menos move
    isto de 43 para 57 ou 29 de cada 100: é anedota com denominador, não taxa.
  - **Nível 3: não existe, e já estava escrito no dia em que a aposta abriu.**
    Mudança direta, sem variante, e o `iniciou_checkout` não pode se mover por
    construção. O que o caderno previu, o dado confirmou.
  - O QUE O DADO ENTREGA DE GRAÇA, e não era a pergunta: **3 dos 7 toques têm
    `origem = oferta-exit25`**, a oferta de saída, e nenhum desses 3 criou
    conta. Os 4 toques vindos do paywall normal (`loja-annual`, `loja-monthly`)
    produziram 3 contas. Direção, com n de 3 e 4; fica registrado para quem
    mexer na oferta de saída, não como conclusão.
  - **O CUSTO DA RÉGUA 13, AGORA MEDIDO.** O retorno do dono de 18/09 disse que
    esta aposta abriu dentro de um ponto cego e que o instrumento devia ter ido
    primeiro. O preço exato: a aposta começou em 18/09, o `tentou_assinar`
    gravou o primeiro evento em 25/09, e quatro semanas de relógio renderam 7
    pessoas. Não foi a janela que faltou, foi o tamanho do degrau: 7 toques em
    três semanas não fecham veredito nenhum.
  - O que FICA: a tela de entrar continua dizendo do que a pessoa veio
    buscar, e isso se defende pelo argumento, como toda correção de clareza.
    A conferência de 18/09 em `scripts/navegador/venda.mjs` continua cobrando
    os dois lados da fronteira.
  - NÃO REABRE por janela. Só volta a poder dizer algo se o degrau crescer:
    com 7 toques em três semanas, esperar mais quatro semanas daria 10.
- Estado final: FECHADO em 2026-10-16.

## [cadastro-em-duas-etapas] O formulário do carro pede só marca, modelo e ano
- Estado: FECHADO (venceu B, promovida em 02/10/2026)
- Tipo: teste-ab
- Alvo no funil: abriu_cadastro_de_carro → cadastrou_carro. Na loja
  (Android e iPhone), de 04 a 12/09: 19 abriram, 3 cadastraram. É a maior
  quebra do produto depois do onboarding, e sem carro não existe calendário,
  saúde nem aviso.
- Tese BeSci: fricção e efeito de progresso (pedir o micro antes do macro).
  A = o formulário de sempre: tipo, busca de marca e modelo, ano, versão ou
  motor, km e foto, tudo numa tela. B = só tipo, marca, modelo e ano; o
  botão salva assim que os três existem, e km, motor e foto viram a barra
  "Diagnóstico do carro: n de 5" na tela do carro, que também pede data de
  compra e quiz de saúde, com o que cada dado destrava. A barra aparece
  para as duas variantes; o que muda é só o tamanho do formulário.
- Métrica: taxa abriu_cadastro_de_carro → cadastrou_carro por variante
  (view experimentos_resultados), no app das lojas · Duração: 2 semanas, ou
  até 40 aberturas por variante
- Aprovação: aprovada pelo dono em 2026-09-12 ("Vamos aplicar todos os
  testes propostos")
- Início: 2026-09-12 na web; nas lojas, com a 2.5 · Ler a partir de: 2 semanas
  depois de a 2.5 estar nas duas lojas
- Antes: 3 de 19 na loja (16%); 8 de 13 na web
- Nota de 12/09: o sorteio mudou no mesmo dia, horas depois de este teste
  entrar. O hash antigo dava a mesma variante deste teste e do
  `onboarding-curto` para 100% dos aparelhos (os dois seriam um só); a
  mistura final em `lib/app/sorteio.ts` corrige e `conferir:funil` mede.
  Quem foi sorteado na web nessas horas pode ter trocado de variante; é
  gente de menos para pesar, e a leitura de verdade começa com a 2.5.
- Leitura parcial de 2026-09-18, e NÃO é veredito: pela régua dos três níveis
  isto é nível 3 (há variante comparável), mas a amostra está em um quarto do
  alvo. Abriu o cadastro: 10 em A e 10 em B. Cadastrou: **3 em A, 5 em B**. A
  direção favorece B, e é só direção: duas pessoas de diferença com dez por
  braço viram qualquer porcentagem que se queira. O critério de parada do
  próprio experimento é 40 aberturas por variante, e a data de leitura é duas
  semanas depois de a 2.5 estar nas duas lojas, o que aconteceu por volta de
  15/09. Não fecha hoje, e fechar hoje seria o erro que o aviso de leitura
  abaixo existe para impedir.
- **Veredito (2026-10-02): FUNCIONOU.** É o primeiro FUNCIONOU do caderno, e
  ele tem o nível 3 que a régua exige.
  - Quem abriu o formulário: **173 em A e 173 em B**, denominador idêntico, o
    que já é sinal de que o sorteio dividiu direito. Quem cadastrou o carro:
    **78 em A (45 de cada 100) e 108 em B (62 de cada 100)**.
  - São 30 pessoas de diferença com 173 por braço. A diferença é de cerca de
    17 pontos com erro padrão de pouco mais de 5, ou seja, mais de três vezes
    o erro: não é ruído. E a amostra passou com folga o critério de parada do
    próprio experimento, que era 40 aberturas por variante.
  - RESSALVA HONESTA: a métrica pedia a leitura separada da loja, e o retrato
    entrega loja e web somadas. Isso não derruba a comparação, porque o
    sorteio é por aparelho e aleatório, então a mistura de plataforma cai nos
    dois braços igual (os denominadores iguais apoiam isso). O que fica sem
    resposta é ONDE funcionou melhor, não SE funcionou.
  - CONSEQUÊNCIA, feita na mesma rodada: a variante B virou o padrão e o
    experimento SAIU do código, como manda a regra. O formulário de cadastro
    pede marca, modelo e ano; o resto segue na barra "Diagnóstico do carro".
- Estado final: FECHADO, vencedora promovida em 02/10/2026.

> **AVISO DE LEITURA, posto em 15/09/2026.** As quatro apostas da rotina do
> carro (caderno de gastos, datas, resumo mensal, modo motorista) estão no ar
> NA WEB desde 13/09 e a adoção medida hoje é **zero em tudo**: 0 de 30 contas
> com abastecimento, 0 com data do carro, 0 com o modo motorista. Isso NÃO é
> veredito, é falta de exposição, e confundir os dois seria matar quatro
> apostas boas sem teste. Os motivos, nesta ordem: as quatro só chegam às
> lojas com a 2.6, que ainda não foi enviada, e é lá que estão as pessoas; e
> na web quem chega vem do anúncio, cai no /app e 95% não termina o
> onboarding (docs/utms.md). **O relógio de cada uma começa no dia em que a
> 2.6 for aprovada, não em 13/09.** Ao ler qualquer uma delas, primeiro
> conferir a data de aprovação da 2.6 e somar as semanas a partir dali.

## [caderno-de-gastos] O abastecimento em três toques, com custo por km na hora
- Estado: FECHADO (não funcionou: 1 pessoa em duas semanas seguidas, de 27 que lançaram uma vez)
- Tipo: mudanca-direta
- Alvo no funil: a rotina. Hoje "voltou" é qualquer abertura, e 11 de 253
  voltaram algum dia. A régua nova é "pessoas com lançamento em duas
  semanas seguidas", que não existe ainda (zero, por construção).
- Tese BeSci: compromisso e consistência. O problema do carro é episódico;
  o dinheiro do carro é semanal. Um lançamento de três campos (valor,
  litros, km) devolve na hora custo por km, consumo e gasto do mês, e
  carimba o km, que é o dado que mais falta no calendário. Card "Custo do
  carro" no Início, abaixo do card do carro; folha de abastecimento;
  histórico com a etiqueta. Grátis (decisão do dono, 13/09). Onde cada
  coisa entra e por quê: docs/agentes/propostas/rotina-do-carro.md.
- Métrica: pessoas com abastecimento em duas semanas seguidas; idade média
  do km carimbado · Duração: 4 semanas
- Aprovação: aprovada pelo dono em 2026-09-13 ("vamos fazer o que você
  propôs")
- Início: 2026-09-13 na web; nas lojas, com a 2.6 · Ler a partir de:
  2026-10-11
- Antes: zero lançamentos (a peça não existia); km carimbado com mais de
  30 dias na maioria dos carros
- **Veredito (2026-10-23, doze dias atrasado e isso é falha minha): NAO
  FUNCIONOU na régua que ela mesma escreveu.** Instrumento: `funil_eventos` e
  `user_state`, lidos em 23/10 às 11h15 UTC.
  - A régua era "pessoas com lançamento em DUAS SEMANAS SEGUIDAS". Resposta:
    **1 pessoa.** Uma. De 27 aparelhos que lançaram um abastecimento alguma vez
    (32 lançamentos em 31 dias), exatamente uma voltou a lançar na semana
    seguinte, e nenhuma outra lançou em duas semanas quaisquer.
  - Segundo instrumento, e ele conta outra população: no `user_state` são **14
    contas com abastecimento, 3 delas com dois ou mais**. A diferença com os 27
    é esperada e não é discordância: o funil conta APARELHOS, inclusive o
    convidado sem conta, cujo estado só existe no aparelho. Os dois dizem a
    mesma coisa, que é "experimentaram e não viraram hábito".
  - Exposição não é o problema desta vez, e é o que torna o veredito possível:
    402 contas estão em versão que tem a peça, 397 têm carro. A peça foi vista
    e usada uma vez por 27 pessoas; o que não aconteceu foi a segunda vez.
  - O que isso ensina: lançar abastecimento é trabalho manual recorrente, e
    recorrência manual sem gatilho não se sustenta sozinha. A peça entrega o
    custo por km DEPOIS do segundo lançamento, ou seja o ganho mora do outro
    lado de uma barreira que 26 de 27 não atravessaram. Quem quiser retomar
    ataca o gatilho (lembrar no dia em que a pessoa costuma abastecer), não a
    tela.
  - O que FICA: a peça continua no código. Ela não atrapalha nada, custa uma
    linha no Início e é a única fonte de km fresco que o app tem.
- Estado final: FECHADO em 2026-10-23.

## [datas-do-carro] IPVA, licenciamento, seguro e CNH no calendário, com aviso
- Estado: FECHADO (inconclusivo: a métrica pedia uma etiqueta que nunca existiu; a peça é usada por 37 de 423 contas)
- Tipo: mudanca-direta
- Alvo no funil: avisos ligados (3 de 28 contas) e retorno no mês de um
  vencimento.
- Tese BeSci: aversão à perda com honestidade (multa e juros são reais).
  As datas entram no calendário de revisões que já existe, no card
  "Diagnóstico do carro" como passo, no Início só a 30 dias do vencimento,
  e viram avisos locais em 30, 7 e 1 dia. Lugar e razão:
  docs/agentes/propostas/rotina-do-carro.md.
- Métrica: avisos ligados por origem `datas`; abertura no mês de
  vencimento contra os outros meses · Duração: um ciclo de IPVA (janeiro
  a março) para a leitura forte; 4 semanas para a fraca
- Aprovação: aprovada pelo dono em 2026-09-13
- Início: 2026-09-13 na web; nas lojas, com a 2.6 · Ler a partir de:
  2026-10-11
- Antes: nenhuma data cadastrável; avisos ligados em 3 de 28 contas
- **Veredito (2026-10-23): INCONCLUSIVO, e a métrica principal era impossível
  desde o dia em que eu a escrevi.** Instrumento: `user_state`,
  `jornada_envios` e `funil_eventos`, lidos em 23/10 às 11h15 UTC.
  - A métrica dizia "avisos ligados por origem `datas`". **Essa origem nunca
    existiu.** O `convite_aviso` tem quatro origens no banco (`carro`,
    `calendario`, `onboarding`, `quiz`) e nenhuma é `datas`. É o terceiro
    veredito meu que morre pela métrica, depois do
    `limite-de-carros-com-aviso` (ausência sem denominador) e do
    `cta-teste-por-plano` (sem braço e sem antes). A regra da skill estava
    escrita; o que faltou foi conferir se a ETIQUETA que a métrica pede existe
    no evento, e não só se o evento existe.
  - **O que dá para dizer, e é o lado honesto da aposta:** a peça é usada.
    **37 das 423 contas (9 de cada 100) têm pelo menos uma data preenchida**,
    43 carros têm o objeto `datas`, e a jornada já disparou **12 e-mails de
    vencimento** (7 de seguro, 3 de IPVA, 2 de licenciamento), o primeiro em
    21/09. Numa base onde o quiz de saúde chega a 82 carros, 43 com datas é
    adoção de verdade para um campo que ninguém pede.
  - **O que NÃO dá para dizer, e era a pergunta inteira:** se a data traz a
    pessoa de volta. A leitura forte exige um ciclo de IPVA, que é janeiro a
    março, e a fraca exigia a origem que não existe. Com 12 e-mails, nenhuma
    taxa de retorno se sustenta.
  - **Como fechar de verdade, escrito agora para quem retomar:** a origem do
    convite ganha o valor `datas` quando o pedido sair da tela de datas; e a
    leitura de janeiro compara abertura no mês do vencimento contra os outros
    meses, para as contas que têm data. Até lá isto não volta ao caderno como
    aposta aberta, para não ficar quatro meses contando relógio.
- Estado final: FECHADO em 2026-10-23 como inconclusivo, com a peça em uso e a
  leitura forte remarcada para o ciclo de IPVA.

## [resumo-mensal] O mês do carro fechado, por e-mail, push e no Início
- Estado: FECHADO (inconclusivo por volume: 24 envios em dois meses, porque só 3,5 de cada 100 contas se qualificam)
- Tipo: mudanca-direta
- Alvo no funil: retorno nos três dias depois do envio.
- Tese BeSci: efeito de progresso (o mês fechado é um marco). Chave `mes`
  na jornada no dia 1, só para quem tem lançamento ou data; card no Início
  na primeira semana. Lugar e razão: docs/agentes/propostas/rotina-do-carro.md.
- Métrica: abertura nos 3 dias seguintes ao envio contra a média; saídas
  da jornada · Duração: 2 meses
- Aprovação: aprovada pelo dono em 2026-09-13
- Início: 2026-09-13 (primeiro envio possível em 01/10) · Ler a partir de: dois envios
- Antes: a jornada não tem resumo; o e-mail `km` é o mais perto disso
- A condição de leitura era DOIS envios. Em 23/10 havia um (`mes:2026-09`, 15
  pessoas), e por isso ela não foi lida naquela rodada.
- **Veredito (2026-11-06): INCONCLUSIVO POR VOLUME, e o volume tem causa
  conhecida.** Instrumento: `jornada_envios` e `funil_eventos`, 06/11 às 11h25
  UTC. O segundo envio aconteceu: `mes:2026-10` saiu para **9 pessoas** em
  01/11, depois de `mes:2026-09` para 15 em 01/10.
  - A métrica era abertura nos 3 dias seguintes contra a média. Medido:
    **3 de 15 no primeiro envio e 1 de 9 no segundo**, 4 de 24 no total. Com 24
    pessoas, uma a mais ou a menos move a taxa em 4 pontos: não há leitura
    possível, e nem faz sentido comparar contra média nenhuma.
  - **A CAUSA DO VOLUME, e ela é o achado útil deste veredito:** o resumo só vai
    para quem tem lançamento ou data cadastrada, que hoje são 14 contas com
    abastecimento e 37 com data, de 678 com estado. **A máquina de retorno mais
    recorrente que o app tem alcança umas 24 pessoas, 3,5 de cada 100 contas.**
    O gargalo não é o e-mail, é quem se qualifica a recebê-lo.
  - E o envio SEGUNDO caiu de 15 para 9, o que é a direção contrária do
    crescimento da base. Não investiguei a causa, e isso fica declarado: pode ser
    a regra de quem se qualifica, pode ser a saída de quem não abre (regra de
    15/10, quem recebeu 5 sem abrir nenhum sai do envio).
  - **NÃO REABRE por janela.** Com 24 pessoas, esperar mais dois meses daria 40,
    e a pergunta continuaria sem resposta. Ela só volta a poder ser lida se o
    público do resumo crescer, e isso é mudar quem recebe um e-mail, que é
    decisão do dono (recomendação desta rodada).
- Estado final: FECHADO em 2026-11-06.

## [modo-motorista-de-app] Ganhou, custou, sobrou: a conta do dia de quem trabalha com o carro
- Estado: FECHADO (zero de 402 contas expostas ligaram o interruptor)
- Tipo: mudanca-direta
- Alvo no funil: uso diário de um público que a ficha já mira.
- Tese BeSci: clareza do próximo passo (a conta que decide se a corrida
  valeu). Interruptor no Perfil; o card "Custo do carro" vira "hoje:
  ganhou, custou, sobrou"; lucro por km no resumo mensal. Lugar e razão:
  docs/agentes/propostas/rotina-do-carro.md.
- Métrica: pessoas com o interruptor ligado e lançamento em cinco dias de
  uma semana · Duração: 4 semanas
- Aprovação: aprovada pelo dono em 2026-09-13; a decisão de público fica
  pendente
- Início: 2026-09-13 · Ler a partir de: 2026-10-11. Como ler: contas com
  `motoristaDeApp = true` no `user_state`, e dias distintos com evento
  `lancou_ganho` por semana; a régua é cinco em sete
- Antes: nenhum dado de ganho; custo por km só de serviços, no Premium
- **Veredito (2026-10-23): ZERO ABSOLUTO, e desta vez o zero NÃO é estrutural.**
  Instrumento: `user_state` e `funil_eventos`, lidos em 23/10 às 11h15 UTC,
  pela régua que a própria aposta escreveu.
  - **402 contas têm a chave `motoristaDeApp` no estado, e em NENHUMA ela é
    verdadeira.** Zero de 402. O evento `lancou_ganho` nunca foi gravado uma
    única vez desde que existe, e nenhuma conta tem lançamento no array
    `ganhos`.
  - **Por que isto é veredito e não diagnóstico de exposição** (critério 3 da
    régua, que já me pegou duas vezes): a chave existir em 402 contas prova que
    essas contas rodam a versão que tem o interruptor. A peça foi publicada, e
    a casa dos 611 aparelhos ativos passou por ela. O que não houve foi um
    único toque.
  - A leitura honesta: **este app não encontrou o público que a aposta supôs.**
    A ficha das lojas mira motorista de aplicativo, e a aposta nasceu com a
    decisão de público "pendente" com o dono, em 13/09. Quarenta dias depois,
    nenhum sinal de que ele esteja aqui, e nenhum esforço foi feito para
    trazê-lo (nenhuma campanha, nenhum texto do app fala com ele).
  - O que FICA e o que NÃO fica: a peça continua no código, atrás de um
    interruptor desligado, então ela não custa nada a ninguém. **Não recomendo
    tirar nem investir**: tirar joga fora trabalho pronto, e investir significa
    campanha e copy para um público que é decisão do dono, não minha. Se a
    decisão de público nunca vier, isto fica como peça adormecida e o caderno
    não a conta mais.
- Estado final: FECHADO em 2026-10-23, sem adoção e sem público definido.

## [onboarding-curto] O onboarding tem três páginas, não cinco
- Estado: FECHADO (venceu A, promovida em 23/10/2026; B perdeu no degrau da conta)
- Tipo: teste-ab
- Alvo no funil: comecou_onboarding → terminou_onboarding. Desde 04/09: web
  184 → 41 (22%), Android 45 → 28 (62%), iPhone 9 → 9. Na loja, 4 em 10
  desistem dentro das páginas de apresentação, antes de ver o produto.
- Tese BeSci: fricção (cinco páginas de promessa, nenhuma de entrega) e a
  prova social inventada que não convence (aprendizado de 04/09: prova
  pequena e conferível ganha da grande e inventada). A = as cinco páginas
  de sempre: três cards de apresentação, prova social e a última página.
  B = três páginas: um card com a dor ("Carro dá prejuízo em silêncio"),
  um com como resolve (calendário, preço justo, Biela) e a última página,
  que é a mesma da A (o carro no Android, o teste onde vende). A prova
  social fica de fora da B. Nada muda no que acontece depois do onboarding.
- Métrica: taxa comecou_onboarding → terminou_onboarding por variante (view
  experimentos_resultados), separando loja e web; e, como segunda leitura,
  comecou_onboarding → cadastrou_carro, porque um onboarding mais curto que
  entrega gente que não cadastra o carro não vale nada · Duração: 2 semanas,
  ou até 40 começos por variante na loja
- Aprovação: aprovada pelo dono em 2026-09-12 ("Vamos aplicar todos os
  testes propostos")
- Início: 2026-09-12 na web; nas lojas, com a 2.5 · Ler a partir de: 2 semanas
  depois de a 2.5 estar nas duas lojas
- Antes: Android 62%, iPhone 100% (9 pessoas), web 22%
- **Veredito (2026-10-02): INCONCLUSIVO, e ele continua rodando.** O degrau do
  meio favorece B, o degrau que decide está empatado, e é esse o desenho.
  - Terminar o onboarding: **181 de 302 em A (60 de cada 100) e 218 de 325 em
    B (67 de cada 100)**. Sete pontos de diferença com erro padrão de perto de
    4, ou seja, menos de duas vezes o erro. Direção a favor de B, sem força
    para fechar.
  - Cadastrar o carro, que é a segunda leitura e a que decide: **94 de 302 em A
    e 92 de 325 em B**. Empate. O texto desta aposta já dizia, quando foi
    escrita, que "um onboarding mais curto que entrega gente que não cadastra o
    carro não vale nada". Foi exatamente o que aconteceu: B passa mais gente
    pela apresentação e entrega o mesmo número de carros.
  - POR QUE NÃO FECHO E NÃO PROMOVO NINGUÉM: duas razões, e a segunda é do
    dono. A primeira é que inconclusivo com amostra crescendo é o caso em que
    esperar é a decisão certa. A segunda é que promover B apagaria a página de
    prova social do onboarding, que é a página que o dono decidiu MANTER em
    01/09; o veredito de um teste não é o lugar de desfazer uma decisão dele
    pela porta de trás. Qual das duas vira padrão é pergunta para ele, e está
    no artifact.
  - Ressalva que continua: o retrato soma loja e web, e o desenho pedia as
    duas separadas. A randomização protege a comparação; o que falta é saber
    onde.
- **NOTA DE 2026-10-16, e ela muda o PESO da escolha que está com o dono, não a
  escolha.** A segunda razão de 02/10 para não promover B era que B apaga a
  página de prova social, e aquela página tinha prova inventada que o dono
  havia decidido manter em 01/09. Desde 04/10 e 06/10 ela não tem mais nada
  inventado: nota 5,0 real, dois números com piso declarado e quatro
  depoimentos literais de avaliações públicas (ver
  `prova-social-de-verdade`). Ou seja, promover B agora apagaria uma página
  VERDADEIRA, e o aprendizado de 04/09 diz que prova pequena e conferível é a
  que funciona. A decisão continua sendo dele; o que mudou é que o lado A
  ficou mais defensável do que era em 02/10.
- **Veredito final (2026-10-23): A VENCEU, e venceu no degrau que hoje decide.
  B NAO FUNCIONOU.** Instrumento: `funil_eventos`, exposição carimbada por
  variante, lido em 23/10 às 11h25 UTC. É nível 3: braço comparável, sorteio
  por aparelho.
  - Começaram o onboarding: **891 em A e 960 em B**. Terminaram: 672 (75 de
    cada 100) e 759 (79). Cadastraram carro: 435 (49) e 444 (46). **Criaram
    conta: 214 (24 de cada 100) e 179 (19).**
  - A diferença que decide é a conta: 5,4 pontos a favor de A, com erro padrão
    de perto de 1,9, ou seja quase três vezes o erro. **Conferido por um
    segundo corte**, a conta condicionada a já ter carro: 206 de 428 em A (48
    de cada 100) contra 174 de 439 em B (40). Oito pontos, 2,4 vezes o erro.
    Dois cortes, mesma direção, os dois acima de duas vezes o erro.
  - O degrau do meio continua favorecendo B (quatro pontos, menos de duas vezes
    o erro) e o do carro empatou, como em 02/10. O desenho previa isso desde o
    começo: "um onboarding mais curto que entrega gente que não cadastra o
    carro não vale nada". Com a amostra seis vezes maior, a frase vale um grau
    acima: **B passa mais gente pela apresentação, entrega o mesmo número de
    carros e entrega MENOS CONTAS.**
  - A leitura comportamental, e é hipótese: B tira duas páginas, entre elas a
    prova social, e quem atravessa menos passos chega ao pedido de conta com
    menos investido. Fricção retirada de um passo que a pessoa precisa suportar
    não some, ela reaparece no pedido seguinte. Não há como separar "foram as
    duas páginas" de "foi a prova social" com este desenho, e isso fica dito.
  - ~~RESSALVA: os denominadores saíram 891 contra 960, uma diferença de 69 que é
    cerca de três vezes o erro do próprio sorteio.~~ **A RESSALVA ESTAVA ERRADA, E
    O ERRO ERA DE CONTA MINHA. Desfeita em 30/10, com o teste que o Diretor
    cobrou.** Eu comparei a DIFERENÇA entre os braços (69) com o desvio padrão de
    UM braço (21,5) e li "três vezes o erro". A comparação certa é o desvio de um
    braço contra a expectativa (34,5) sobre o mesmo desvio padrão, ou a diferença
    contra o desvio padrão DA DIFERENÇA (43): nos dois casos dá **1,6**, que é
    ordinário.
    - E o teste direto, rodado em 30/10 com a função real
      (`lib/app/sorteio.ts`) sobre os **1.996 anon_id reais** que foram
      expostos: `onboarding-curto` sorteia 973 contra 1023, **z = 1,12**. Cinco
      outros ids de controle dão z entre 0,36 e 1,16. E a concordância entre dois
      ids é **1.003 de 1.996, exatamente 50%**, que era a armadilha de 12/09.
    - **O sorteio está certo, a promoção de A não depende de ressalva nenhuma, e
      quem errou fui eu.** Fica escrito aqui porque o veredito de 23/10 foi
      publicado com a ressalva ao lado, e o ponto 2 do retorno do dono de 26/10
      disse, com razão, que conclusão e ressalva não podem conviver em seções
      diferentes do mesmo registro.
  - **CONSEQUÊNCIA, feita nesta rodada: A virou o padrão e o experimento SAIU
    do código.** E vale registrar o que isso resolve: a pergunta que estava com
    o dono desde 02/10 era qual das duas promover, porque promover B apagaria a
    página de prova social que ele decidiu manter em 01/09. **O resultado
    respondeu na direção que não desfaz decisão dele nenhuma**: o onboarding
    fica com as cinco páginas, a prova social fica, e nada precisa ser pedido.
- Estado final: FECHADO em 2026-10-23, vencedora A promovida.



## [cta-teste-por-plano] O botão do teste diz o que o clique faz
- Estado: FECHADO
- Tipo: mudanca-direta
- Alvo no funil: cadastro → viu paywall → iniciou checkout
- Tese BeSci: o CTA da última página do onboarding dizia sempre
  "Continuar", fosse qual fosse o plano. Para quem escolheu o anual isso
  escondia o teste grátis que a pessoa acabou de montar; para quem escolheu
  o mensal escondia que o clique cobra na hora. Nomear o benefício exato no
  instante da decisão (especificidade + enquadramento de ganho) responde o
  medo de "o que acontece se eu apertar". Agora mostra "Começar teste
  grátis" no anual e "Assinar agora" no mensal.
- Métrica: taxa cadastro → iniciou_checkout · Duração: 4 semanas
- Aprovação: não se aplica (mudança direta, sem variantes)
- Início: 2026-08-23 · Ler a partir de: 2026-09-20
- Antes: série do funil nasceu em 23/08, sem base anterior. Leitura será
  contra as semanas seguintes, sem comparação retroativa.
- **Veredito (2026-09-25): INCONCLUSIVO, e não por falta de volume.** Este
  experimento nasceu sem como ser fechado, e isso é o aprendizado dele.
  - O número que existe: cadastro → iniciou_checkout está em 12 de 73 na janela
    desde 22/08. Não há "antes": a série do funil nasceu no mesmo dia da
    mudança, então não existe período comparável, e como é mudança direta
    também não existe variante. Pela régua dos três níveis isto é nível 2, e
    nível 2 nunca sustenta FUNCIONOU nem NAO FUNCIONOU.
  - Pior que isso: a tela onde ele vive mudou duas vezes desde então, por dois
    testes A/B aprovados em 12/09. O `onboarding-curto` tira páginas do mesmo
    fluxo e o `onboarding-termina-no-carro-android` TROCOU a última página no
    Android, que é exatamente onde este CTA estava. O efeito do CTA e o efeito
    dos dois testes estão somados e não têm como ser separados.
  - E o degrau de chegada subconta por construção: o `iniciou_checkout` só
    nasce para quem já tem conta (achado de 18/09). O `tentou_assinar` que
    conserta isso subiu em 18/09, quase um mês depois desta mudança.
  - O que FICA: a mudança continua no código e não há motivo para desfazer.
    Nomear o que o botão faz é correção de clareza, não aposta: "Começar teste
    grátis" no anual e "Assinar agora" no mensal descreve o que acontece, e
    isso se defende sem número.

## [fim-do-lembrete-falso] Promessa de aviso vira controle de cancelamento
- Estado: FECHADO (reabrir para leitura depois de 01/10)
- Tipo: mudanca-direta
- Alvo no funil: confiança no fundo do funil (checkout → assinou) e churn
- Tese BeSci: o interruptor "Lembrar antes do teste terminar" (onboarding e
  perfil) não agendava aviso nenhum, era estado morto; o projeto nem tem
  plugin de notificação. Prometer aviso e não avisar produz cobrança
  surpresa, pedido de reembolso e avaliação de uma estrela. O elemento
  existia para acalmar o medo de ser cobrado sem perceber, então passou a
  responder esse medo pelo lado do CONTROLE, que é verdadeiro: "Cancele
  quando quiser pelo Perfil, sem falar com ninguém".
- Métrica: avaliações citando cobrança e churn no primeiro ciclo
- Aprovação: não se aplica (correção de promessa falsa)
- Início: 2026-08-23 · Ler a partir de: 2026-09-20
- Antes: sem avaliações nas lojas ainda
- **Veredito (2026-09-25): INCONCLUSIVO, porque o risco que ele previne ainda
  não pôde acontecer.**
  - A métrica era avaliações citando cobrança e churn no primeiro ciclo. Hoje:
    12 avaliações, todas cinco estrelas, NENHUMA citando cobrança; zero
    cancelamentos; coortes de assinante 08/01 e 09/01 com 0 saídas.
  - Só que a primeira cobrança de verdade é 01/10. Nenhum assinante chegou ao
    fim do teste com dinheiro saindo, então "ninguém reclamou de cobrança
    surpresa" é a ausência do EVENTO, não a prova de que o conserto evitou
    alguma coisa. Pela régua dos três níveis, nível 1.
  - Reabrir para leitura depois de 01/10, quando as três cobranças de R$ 29,90
    tiverem acontecido. Aí a mesma métrica passa a poder dizer algo.
  - O que FICA: o interruptor que prometia aviso sem agendar nada saiu, e o
    texto de controle ("Cancele quando quiser pelo Perfil") continua no
    código e é verdadeiro. Como correção de promessa falsa, ela se sustenta
    sem número.
- **RELEITURA de 2026-10-02, a que ficou marcada para depois de 01/10, e a
  notícia é dura.** A primeira cobrança real passou em 01/10 (ciclo adiantado
  e status `active`, medido no banco pelo QA). E das TRÊS assinaturas pagantes
  que o produto teve, as três cancelaram: o retrato de hoje mostra 2 ativas
  com 2 cancelamentos agendados, e as coortes de assinante mostram 1 saída na
  de 01/09 e 2 na de 08/01.
  - O que o número NÃO diz, e é o mais importante: por que cancelaram. As três
    entraram com cupom de 100% do primeiro mês, então a primeira cobrança de
    verdade foi a primeira vez que o produto pediu dinheiro a elas. Cancelar
    quando o mês de graça acaba é o comportamento clássico de coorte de cupom,
    e não tem como ser separado do efeito desta aposta com n igual a 3.
  - A metade da métrica que ERA desta aposta: zero avaliações citando
    cobrança, zero reclamação de cobrança surpresa, nenhuma nota de uma
    estrela (são 12 avaliações, todas cinco). O medo que ela existia para
    evitar não apareceu. E o lado do controle funcionou no sentido literal:
    as três acharam o caminho de cancelar e usaram, sem precisar falar com
    ninguém, que era exatamente o que o texto prometia.
  - **Veredito final: INCONCLUSIVO para o efeito, com n igual a 3 e coorte de
    cupom.** Não reabre mais: três pessoas nunca vão fechar esta pergunta.
    Ela só volta se houver coorte pagante que não venha de cupom.
  - FICA REGISTRADO como fato de negócio, separado desta aposta: **100% da
    primeira coorte pagante cancelou na virada para dinheiro.** Isso é assunto
    do Diretor e do dono, não deste caderno, e é o número mais importante da
    semana.
- Acompanhamento 2026-08-28: o interruptor VOLTOU em 25/08 com plugin nativo
  de verdade atrás dele, e mesmo assim a promessa continuou falsa, por outro
  motivo (o plugin nunca carregava; ver lembrete-que-chega). Ou seja: entre
  23/08 e 28/08 o app esteve nos dois estados que este experimento queria
  evitar. A leitura de 20/09 só vale se a correção de hoje estiver num build
  publicado; antes disso, o "depois" ainda não existiu.

## [lembrete-que-chega] O lembrete que estava mudo passa a sair de verdade
- Estado: FECHADO (conserto confirmado, efeito inconclusivo)
- Tipo: mudanca-direta
- Alvo no funil: retorno da coorte (retenção, voltaram_d1_7) e, de tabela, a
  passagem iniciou_checkout → assinou, porque o aviso de fim de teste é o que
  evita a cobrança surpresa que vira reembolso e nota uma estrela.
- Tese BeSci: o app não tem push, então o ÚNICO caminho de volta que não
  depende da pessoa lembrar sozinha é o lembrete local (quiz do dia às 9h e
  fim do teste grátis). Esses dois avisos são a máquina de hábito inteira do
  Mentorque hoje, e nenhum deles saía: o carregamento do plugin ficava
  pendente para sempre, sem erro na tela. O efeito prático era pior que não
  ter lembrete, porque o app OFERECIA o aviso: o interruptor do Perfil não
  reagia ao toque e o convite depois do quiz nunca aparecia. Princípio em
  jogo: efeito de progresso (a sequência do quiz só puxa de volta se alguém
  lembrar dela) apoiado em clareza do próximo passo. Nada de copy mudou aqui;
  o que mudou é que a promessa passa a ser cumprida.
- Métrica: (1) erros `.then()` em app_erros voltam a zero; (2) existir
  aparelho com permissão concedida, que hoje é impossível por construção;
  (3) voltaram_d1_7 das coortes de cadastro a partir do build corrigido ·
  Duração: 4 semanas contadas do build publicado, não de hoje
- Aprovação: não se aplica (mudança direta, sem variantes)
- Início: 2026-08-28 · Ler a partir de: 2026-09-26, e só se a correção já
  estiver num build nas lojas (a 1.1 está em revisão; isto sai na 1.2 ou na
  seguinte). Sem build publicado, o veredito é INCONCLUSIVO por falta de
  "depois", não por falta de volume.
- Antes: zero avisos agendados em qualquer aparelho desde que o recurso
  nasceu; 5 erros em 7 dias em app_erros (3 iOS, 2 Android), todos
  `"LocalNotifications.then()" is not implemented`; uso.coortes vazio no
  retrato, então a régua de retenção também não tem linha para comparar.
- **Veredito (2026-10-02): a correção está CONFIRMADA, o efeito na retenção é
  INCONCLUSIVO, e as duas metades precisam ser ditas separadas.**
  - Métrica (1), erros `.then()` de volta a zero: CUMPRIDA. Não há uma única
    ocorrência nova; os relatos de erro de hoje são outros (app fechando na
    abertura e desistência de login).
  - Métrica (2), existir aparelho com permissão concedida: CUMPRIDA, e agora
    com número, porque a instrumentação do portão subiu em 19/09. São 10 e 11
    aparelhos com `permissao_aviso_concedida` nos dois braços medidos. Antes
    desta correção era impossível por construção, então aqui o conserto está
    provado: a máquina que estava muda passou a poder falar.
  - Métrica (3), retorno das coortes: INCONCLUSIVO. As coortes que poderiam
    mostrar isso estão marcadas como AINDA NAO DA PARA LER no retrato, e as
    duas fechadas que existem mostram 0 de 16 e 1 de 11. Não há braço
    comparável (é mudança direta), então nível 3 não existe para esta metade.
  - A pergunta de 04/09 sobre o app fechar no quiz NÃO se confirmou contra o
    plugin: os fechamentos de hoje são na abertura e na Home, e a investigação
    do QA seguiu outro caminho. Fica registrado que não se confirmou, não que
    foi descartado.
  - O que isso ensina, e é o aprendizado: aposta de CONSERTO fecha quando a
    máquina volta a funcionar, e aposta de EFEITO fecha com comparação. Juntar
    as duas numa só aposta produz um veredito que não cabe numa palavra.
- Estado final: FECHADO em 02/10/2026.
- Acompanhamento 2026-09-04: a condição de leitura foi CUMPRIDA. A correção de
  28/08 saiu na 1.5 (31/08) e na 1.6 (01/09), então o relógio das 4 semanas
  começou de verdade e a leitura passa a valer a partir de 28/09. Métrica (1)
  já responde: os erros `.then()` do retrato caíram de 12 (02/09) para 7
  (04/09) sem nenhuma ocorrência nova, que é o desenho de uma janela de 7 dias
  esvaziando. A rodada do QA de 02/09 conferiu a versão de cada um: todos da
  1.2.0, o último em 29/08, anterior ao conserto. Métricas (2) e (3) seguem sem
  resposta. E entrou uma pergunta nova que esta métrica não previa: em 02/09
  chegou relato de app FECHANDO ao responder o quiz no Android, e o suspeito
  sem prova é justamente o plugin de notificação, que só voltou a ser chamado
  de verdade por causa deste conserto. Se a suspeita se confirmar, o veredito
  desta aposta tem que contar os dois lados, não só o lembrete que passou a
  sair. Investigação em docs/qa/app-fecha-no-quiz.md.

## [limite-de-carros-com-aviso] O "+" da garagem diz que o próximo passo é o Premium
- Estado: FECHADO (inconclusivo, por exposição: 6 contas com dois carros ou mais em 09/10, nenhuma Premium, 0 assinaram; PISO)
- Nota de Engenharia (09/10, retorno do dono): o denominador existia em
  `user_state`, o mesmo instrumento do `estadoDaBase`. Lido em 09/10: de 201
  contas com estado, 6 têm dois carros ou mais e 1 tem três. Só essas 6 veem o
  aviso do "+". O veredito fica inconclusivo pelo critério 3 da régua
  (atividade zero lida como exposição), não por métrica de ausência.
- Tipo: mudanca-direta
- Alvo no funil: não é um degrau do funil de venda, é a confiança na tela de
  garagem. O que se espera mover é a volta de quem tem mais de um carro, e o
  que NÃO se quer é ganhar visita de paywall às custas de gente irritada.
- Tese BeSci: hoje, quem já tem os 2 carros do plano grátis toca no "+" da
  garagem esperando um formulário e cai direto no paywall, sem uma palavra de
  explicação. Isso é o oposto de clareza do próximo passo: o controle não diz o
  que faz, e a tela que aparece parece emboscada em vez de oferta. A regra da
  casa para copy vale para botão também: um controle diz exatamente o que vai
  acontecer. A mudança é dizer ANTES, na própria garagem, que o plano grátis
  guarda 2 carros e que adicionar outro passa pelo Premium. O destino continua
  o mesmo; o que muda é a pessoa saber onde está pisando.
  - Por que agora, e é a novidade da semana: 3 das 8 avaliações são de
    EMPRESA usando o app para frota ("controle de frota", "os carros aqui da
    clínica"). Esse é o perfil que bate nessa parede primeiro e é também o que
    tem mais motivo estrutural para voltar. Tratar mal a parede dele é caro.
  - O que NÃO muda, de propósito: o limite (2 carros, `LIMITS.freeCars`), o
    preço, o plano e o conteúdo do paywall. Preço e plano são do dono, e o
    paywall tem experimento aberto em outra área.
- Métrica: qualitativa e honesta, porque não existe evento nesta tela. O que se
  observa é avaliação ou mensagem de suporte reclamando de "achei que ia
  cadastrar e caiu na assinatura", que hoje é o desfecho previsível, e a
  ausência disso é o sinal · Duração: até a próxima leitura de avaliações
- Aprovação: não se aplica (texto e ênfase, sem variantes, sem tocar em plano)
- Início: 2026-09-11 · Ler a partir de: 2026-10-09
- Antes: nenhuma explicação em tela; o toque no "+" navega para o paywall com
  `ctx: "cars"`. O evento `viu_paywall` guarda a origem, então a quebra por
  `cars` EXISTE no banco, mas o retrato publicado não a mostra: o que ele traz
  é o total da semana (15 vistas, todas as origens juntas). Quem for fechar
  este veredito pede a quebra por origem em vez de repetir o total.
- **Veredito (2026-10-09): INCONCLUSIVO, e a culpa é de quem escreveu a
  métrica, ou seja, minha.** Ela era ausência de reclamação, e ausência não
  fecha veredito. É o mesmo erro que eu descrevi na skill em 02/10 ("aposta que
  nasce sem como ser fechada não é aposta, é correção"), cometido três semanas
  antes de eu nomear a regra.
  - O que o dado diz: 12 avaliações, todas cinco estrelas, nenhuma citando
    paywall, assinatura ou "achei que ia cadastrar". Zero reclamações.
  - Por que isso não vale como prova: não sei quantas pessoas chegaram a bater
    na parede. São 175 contas com carro em 212, mas o retrato não diz quantas
    têm DOIS carros, que é a condição para o aviso aparecer. Sem denominador,
    zero reclamação pode ser "a mudança funcionou" ou "ninguém passou por ali",
    e as duas coisas parecem idênticas.
  - O que FICA: a mudança continua no código e não há motivo para desfazer.
    Dizer antes do toque que o plano grátis guarda 2 carros é correção de
    clareza, e correção se defende pelo argumento. Ela também já tem
    conferência de navegador própria, feita na mesma rodada.
  - O que PODERIA fechar, se alguém quiser retomar: a quebra de `viu_paywall`
    por origem (`cars`) contra as outras origens, que existe no banco e não
    aparece no retrato. Com ela, dá para ver se a visita de paywall vinda da
    garagem cheia cresceu, caiu ou ficou igual.
- Estado final: FECHADO em 2026-10-09.

## [onboarding-termina-no-carro-android] A última página do onboarding é "Cadastrar meu primeiro carro"
- Estado: FECHADO (inconclusivo por falta de braço comparável)
- Tipo: mudanca-direta, só no Android
- Alvo no funil: a maior quebra que existe, `comecou_onboarding` para
  `cadastrou_carro`. Nos 28 dias até 10/09, por aparelho: Android 59 começaram
  e 4 cadastraram; iPhone 12 e 2; web 148 e 4. A queda é de mais de 90% nas
  três, e o Android é onde há volume para ler.
- Tese BeSci: o onboarding terminava numa página de plano (teste grátis)
  antes de a pessoa ter visto o produto, e o "Agora não" jogava na Home
  vazia. Duas quebras de clareza do próximo passo numa tela só: pedir
  compromisso antes de entregar valor, e não dizer o que fazer a seguir. A
  mudança (pedido do dono, 11/09): no Android a última página vira "Cadastre
  o seu primeiro carro", e o botão abre direto o formulário. A página de
  plano sai do onboarding; o paywall continua onde já estava (banner,
  recursos trancados, o "+" da garagem cheia).
  - Por que só no Android: foi o pedido, e vira a comparação. iPhone e web
    seguem com a página de plano, então a diferença entre plataformas na
    mesma janela é a leitura mais próxima de um A/B que a base permite.
  - O que NÃO muda: preço, plano, limite, o paywall em si.
- Métrica: por aparelho e por plataforma, na mesma janela,
  `abriu_cadastro_de_carro / comecou_onboarding` e
  `cadastrou_carro / comecou_onboarding`. Mais `terminou_onboarding` com
  origem `carro` (novo) contra `agora-nao`. Sem casa decimal · Duração mínima
  de leitura: 2 semanas depois de a 2.4 estar na Play
- Aprovação: pedido do dono em 2026-09-11
- Início: 2026-09-12 (2.4 aprovada na Play) · Ler a partir de: 2026-09-26
- Antes: Android, 28 dias até 10/09, 59 começaram, 4 cadastraram carro
  (aparelhos)
- **Veredito (2026-10-02): INCONCLUSIVO, e não por falta de tempo: a
  comparação que ele foi desenhado para permitir não existe mais.**
  - A ideia era comparar Android (sem página de plano) contra iPhone e web (com
    ela) na mesma janela. Só que a base virou Android quase pura: dos 284
    aparelhos ativos, **266 são Android, 10 são iPhone e 8 são web**. Dez
    aparelhos não formam braço de comparação para nada.
  - O degrau alvo MELHOROU muito, e isso é fato: `comecou_onboarding` para
    `cadastrou_carro` está em 197 de 871 na janela do funil, perto de 23 de
    cada 100, contra os 4 de 59 do Android no "antes" (7 de cada 100).
  - Só que esse ganho tem pelo menos quatro donos possíveis na mesma janela: a
    página de plano saindo do onboarding (esta aposta), o formulário curto
    (que tem A/B próprio e venceu), o `onboarding-curto`, e o conserto do
    certificado que fez o cadastro do Android funcionar em 10/09. Um deles tem
    prova isolada; esta aposta não tem.
  - Fica a lição de desenho: experimento que depende de uma plataforma servir
    de controle morre quando a distribuição da base muda. A distribuição não é
    nossa para controlar, então controle de plataforma não é controle.
- Estado final: FECHADO em 02/10/2026, sem crédito atribuído.

## [prova-social-de-verdade] As avaliações reais entram no lugar das inventadas
- Estado: FECHADO (aprovada e aplicada pelo dono em 04/10 e 06/10, fora de rodada)
- **DESFECHO, escrito em 2026-10-16, e eu carreguei esta proposta como
  "aguardando o dono" por 42 dias depois de ela já ter sido atendida.** Lido no
  fonte (`lib/app/content.ts`, bloco `onboarding.social`) e nos comentários
  datados que a própria mudança deixou:
  - Em **04/10 o dono decidiu sim** ("pode alterar tudo que sugeriu") e os três
    números inventados saíram: "4,8" virou **5,0 com a nota real das lojas**,
    "10.000+ diagnósticos" virou **170+** (178 `consultou_sintoma` gravados
    desde 13/09, piso declarado) e "5.000+ motoristas" virou **250+** (254
    aparelhos Android instalados em 25/09, pelo relatório do Play).
  - Dos depoimentos, ele decidiu diferente do que a proposta pedia, e melhor:
    em vez de reduzir de quatro para dois, mandou manter quatro e trocar os
    inventados por reais ("aproveitar somente 2, esses 2 reais, e o restante
    mantém"). Em **06/10 os quatro passaram a ser reais**: aminoru e munizluiz
    da App Store, Triplyze e Luana David do Google Play, trechos literais com
    o apelido público de quem escreveu.
  - A RESSALVA DA PROPOSTA FOI RESPEITADA SEM EU PEDIR: a avaliação
    `Moraes455`, que parece ser do próprio dono, não entrou em nenhuma das
    quatro.
  - O QUE SOBROU, e já está na lista do dono desde 16/10 por outra mão (a
    Engenharia, conferindo as fichas): **as capturas de tela das duas lojas
    ainda mostram 4,8, 10.000+ e 5.000+**, a Play com quatro depoimentos
    inventados com nome. A promessa sem lastro saiu do app e ficou na vitrine
    que recebe o tráfego pago. Não repito o pedido aqui, pela regra de 04/10:
    o instrumento já responde e a linha já existe.
  - LIÇÃO DE PROCESSO, e é minha: proposta minha atendida numa sessão de
    design não volta para o caderno sozinha. O caderno tem que ser lido contra
    o FONTE, não contra a memória do que eu pedi. Doze dias de "aguardando o
    dono" foram ficção.
- Estado anterior: PROPOSTO
- Tipo: mudanca-direta (não é A/B: não há dúvida honesta entre duas versões,
  há uma versão verdadeira e uma inventada)
- Alvo no funil: comecou_onboarding → terminou_onboarding, que é a MAIOR
  quebra do painel hoje (36 pessoas começaram, 17 terminaram, 19 perdidas em
  28 dias). A página 4 do onboarding é a de prova social e fica exatamente
  dentro desse trecho.
- Tese BeSci: prova social move mais que argumento, e por isso mesmo ela só
  funciona enquanto acreditam nela. Hoje a página 4 anuncia "Avaliações e
  histórias reais" e mostra quatro depoimentos com nomes que não existem, nota
  "4,8" com o rótulo "média das avaliações", "10.000+ diagnósticos feitos" e
  "5.000+ motoristas", tudo com um selo verde de verificado. Nada disso é
  verdade. Esta semana chegaram as TRÊS PRIMEIRAS avaliações reais, todas de
  cinco estrelas na App Store, e elas são melhores que as inventadas em tudo o
  que importa: são específicas, têm nome público conferível na loja e dizem o
  que a pessoa ganhou em vez de elogiar o app. "não sei muito de carros e o
  premium está me SALVANDO" vende mais que "O melhor app de carro que já usei",
  porque a primeira frase é de alguém e a segunda é de ninguém.
  - O que muda: os quatro depoimentos inventados saem e entram os reais; a
    nota "4,8" vira a nota real com o número de avaliações ao lado ("5,0, 3
    avaliações na App Store"); os dois números inventados de diagnósticos e de
    motoristas SAEM sem substituto, porque não existe número verdadeiro
    equivalente e inventar de novo seria o mesmo erro com outra roupa.
  - Número pequeno não é fraqueza aqui: "3 avaliações, todas 5 estrelas" é
    conferível na loja em dez segundos, e "5.000+ motoristas" não é. Quem
    duvida do segundo desconta o resto da página junto.
- RESSALVA HONESTA, e ela reduz o material de quatro para dois: a avaliação
  "Economia no bolso", do autor Moraes455, parece ser do próprio dono (o
  e-mail da conta é rodrigomoraessilva455). Usar a avaliação do dono como
  depoimento de cliente é fabricar prova social de novo, só que com um texto
  verdadeiro. Ela fica de fora até o Rodrigo dizer que não é dele. Sobram as
  de joserenatom e luana david, e duas reais valem mais que quatro falsas.
- Métrica: taxa comecou_onboarding → terminou_onboarding (hoje 47,2%) ·
  Duração: 4 semanas, e com a ressalva de que 36 pessoas em 28 dias não
  sustentam conclusão estatística; a leitura será direcional
- Aprovação: **aguardando o dono**. Em 01/09 ele decidiu, com o inventário
  completo na mão, que a prova social fabricada FICA por ora, e registrou que
  isso não deve ser reaberto como prioridade toda rodada. A mesma decisão
  nomeou o que abriria conversa nova: **avaliação real chegando**. Foi o que
  aconteceu nesta semana, então isto é a condição dele disparando, não a
  recomendação repetida. Se ele disser não, some do caderno e não volta.
- Início: (não começou) · Ler a partir de: 4 semanas depois da aprovação
- Antes: 36 → 17 no onboarding (47,2%) nos 28 dias até 04/09; 3 avaliações
  reais, média 5,0, todas na App Store BR (a Play ainda não é coletada, então
  o número real pode ser maior)
- Veredito: (não começou)
