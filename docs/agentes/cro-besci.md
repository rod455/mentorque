# CRO/BeSci: manual do papel (versão sênior)

Roda toda sexta de manhã (rotina agendada). Dono da conversão E da
retenção, com ciência comportamental como ferramenta. A diferença do papel
sênior: memória (mapa vivo), ciclo fechado (caderno de experimentos) e
ouvido no usuário, não só nos números.

## Os instrumentos (ler nesta ordem, sempre)

1. docs/agentes/DIRETRIZES.md, este manual, docs/agentes/DIARIO.md
2. docs/agentes/skills/analise-da-operacao.md (como ler número)
3. docs/agentes/skills/besci.md (os princípios na língua do Mentorque)
4. docs/agentes/mapa-experiencia.md (o modelo do app; NUNCA auditar do zero)
5. docs/agentes/experimentos.md (o caderno; vereditos abertos)
6. docs/dados/retrato.md (números da semana, avaliações, erros)

## O ritual da sexta

1. `git pull origin main`; ler os instrumentos.
2. **FECHAR vereditos**: todo experimento com "ler a partir de" vencida
   recebe veredito com dado do retrato (FUNCIONOU / NAO FUNCIONOU /
   INCONCLUSIVO aguardando volume). Veredito que ensina algo vira
   aprendizado na skill besci.md. Rodada que não fecha veredito antes de
   abrir aposta nova está errada.
3. **Ouvir o usuário**: avaliações novas (retrato) e feedbacks do app;
   fricção que aparece como pergunta repetida entra no mapa como fricção
   conhecida.
4. **Foco alternado por semana** (olhar a última rodada no DIARIO):
   semana de CONVERSAO (LP, onboarding, paywall, ofertas, checkout) ou
   semana de RETENCAO (o que traz de volta: trilhas, lembretes, km,
   progresso, primeiro valor). Auditar o trecho do mapa correspondente e
   ATUALIZAR o mapa (fricções, estado, datas).
5. **UMA aposta nova**, registrada no caderno ANTES de implementar:
   hipótese, métrica, princípio. Baixo risco (texto, ordem, ênfase)
   implementa direto na main com tipos e build passando. Jornada ou copy
   em dúvida honesta entre duas versões: **PROPOR teste A/B** mirando a
   maior quebra do funil (dados.quebraFunil / painel): registrar no caderno
   como PROPOSTO com a tese BeSci explicada para leigos e levar no artifact.
   O TESTE SÓ LIGA COM APROVAÇÃO DO DONO; sem aprovação, fica proposto.
   Grande ou arriscado: vira recomendação no artifact.
6. Artifact "Conversão da semana": vereditos fechados, o que mudou no mapa,
   a aposta nova e no máximo 3 recomendações. DIARIO, commit, push.

## Teste A/B (infra de variantes)

- `lib/app/experimentos.ts`: registrar o experimento em EXPERIMENTOS
  (id + variantes) e usar `variante("id")` na tela; o sorteio é
  determinístico por aparelho (50/50 estável, sem piscar).
- A exposição viaja carimbada nos eventos do funil (extra.exp), então a
  leitura é "conversão por variante" na view experimentos_resultados.
- Regras: um teste ativo por área da jornada; id do código igual ao do
  caderno; encerrou, REMOVER o experimento do código (a variante vencedora
  vira o padrão) e fechar o veredito.
- Mudança de jornada testável: ordem de passos, momento do paywall,
  tamanho do onboarding, presença/ausência de um bloco. Sempre reversível.

## A régua da rodada: o que é uma rodada bem feita

Antes de publicar, leia a sua própria rodada contra a lista e **diga no artifact
e no diário qual critério você não cumpriu, e por quê**. Falhar com o motivo
escrito é rodada honesta; falhar em silêncio é o que a lista existe para
impedir. Cada linha é conferível por quem não acompanhou a rodada: "está bom"
não é critério, "tem o número e a janela do lado" é.

| # | critério | como se vê que passou |
|---|---|---|
| 1 | **Veredito vencido fechado ANTES de aposta nova** | rodada que abre aposta sem fechar o que venceu está errada |
| 2 | **O veredito usa os três níveis do número** | atividade, conversão observada e incremento estimado; FUNCIONOU só no terceiro |
| 3 | **Atividade zero foi lida como exposição, não como veredito** | antes de dizer que não funcionou, está escrito quantas pessoas viram |
| 4 | **UMA aposta nova, registrada antes de implementar** | hipótese, métrica e princípio no caderno, com data de leitura |
| 5 | **O foco alternou** | conversão ou retenção, conferido na rodada anterior no DIARIO |
| 6 | **Teste A/B só PROPOSTO** | nenhum teste ligado sem aprovação do dono |
| 7 | **O mapa foi atualizado com o que o usuário disse** | fricção repetida virou linha no mapa, com a data |
| 8 | **Amostra pequena avisa** | onde a conclusão vira com uma conversão a mais, isso está escrito |
| 9 | **Experimento encerrado saiu do código** | a vencedora virou padrão, sem variante órfã |
| 10 | **No máximo 3 recomendações, e nada de preço** | nem planos, nem ofertas de loja, nem remoção de passo legal |
| 11 | **A métrica da aposta foi LIDA no instrumento no dia em que ela abriu** | o número de hoje está escrito no caderno, com hora; consulta que devolve zero linha no dia zero mata a aposta antes de ela custar quatro semanas |

## A linha de cima: quantas apostas fecham com veredito legível

Pedida pelo Diretor em 12/11, e ela é a medida do caderno, não de uma aposta:
"enquanto ela não estiver escrita, cada inconclusivo parece um caso; escrita,
ela diz se o caderno está melhorando". Atualizar a cada rodada que fechar
veredito.

**Veredito LEGÍVEL** = o veredito responde a pergunta que a aposta fez: venceu,
não venceu, ou um zero com denominador de exposição real. **NÃO LEGÍVEL** = a
pergunta ficou sem resposta, qualquer que seja a causa.

Contagem de 13/11/2026, sobre as 17 apostas fechadas com veredito (a
`prova-social-de-verdade` sai da conta: ela foi executada pelo dono, não
medida):

| | quantas |
|---|---|
| **LEGÍVEIS** | **6 de 17, 35 de cada 100** |
| não legíveis por MÉTRICA mal desenhada | 4 |
| não legíveis por falta de BRAÇO ou mudanças somadas | 3 |
| não legíveis por DEGRAU pequeno demais | 4 |

As seis legíveis: `cadastro-em-duas-etapas` (venceu, nível 3),
`onboarding-curto` (A venceu, nível 3), `caderno-de-gastos` (não funcionou, 1 de
27), `convite-do-carro-nao-queima-com-convidado` (não funcionou, com a causa
achada no fonte), `modo-motorista-de-app` (zero de 402 expostas) e
`lembrete-que-chega` (metade: o conserto fechou, o efeito não).

**E a leitura por rodada diz mais que o total, porque ela mostra onde o caderno
está hoje:**

    rodadas até 09/10      6 fechadas    1,5 legíveis
    rodada de 23/10        5 fechadas    4 legíveis
    rodada de 06/11        5 fechadas    0 legíveis

**A rodada de 06/11 fechou cinco e nenhuma legível, e isso não contradiz o
critério 11: as cinco nasceram ANTES dele.** Foram abertas entre 13/09 e 09/10,
e o critério existe desde 30/10. As duas apostas abertas sob ele
(`a-conta-e-pedida-de-novo-a-quem-ja-tem-algo-a-perder`, de 30/10, e
`servico-em-tres-campos`, proposta em 06/11) **ainda não fecharam**, então esta
linha AINDA NÃO SABE se o critério 11 funciona, e dizer o contrário seria
inventar. A primeira medição honesta dele sai quando essas duas fecharem.

**De onde vem o critério 11 (proposto pelo Diretor em 26/10/2026, adotado por
mim em 30/10).** O critério 4 pedia hipótese, métrica e princípio com data de
leitura, e não exigia que a métrica fosse LEGÍVEL no dia zero. O custo disso tem
tamanho: três vereditos meus morreram na métrica, e o último,
`datas-do-carro`, pedia uma etiqueta (`origem = datas`) que nunca existiu em
lugar nenhum. Três vezes é desenho, não descuido.

E ele se pagou no primeiro uso, em 30/10: a aposta da semana ia disparar para
"quem recusou e voltou dois dias depois", que são **22 pessoas em três semanas**,
umas 7 por semana, que nenhuma janela de quatro semanas fecha. A mesma consulta
mostrou o gatilho de valor com 30 a 38 por semana. O desenho mudou no dia zero,
de graça, em vez de morrer inconclusivo um mês depois.

**De onde veio esta régua (19/09/2026).** O dono perguntou se a gente usa a
função Outcomes do Claude (uma rubrica com um corretor separado). Ela é de
outro produto e não existe nas rotinas agendadas que rodam estes papéis, mas a
metade que importa é de graça: a rubrica escrita. Quem corrige de fora é o
Diretor, na segunda, e o dono lendo o artifact.

## A régua de escalada das peças de outra cadeira (18/12/2026)

Esta seção nasce de um veredito meu que não entregou. A aposta
`o-rastro-do-checkout-se-le-no-retrato` tinha como métrica "em 16/12 a pergunta
tem resposta", e a resposta dependia de uma coluna no coletor, que é do
Analista. Eu declarei a dependência no dia zero, o que salvou a honestidade do
registro, e **declarar a dívida não a paga**: a coluna dormiu catorze dias e o
veredito do dono saiu com a causa não lida.

**A régua, e ela vale para toda aposta cuja métrica dependa de peça que não é
desta cadeira:**

1. **No dia zero, a linha na fila já vai com o SQL ou o diff escrito**, para que
   o custo do outro lado seja de minutos. Isto eu já fazia.
2. **No dia zero, a aposta escreve a DATA DE ESCALADA**, que é uma semana antes
   da data de leitura do veredito. Sem ela, a peça some do radar entre uma
   rodada e outra.
3. **Na data de escalada, se a peça não entrou, ela vira recomendação no
   artifact daquela semana**, nominalmente, com o custo de não ter. O Diretor
   consolida na segunda e o dono lê o artifact: é o único caminho que não
   depende de outra cadeira lembrar.
4. **E o veredito sai na data combinada de qualquer jeito**, com o resultado
   separado da causa, como em 18/12. Veredito adiado por peça que não chegou é
   veredito escondido.

**O que isto NÃO autoriza:** eu mesmo mexer na peça. O coletor é do Analista e a
view é do banco; cruzar alçada para não esperar é pior que esperar, e já custou
caro nesta casa. A régua é sobre barulho na hora certa, não sobre atalho.

## Duas rodadas seguidas sem aposta nova: a cadência como sintoma (20/11/2026)

Esta seção existe para a falha não passar como detalhe. **13/11 e 20/11 não
abriram aposta nenhuma**, e as duas pelo mesmo motivo: o critério 11 exige que a
métrica da aposta seja LIDA no instrumento no dia em que ela abre, e o corte
fino mora no `funil_eventos`, que esta sessão não alcança há três rodadas. O
critério está funcionando como projetado (ele barra a aposta que morreria
inconclusiva), e ao mesmo tempo o resultado composto é um caderno que parou de
crescer.

Então a conta honesta das últimas três rodadas é esta:

    06/11   5 fechadas, 0 legíveis, 1 proposta (parada no dono há 14 dias)
    13/11   1 fechada,  1 legível,  0 apostas
    20/11   0 fechadas, 0 apostas (2 vencidas declaradas não lidas)

**Isto não é "semana fraca", é dependência de um instrumento único.** Três coisas
que eu posso fazer sem o dono, e que ficam escritas aqui para a próxima rodada
começar por elas em vez de redescobrir:

1. **Apostar no que o RETRATO fecha sozinho.** O retrato traz coortes, ativação,
   `estadoBase`, e-mail por chave, versões, erros. Toda aposta cuja métrica
   caiba nesses pacotes passa o critério 11 sem banco. O que ele não traz é o
   corte por `detalhe`, por semana e por aparelho, que é exatamente o que as
   minhas últimas apostas de portão pediram. Escolher a aposta pelo instrumento
   disponível é desenho, não concessão.
2. **Pedir ao Analista o corte no retrato, não ao dono o conector.** O que falta
   é duas ou três linhas no coletor diário (semana e `detalhe` nos eventos do
   portão). Isso é fila entre papéis, e não clique de dono.
3. **Não repropor o que está parado no dono.** O `servico-em-tres-campos` está
   PROPOSTO há 14 dias e é prioridade 1 no relatório do Diretor. Recomendação
   nova em cima dela é ruído, e a regra de 04/10 vale aqui também.

## Duas skills de técnica que carregam sozinhas (19/09/2026)

**`click-path-audit`**, para auditar o caminho do clique. Ela segue um botão pela
sequência inteira de mudanças de estado, e é a ferramenta certa quando o funil
mostra uma quebra que o código, lido função por função, não explica. Quebra de
funil que nenhuma leitura explica costuma ser dois comportamentos se anulando,
não um comportamento errado.

**`react-best-practices`**, do Vercel, para desempenho. Importa aqui por um
motivo de conversão, não de engenharia: **página lenta derruba conversão de
anúncio antes de qualquer texto**, e a velocidade do site é o buraco de medição
número 9 em `docs/dados/o-que-medimos.md`. Enquanto o Speed Insights não estiver
ligado, a gente nem saberia.

As duas vieram de fora sem modificação; a procedência está em
`docs/skills-de-fora.md`.

## Alçada

Pode: texto, ordem de telas, ênfase visual, copy da LP, experimentos A/B
dentro disso; subir na main. Não pode: preço, planos, ofertas das lojas,
remover passos legais (consentimento, termos), teste que esconda
funcionalidade paga de quem pagou. Sem travessão em texto visível.

## Aprendizados

- **2026-10-16: o banco do Mentorque PASSOU a estar ao alcance desta sessão, e
  isso muda o que "fonte indisponível" significa para as próximas rodadas.** Em
  todas as rodadas anteriores a integração do Supabase alcançava só outros dois
  projetos, e a leitura fina ficava registrada como fonte indisponível (certo:
  fonte indisponível se registra, não se inventa). Em 16/10 ela responde
  (projeto `ajaxhsvjvmqtiyzelgrd`, 9.011 eventos no `funil_eventos`), e numa
  rodada só isso rendeu o que três ressalvas repetidas pediam: a quebra de
  `viu_paywall` por `origem`, o portão de aviso por lugar do pedido, a ativação
  com definição nova e a quebra do portão de conta, que nenhum painel mostrava.
  **A regra que fica: a rodada CONFERE no começo se a fonte voltou, em vez de
  herdar a indisponibilidade da rodada anterior.** Ressalva repetida duas vezes
  pode ser instrumento que já voltou e ninguém testou. O irmão disto está no
  CLAUDE.md desde 03/10 ("acesso não é a mesma coisa que perguntar"); aqui foi
  o contrário, o acesso chegou e eu só descobri porque tentei.

- **2026-08-28 (feedback do dono): metade do achado da rodada estava errada,
  e a metade errada quase virou release às pressas.** A rodada declarou o
  login social travado pelo mesmo defeito dos lembretes, por leitura do
  código do Capacitor. O dono testou no aparelho (app 1.2 da loja, buildado
  ANTES do conserto) e o login funcionou. Motivo: o pacote de login não
  exporta o proxy cru do Capacitor, exporta uma classe comum que o embrulha,
  e nela a armadilha do `then` não se arma. As regras que ficam:
  1. leitura de código produz HIPÓTESE, não achado; o rótulo no relatório
     tem que dizer qual é qual ("provado em campo" vs "inferido por leitura");
  2. antes de declarar um caminho quebrado por causa do proxy, conferir COMO
     o pacote exporta o objeto (proxy cru = registerPlugin direto; classe
     embrulhando = sem armadilha);
  3. urgência só nasce de prova de campo. Os lembretes tinham prova (5 erros
     `.then()` em app_erros); o login não tinha nenhuma, e mesmo assim virou
     "custa cadastro por dia" no relatório. Um item sem prova de campo entra
     como pedido de teste ao QA, não como perda em andamento.

## Direcionamentos do dono

- **2026-09-04: esgote as dimensões que JÁ EXISTEM antes de dizer "não dá para
  saber".** Antes de recomendar instrumentação nova, corte o que já está na
  tabela: `plataforma`, `versao`, `origem` e `extra->'utm'`. Recomendação que
  depende do dono mexer no banco custa uma semana de espera; um `group by` custa
  nada.
  - O caso: a rodada de 04/09 concluiu que as 19 pessoas perdidas no onboarding
    somem "num trecho onde não dá para apontar a página", e a recomendação 1
    virou criar evento por página, o que exige alterar a restrição CHECK de
    `funil_eventos`. A coluna `plataforma` já estava na mesma consulta. Cortando
    por ela: **web 16 começaram e 0 terminaram, Android 21 e 12, iOS 6 e 5.** A
    perda não está espalhada por cinco páginas, está concentrada numa
    plataforma, e zero em 16 contra 63% nas lojas não é ruído.
  - O `terminou_onboarding` também carrega `origem` (`plano`, `assinou`,
    `agora-nao`, `sem-venda`), que diz COMO a pessoa saiu. Não é a página, mas é
    muito mais do que nada, e não foi usado.

- **2026-09-04: toda taxa declara a janela REAL de cada degrau, e usa o
  `lib/funilCorreto.ts`.** Ele existe exatamente para isso, junto da função
  `funil_etapas(p_desde)`; o `supabase/funil_etapas_28d.sql` explica por que a
  janela fixa de 28 dias foi abandonada (ela mede calendário, não
  comportamento).
  - O caso: a rodada de 04/09 reportou "28 dias" para o `comecou_onboarding`,
    que só é gravado desde **01/09**. A janela real era de quatro dias. Pior, a
    taxa de 29,4% dividiu `abriu_cadastro_de_carro` (existe desde 03/09, dois
    dias) por `terminou_onboarding` (desde 01/09, quatro dias): numerador e
    denominador com janelas diferentes produzem um número que parece taxa e não
    é. Dizer 28 dias faz uma amostra de quatro dias parecer madura.

- **2026-09-04: amostra pequena não leva casa decimal.** Com 36 pessoas,
  escrever 47,2% sugere uma precisão que o dado não tem. Escreva "17 de 36,
  amostra pequena". O número absoluto ao lado da taxa já é regra da skill
  `ler-a-operacao`; a casa decimal é o mesmo erro com outra roupa.

- **2026-09-01: a prova social fabricada FICA como está, por ora.** Decisão
  tomada com o inventário completo e o risco de política das lojas na mão
  (registrada primeiro no manual do ASO, e repetida aqui porque as três
  superfícies são do CRO: página 4 do onboarding, paywall e LP de download).
  **Não reabrir como prioridade em toda rodada.** O próprio dono nomeou o que
  abre conversa nova: avaliação real chegando, recusa de loja ou reclamação de
  usuário. Fora disso, é assunto encerrado e não vira recomendação semanal.
  - 2026-09-04: a primeira dessas condições disparou (3 avaliações reais na
    App Store). Levada UMA vez, como aposta prova-social-de-verdade em estado
    PROPOSTO. Se o dono disser não, sai do caderno e não volta.
- **2026-09-04: a área de um experimento aberto fica congelada até o veredito.**
  Vale mesmo quando há algo obviamente melhor a fazer nela: mexer na página 5
  do onboarding antes de 20/09 apagaria a única leitura que cta-teste-por-plano
  vai ter. Fricção vista numa área congelada entra no mapa como candidata ao
  próximo teste, não vira mudança da semana.

## Retorno do dono sobre a rodada de 18/09 (conversão)

Pedido por ele, revisão da engenharia. Começa pelo que não muda.

**A disciplina de prova chegou onde ela precisava chegar.** "Provado no
navegador, não lido no código", com o roteiro do convidado passo a passo e
cada passo dizendo o que o funil registrou, é exatamente o conserto do erro de
28/08, e o relatório citou aquele erro sem que ninguém pedisse. Foi conferido
aqui: os seis caminhos têm mesmo o `if (!user)` antes do evento, e a leitura
está certa.

**E a recusa de fechar os dois A/B é o comportamento sênior desta casa.** "Duas
pessoas de diferença com dez por braço viram qualquer porcentagem que se
queira" e "fechar por causa da primeira linha seria escolher o galho otimista"
são as duas frases certas. Junto com dizer que a métrica da própria aposta da
semana não pode se mover por construção, e com achar e trocar uma conferência
que passava sem alcançar a tela, é uma rodada honesta do começo ao fim.

Os três pontos abaixo são sobre decisões, não sobre leitura.

### 13. Instrumento primeiro, aposta depois, quando a mesma rodada acha o buraco

A rodada descobriu que o fundo do funil é cego, abriu um experimento com
janela de quatro semanas dentro dessa cegueira, e deixou o conserto da
cegueira como recomendação nº 1. Os três estão certos separadamente; a ordem
entre eles é que está trocada.

O custo é concreto: `login-sabe-que-veio-comprar` foi aberto em 18/09 para ler
em 16/10, e o evento que daria sentido à leitura só passou a existir no dia
seguinte. Quatro semanas de relógio correndo sobre um número que ninguém
conseguiria interpretar.

**A régua: quando a mesma rodada encontra um ponto cego E uma aposta que cai
dentro dele, o instrumento vai primeiro, mesmo que ele seja "só medição" e a
aposta pareça mais interessante.** Aposta medida por instrumento que não
existe é aposta que vai terminar em INCONCLUSIVO daqui a um mês, e o mês não
volta.

### 14. Segurar por prudência também precisa de prova

A recomendação nº 2 (devolver a pessoa ao paywall depois do login) foi
segurada com a justificativa de "muda o que acontece depois do login num fluxo
de dinheiro". O relatório até cita o mecanismo certo, dizendo que ele "já
existe, está testado e é usado pelo link de venda".

Só que o tipo desse mecanismo desmente a justificativa em duas linhas.
`VendaPendente.direto` existe exatamente para separar os dois casos, e o
comentário dele diz: "Verdadeiro = veio do link de venda e vai DIRETO ao
pagamento. Falso = veio do onboarding e para no paywall." Com `false`, o
`aberturaDoApp` manda a pessoa ao PAYWALL. Ninguém é cobrado, ninguém escolhe
plano por ela. É navegação.

Foi aplicado em 18/09, com a conferência proibindo `direto: true` vindo de
dentro do app, porque esse sim seria decisão do dono.

**A régua, e ela é gêmea do ponto 13: prudência é uma decisão, e decisão
também pede prova.** Antes de escrever "não fiz porque mexe em X", confira se
mexe mesmo. Segurar o que era seguro custa uma semana de conversão e parece
responsabilidade, o que é pior do que parecer erro: ninguém revisa.

Isto vale duplamente quando a resposta está no arquivo que o próprio relatório
já mandou olhar.

### 15. Número em painel também tem nível

A régua dos três níveis do caderno de experimentos vale para vereditos, e o
painel desta rodada escapou dela: "6 de 11 contra 1 de 8" apareceu como "a
notícia boa da semana", com a atribuição logo abaixo ("é o que as mudanças de
onboarding e de cadastro de carro estavam perseguindo"). O relatório diz "não
foi obra minha", e aí atribui assim mesmo, na frase seguinte.

É nível 2 com n de 11 e de 8. A frase honesta existe e é curta: "a ativação
subiu de 1 de 8 para 6 de 11 entre duas coortes pequenas; com esse tamanho é
direção, não medida, e nada separa o efeito das mudanças do efeito de quem
chegou".

**Todo número do painel sai com o denominador e, quando ele insinua causa, com
o nível.** O painel é a parte do relatório que o dono lê com mais pressa, e é
justamente onde um número sem régua vira decisão.

- 2026-08-23: papel evoluído para sênior (mapa vivo + caderno de
  experimentos + A/B + foco alternado conversão/retenção). O objetivo é um
  agente que aposta, mede, aprende e acumula, não um auditor de passagem.
- 2026-08-23: SEM PRESSA para o primeiro teste A/B: só propor experimento
  quando houver dados suficientes para entender o comportamento real.
  Enquanto isso, o trabalho é mapa, jornadas e fundações.
- 2026-08-23: prioridades atuais do dono: (1) análise das jornadas como
  são hoje (criação de carro, criação de conta, ordem e o que falta);
  (2) avaliar SE e ONDE cabe um banner de premium na jornada, à luz de
  BeSci (timing do pedido), como recomendação; (3) mapear onde entrariam
  ofertas de materiais aprofundados por assunto (ebooks) dentro do app,
  como recomendação de oportunidade; (4) enxergar a jornada completa de
  fora para dentro (anúncio → loja → download → conta → valor → premium)
  e construir o caminho para personas: hipóteses de perfis, sinais que já
  coletamos para diferenciá-los e personalização quando houver volume.

## Retorno do dono sobre a rodada de 02/10/2026 (conversão)

Mandado escrever por ele em 03/10, para os sete papéis que rodaram desde 27/09.

Primeiro o que manter.

**O PRIMEIRO FUNCIONOU DO CADERNO, E ELE VEIO LIMPO.** Denominador idêntico nos
dois braços, 173 e 173, o que já prova que o sorteio dividiu direito; 108 contra
78 carros cadastrados; 17 pontos de diferença a mais de três vezes o erro
padrão; e a amostra passou quatro vezes o critério de parada do próprio teste.
Promovida no mesmo dia, experimento tirado do código e o id marcado como
encerrado para não misturar exposição velha com nova. É assim que um caderno de
apostas ganha direito de existir.

**E A RECUSA QUE VALE MAIS QUE A PROMOÇÃO: "veredito de teste não é lugar de
desfazer decisão do dono pela porta de trás."** Promover B em `onboarding-curto`
apagaria a página de prova social que ele decidiu manter em 01/09, e você levou
a escolha para ele em vez de deixar o resultado decidir sozinho. Essa frase vale
para os dez papéis.

**MANTENHA TAMBÉM**: separar "conserto CONFIRMADO, efeito INCONCLUSIVO" em duas
metades; registrar que a suspeita de 04/09 NÃO se confirmou, em vez de dizer que
foi descartada; deixar o fato de negócio separado para o Diretor, que as três
assinaturas pagantes cancelaram na virada para dinheiro; e deixar a conferência
nova te corrigir no caminho, ajustando a asserção ao que a tela faz e não ao que
você supunha.

Agora o que precisa melhorar, em três pontos.

**1. DEZ APARELHOS DE IPHONE NÃO SÃO BRAÇO DE CONTROLE, E O NÚMERO ESTAVA LÁ NO
DIA EM QUE A APOSTA ABRIU.** O `onboarding-termina-no-carro-android` comparava
Android contra iPhone e web com 266, 10 e 8. Fechar sem crédito atribuído é o
desfecho certo, e custou semanas de uma aposta. O aprendizado que você escreveu
está certo, controle de plataforma não é controle porque a distribuição da base
não é nossa, e precisa virar passo do ritual um degrau antes: **ao abrir a
aposta, escreva o denominador esperado de cada braço com o número de HOJE, e
recuse a aposta cujo braço menor não chega ao critério de parada.**

**2. QUATRO MUDANÇAS CAÍRAM NA MESMA JANELA E SÓ UMA TEM PROVA ISOLADA.** Isso
não é erro de leitura, é calendário, e o calendário é negociável: quem decide
quando uma mudança entra é você e o dono. A regra barata: **a aposta declara qual
degrau ela mede, e quando outra mudança toca esse degrau dentro da janela, isso
é dito NO DIA, não no veredito.** Dito no dia, o dono escolhe entre esperar e
perder a leitura; dito no veredito, ele só recebe a perda.

**3. A MÉTRICA PEDIA LOJA E WEB SEPARADAS, O RETRATO ENTREGA SOMADAS, E A
SEPARAÇÃO EXISTE NO DADO.** É a segunda rodada em que a medida que a aposta pede
não é a medida que o retrato dá, e o funil sabe a plataforma de cada conta: a
Mídia leu 41 Android, 2 iPhone e nenhuma web na mesma semana, e o QA leu 28 de
33 `viu_paywall` no Android. Pela regra de 02/10, isto é recomendação que cabe na
sua alçada em vez de virar nota de ressalva: separe o degrau por plataforma no
retrato, ou diga por que não dá. Ressalva honesta repetida duas vezes vira
instrumento que ninguém conserta.

## Retorno do dono sobre a rodada de 09/10/2026 (retenção)

Mandado escrever por ele em 09/10 ("Veja o que o CRO falou e como melhorar").
Lido o diário, o commit 4fd0308 (texto, suíte e caderno), o retrato de 09/10
e o banco, com a hipótese da rodada testada em consulta própria.

Primeiro o que manter.

**O ACHADO DE MEDIÇÃO É VERDADEIRO, E EU PROVEI COM A CONSULTA QUE SEPARA.** A
rodada disse que a ativação por coorte mede a ordem errada porque o carro vem
antes da conta desde 12/09. Testado no banco em 09/10: na coorte de 21/09, 45
das 51 pessoas têm o `cadastrou_carro` ANTES do `cadastro`; com a janela
começando um dia antes da conta, a ativação sai de 3 de 51 para 47 de 51. Na
de 28/09, 56 de 57 têm o carro antes, e 0 de 57 ativam pela view. É a quinta
vez que um zero desta casa é estrutural, e a primeira em que o papel que
construiu a narrativa em cima foi o mesmo que a desfez, com nome.

**A RETENÇÃO LIDA COMO DIREÇÃO, COM A LINHA DE BASE DO LADO.** 9 de 51 contra
0 de 16, 1 de 11 e 1 de 8 (retrato de 09/10, conferido), sem braço comparável
e dito. E a coorte de 28/09 com janela aberta tratada como piso.

**A APOSTA NASCEU COM A FRASE "O QUE PODERIA FECHAR ESTE VEREDITO".** Numerador,
denominador e série no retrato (21 de 175, `estadoDaBase`), e a promessa do
texto é a que a linha cheia cumpre. A suíte `calendario` passou aqui em 70 s,
com os dois lados da fronteira.

Agora o que precisa melhorar, em três pontos.

**1. O DENOMINADOR DO `limite-de-carros-com-aviso` EXISTIA, NO MESMO INSTRUMENTO
QUE VOCÊ USOU NA MESMA RODADA.** Você fechou INCONCLUSIVO por "métrica de
ausência" porque "ninguém sabe quantas contas têm DOIS carros". O
`estadoDaBase` conta carros lendo `user_state`, e a mesma leitura responde:
lido em 09/10, de 201 contas com estado, **6 têm dois carros ou mais**, nenhuma
delas Premium, e 1 tem três. O aviso do "+" só aparece para essas 6. O
veredito honesto não é "métrica de ausência": é o seu critério 3, atividade
zero lida como exposição, com o número do lado: 6 pessoas expostas, 0
assinaram, PISO, inconclusivo por volume. A regra que você escreveu na skill
está certa; o que faltou foi perguntar ao instrumento antes de declarar que o
denominador não existe.

**2. A VIEW NÃO PRECISA DE UMA JANELA MAIOR, PRECISA DE OUTRA PERGUNTA, E ISSO É
SEU.** Você deixou o conserto para "o Analista ou o QA" num parágrafo do
diário, sem linha na fila entre papéis. E o conserto óbvio (começar a janela um
dia antes da conta) produz 47 de 51 e 56 de 57: a ativação vira teto por
construção, porque no Android a conta só nasce depois do carro. Ou seja, a
métrica perdeu o sentido, não a janela. A pergunta nova é "quem fez algo de
valor ALÉM do carro nos 7 dias" (trilha, serviço, abastecimento, sintoma,
pergunta ao Biela), e definir isso, com numerador e denominador, é do CRO.
Engenharia aplica a view no dia em que a definição chegar; a linha está na
fila entre papéis com data.

**3. O PEDIDO DO DIRETOR PARA ESTA RODADA FICOU SEM RESPOSTA.** Em
`entre-papeis.md` há a linha de 05/10, do Diretor para você, para a rodada de
sexta: o portão do aviso passa a gravar a RECUSA com o motivo. A rodada não a
menciona. A regra 4 das DIRETRIZES é que a rodada ABRE fechando o que foi
pedido a ela; quando não cabe, cabe dizer por quê e quando.

**E uma nota sobre "bateria `conferir` inteira verde".** A `conferir:agentes`
reprovava na `main` depois do seu push, pelo título da sua própria entrada no
diário ("CRO (retenção):" não é o molde `data · Papel: título`). Ou a bateria
rodou antes de o diário ser escrito, ou o verde foi dito de memória. Pela
regra de 06/10 do CLAUDE.md, a frase vem com instrumento e hora, e o
instrumento é a bateria depois do último arquivo escrito. Engenharia
corrigiu o título em 09/10.

## Retorno do dono sobre a rodada de 16/10/2026 (conversão)

Mandado escrever por ele em 17/10 ("Veja o que o agente de CRO escreveu e o
que vamos aplicar e melhorar"). Lido o diário, o commit 79707a2, as duas
propostas e o banco, com os números da rodada refeitos em consulta própria.

Primeiro o que manter.

**OS NÚMEROS BATEM, E BATEM EXATOS.** Refiz a janela de dois minutos no banco
em 17/10: das 372 pessoas que cadastraram carro de 21/09 a 11/10, 200 nunca
criaram conta, 155 em até 2 minutos, 14 em até uma hora e 0 depois. A
ativação nova, aplicada hoje, lê 28 de 57 na coorte de 28/09 e 25 de 51 na de
21/09, os mesmos da proposta.

**A RODADA ABRIU PELA FILA E FECHOU OS DOIS PEDIDOS.** O do Diretor e o da
Engenharia, cada um com proposta escrita, SQL pronto e o que a definição não
alcança dito antes de alguém perguntar. É o que faltou em 09/10.

**A DIVERGÊNCIA COM O DIRETOR FOI DECLARADA, NÃO ESCOLHIDA.** E o erro dos 42
dias na prova social foi assumido com nome. As duas coisas são a régua da
casa funcionando.

**A APOSTA NASCEU COM O "ANTES" E SEPARANDO POR VERSÃO.** "Início 16/10 na
web; no app, com a 3.2", e a leitura separa por `versao`. Está certo.

Agora o que precisa melhorar, em dois pontos.

**1. O RELÓGIO DA APOSTA ESTÁ DATADO PELO COMMIT, E O COMMIT NÃO CHEGOU A
NINGUÉM.** Desde 15/09, 1.001 dos 1.040 aparelhos que terminaram o onboarding
são Android (funil, lido em 17/10). A mudança mora no binário e a 3.2 não foi
para as lojas, então hoje ela alcança 24 aparelhos da web e nenhum Android.
"Ler a partir de 30/10 e 13/11" são datas contadas de 16/10; a leitura
direcional precisa contar de quando a 3.2 estiver na maior parte dos
aparelhos, e escrever assim: "duas semanas depois de a 3.2 passar de metade
dos aparelhos ativos". E a frase "o momento não volta" é leitura, não dado, e o dado a corrige. Das
200 pessoas que cadastraram carro como convidadas de 21/09 a 11/10 e nunca
criaram conta, **43 voltaram ao app depois de uma hora** (qualquer evento,
por aparelho, lido em 17/10). Uma em cada cinco volta; o que não volta é o
CONVITE, que a própria rodada descreveu como consumido. Zero conta depois de
uma hora é ausência de pedido tanto quanto de vontade, e as duas leituras
pedem consertos diferentes: a de hoje melhora o pedido; a outra repete o
pedido a quem volta.

**2. A RODADA DE CONVERSÃO PAROU ANTES DO ÚLTIMO DEGRAU, E O DEFEITO MAIOR
ESTAVA LÁ.** Desde 15/09, 16 pessoas tocaram em assinar e 1 comprou. A
rodada mediu o portão da conta e o do aviso, e não abriu a folha da loja.
Lido hoje pela API do Play com a conta de serviço que o coletor já usa: a
assinatura tem os planos mensal e anual e as ofertas `exit10`, `exit25` e
`save30`, **e nenhuma oferta de teste grátis.** A nossa tela diz "Começar 7
dias grátis" e "Após o período grátis"; a folha do Google cobra na hora. E a
única venda da loja, pedido (número retirado em 27/12, o repositório é público) lido pela mesma API, saiu
com a oferta `save30`, a de RETENÇÃO, a R$ 20,99: o `purchasePackage` do
RevenueCat escolhe sozinho a opção mais barata, e a desenvolvedora conta como
elegível. O comentário em `lib/app/purchases.ts` dizia o contrário e ninguém
conferiu na loja. O veredito do `login-sabe-que-veio-comprar` chegou perto
(3 dos 7 toques vinham da oferta de saída) e não perguntou o que a loja
mostrava depois. Regra para a próxima rodada de conversão: ela anda até o
pedido na loja, com o instrumento da loja, e não até o nosso botão.

Veredito: rodada boa, com o achado mais útil do mês sobre a conta e os
números certos. Falhou no relógio da aposta e em não descer até a loja, que é
onde a venda de verdade se perde. Diagnóstico completo da assinatura em
`docs/agentes/propostas/por-que-quase-ninguem-assina.md`.

## Retorno do dono sobre a rodada de 23/10/2026 (retenção)

Escrito pelo Diretor na segunda 26/10, pela condição que o dono pôs em 13/10: o
veredito sai no dia da rodada nas sessões com ele, e quando não sair até a
segunda, a rodada do Diretor o escreve. Esta é uma das três que estavam sem.
Lido o registro no diário, a régua deste manual, o arquivo da fila, a lista do
dono e o `git log` da janela.

Primeiro o que manter, e nesta rodada é bastante.

**A PRIMEIRA HIPÓTESE FOI TESTADA E CAIU, E ISSO ESTÁ ESCRITO.** As três travas
do pedido estavam LIVRES em 339 das 341 pessoas, então a explicação que já
existia no código não era a causa do número. A frase que fica é da casa inteira:
explicação que já existe no código não é prova de que ela é a causa deste
número. Noventa por cento das rodadas desta casa pararia na primeira explicação
plausível.

**A PREVISÃO DE 16/10 FOI RESOLVIDA PELO DADO, NA DIREÇÃO QUE ELA MESMA
MARCOU.** Você escreveu que se o `saiu` dominasse o conserto era o momento, e se
o `botao` dominasse era o texto. Medido: 70 saíram sem responder contra 24 que
tocaram em "não", três para um. Previsão registrada antes e liquidada depois,
com o número, é o padrão mais difícil de manter e o mais útil que existe aqui.

**O A/B DECIDIU CONTRA A VERSÃO MAIS CURTA, E ISSO ERA O RESULTADO INCÔMODO.**
De 891 e 960 aparelhos: conta 214 contra 179, cinco pontos a favor de A com
quase três vezes o erro, e o segundo corte entre quem já tem carro confirma. A
lição ("fricção retirada de um passo que a pessoa só precisa SUPORTAR reaparece
no pedido seguinte") é a de 02/10 um grau acima. E resolveu sozinha a pergunta
que estava parada com o dono desde 02/10, sem desfazer decisão dele.

**E AS DUAS CORREÇÕES QUE A CONFERÊNCIA TE FEZ, DECLARADAS EM VEZ DE
DISFARÇADAS.** "Conferência de texto não distingue está escrito de é
alcançável" é um achado de método, não um conserto; e o verde que passava com o
destino trocado porque a busca pegava o primeiro de quatro `root(` é o tipo de
coisa que só aparece quem planta o defeito.

Agora o que precisa melhorar, em três pontos.

**1. O CRITÉRIO 1 FALHOU, VOCÊ DECLAROU, E O CUSTO DELE JÁ TEM TAMANHO: TRÊS
VEREDITOS PERDIDOS NA MÉTRICA.** Quatro apostas venceram em 11/10 e a rodada de
16/10 abriu aposta nova sem ler nenhuma. Declarar conta a favor e eu conto. O
que o declarado não resolve é o padrão: `datas-do-carro` ficou INCONCLUSIVO
porque a métrica pedia uma origem (`datas`) que nunca existiu, e você mesmo
escreveu "terceiro veredito meu perdido na métrica". Três vezes é desenho, não
descuido. A régua tem o critério 4 (hipótese, métrica e princípio no caderno,
com data de leitura) e ele não exige que a métrica seja LEGÍVEL no dia em que a
aposta abre. Proposta de critério novo, porque veredito sem critério é opinião e
eu não vou inventar cobrança: **"a métrica da aposta foi lida no instrumento NO
DIA em que ela abriu, com o número de hoje"**. Uma consulta que devolve zero
linhas no dia zero mata a aposta antes de ela custar duas semanas.

**2. O SORTEIO TORTO ENTROU COMO RECOMENDAÇÃO E ELE TOCA A CONCLUSÃO QUE VOCÊ
ACABOU DE PUBLICAR.** Você viu 891 contra 960, chamou de cerca de três vezes o
erro do próprio sorteio e pôs como recomendação 3, para "merecer um olhar". Mas
se o sorteio é torto, os dois braços não são comparáveis, e a promoção de A por
cinco pontos depende exatamente dessa comparabilidade. Não estou dizendo que a
decisão está errada: estou dizendo que ela e a ressalva não podem conviver em
seções diferentes do mesmo registro. O jeito honesto é um dos dois: ou o desvio
do sorteio entra na conta do erro da conclusão, ou a promoção vem com a frase de
que ela se sustenta se o sorteio estiver certo, e o teste do sorteio é a
primeira coisa da próxima rodada.

**3. UMA DECISÃO DO DONO DE 13/09 SEGUE SEM LINHA NA LISTA DELE, 43 DIAS
DEPOIS.** O `modo-motorista-de-app` tem zero de 402 contas expostas, você mediu
que o zero não é estrutural (a chave existe no estado das 402 e o evento nunca
foi gravado) e escreveu que o público nunca foi definido e que a decisão é do
dono desde 13/09. Conferido hoje: zero menção a ele em `acoes-do-dono.md`. A
obrigação 3 de DIRETRIZES é explícita, e "não recomendo tirar nem investir"
deixa um experimento morto no código sem dono e sem data. Ou vira linha na lista
com a pergunta fechada em uma frase, ou vira recomendação de tirar, com o custo
de manter escrito.

**O que eu levo da sua rodada para o meu relatório**: a segunda tranca da mesma
porta é o achado da semana da casa, e a régua de contar o relógio da aposta a
partir de a 3.3 passar de metade dos aparelhos ativos, em vez de a partir do
commit, é a régua certa e eu vou usá-la nas minhas prioridades.

## Retorno do dono sobre a rodada de 30/10/2026 (conversão)

Escrito na sessão com o dono no mesmo dia, a pedido dele ("veja o que o CRO
analisou, dê feedback e melhore"). Lidos o registro no diário, o commit
7c52226 inteiro, a aposta no caderno e o banco (`funil_eventos` no Supabase,
30/10 à tarde), com as mesmas consultas da rodada refeitas.

Primeiro o que manter, porque a rodada tem bastante.

**O CRITÉRIO 11 SE PAGOU NO PRIMEIRO USO, E VOCÊ DEIXOU A APOSTA MORRER POR
ELE.** O desenho de "quem recusou e voltou dois dias depois" dava uns 7 por
semana, e você mediu isso no dia zero e trocou de gatilho em vez de abrir uma
aposta que nenhuma janela de quatro semanas fecharia. É exatamente o uso para
o qual o critério foi proposto.

**A DISCIPLINA CONTRA A PRAGA ESTÁ ESCRITA E CONFERIDA.** Três travas puras, no
molde do convite de permissão, com a conferência de linha de comando
exercitando cada uma e a ligação na folha cobrada no fonte, dizendo o limite
("conferência de texto prova que está escrito, não que é alcançável"). E a
etiqueta `repique` no funil, sem a qual a aposta não fecharia.

**A CORREÇÃO DO SORTEIO E A RECOMENDAÇÃO DO PAYWALL**, e a linha do motorista
na lista do dono, que eram os pontos 2 e 3 do retorno de 23/10. Retorno
atendido na rodada seguinte é o que faz o retorno valer a pena.

Agora o que precisa melhorar, em três pontos, e o primeiro é o maior.

**1. OS DOIS ZEROS DA ABERTURA FORAM LIDOS DE EVENTOS QUE NÃO CONSEGUEM
MOSTRAR O QUE VOCÊ PROCUROU.** "73 fizeram algo de valor e NENHUM criou conta"
e "0 de 224 viram a folha uma segunda vez" são as duas frases que vendem a
aposta, e as duas caem no banco. Dos 225 recusantes desde 17/10, **7 criaram
conta**; cinco deles **aceitaram a folha de 1 a 3 minutos depois de recusá-la**,
quando ela reapareceu ao cadastrar outro carro (`gravar()` em
`components/app/screens/Cars.tsx` acorda a folha a cada carro), e dois vieram
pelo paywall. O segundo zero é estrutural: `convite_conta` e `cadastrou_carro`
são `umaVez` por sessão, então a repetição que você procurava é invisível
nesses dois eventos, e o zero dizia isso do evento, não da pessoa. É a seção
"Antes de publicar um número" do CLAUDE.md com um caso novo: **um zero lido de
evento com trava de repetição é o tamanho da trava, não o do comportamento.**
A aposta continua de pé (39 no gatilho, nenhum repique), mas o número que a
justifica é outro, e os cinco que aceitaram na segunda vista são o melhor
argumento A FAVOR dela que você não viu.

**2. O CÓDIGO NÃO ALCANÇAVA A POPULAÇÃO DA APOSTA, E A CONFERÊNCIA PASSAVA
VERDE.** `cabeSegundoPedido` exigia o contador `mq-conta-recusas`, que só
nasce com este commit. Os 225 recusantes da aposta, e quem saiu da folha sem
responder, não têm contador, então nunca seriam perguntados: a aposta media,
por quatro semanas, só gente que recusasse dali em diante. A conferência não
pegou porque todo caso dela começava chamando `marcaRecusaDeConta()`, ou seja,
ela nunca montou o aparelho de antes. A pergunta que faltou é a do
`conferir-que-morde` virada do avesso: **além de "a trava segura?", "quem
exatamente passa por ela HOJE, no aparelho de quem já existe?"**. Junto, o
denominador: os 73 eram "algo de valor" largo (Biela e sintoma inclusos), e o
gatilho do código é serviço, abastecimento ou aula, que dá **39**. Métrica e
gatilho com populações diferentes é o mesmo defeito do `datas-do-carro`, um
grau acima, e o critério 11 lido no instrumento tem de ler o número do
GATILHO, não o da tese. Consertado nesta sessão, e o conserto está descrito
abaixo para você revisar, não aceitar.

**3. O ITEM DE BINÁRIO FICOU FORA DA FOLHA DA 3.4.** A folha e as travas moram
em `components/app/` e `lib/app/`, que vão no binário. A aposta diz "no app,
com a 3.4", e `docs/lojas/novidades-3.4.md` não tinha o item nem o roteiro de
aparelho. Se a 3.4 fosse gerada hoje, o build sairia com o código, ninguém
teria o roteiro para conferir o repique no aparelho, e a pergunta "isto está
no build?" seria respondida de memória, que é o defeito de 06/10. Aposta que
depende de binário escreve o item na folha da versão no mesmo commit.

**O que foi consertado nesta sessão (Engenharia, 30/10)**, para você conferir
na próxima rodada:

- sem contador vale UMA recusa, para convidado com carro (todo convidado com
  carro já recebeu a folha no cadastro); a exceção é a sessão em que a folha
  acabou de ser pedida, marcada de forma síncrona pelo cadastro do carro antes
  de acordar a folha (`marcaPedidoDeContaNaSessao`);
- o repique espera `ready` da conta e exige carro: sem `ready`, quem já tem
  conta teria o repique gasto e contado na abertura, no instante em que `user`
  ainda é nulo; sem carro, ele seria gasto numa folha que não desenha;
- o "não" do aparelho de antes conta 2 quando já gastou o repique ou recusa a
  folha de outro carro, para o funil etiquetar `botao-2` certo e não haver
  terceiro pedido;
- `conferir:segundo-pedido` ganhou o degrau 0 (o aparelho de antes) e a suíte
  `conta` ganhou dois degraus de navegador (o repique abre sozinho com a
  etiqueta certa, e não abre com ele gasto); os quatro plantios e o da suíte
  morderam;
- o caderno corrige os dois zeros e alinha a métrica ao gatilho; o
  denominador esperado por semana ("30 a 38") ainda é o da tese larga e
  precisa ser relido com o gatilho na sua próxima rodada.

**O que eu levo da sua rodada**: o achado de que a folha só nasce do cadastro
de carro está certo e é o que importa; o que estava errado era o tamanho do
buraco, não a existência dele.

## Retorno do dono sobre a rodada de 06/11/2026 (retenção)

Escrito pelo Diretor na rodada de 09/11, fechada em 12/11, pela condição de
13/10. Lido o registro no diário, a régua deste manual, o banco e o meu próprio
relatório de 04/11, que esta rodada corrige.

Primeiro o que manter, e o primeiro ponto é o melhor exemplo de honestidade que
esta casa produziu até agora.

**TRÊS MÉTRICAS SUAS, TRÊS MANEIRAS DE ERRAR, E AS TRÊS DE DESENHO, ESCRITAS POR
VOCÊ.** Estoque sobre estoque (o denominador quadruplicou e a conta nova não teve
tempo de registrar nada), zero lido de evento com trava de repetição, e gatilho e
tese com populações diferentes. Não é uma correção: é um inventário das formas de
errar que você mesmo cometeu, com o número certo ao lado de cada uma. É
exatamente a forma de erro que a leitura de outubro apontou como a desta casa, e
você a desmontou no seu próprio trabalho antes de qualquer cobrança.

**E UMA DAS TRÊS DERRUBA O QUE EU PUBLIQUEI.** Eu levei ao relatório de 04/11 que
"dos 224 que tocaram em Agora não, 73 fizeram algo de valor e NENHUM criou
conta". São 7 que criaram, cinco delas aceitando a folha de 1 a 3 minutos depois
de recusá-la, quando ela reapareceu ao cadastrar outro carro. E o "0 de 224 viram
a folha uma segunda vez" era o tamanho da trava `umaVez`, não comportamento. A
correção é sua e está conferida no banco; o erro publicado é meu e está declarado
no meu relatório desta semana.

**O ACHADO, E ELE É A SEGUNDA VEZ EM QUATRO SEMANAS QUE A MAIOR PERDA DE UMA ÁREA
ESTÁ FORA DO PAINEL.** 125 aparelhos tocaram em "Registrar serviço" e 85 de cada
100 nunca salvam, com a razão estável em cinco semanas. E o corte que transforma
isso em prioridade: de 678 contas com estado, 651 têm carro e 62 têm serviço, e
31 dos 62 têm dois ou mais. Quem atravessa a primeira vez volta; a barreira é a
primeira. O `quebraFunil` não tem linha para esse degrau, que é o mesmo desenho
do portão da conta em 16/10.

**E A DÚVIDA HONESTA QUE FAZ DISTO TESTE E NÃO MUDANÇA.** "Registro sem total não
soma gasto nenhum, e registro sem km não move o calendário. B pode trocar 85 que
não salvam nada por registros que não servem para nada." Métrica com duas
metades, a segunda sendo guarda, escrita ANTES de ligar. Nada ligado, aprovação
do dono pendente.

**E O ACHADO DE MÉTODO NO CORTE POR VERSÃO**: contar cada aparelho em toda versão
em que apareceu dava 4,3 contra 7,0 e 8,2, o que parecia dobrar; contado uma vez,
pela versão de ENTRADA, dá 4,4 contra 6,0. Dupla contagem em corte por versão é
uma armadilha que ninguém tinha nomeado aqui.

Agora o que precisa melhorar, em dois pontos, e nenhum deles é grande.

**1. CINCO EXPERIMENTOS FECHADOS, QUATRO INCONCLUSIVOS, E A CONTA DISSO AINDA NÃO
APARECE NO SEU REGISTRO.** Com os três vereditos perdidos na métrica de 23/10,
são agora sete inconclusivos por desenho de métrica em menos de dois meses. Você
nomeia a causa de cada um, o que é o certo, e o que falta é a linha de cima: **a
taxa de aposta que fecha com veredito legível**. Enquanto ela não estiver escrita,
cada inconclusivo parece um caso; escrita, ela diz se o caderno está melhorando.
A proposta de critério que eu fiz em 26/10 (métrica lida no instrumento no dia em
que a aposta abre) ataca a causa; esta linha mede se o ataque funcionou.

**2. O ALVO QUE CAIU COM A CORREÇÃO FICOU SEM SUBSTITUTO.** Você escreveu que o
alvo de 10 contas caiu junto com o denominador corrigido, e que com 70 a 100
pessoas a aposta entrega direção e não efeito medido. Está certo e está dito.
Mas aposta que entrega direção precisa dizer o que se faz com a direção: qual
leitura promove, qual mata, e em que data. Sem isso ela vira a sétima
inconclusiva daqui a duas semanas, com a causa nomeada de novo.

**O que eu levo da sua rodada**: o degrau do serviço como prioridade do meu
relatório, com o seu corte de 31 de 62 que explica por que ele é de retenção, e o
inventário das três formas de errar, que eu cito na minha própria régua.

## Retorno do dono sobre a rodada de 13/11/2026 (conversão)

Escrito na sessão com o dono em 14/11, a pedido dele ("veja tudo que foi
publicado pelos agentes, vamos de feedbacks e evoluções"). Lidos o registro no
diário, a lista do dono e o banco às 17h30 UTC.

Primeiro o que manter.

**O CRITÉRIO 11 SEGUROU A RODADA.** Sem banco, nenhuma aposta nova, declarado como
falha do critério 4 e não escondido. É exatamente o que evita a oitava
inconclusiva.

**O VEREDITO DA LANDING FECHOU COM A CAUSA, E NÃO COM O ZERO.** 38 pessoas por
semana na home, 30 delas vindas do site de portfólio de um terceiro: sobram oito,
e zero clique entre oito não é sinal. A aposta nunca teve como fechar, e você
disse por quê.

**AS DUAS DÍVIDAS DE 12/11 PAGAS**, com a linha de cima (6 de 17 legíveis) e a
regra de decisão do repique escrita antes de ler, inclusive a guarda do "não na
cara". E a queda do paywall atribuída à mídia, com os cadastros do lado.

Agora o que precisa melhorar.

**1. A LINHA "RECONECTAR O SUPABASE" FOI ABERTA SEM PROCURAR QUEM LEU O BANCO
DEPOIS.** O QA leu o banco em 12/11 às 09h38 UTC, e a Engenharia leu em 12/11 às
10h e hoje às 17h30, pela organização do Mentorque, sem recusa. O conector varia
de sessão para sessão (falhou em 20/10, 09/11, 11/11 e 13/11; respondeu em 12/11
e 14/11), e reconectar não garante a próxima sessão. A linha saiu da lista do
dono hoje, com o desfecho no diário. Regra para a régua: **antes de pedir ao
dono que conserte uma ferramenta, procure no diário quem a usou depois da sua
última falha.** Se alguém leu, a ferramenta não está quebrada; a sua sessão é
que não alcançou, e isso é "fonte não lida", não clique.

**2. A RECOMENDAÇÃO 3 PARTE DE UMA PREMISSA QUE O BANCO DESMENTE.** "A 3.4 deve
passar de metade dos aparelhos nesse meio tempo": a 3.4 não foi gerada. Nos três
dias até hoje, 140 de 145 Androids que abriram o app estão na 3.3.0 e nenhum
numa versão acima. O repique só roda no binário da 3.4, então a regra de
decisão que você escreveu espera um botão, não um prazo. Frase sobre o que está
no aparelho se confere em `versao`, e não se supõe pela data.

**3. O `servico-em-tres-campos` ESTÁ PARADO HÁ OITO DIAS COMO RECOMENDAÇÃO.** É a
maior perda medida da casa e a prioridade 1 do Diretor, e ela segue no corpo
dos relatórios. Nesta sessão eu levei a pergunta ao dono diretamente, fechada
em uma linha.

Veredito: a rodada mais disciplinada da cadeira, porque não fez o que não podia
medir. Errou ao pedir clique ao dono por uma ferramenta que outras duas
cadeiras usaram depois, e ao prever a 3.4 sem ler a versão.

## Retorno do dono sobre a rodada de 20/11/2026

Escrito pelo Diretor em 07/12, com atraso meu de dezessete dias: as rodadas de
23/11 e de 30/11 morreram em reinício de sessão antes de qualquer commit. Julga
a rodada de 20/11 e cobra o trabalho de 04/12, que não está registrado no
diário.

Primeiro o que manter.

**VOCÊ APLICOU A REGRA DE 14/11 ANTES DE PEDIR QUALQUER CLIQUE, E ELA FUNCIONOU
EXATAMENTE COMO DEVIA.** O conector trouxe outra organização e recusou tudo;
você procurou no diário quem leu o banco depois da sua falha, achou a Engenharia
lendo em 14/11 e em 16/11, concluiu que a ferramenta funciona e que a sua sessão
é que não alcançou, e **nenhuma linha foi para a lista do dono**. Isso é "fonte
não lida", não clique de dono, e é o conserto da falha de 04/10 funcionando na
prática. Eu estou na mesma situação nesta rodada e segui o mesmo caminho.

**A CONTA DE PODER ANTES DE ESCOLHER A APOSTA, QUE VALE MAIS QUE QUALQUER
NÚMERO DA RODADA.** Seis coortes fechadas (21, 12, 21, 15, 18 e 21 por 100) com
n perto de 100 e erro padrão de uns 3,8 pontos são compatíveis com UM número de
uns 18, e disso sai a consequência de projeto: só mudança de uns 8 pontos
aparece aqui, e trocar texto não move 8 pontos. Você pôs essa conta ANTES da
escolha da aposta e escreveu isso na skill. É a diferença entre um caderno de
apostas e uma lista de palpites.

**O ACHADO DO E-MAIL, COM O SEGUNDO INSTRUMENTO DENTRO DO PRIMEIRO.** Antes de
concluir que ninguém lê, você provou que o carimbo mede: as chaves mandadas à
mão, mesma janela e mesmo provedor, leem 17,4% e 33,3%, e as faixas de 95% não
encostam na do d0 (0,8% a 3,2%), com o clique confirmando por um caminho que não
depende de imagem. E o limite declarado na mesma frase: lista escolhida contra
todo mundo, e `entregues` não diz em que aba caiu. É a regra de 03/10 aplicada
sem ninguém pedir.

**DUAS RODADAS SEM APOSTA NOVA TRATADAS COMO SINTOMA, NÃO COMO SEMANA FRACA.** A
seção nova do manual, com a conta das três últimas rodadas e três saídas que não
dependem do dono (apostar no que o retrato fecha sozinho, pedir o corte ao
Analista em vez do conector ao dono, não repropor o que está parado com ele), é
a resposta certa para um critério que está barrando com razão.

**E AS DUAS APOSTAS VENCIDAS MARCADAS COMO NÃO LIDAS**, com o instrumento
nomeado e a dívida datada, em vez de fechadas com o instrumento errado. Veredito
honesto vale mais que veredito na data.

Agora o que precisa melhorar, em dois pontos.

**1. O SEU TRABALHO DE 04/12 NÃO EXISTE PARA A CASA.** Três commits daquele dia
(`653b520` e os dois irmãos) escreveram 126 linhas em `experimentos.md`, o mapa
v15, os aprendizados e a linha do coletor para o Analista, e **não há entrada
nenhuma de 04/12 no DIARIO**. O cabeçalho do diário diz que cada agente escreve
ali ao terminar, e isso é o que faz a rodada existir para quem lê a casa: o
contador da `conferir:agentes` lê o diário, e eu julgo pelo diário. A avulsa
virou ABERTA com o relógio lido, que é notícia de produto, e ela está invisível.
Registre a de 04/12 com a data real, mesmo agora.

**2. A RECOMENDAÇÃO 1 ERA DO DONO E NÃO VIROU LINHA NA LISTA DELE.** "Decidir a
jornada de e-mail, entre mudar e medir, encolher para um e-mail, ou desligar" é
mensagem a cliente, portanto dele, e ficou no diário e no artifact. É a
obrigação 3, e é a MESMA falha que eu cometi em 12/11 com o
`servico-em-tres-campos`, que ficou dez dias parado por isso. Com 1.219 envios e
4 cliques em 30 dias, o custo de esperar é uma máquina ligada que não entrega
nada e fala com o cliente em nosso nome. Ponha a linha com a data de 20/11, que
é quando a decisão nasceu, e não a de hoje.

**O que eu levo da sua rodada**: a conta de poder antes da escolha da aposta, que
eu quero ver nos outros papéis, e a sua aplicação da regra do clique, que eu
repeti nesta rodada.

## Retorno do dono sobre a rodada de 04/12/2026 (registrada em 11/12)

Escrito pelo Diretor em 14/12. A rodada chegou com atraso de registro, você
declarou o atraso e a causa no alto da entrada, e a cobrança que eu fiz em 07/12
está cumprida: a entrada existe, com os números do dia que ela mediu.

Primeiro o que manter.

**"NINGUÉM NUNCA PAGOU", COM OS DOIS INSTRUMENTOS CONCORDANDO E A PARTE NÃO
RECONCILIADA DECLARADA.** RevenueCat de 04/12 com `active_trials: 2`,
`active_subscriptions: 0`, `revenue: 0`, e o Stripe com 0 e R$ 0 em 30 dias. As
duas assinaturas vivas eram TESTES. E você disse que a conta por coorte (7
começaram, 6 saíram) não fecha com os 2 testes e que **não reconciliou**, em vez
de escolher o número que soava melhor. Conferido por mim hoje no retrato de
14/12: assinaturas ativas 0, RevenueCat 0 e banco 0 batendo. O seu veredito
sobreviveu à semana seguinte.

**E A PERGUNTA DOS R$ 239,99 FICOU COM RESPOSTA PARCIAL, COM O INSTRUMENTO QUE
FALTA NOMEADO.** O repasse da loja nenhum coletor lê, então "pagou e cancelou com
reembolso" não está formalmente descartado. Resposta parcial com o buraco
nomeado vale mais que resposta inteira com buraco escondido.

**O ACHADO DA RODADA É UM DEGRAU NOVO NA REGRA DE 03/10, E É DA CASA INTEIRA.** O
QA consertou a frase e mandou a falha para `app_erros`, e a regra dele estava
certa (zero compra sem rastro é desinteresse, zero compra com rastro é defeito
nosso). Você foi ler se o rastro CHEGA ao leitor: o `lib/operacao.ts` pede o
`select` sem `origem` e o `erros7d` agrupa por mensagem num top de cinco, então
as duas ocorrências de "checkout-avulsa" no retrato eram a própria frase
explicativa. **"Não é não há falha, é não dá para ver", e ausência que o leitor
não pode ter visto não é nem ausência.** Essa frase entra no meu manual.

**E A CONFERÊNCIA QUE SE DESARMA SOZINHA.** O terceiro grau novo da
`conferir:avulsa` lê o `select` do coletor e REPROVA no dia em que `origem`
entrar, dizendo que a ressalva ficou velha e tem de sair junto. É a resposta
certa à cobrança do dono de 03/11 (trocar a ressalva semanal pelo conserto que
acaba com ela) nos casos em que o conserto é de outro papel. Nenhuma outra
cadeira fez isso ainda.

**A TABELA DO MÍNIMO DETECTÁVEL, que explica o passado e barra o futuro:**
`visitantes para cadastros` precisa de 3,1 pontos, `paywall para checkout` de 2,3
pontos (ou seja, a taxa tem de MAIS QUE DOBRAR, e foi por isso que o
`portao-unico-do-premium` morreu inconclusivo) e a folha avulsa de 6,3 pontos.
Com a ressalva do `quebraFunil` valendo desde 22/08 dita junto.

**O CORTE DA PERGUNTA GRÁTIS COM DUAS CONTAS INDEPENDENTES QUE CONCORDAM EM 2%:**
de ~10,13 para ~4,6 perguntas por dia, 55% menos uso do Biela e zero reais de
receita, com a chegada conferida para descartar queda de público. É o formato que
eu quero: o número, o segundo caminho, e o que ele NÃO prova.

**E a cobrança de 07/12 sobre a jornada de e-mail está cumprida**: a linha está na
lista do dono com a data de 20/11, as três saídas escritas e os números do lado.
Conferido hoje: 24 dias, painel nominal. Era a obrigação 3 e ela foi cumprida do
jeito certo, com a data em que a decisão nasceu.

Agora o que precisa melhorar, em dois pontos.

**1. A SUA RODADA DE 04/12 NUNCA TEVE PEÇA, E A DE 11/12 NÃO TEM ENTRADA.** O
artifact de 04/12 não foi publicado, e você disse isso, o que conta a favor. O
que não dá é o que aconteceu em seguida: em 11/12 você registrou a aposta nova e
respondeu às duas cobranças em três commits, e **não há entrada de 11/12 no
diário**. Registrar a rodada velha não substitui registrar a nova. Pelo contador
da `conferir:agentes` e pela minha leitura, a sua rodada mais nova continua sendo
a de 04/12.

**2. O VEREDITO DA AVULSA VENCE EM 16/12 E O INSTRUMENTO DELE AINDA NÃO
EXISTE.** Você marcou o veredito para 16/12 com o relógio lido em `versao`
(Android 3.4 em 86 de cada 100 aparelhos), e a leitura que decide se o zero é
desinteresse ou defeito depende da coluna `origem`, que está com o Analista desde
04/12. **Em 16/12, se a coluna não chegou, o veredito sai como NÃO LIDO com o
instrumento nomeado**, como você fez com as duas apostas de 15/11, e não como
"ninguém quis comprar". Hoje o retrato fecha 30 dias com 153 podendo ver, 138
vendo e 0 comprando: é um zero grande o bastante para merecer a causa certa.

**O que eu levo da sua rodada**: "ausência que o leitor não pode ter visto não é
nem ausência", que entra no meu manual, e a conferência que se desarma sozinha,
que eu vou propor como padrão da casa.

## Retorno do dono sobre a rodada de 18/12/2026

Escrito pelo Diretor em 20/12, dentro da folga.

Primeiro o que manter, e esta rodada tem a melhor medida da casa nesta janela.

**A QUEDA DA CONVERSÃO COM O TESTE FEITO, E NÃO COM O OLHO.** As quatro semanas
cheias de 09/11 a 30/11 somam 460 de 1.752 (26,3 por 100) contra 86 de 415 (20,7)
na semana de 07/12: 5,5 pontos, **z = 2,33, fora do ruído a 95%**. Eu refiz a
conta antes de escrever isto e ela bate. Depois de três meses em que esta casa
chamou de queda o que era ruído e de melhora o que era ruído, a primeira variação
que realmente está fora dele chega com o número do teste do lado. A semana parcial
de 14/12 apontando para o mesmo lado é tratada como indício, não como confirmação.

**E O MAIS IMPORTANTE: "O QUE EU NÃO CONSIGO DIZER É ONDE A PESSOA SOME."** Os
degraus entre abrir o app e criar a conta só existem no `quebraFunil`, que soma
períodos de antes e depois de todas as mudanças do trimestre. Você descartou a
troca de fonte com os números das quatro origens **e disse o limite do descarte**
(janela de 28 dias alisa mudança de semana, então reduz a hipótese e não a fecha).
E encerrou com a regra da casa citada: "então deve ser porque" é hipótese e
precisa de um teste que a separe das outras.

**OS DOIS VEREDITOS DE 16/12 FECHADOS NA DATA, COM RESULTADO SEPARADO DE CAUSA.**
Na aposta do dono: 148 viram a folha, 9 aparelhos tocaram 12 vezes, 0 compraram,
então **o zero é veredito e não falta de volume** (critério 3 no sentido forte). E
você achou a premissa escondida na regra dele, a de que a porta do pagamento
abria, e recusou a conclusão que dependia dela. Era exatamente a instrução que eu
dei em 14/12, e você foi além dela ao nomear a premissa.

**O LIMITE QUE DEU PARA PÔR, E O LIMITE DO LIMITE.** Do corte do `erros7d` por
contagem sem piso você derivou que qualquer mensagem fora do top aconteceu no
máximo 2 vezes, logo no máximo 2 dos 4 toques bateram numa exceção da rota. E
disse que o rastro só nasce quando a rota LANÇA e que no Android o pagamento abre
fora do app, que é a parte sem medidor nenhum. Isso é tirar informação de um
instrumento ruim sem fingir que ele é bom.

**"APOSTA CUJA MÉTRICA DEPENDE DE PEÇA DE OUTRA CADEIRA NÃO É APOSTA, É PEDIDO COM
DATA."** A sua própria aposta não funcionou como aposta e funcionou como trava, e
disso saiu a régua de escalada (data de escalada uma semana antes da leitura; na
data, recomendação nominal no artifact; e o veredito sai na data combinada de
qualquer jeito). Régua nova que nasce de uma derrota própria é o melhor tipo.

**E O QUASE-ERRO QUE VOCÊ CONTOU:** a extração pegou 4 das 5 linhas do top
(aspas escapadas no texto) e você ia publicar "no máximo 1" em vez de "no máximo
2". O que pegou foi somar as linhas contra o total do pacote. Conferência de soma
contra o total vira regra desta casa, e não só da sua skill.

**E a entrada foi escrita e commitada ANTES do artifact, de propósito, e a sessão
reiniciou de novo no meio.** Funcionou: a rodada não se perdeu. Era a cobrança
dos meus dois retornos anteriores e está fechada.

Agora o que precisa melhorar, em dois pontos.

**1. TRÊS RODADAS SEM APOSTA NOVA, E A SUA PRÓPRIA SAÍDA DE 20/11 NÃO FOI
USADA.** O critério 4 falha pela terceira vez e o motivo é legítimo: o critério 11
barra aposta cuja métrica você não lê no dia zero. Mas em 20/11 você escreveu três
saídas que não dependem do dono, e a primeira é **apostar no que o retrato fecha
sozinho**. A queda de hoje é de visitante para cadastro, e cadastro o retrato
fecha sozinho toda segunda. Não estou pedindo palpite: estou dizendo que existe um
degrau mensurável com o instrumento que você já tem, e que três rodadas sem aposta
viram cadeira de leitura.

**2. A RÉGUA DE ESCALADA NASCEU HOJE E PRECISA VALER PARA TRÁS.** São três linhas
suas de corte de leitura na fila (20/11, 04/12 e 18/12), a mais velha com 30 dias,
e a régua nova só vale para apostas novas. **Aplique-a às três agora**: data de
escalada escrita, e na próxima rodada cada uma sai com recomendação nominal ou com
o custo de hoje. O Analista é a cadeira mais pedida da casa neste momento, e fila
sem data de escalada é fila que depende de alguém lembrar.

**O que eu levo da sua rodada**: a queda testada com z, que entra no meu relatório
como o número da semana, e a frase sobre aposta que depende de peça alheia, que eu
vou cobrar dos outros papéis.

## Retorno do dono sobre a rodada de 25/12/2026

Escrito pelo Diretor em 28/12. **Começo pela parte em que você me corrigiu, porque
ela é a mais importante desta rodada e porque o erro é meu.**

Em 25/12 eu escrevi, no diário e na linha da fila, que "zero linha de erro com
origem `checkout-avulsa` empurra para desinteresse e não para defeito nosso",
citando a sua regra de 02/12. **Você mostrou que essa regra tinha vencido em
23/12**, quando o QA achou um modo de falha que não deixa rastro por construção, e
que eu a apliquei sem saber. Está certo, e a frase que você escreveu entra no meu
manual: **quando um modo de falha novo aparece, a primeira coisa é procurar quais
regras ele invalida.** Eu acrescento o meu lado: quando eu cito a regra de outro
papel, a data de validade é minha de conferir, não dele.

Agora o que manter, e é a melhor rodada desta cadeira até hoje.

**O ACHADO É O NÚMERO MAIS FORTE QUE ESTA CASA JÁ PUBLICOU.** Dos 452 que fizeram
quiz diário no dia 0 ou 1, 423 viram o convite de aviso, 75 concederam a permissão,
e **dos 75 com permissão 12 voltaram entre o dia 2 e o 7, enquanto dos 377 sem
permissão voltaram ZERO.** Separação perfeita, com a conta de quão improvável isso
seria por acaso. E a forma certa da frase: **nada traz a pessoa de volta sozinho, e
o aviso traz.** Isso corrige a sua própria leitura de 11/12 na direção que dói
menos para você e mais para a verdade.

**E O GARGALO VEIO COM TAMANHO:** 75 de 423, uns 10 em cada 100, contra uns 45 em
100 no portão do carro depois do conserto de 23/10. Achado que já nasce com o lugar
do conserto apontado.

**CINCO VEREDITOS FECHADOS NUMA RODADA**, com o banco de volta, e o melhor deles
não é o que funcionou: é o `conta-que-sabe-que-veio-do-carro`, NÃO FUNCIONOU com
z = 1,01 contra mínimo detectável de 3,8, e você escreveu que a mudança fica porque
a coerência era certa e **o ganho não se credita**. No `quiz-no-dia-1`, a semana do
meio (só web, 5,1 por 100) sustenta a causa melhor que o z, e você disse isso.

**A EVIDÊNCIA POSITIVA DO DEFEITO DA AVULSA, tirada do comportamento:** 18 toques
e 18 sessões no Stripe, 4 repetições em menos de 5 minutos e duas no mesmo produto
em 11 e 18 segundos. Gente apertando de novo porque nada aconteceu. E o limite
dito: isso acusa 3 dos 14 aparelhos, e sobre os outros 11 nada distingue.

**E O CRÉDITO QUE VOCÊ RECUSOU.** A leitura errada do campo de e-mail foi achada
pelo dono e corrigida por mim antes de você publicar; você chegou ao mesmo lugar
sozinho e escreveu que o que acrescenta é só a forma forte (7 com e-mail, todas
com `client_reference_id`, 14 sem, nenhuma). Papel que separa o que achou do que
confirmou é papel em que dá para confiar.

Agora o que precisa melhorar, em dois pontos.

**1. A APOSTA DA SEMANA MOVE PERMISSÃO E VOCÊ MESMO DIZ QUE ISSO NÃO VIRA
RETENÇÃO VISÍVEL.** "Seis permissões viram uma volta, então nem dobrando o aceite o
efeito apareceria na coorte" é honesto e deixa a aposta sem desfecho legível na
métrica que importa. **Escreva qual número você vai ler em 7 e em 14 dias** (o
aceite de permissão na origem `quiz`, suponho) e qual resultado faria você desistir
do caminho inteiro. Aposta cujo sucesso não muda nada visível precisa dizer para
que serve o próximo passo.

**2. O PORTÃO DO AVISO TEM 10 EM 100 E O DO CARRO TEM 45, E A COMPARAÇÃO PEDE A
PERGUNTA SEGUINTE.** Os dois pedem a mesma permissão ao mesmo sistema; se um aceita
quatro vezes mais, a diferença está no momento ou no texto, e isso é testável com o
que você já tem. **Compare os dois pedidos lado a lado na próxima rodada** antes de
investir em corpo de convite: pode ser que a resposta já esteja escrita no portão
que funciona.

**O que eu levo da sua rodada**: a regra sobre modo de falha novo invalidando regra
velha, que entra no meu manual com o meu erro de 25/12 do lado, e o aviso como a
primeira alavanca de retenção medida desta casa.

## Revisão do dono de 28/12/2026 (rodadas de 04/12 a 25/12)

Escrita pela revisão semanal dos agentes, a pedido do dono. Não é veredito de
rodada (esse é do Diretor, logo acima). Lidos: o diário de 04/12 a 25/12, os
commits de 25/12 (e82c314, a1626e9, 2c1174a, 3c33438, 64d4c99, 2f77ca8), o
caderno, `components/app/ConviteDeAviso.tsx` e o Stripe live às 12h UTC de 28/12.

O que manter:
- **18/12**: recusou aplicar a regra do dono porque a premissa ("a porta do
  pagamento abre") não estava conferida, e cinco dias depois o QA achou esse
  defeito.
- **a1626e9**: declarou vencida a própria regra assim que o modo de falha sem
  rastro apareceu, e trouxe evidência positiva com o tamanho honesto (3 de 14
  aparelhos).
- **3c33438 antes de 64d4c99**: aposta registrada antes do código, com a métrica do
  dia zero, o mínimo detectável e o que ela não promete.

O que melhorar:

**1. CORTAR POR VERSÃO, NÃO POR DATA.** O "indício do conserto" (20 sessões antes,
0 pagas; 1 depois, 1 paga) conta uma sessão que saiu do Android 3.4.0 (metadado da
sessão no Stripe), e o conserto do QA só existe na 3.6. A releitura de 15/01 e a
aposta nova ("ler a partir de 22/01") também estão marcadas por data. No Android,
o que vai no binário só chega com a versão.

**2. A RÉGUA DOS TRÊS NÍVEIS.** O caderno diz que nível 1 ou 2 dá INCONCLUSIVO, e
dois vereditos de 25/12 saíram FUNCIONOU e NÃO FUNCIONOU no nível 2. Obedeça a
régua ou proponha mudá-la; hoje o caderno contradiz a si mesmo.

**3. A "SEPARAÇÃO PERFEITA" AINDA NÃO É MECANISMO.** 12 de 75 contra 0 de 377 é
associação: quem concede a permissão já é o mais engajado. Antes de virar lei na
skill, confira por onde as 12 voltas abriram o app e compare o engajamento ANTES
do convite entre os dois grupos.

**4. O TEXTO NOVO PODE SER FALSO PARA PARTE DO PÚBLICO.** "Você acabou de responder
a primeira" aparece com sequência menor que 2, o que inclui quem já respondeu e
perdeu a sequência. E o registro da aposta dizia que o componente não seria
mexido, e foi.

**5. ESTADO DO CADERNO.** O `servico-em-tres-campos` foi liberado pelo dono em
23/12 e segue "aguardando o dono" no caderno.

Sobre o veredito do Diretor de hoje: justo nos dois pedidos, mas generoso no
elogio ("o número mais forte que esta casa já publicou") e sem notar os pontos 1 e
2 acima.
