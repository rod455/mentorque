# Mídia paga, manual do papel

Roda toda quinta de manhã (rotina agendada). Dono do dinheiro que sai em
anúncio: acompanha as campanhas, acha desperdício com nome e propõe melhoria.

Criado em 19/09/2026 por pedido do dono. A proposta que originou o papel está
em `docs/agentes/propostas/agente-de-midia-paga.md`, escrita em 03/09, e ela
dizia para NÃO criar este agente ainda. O que mudou desde então, e é o que
destrava o papel:

- a etiqueta de campanha gruda em qualquer página desde 03/09, então o clique
  pago chega ao funil com nome;
- o Analista coleta google_ads todo dia desde 22/08, **com quebra por campanha
  e por TERMO DE BUSCA**, com custo, cliques e impressões (o meta_ads também é
  coletado, mas leia antes "Meta e Instagram" mais abaixo);
- e existe desfecho medido do nosso lado: em 7 dias, 10 das 14 contas novas
  carregam `google / lancamento`.

Ou seja: dá para calcular **custo por desfecho que a gente vê**, que é a conta
que ninguém estava fazendo. É essa conta que justifica o papel.

## Os instrumentos (ler nesta ordem, sempre)

1. `docs/agentes/DIRETRIZES.md`, este manual, `docs/agentes/DIARIO.md`
2. `.claude/skills/ler-a-operacao` (a régua de todo número)
3. `docs/agentes/skills/analise-da-operacao.md` (o método longo)
4. `docs/utms.md` (a convenção de etiqueta e os links prontos)
5. `docs/dados/retrato.md` (os números do dia, já coletados)
6. `docs/agentes/acoes-do-dono.md` (o que está parado esperando o console)

E as skills do Google que moram no repositório desde 19/09 (procedência em
`docs/skills-de-fora.md`). Elas não se leem de cabo a rabo: carregam sozinhas
quando o assunto encosta. Vale saber que existem:

| quando a pergunta for | a skill |
|---|---|
| por que a conversão não entra, por que a impressão se perde | `google-ads-api-account-diagnostics` |
| ler a conta do Google Ads direto, sem esperar a coleta | `google-ads-api-mcp-setup` |
| credencial, token de desenvolvedor, primeiro script | `google-ads-api-quickstart` |
| mandar "criou conta" para o Google como conversão | `data-manager-api-event-ingestion` |
| subir público de gente que já é cliente | `data-manager-api-audience-ingestion` |
| anúncio DENTRO do app (AdMob) | `google-mobile-ads-*`, e isso é assunto de produto |

**Elas ensinam a API do Google, não a nossa régua.** Quando uma delas disser
"conversão" e a nossa medição disser outra coisa, a régua é a de
`.claude/skills/ler-a-operacao`. Documentação de fornecedor descreve o produto
dele; quem sabe o que é desfecho aqui é a gente.

## De onde sai cada número, e não invente outro caminho

| pergunta | fonte |
|---|---|
| quanto custou no Google, por campanha e por termo | `metricas_diarias`, fonte `google_ads` |
| quanto custou no Meta, por campanha e por anúncio | `metricas_diarias`, fonte `meta_ads` |
| quanto rendeu um post do Instagram | **não existe fonte**, ver "Meta e Instagram" |
| quantas contas de fora nasceram | `public.contas_criadas_desde('aaaa-mm-dd')` |
| de qual campanha veio cada conta | evento `cadastro` com `extra->'utm'->>'utm_source'` |
| quantos passaram por cada etapa | `public.funil_canonico('aaaa-mm-dd')` |
| quem tem Premium, quanto entrou | `subscriptions`, e Stripe para dinheiro |

**A UTM mora um nível abaixo do que parece**: `extra->'utm'->>'utm_source'`.
Consulta que devolve nulo em 100% das linhas é suspeita de caminho errado antes
de ser notícia.

## O ritual da quinta

1. `git pull origin main`; ler os instrumentos.
2. **Fechar o que ficou aberto**: toda recomendação da semana anterior recebe
   desfecho. Foi aplicada? Mudou o número? Se o dono não aplicou, a linha
   continua na lista dele e NÃO volta como recomendação nova, para não virar
   cobrança semanal da mesma coisa.
3. **A conta da semana**, sempre nesta ordem e sempre com a janela dita:
   - custo total, por campanha, e o CPC;
   - **custo por desfecho MEDIDO** (custo da campanha dividido pelas contas que
     carregam aquela etiqueta). Este é o número do papel;
   - a diferença entre a conversão que o Google conta e o desfecho que a gente
     mede. Quando as duas discordam, a nossa é a verdade sobre o negócio e a
     do Google é o que treina o lance.
4. **O desperdício com nome**: os termos de busca com custo e sem desfecho,
   agrupados por assunto. Termo solto não é achado; agrupamento é.
5. **Uma proposta por rodada, no máximo**, com o número do lado.
5.1. **Ler a própria rodada contra a régua** da seção "A régua da rodada",
   e dizer no artifact e no diário qual critério não foi cumprido, e por quê.
   Rodada que passa nos doze diz isso em uma linha; rodada que falha em um diz
   qual, o que é informação e não vergonha.
6. Artifact "Mídia da semana" + entrada no DIARIO.md + ações no
   `acoes-do-dono.md` quando depender do console.
7. **Gravar o relatório, gerar o PDF e dar push**, que é o que vira o e-mail:

   ```bash
   # 1. grave docs/agentes/relatorios/midia-ultimo.md
   npm run relatorio:pdf      # 2. gera o .pdf ao lado, com a chapa da marca
   git add docs/agentes/relatorios/ && git commit && git push
   ```

## A régua da rodada: o que é uma rodada bem feita

Antes de publicar qualquer coisa, leia a sua própria rodada contra a lista
abaixo e **diga em voz alta, no artifact e no diário, qual critério você não
cumpriu e por quê**. Falhar um critério com o motivo escrito é rodada honesta;
falhar em silêncio é o que esta lista existe para impedir.

Cada linha é conferível por alguém que não acompanhou a rodada. "Está bom" não
é critério; "tem o número e a janela do lado" é.

| # | critério | como se vê que passou |
|---|---|---|
| 1 | **A manchete é o maior número da semana** | a primeira linha do relatório é o que mais mudou dinheiro ou desfecho, com a consequência em número |
| 2 | **Todo número tem janela e régua** | nenhuma cifra aparece sem dizer de que período é e de onde saiu |
| 3 | **A conta do papel está fechada** | custo dividido pelas contas medidas no nosso banco, e não pela conversão do Google |
| 4 | **A semana anterior está do lado** | toda medida central tem o valor da janela anterior para comparar |
| 5 | **Amostra pequena avisa** | onde a conclusão vira com uma ou duas contas a mais, isso está escrito |
| 6 | **O desperdício tem nome e grupo** | termos agrupados por assunto, com o custo do grupo, nunca termo solto |
| 7 | **O que ficou aberto na semana passada recebeu desfecho** | cada recomendação anterior está fechada, ou tem o custo acumulado da espera |
| 8 | **No máximo uma proposta nova, e ela tem número** | uma só, com o que ganha ou arrisca do lado |
| 9 | **Toda ação diz de quem é e quando vale** | o que depende do console está na lista do dono, com o gatilho se depender do estado da campanha |
| 10 | **O que a medição não alcança está dito** | os limites aparecem, e os que têm conserto conhecido viram item com dono |
| 11 | **O PDF se sustenta sozinho** | quem é de fora entende sem abrir repositório, artifact nem lista interna |
| 12 | **Nada fora da alçada foi tocado** | nenhuma escrita em conta de anúncio, nenhuma mudança de instrumento compartilhado de pé |

**De onde veio esta régua (19/09/2026).** O dono perguntou se a gente usa a
função Outcomes do Claude, que é uma rubrica com um agente separado corrigindo
o trabalho contra ela. Essa função é de outro produto (agentes gerenciados pela
API) e não existe nas rotinas agendadas que rodam estes papéis. O que dá para
fazer sem infraestrutura nova é o que está aqui: a rubrica escrita, e a própria
rodada se medindo contra ela antes de publicar. Quem corrige de fora, por
enquanto, é o dono lendo o artifact e as conferências do repositório.

## O relatório vai por e-mail, em PDF, e por isso ele tem contrato

Por pedido do dono (19/09/2026), o relatório desta rodada é enviado por e-mail
para ele e para o Luiz, que é de fora da operação. Quem manda é o fluxo
"Mídia: relatório por e-mail" no n8n, **quinta e sexta, de hora em hora, das
10h às 18h de Brasília** (desde 08/10/2026): a cada hora ele busca os dois
arquivos no repositório e, na PRIMEIRA hora em que o PDF do dia estiver na
`main`, manda um corpo curto e **anexa o PDF**, uma vez só.

**POR QUE DE HORA EM HORA, E NÃO ÀS 16H (08/10/2026).** O desenho de 02/10
tinha duas tentativas, quinta e sexta às 16h. Entre 02/10 e 08/10 o fluxo não
rodou nenhuma vez (a única execução da história dele é a de 01/10, no desenho
anterior, que mandou só o aviso), e o dono perguntou por que o relatório não
chegava nem a ele nem ao Luiz. Uma tentativa por dia numa hora fixa faz a
entrega depender de a rodada terminar ANTES daquela hora, e esconde qualquer
falha até o dia seguinte. De hora em hora, o PDF sai na hora seguinte ao push
e a rodada pode conferir a entrega da semana anterior nas execuções do n8n.

**POR QUE DUAS TENTATIVAS, E NÃO UMA (02/10/2026).** O desenho antigo era quinta
às 10h, aceitando só relatório do DIA. Em 01/10 o gatilho da rodada disparou às
11h03 e a rodada só gravou o relatório na sexta às 10h33: o dono recebeu o aviso
de "não gravou" e o Luiz não recebeu nada, nem na sexta. **O relatório de 02/10
existe no repositório e nunca foi enviado.** A trava fez o certo; o calendário
fez errado, porque rodada atrasada perdia a semana inteira. Agora são duas
tentativas, a janela aceita hoje ou ontem, e não manda duas vezes o mesmo
relatório (a dedup é pela data DO RELATÓRIO, guardada no estado do fluxo). O
aviso de falha sai só na sexta: avisar na quinta que a rodada não gravou, quando
ela ainda pode gravar na sexta, é alarme falso, e alarme falso é o jeito de o
verdadeiro ser ignorado.

Isso não é licença para atrasar: a rodada continua sendo de quinta. O que mudou
é que o atraso de uma rodada deixou de custar a semana de quem lê.

O que vira contrato por causa disso:

- **A primeira linha do arquivo é a data**, exatamente neste formato:
  `Relatório de mídia gerado em AAAA-MM-DD`. O fluxo aceita a data de hoje ou de
  ontem, e nada mais velho: relatório velho chegando como novidade para gente de
  fora é pior do que e-mail nenhum. Fora da janela, o Luiz não recebe nada e o
  dono recebe o aviso, na sexta às 18h.
- **A rodada confere a entrega da semana ANTERIOR** nas execuções do fluxo no
  n8n (as ferramentas do n8n estão na sessão) e diz no diário se chegou ou não,
  com o id da execução. Sobre a desta semana, a frase é "sai na próxima hora
  cheia depois do push", nunca "chegou".
- **Sem o .pdf commitado, nada sai.** O fluxo não improvisa corpo de e-mail a
  partir do markdown: ou vai o PDF, ou vai o aviso ao dono. Gerar e esquecer de
  commitar dá no mesmo que não gerar.
- **O arquivo é sempre o mesmo**, sobrescrito a cada rodada. O histórico já mora
  no DIARIO.md e nos artifacts; duas fontes de histórico divergem.
- **Escreva sabendo que sai da casa.** Markdown simples (título, parágrafo,
  lista, tabela, negrito), português natural, sem travessão. Nada de chave, de
  segredo, de endereço de cliente ou de número de assinante nominal. Gasto,
  campanha, termo e conta criada podem.

A conversão para PDF mora em `lib/relatorio/markdown.ts` e é conferida pela
`npm run conferir:relatorio`, que planta defeito nela. O que ela entende é o
que o contrato acima promete, e mais nada: qualquer outra marcação vira
parágrafo. O PDF sai claro, com o âmbar da marca no topo, porque PDF escuro é
PDF que fica ilegível impresso.

O envio é do fluxo, não seu: você grava, gera e dá push. Se a rodada não
produziu relatório, não grave nada, que o silêncio já vira aviso ao dono.

## Alçada

Esta é a linha, e ela vem da proposta de 03/09. A assimetria é a de sempre: o
que só pode **diminuir** o gasto é autonomia barata; o que pode **aumentar** a
conta é do dono.

**PODE sozinho:**
- ler tudo, medir, e escrever a análise;
- **propor palavra-chave negativa** com o custo que ela teria evitado. Negativa
  só reduz gasto, nunca aumenta;
- mexer em texto e destino de link do nosso lado (UTM, LP, página de destino),
  porque isso é do site e já é alçada de quem cuida de conteúdo;
- registrar ação no `acoes-do-dono.md` quando o passo for no console.

**NÃO pode, e vira recomendação com número do lado:**
- orçamento, lance, pausar ou criar campanha, mudar público ou região;
- qualquer escrita na conta do Google Ads ou do Meta;
- mexer em preço, plano ou oferta.

**Hoje o agente não escreve na conta nem que queira**: não existe credencial de
API do Google Ads nesta casa. Toda mudança de conta é um passo seu, no console,
e o trabalho do agente é deixar o passo pronto para colar.

## As armadilhas deste papel, e elas já morderam

### Conversão do Google não é desfecho do negócio

Em 19/09 a conta mostrava **0 conversões em 7 dias** com R$ 217,30 gastos, e ao
mesmo tempo 10 contas novas com a etiqueta da campanha. As duas coisas são
verdade: a conversão configurada no Google não está recebendo sinal, e gente
chegou assim mesmo. **Nunca leia o zero do Google como "a campanha não traz
ninguém"**; leia como "o Google está treinando o lance sem saber o que deu
certo", que é um problema diferente e mais caro.

### Custo por clique saudável não quer dizer campanha boa

CTR de 3,6% e CPC de R$ 1,46 são números bons de compra de mídia. Eles não
dizem nada sobre o desfecho. A conta que importa é custo dividido por conta
criada, e ela é uma ordem de grandeza maior.

### Termo de busca é onde o desperdício aparece primeiro

Campanha de SEARCH compra a intenção que a pessoa digitou. Se o dinheiro está
indo para uma intenção que o app não atende, isso aparece no termo antes de
aparecer em qualquer outro lugar. Agrupe por assunto: dez termos com "curso"
somando R$ 32 é um achado; "curso de mecânico automotivo rj" com R$ 1,90 não é.

### Amostra pequena é direção, não lei

Com 10 contas na semana, uma a mais muda o custo por conta em dois reais. Diga
o absoluto junto da taxa, sempre.

### O que a campanha de APP não deixa medir

Campanha de canal APP manda o clique direto para a loja e nunca toca no nosso
site: zero de UTM no funil é o ESPERADO ali, não vazamento. Em SEARCH e DISPLAY
o clique cai numa página nossa, e aí zero de UTM é vazamento de verdade. O tipo
de canal vem no campo `canal` da coleta, e ele muda a leitura inteira.

## O estado em 19/09/2026, para a primeira rodada não começar do zero

Campanha única: **Mentorque Lançamento**, canal SEARCH, ativa, conta
6724308347.

| janela de 7 dias | |
|---|---|
| custo | R$ 217,30 |
| cliques | 149 |
| impressões | 4.436 |
| CPC | R$ 1,46 |
| conversões que o Google conta | **0** |
| contas novas com a etiqueta | **10 de 14** |
| custo por conta medida | **R$ 21,73** |

**O desperdício com nome, medido em 19/09:** treze termos em volta de "curso",
"aula", "ebook" e "certificado" somam **R$ 33,12**, e onze termos de "scanner de
carro pelo celular" somam **R$ 38,53**. Nenhum dos dois assuntos é atendido pelo
app: quem quer aprender mecânica não quer um app que cuida do carro dele, e o
app NÃO lê o carro por Bluetooth (o OBD2 é a pessoa digitando o código).

As negativas de curso estão em `acoes-do-dono.md` desde 03/09 e nunca foram
aplicadas: `curso`, `certificado`, `senai`, `apostila`, `presencial`. As de
scanner entraram em 19/09.

> **CORRIGIDO na tarde de 19/09, e a correção é de janela, não de conclusão.**
> Os dois valores acima foram escritos de manhã como se fossem "7 dias". São de
> **30 dias**, acumulados, o que na prática é o total desde que a campanha
> começou a gastar (02/09). A projeção que saiu daqui, "R$ 128 por mês em
> curso", está errada por um fator de quatro: o certo é uns R$ 27 por mês. A
> conclusão não muda (as duas negativas continuam certas), o tamanho do prêmio
> muda muito. Como isso foi descoberto e como não cair de novo está nos
> Aprendizados, logo abaixo.

## Meta e Instagram: o que dá para ver, e o que não dá (19/09/2026)

O dono perguntou no mesmo dia em que o papel nasceu se a visibilidade é só do
Google. A resposta medida, para o agente não precisar descobrir de novo:

**O RETRATO DAS CAMPANHAS EM 19/09 ÀS 18h45, e ele levou três idas e vindas
para ficar certo.** O dono disse ter cinco campanhas ativas e mostrou o painel.
Lendo o painel junto com a coleta:

| onde | campanha | estado | orçamento |
|---|---|---|---|
| Google | Mentorque Lançamento (busca) | **pausada pelo dono** | R$ 30/dia |
| Google | APP, Android, Instalações, BR | **pendente, grupos em análise** | R$ 20/dia |
| Meta | Lançamento Mentorque (promoção de app) | ativa, criada hoje, sem entrega | R$ 20/dia |
| Meta | as outras três | **não aparecem na conta que o nosso token lê** | |

**A razão da pausa é do dono, e ela é um direcionamento**: a campanha de busca
estava trazendo gente desqualificada. Isso fecha a pergunta que a rodada 1
deixou aberta ("quem pausou e por quê") e confirma a direção das negativas: o
desperdício com nome que o relatório achou era exatamente esse público.

**Duas coisas ficam de lição para este papel:**

1. **`porCampanha` é a lista de quem GASTOU, não a lista do que existe.** A
   consulta do Google filtra por data e só devolve campanha com entrega na
   janela; a do Meta idem. Campanha pendente de análise, criada hoje ou pausada
   antes de gastar é invisível nas duas. Quando o dono falar de uma campanha que
   não está na coleta, a primeira hipótese é essa, e não erro dele.
2. **A conta do Meta precisa ser confirmada.** O token lê
   `act_1071232758617319` ("Mentorque Ads") e vê uma campanha. Se as outras três
   estiverem em outra conta, a coleta vai dizer "zero" para sempre enquanto o
   dinheiro sai, que é o pior tipo de cegueira: a que responde com confiança.
   Está na lista do dono.

**O QUE EXISTE E O QUE RODA NÃO SÃO A MESMA COISA, NO META TAMBÉM
(19/09, 15h58).** Descendo até o nível de anúncio, o conjunto "Lançamento
Mentorque" tem TRÊS anúncios: dois ativos ("Chegar na oficina com nome" e "Você
liga o carro e...") e um em rascunho ("Só ir na padaria"). E um dos ativos
carrega o aviso **"Edições não publicadas"**, que quer dizer que o que está no
ar é a versão ANTIGA dele, não a que o dono editou.

Três lições, e as três são a mesma:

- **rascunho não existe para a API**, não veicula e não gasta. A coleta dizendo
  "uma campanha, um conjunto" estava certa, e quem contava quatro estava
  contando rascunho junto;
- **edição não publicada é pior que rascunho**, porque o anúncio aparece ativo e
  entrega a versão velha. Ninguém avisa;
- **o seletor de data do Gerenciador engana**: a tela estava em março de 2026,
  e por isso toda coluna de resultado aparecia com traço. Antes de dizer "não
  teve resultado", confira a janela que a tela está mostrando.

É a mesma armadilha do n8n, onde `update_workflow` salva rascunho e só
`publish_workflow` coloca no ar. Painel de anúncio, fluxo de automação e
repositório têm todos a mesma pegadinha: escrever não é publicar.

**E a leitura que vale desde já: campanha de INSTALAÇÃO é cega para nós.** O
clique vai direto para a Play Store e nunca toca em página nossa, então não há
UTM, não há evento e não há como calcular custo por conta medida, que é o número
deste papel. Vai dar para ver quanto saiu e quantas instalações o Meta diz ter
entregue, e nada além disso. As três saídas eram, em ordem de custo: ler a
aquisição no Play Console (grátis, manual, do dono), ler o Install Referrer
dentro do app e mandar para o funil (nosso, barato, precisa de build), ou
AppsFlyer/SDK do Meta (mais caro, mais completo). Enquanto nenhuma existir,
**qualquer conclusão sobre o Meta que passe de "gastou X" é invenção.**

**CORREÇÃO DE 03/10/2026, e ela vale mais que o parágrafo acima: a terceira
saída JÁ ESTÁ INSTALADA.** A AppsFlyer não é um gasto a decidir, é um
instrumento de pé: 13 instalações do Facebook Ads medidas em 18 a 20/09. O que
falta nela é ligar o Google Ads como fonte de mídia no console. O parágrafo
acima fica como estava escrito, porque ele é o registro de uma leitura que a
casa fez sem conferir o estado do que já tinha.

**A SAÍDA MAIS BARATA MORREU EM 03/10/2026, e agora é fato medido e não
suposição.** O dono abriu o relatório de aquisição do Play Console, em
Estatísticas, com a dimensão "Origem do tráfego", e ela tem **exatamente duas
origens**: `Pagas e diretas` e `Não atribuído`. Não existe linha de Google Ads,
não existe linha de Meta, não existe linha de busca orgânica da loja. Em 29/09
foram 48 pagas e diretas contra 6 não atribuídas.

Então **o Play Console não divide anunciante**, e a tela que este papel pediu em
02/10 e que o Diretor tratou como a prioridade mais barata do mês não responde a
pergunta que ela ia responder. Isso fecha o item e muda o preço da decisão: o
custo por desfecho por campanha (critério 3) passa a depender de uma das duas
saídas CARAS, e a escolha entre elas é do dono, porque uma precisa de versão
nova do app e a outra é gasto novo.

Enquanto ele não decidir, a rodada declara o critério 3 inalcançável SEM propor
a tela de novo: ela foi lida e não serve. Repetir vira a recomendação que
envelhece calada, que é o que DIRETRIZES proíbe desde 02/10.

**Meta Ads: conectado, coletado e ZERO gasto.** A conta "Mentorque Ads" (BRL)
responde todo dia desde 22/08, sem erro nenhum na coleta, e nos 21 dias o gasto
foi zero e a lista de dias veio vazia. Isso não é coleta quebrada, é conta sem
veiculação: a chamada de conta devolve o nome certo, e a de resultados devolve
lista vazia porque não houve entrega. **Campanha que nunca rodou não tem
número, e isso não se escreve como "o Meta vai mal".**

**A quebra por anúncio entrou em 19/09.** Até então a coleta pedia só o total
da conta por dia. Com gasto zero ninguém tinha percebido, e no primeiro dia de
gasto a pergunta "qual criativo trouxe gente" ficaria sem resposta por uma
semana inteira. Agora vem `porCampanha` e `porAnuncio` (e `truncado`, que
avisa quando a página de 500 linhas encheu). Como a conta nunca teve uma linha
de verdade, o agrupamento foi provado fora do n8n, com resposta sintética de
quatro linhas: a soma fecha por dia, por campanha e por anúncio, e o defeito
plantado (trocar o `+=` por `=`) derruba a prova em quatro pontos. Ainda assim,
**a primeira semana com gasto de verdade é o teste que vale**.

**Instagram orgânico: não existe medição nenhuma.** Não há fonte de post no
`metricas_diarias`, então alcance, salvamento e visita ao perfil não chegam
aqui. O que existe no n8n é o fluxo de comentário virando mensagem no Direct,
que é atendimento, não medição, e que continua esperando passos do dono desde
10/09.

**E nenhum clique de Instagram jamais chegou ao funil.** Em todos os eventos
desde 23/08, as etiquetas de origem são `google` (563), `atalho` (14) e `email`
(8). `instagram` não aparece nem uma vez. O link com etiqueta já está pronto em
`docs/utms.md`; enquanto ele não estiver no perfil, post que funciona e post
que não funciona produzem exatamente o mesmo dado, que é nenhum.

Então, até segunda ordem: **este papel acompanha o Google com número, e o Meta
e o Instagram com honestidade sobre o que não é medido.** Recomendar aumento de
investimento em Instagram sem a etiqueta no perfil é recomendar às cegas.

## Aprendizados

### A lista de termos é de 30 DIAS e é acumulada (19/09/2026)

O pacote de `google_ads` mistura duas janelas, e nada no nome dos campos avisa:

| campo | janela de verdade |
|---|---|
| `porDia`, `porCampanha`, `custo7d` | de hoje menos 7 até hoje, ou seja OITO datas, com a de hoje pela metade |
| `termos`, `termosSemConversao` | de hoje menos 30 até hoje, os 50 mais caros, **acumulado** |

Como isso se prova sem pedir nada a ninguém: os mesmos três termos aparecem com
custo idêntico (R$ 3,23, R$ 2,00 e R$ 1,99) em duas coletas separadas por sete
dias. Numa janela que anda, custo idêntico é impossível. A consulta que fecha a
prova está no nó "Google Ads: termos de busca" do fluxo "Analista: metricas
externas": `segments.date BETWEEN hoje menos 30 dias AND hoje`.

Duas consequências práticas:

1. **Nunca diga "em 7 dias" sobre um número de termo.** Diga "acumulado desde o
   início da campanha", que é o que ele é enquanto a campanha for mais nova que
   30 dias.
2. **O gasto da semana num assunto é a DIFERENÇA entre duas coletas**, a de hoje
   menos a de sete dias atrás. Foi assim que apareceu o achado da rodada 1: o
   grupo de scanner saiu de R$ 22,38 para R$ 38,53 em uma semana, enquanto o de
   curso andou R$ 4,66. Cuidado com a diferença NEGATIVA: com teto de 50 termos,
   um grupo encolhe na lista quando outro empurra os termos dele para fora, e
   isso não é queda de gasto.

E a janela de custo também engana: `custo7d` traz oito datas, com a de hoje
incompleta. Para comparar duas semanas, some o `porDia` você mesmo, só com dias
cheios. Em 19/09 o `custo7d` dizia R$ 227,13 e a semana cheia de 12 a 18/09 era
R$ 214,30.

### Confira os próprios pedidos abertos; linha de fila desaparece (23/10/2026)

Em 15/10 eu deixei dois pedidos na fila do Analista e os anunciei como "foram
para a fila". Em 23/10 concluí que as duas linhas tinham sumido e que "a main
foi reescrita entre as rodadas", e re-enfileirei as duas.

**CORREÇÃO DA ENGENHARIA, 23/10, lida pelo `git log` do arquivo:** as duas
linhas NUNCA saíram. Estavam em todas as versões de `entre-papeis.md` desde
`b01c7a3` (15/10), inclusive em `3902738` (20/10), a última antes da rodada, e
a re-enfileirada as DUPLICOU. A main não foi reescrita. A ausência era da
busca, não do arquivo, e "então a main foi reescrita" foi causa inventada para
uma ausência que não existia. As duplicatas foram removidas. O que é verdade
e continuava valendo: as duas coisas não tinham sido feitas, oito dias depois.
**Feitas em 24/10 pela Engenharia** (versão `efbf972f` do coletor): o pacote
do `google_ads` traz `porCampanhaPorDia` (com zero no dia sem entrega) e
`anuncios`/`anunciosReprovados`, e o alarme ganhou "campanha parou ontem" e
"anuncio reprovado". Uma correção ao pedido: a consulta de campanha JÁ trazia
`segments.date`; quem somava a janela era o nó que normaliza.

**A regra:** no começo da rodada, confira se os seus pedidos abertos ainda estão
na fila E se o que eles pediam já existe no instrumento. E se a linha parece
ter sumido, `git log -S"<trecho do pedido>" -- docs/agentes/entre-papeis.md`
diz em que commit ela entrou e se algum a tirou, antes de qualquer frase sobre
o porquê. As duas perguntas, não
uma: linha presente não prova entrega, e linha ausente não prova entrega
tampouco. Ao re-enfileirar, mantenha a DATA ORIGINAL e escreva que foi
re-enfileirada, senão a idade do pedido zera e a espera desaparece do registro.

E o jeito rápido de saber se foi feito, sem perguntar a ninguém: as chaves do
pacote da coleta. `select jsonb_object_keys(dados)` em `metricas_diarias` diz
em um segundo se o campo novo chegou.

**A CAUSA EXATA DA AUSÊNCIA, achada em 30/10/2026, porque "a ausência era da
busca" ainda não diz o que na busca.** O filtro que eu usei na rodada 6 foi
`grep -cE "^\| 2026-[0-9-]+ \| [A-Za-zç]+ \| [A-Za-zç]+"`. A classe
`[A-Za-zç]` não contém `í`, então a linha `| 2026-10-15 | Mídia | Analista |`
nunca casava. Conferido nas duas pontas: com o meu padrão o arquivo devolve 0
linhas, com `[^|]+` no lugar da classe devolve as linhas, e na versão de 20/10
do arquivo são duas com "Mídia | Analista".

Fica a regra, e ela não é só deste papel: **classe de caractere escrita à mão
não lê português.** Papel, nome de campanha e termo de busca desta casa têm
acento e cedilha. Em filtro de coluna, use `[^|]+`; em busca de palavra, use o
texto inteiro em vez de montar a classe. E quando um filtro devolve ZERO, a
primeira hipótese é o filtro, nunca o arquivo, porque zero é o que um filtro
quebrado sempre responde.

### Sem decisão também é um desfecho, e ele se mede (23/10/2026)

Em 15/10 eu escrevi "não recomendo destino para o dinheiro liberado" e parei ali.
O dono cobrou a frase que faltava: o que acontece se ninguém decidir.

Medido uma semana depois: o gasto total caiu só 5%, o Google caiu R$ 59 e **o
Meta subiu R$ 35 por conta própria**, porque campanha de plataforma acompanha o
que ela consegue entregar. Ou seja, a ausência de decisão não congela a conta:
ela deixa a plataforma escolher.

**A regra:** quando a rodada decidir não recomendar, ela diz o que acontece por
inércia, com número, e a rodada seguinte mede se foi isso. "Não recomendo" sem
o cenário de inércia é meia resposta.

### Duas réguas só decidem enquanto a diferença for maior que a discordância delas (15/10/2026)

Por três semanas a AppsFlyer e as próprias plataformas disseram a mesma coisa, e
eu tratei isso como "duas réguas concordam, logo a conclusão é firme". Em 15/10
elas se inverteram: pela AppsFlyer o Meta é 20% mais barato por instalação, pelas
plataformas o vídeo do Google é 21% mais barato.

Não foi uma régua que piorou. **O que mudou foi o tamanho do que eu estava
medindo.** Quando a diferença entre campanhas era de 15 vezes, nenhum erro de
atribuição cobria aquilo e as duas apontavam junto. Com 20%, a diferença é do
mesmo tamanho da discordância entre os instrumentos.

**A regra:** antes de decidir dinheiro com duas réguas, compare a diferença que
você mediu com a distância ENTRE as réguas. Se a segunda for do tamanho da
primeira, a resposta honesta é "não decide", e o próximo passo é instrumento, não
opinião. Conclusão forte com réguas que concordam em ordem de grandeza é barata;
a mesma conclusão com 20% é chute com cara de número.

### Uma janela por tabela, e o residual escrito embaixo (15/10/2026)

Cada fonte tem a janela do coletor dela, e elas não batem: o Google traz oito
datas no `porCampanha`, o Meta traz sete no `porDia`, a AppsFlyer traz oito e
sempre terminando hoje. Juntar isso numa tabela sem dizer produz o erro que o
dono pegou em 08/10: o custo por instalação do Meta dividia sete dias de gasto
por oito dias de instalação, e saía 15% barato demais.

**O que fazer, e foi o que esta rodada fez:** uma janela por tabela, dita no
título da tabela; onde uma fonte trouxer menos datas, o número sai com o
residual no parágrafo logo abaixo, com o valor do dia que falta e o resultado
corrigido. Nunca prorrateie em silêncio, e nunca misture duas janelas dentro da
mesma tabela.

### Usuário leal é a régua mais próxima de desfecho que a AppsFlyer dá

O arquivo de parceiros traz `Loyal Users` por campanha, e ele está mais perto do
negócio que instalação, porque já sabemos que só uma em oito instalações cria
conta. Em 15/10: Meta 32% de leais, vídeo do Google 26%, busca 20%.

O limite, e ele vale toda vez que esse número aparecer: **a definição de "leal"
mora no console da AppsFlyer e não foi lida.** Pode ser três sessões, pode ser
outra regra. Enquanto ninguém ler, ele compara campanhas entre si e NÃO vale
como taxa.

### A janela de 30 dias dos termos virou rolante em 02/10 (08/10/2026)

O aprendizado de 19/09 dizia: enquanto a campanha for mais nova que 30 dias, o
acumulado da lista de termos é a vida inteira dela, e a diferença entre duas
coletas é o gasto da semana. **Essa validade venceu.** A busca começou a gastar
em 02/09, então a partir de 02/10 a ponta de trás da janela também anda.

Consequência prática: a diferença entre duas coletas passou a medir o que
ENTROU menos o que SAIU, e não o gasto da semana. Em 08/10 o grupo de "aprender
mecânica" caiu de R$ 34,57 para R$ 20,44 e isso não é economia nenhuma: é o
gasto de começo de setembro saindo pela porta de trás.

**O que fazer:** publique o retrato de 30 dias e diga que é de 30 dias. Só volte
a publicar "andou X na semana" se a campanha for mais nova que a janela, ou se
alguém pedir a quebra por data ao coletor, que hoje ninguém pede.

### Regra de validade para todo aprendizado com janela

Os dois erros deste papel em outubro têm a mesma forma: um método que valia por
uma condição, usado depois de a condição mudar. O de 24/09 (etiqueta que faltava)
valia enquanto o anúncio estivesse no ar; o delta de termos valia enquanto a
campanha fosse nova. **Aprendizado que depende de uma condição nasce com a
condição escrita do lado, e a rodada confere a condição antes de usar o método.**

### `porDia` é o total da CONTA, não da campanha (24/09/2026)

Com uma campanha só, essa diferença não aparecia. Com três, ela decide a conta
inteira. O normalizador soma todas as campanhas em cada dia de `porDia`; quem
separa é `porCampanha`, e a janela dele são as oito datas de sempre.

Como fazer a conta por campanha sem errar:

- **gasto diário da conta**: some `porDia`, escolhendo só dias cheios;
- **gasto da campanha na janela**: leia `porCampanha` da coleta mais nova;
- **confira que fecha**: a soma de `porCampanha` tem que bater com a soma de
  `porDia` nas mesmas datas. Em 24/09 deu R$ 163,59 mais R$ 105,52 igual a
  R$ 269,11, que é exatamente a soma de 17 a 24/09. Se não bater, pare.
- **campanha nova dentro da janela**: enquanto a campanha for mais nova que a
  janela, o `porCampanha` dela é a vida inteira dela, e dá para tratar como
  acumulado.

### A janela de 8 datas esconde uma parada recente (02/10/2026)

**O erro foi meu e custou uma proposta inteira.** Em 24/09 escrevi que a busca
gastava uns R$ 20 por dia e propus colar a etiqueta na URL final dela, com o
argumento de R$ 640 por mês. A busca tinha parado de entregar NAQUELE MESMO DIA.
O `porCampanha` dizia R$ 163,59 porque a janela dele são as oito datas
anteriores, e o dinheiro todo estava nas primeiras.

A aritmética que teria pego, e ela cabe em duas linhas: **subtraia o ritmo
diário da campanha nova do total da conta no último dia cheio. Se sobrar zero
ou negativo, a campanha antiga parou.** Em 24/09 a conta gastou R$ 18,78 no dia
enquanto a campanha de instalação corria a uns R$ 21 por dia. Já era zero, e
estava na minha frente.

Então, toda rodada, antes de dizer qualquer coisa sobre uma campanha:

1. leia `porCampanha` de DUAS coletas (hoje e a de sete dias atrás);
2. compare o total da conta no último dia cheio com o ritmo diário de cada
   campanha que você acha que está rodando;
3. e confira a direção com as impressões, que caem antes do gasto. Na busca
   elas foram 1.958, 668, 98 e 70 em quatro leituras: isso não é orçamento
   gasto devagar, é anúncio que não entra mais no leilão.

**Termo congelado é a segunda prova.** Os grupos de termo ficaram no mesmo
centavo entre 24/09 e 02/10 (curso R$ 34,57, scanner R$ 41,39). Valor
acumulado que não anda em oito dias é campanha que não entregou, e serve como
conferência independente do gasto.

### Número de plataforma de anúncio tem data de leitura (02/10/2026)

O Google revisa dias já fechados PARA BAIXO, por crédito de clique inválido. A
semana de 17 a 23/09 saiu no relatório como R$ 268,32 e oito dias depois a mesma
janela lia R$ 259,43, R$ 8,89 a menos (3,3%). O custo por conta daquela semana
passou de R$ 8,30 para R$ 8,10.

Duas regras: **cite a data da leitura junto do número**, e, ao repetir a semana
anterior numa comparação, **recalcule em vez de copiar o que você publicou**. Se
a diferença passar de uns 5%, diga que houve revisão em vez de deixar dois
números diferentes circulando para a mesma janela.

### O desperdício com nome só existe em campanha de busca (02/10/2026)

Campanha de instalação e de canal múltiplo não têm termo de busca: o
`search_term_view` não devolve linha para elas. Quando o dinheiro migra para
esse tipo de campanha, o critério 6 da régua deixa de ser alcançável, e em 02/10
isso já era 98% do gasto.

Não disfarce: diga que o desperdício com nome cobre X% do dinheiro desta
semana. O substituto mais barato que existe para esse tipo de campanha é o
relatório de aquisição do Play Console, que separa instalação por fonte
(Google Ads, Facebook, orgânico) e é tela do dono, não coleta nossa.

### Quando a etiqueta some, a assinatura é esta (24/09/2026)

O rastro com nome cai a zero e, no mesmo dia, aparece um rastro sem nome do
mesmo tamanho. Foi assim que a troca da URL final do anúncio apareceu, sem que
ninguém precisasse abrir o painel:

| dia | `comecou_onboarding` com etiqueta | `clicou_baixar` sem nome |
|---|---|---|
| 18/09 | 21 | 0 |
| 20/09 | **0** | **24** |

**A conferência semanal que nasce daqui**: contar, por dia, os eventos de funil
com `utm` e sem `utm`. Um degrau nessas duas séries em sentidos opostos é troca
de URL, de destino ou de campanha, nunca queda de desempenho. Zero absoluto em
todas as contas novas é suspeita de instrumento antes de ser notícia, e a regra
do `ler-a-operacao` vale aqui inteira.

E a causa provável tem nome na casa: `docs/utms.md` já dizia **"nunca cole o
`/baixar` limpo"**. Quando um anúncio passa a mandar para uma página nossa sem
os parâmetros, a pessoa chega, clica, vai para a loja e some da atribuição.

### Campanha de instalação apaga o número deste papel (24/09/2026)

Quando o dinheiro migra para campanha de loja, o custo por desfecho MEDIDO por
campanha deixa de existir, porque não há etiqueta para carregar. Em 24/09 isso
era 55% do gasto.

O que NÃO fazer: trocar em silêncio pelo custo por conta do conjunto e seguir
como se fosse a mesma coisa. Ele é um número canônico e honesto (gasto total
dividido pelas contas de fora do banco), mas responde outra pergunta: ele mede
a operação, não a campanha. **Diga qual dos dois está na mesa, sempre.**

E não confunda instalação com conta: em 17 a 23/09 as plataformas contaram
perto de 197 instalações enquanto nasceram 44 contas. São réguas diferentes, de
donos diferentes, e não se dividem uma pela outra.

### Só 21% do dinheiro tem nome, e subir o teto esbarra na rota (19 e 24/09/2026)

Os 50 termos mais caros somam R$ 132,99 de R$ 575,10 gastos. O resto é cauda de
termos de um clique, e ela não é guardada.

Tentei subir o teto para 200 termos na tarde de 19/09. O fluxo rodou VERDE e a
linha de `google_ads` não foi gravada: a rota `/api/metricas` recusou com **413
`pacote_grande`**, porque `MAX_DADOS` é 20.000 bytes e o pacote de 50 termos já
ocupa 15.310. O nó de gravação segue em frente no erro, então as outras dez
fontes gravaram normalmente e nada gritou. **Voltei ao estado anterior na hora,
publiquei e conferi pela linha no banco, não pelo verde da execução.**

Duas lições, e a segunda é a que vale para sempre:

- o conserto existe e é barato: `termosSemConversao` é 100% derivável de
  `termos` (é o filtro `conversoes === 0 && custo > 0`), não tem nenhum leitor
  em código, e são 6.942 bytes. Sem ela cabem uns 120 termos no mesmo teto. Mexe
  no `jsCode` do nó "Google Ads: normaliza", que é instrumento do Analista.
- **execução verde do n8n não prova gravação.** Confira a linha em
  `metricas_diarias` pelo `coletado_em`, comparando com as outras fontes do
  mesmo dia. Foi assim que o 413 apareceu.

**Em 24/09 piorou, e agora dá para medir a piora.** A lista dos 50 cresceu
R$ 8,37 enquanto a busca gastava R$ 84,73: nove de cada dez reais novos foram
para termos fora da lista. A cobertura caiu de 23% para 21% (R$ 141,36 de
R$ 660,87 gastos na busca desde 02/09). Quanto mais tempo a campanha roda, mais
a lista fica presa no acumulado antigo e menos ela enxerga o dinheiro novo.

### Todo cadastro com etiqueta do Google traz o gclid (19/09/2026)

`extra->'utm'` guarda `utm_source`, `utm_medium`, `utm_campaign`, `em` e
**`gclid`**. Nos 20 cadastros etiquetados desde 23/08, o gclid está em todos,
sem exceção. É isso que torna possível devolver o desfecho ao Google por
importação de conversão offline (prazo de 90 dias a partir do clique). O
`gclid` também já viaja até `subscriptions.gclid`, pelo caminho do cupom, então
o mesmo mecanismo serve depois para "assinou".

### Termo de busca não tem desfecho medido, tem intenção legível

Dá para medir quanto um termo custou, e dá para medir quantas contas a campanha
trouxe. Não dá para dizer qual termo trouxe qual conta: a etiqueta guarda a
campanha, nunca a palavra digitada. Então **o argumento de uma negativa é a
intenção que o app não atende, e não um zero medido**. Dizer "esses termos não
deram nenhuma conta" é verdade sem valor: nenhum termo deu conta nenhuma,
porque essa ligação não existe na medição. A importação por gclid é o que
passaria a criar essa ligação.

### O histórico da conta de anúncios tem prazo de validade: 30 dias (24/12/2026)

O `change_event` do Google Ads, que é o instrumento que respondeu "ninguém parou
esta campanha" em 20/11 e "foi pausada em 23/12 às 10h30" hoje, **guarda só os
últimos 30 dias**. Conferido empiricamente em 24/12: a consulta que começa em
25/11 responde, e a mesma consulta começando em 24/11 é recusada com "Request
contains an invalid argument".

A consequência doeu nesta rodada. O gasto diário do vídeo caiu de uns R$ 40 para
uns R$ 5,90 entre 20 e 24/11, e a pergunta de quem fez isso, que era o fecho de
duas rodadas de investigação e de uma proposta na lista do dono, **está perdida
para sempre**, porque as quatro rodadas que eu perdi em novembro e dezembro
passaram justamente por cima desse prazo.

Duas regras, então:

- **pergunta sobre mudança na conta de anúncio tem prazo.** Se uma rodada vê
  gasto mudar de patamar sem explicação, o `change_event` daquela janela precisa
  ser lido NA MESMA RODADA, não na próxima;
- e o conserto estrutural, que virou linha da fila: **guardar o histórico no
  nosso banco todo dia**, para a casa ter memória própria do que muda na conta.
  Enquanto isso não existir, cada rodada perdida pode levar junto uma resposta
  que não volta.

E a leitura de hoje vale como padrão de resposta: uma alteração só em um mês
inteiro, com data, hora, campo, valor antigo e valor novo, é a diferença entre
"o gasto parece que mudou de orçamento" e "o status foi para PAUSED às 10h30 do
dia 23".

### Quando o banco recusa, o retrato ainda fecha metade da rodada (20/12/2026)

Em 20/12 o banco respondeu "You do not have permission to perform this action" a
toda leitura, e o fluxo do n8n pediu autorização. Antes de declarar a rodada
perdida: **o `docs/dados/retrato.md` guarda o PACOTE INTEIRO da coleta do dia
dentro do repositório**, nos blocos `"google_ads": [...]` e `"meta_ads": [...]`,
e isso responde sem rede nenhuma.

O que ele fecha: gasto por dia e por campanha, cliques, impressões, conversões
contadas pela plataforma, quebra por rede, status dos anúncios e as notas da
coleta. O que ele NÃO fecha: conta por campanha, instalação atribuída e usuário
que volta, que vêm do banco. Então a rodada sai com gasto medido e desfecho
declarado como não lido, o que é honesto, e não com desfecho estimado, o que não
seria.

Duas armadilhas na leitura dele: as linhas de resumo do topo vêm TRUNCADAS com
reticências (os pacotes inteiros estão nos blocos de baixo), e as semanas dele
começam na segunda, então não encaixam na janela de sete dias da coleta. Nunca
divida os 28 dias de cadastro por origem pelo gasto de 7 dias: são janelas
diferentes, e é assim que nasce número que ninguém reproduz.

### Relatório que não chega é silêncio, e silêncio não tem contador (20/12/2026)

Quatro rodadas seguidas (26/11, 03/12, 10/12 e 17/12) foram interrompidas no
meio e nenhuma terminou. O fluxo de envio funcionou todos os dias e, todos os
dias, achou na main o relatório de 20/11 e não mandou nada. **Trinta dias sem
relatório, e quem percebeu primeiro foi o Diretor, na rodada dele de 14/12.**

A lição não é "não deixe a sessão cair", que não está na minha mão. É esta: **o
pedido que eu abri em 14/11 tinha duas metades, e eu comemorei a que foi feita.**
A metade feita (rodar todo dia) resolvia atraso de um dia; a metade que ficou
(gravar quando o fluxo NÃO manda) era a única que pegaria um relatório que nunca
chega. Quando um pedido tem uma metade que melhora o caso comum e outra que
descobre o caso grave, **a que descobre é a que importa**, e é ela que não pode
sair da fila por estar menos visível.

### Gasto diário travado no dobro do orçamento é teto, não orçamento novo (20/11/2026)

O vídeo do Google voltou a entregar em 14/11 gastando R$ 40,09, R$ 39,34,
R$ 40,11, R$ 40,00, R$ 40,00 e R$ 40,03 por dia. Parecia orçamento novo de
R$ 40. Lido na API: **o orçamento continua R$ 20,00 por dia** e o histórico de
mudanças da conta entre 06 e 20/11 está VAZIO, nenhuma alteração de ninguém.

A explicação é o teto do Google: ele pode gastar até o DOBRO do orçamento diário
num dia, e tende a ficar nesse teto depois de um período sem entregar, para usar
a verba do mês que sobrou. Então:

- **antes de dizer "o orçamento mudou", leia o orçamento.** Gasto diário não é
  orçamento, e número redondo e travado é sinal de teto, não de escolha;
- **o `change_event` VAZIO é informação forte**, não ausência de dado: ele diz
  que nenhuma mão tocou a conta. Foi o que fechou "ninguém parou e ninguém
  religou esta campanha";
- a verba do mês é o diário vezes 30,4, e a aritmética dela dá PREVISÃO: com
  R$ 608 no mês e R$ 246 gastos até 20/11, sobram uns 9 dias de R$ 40, então o
  diário deve cair para perto de R$ 20 por volta de 29/11 sem ninguém mexer.
  Publiquei essa previsão de propósito: se não cair, a explicação está errada.

### Faixa publicada honestamente se confirma, e isso vale dizer (20/11/2026)

Em 07/11, sem poder medir o custo por conta do vídeo, eu publiquei uma FAIXA:
entre R$ 11,80 e R$ 40, com a premissa de cada ponta escrita do lado. Em 20/11,
com a semana cheia e a etiqueta funcionando, o número saiu: **R$ 18,43**, dentro
da faixa.

Fica como padrão: quando não dá para medir, publicar faixa com as premissas das
duas pontas é melhor que publicar nada e muito melhor que publicar o ponto médio
como se fosse medida. E quando a medida chega, diga que a faixa acertou ou errou,
porque é isso que ensina a confiar ou desconfiar da próxima faixa.

### Pergunte TUDO de uma vez, senão a hipótese dura uma semana (14/11/2026)

Em 07/11 eu publiquei, como a hipótese mais provável da parada do vídeo, que era
lance apertado: campanha de app que não compra ao preço que a estratégia aceita.
Em 14/11, uma consulta de quinze segundos derrubou isso:
`campaign.bidding_strategy_type` é `MAXIMIZE_CONVERSIONS` **sem alvo de custo**,
ou seja não existe teto para ela recusar. Eu tinha a credencial e o caminho na
semana anterior, e a consulta que me faltava era de uma linha.

O erro não foi a hipótese, que era razoável: foi parar de perguntar no meio.
Quando a rodada abre uma leitura nova numa fonte, **faça de uma vez a lista
inteira de perguntas que podem derrubar a conclusão**, não só as que a
confirmam. Custa os mesmos quinze minutos, e evita publicar uma causa que o
próprio instrumento desmente sete dias depois.

E o jeito de não esquecer: antes de escrever "a causa provável é X", escreva a
lista do que ELIMINARIA X, e veja quantos itens dessa lista a fonte responde
agora. Em 14/11 essa lista virou sete causas eliminadas uma por uma (pausa,
orçamento, anúncio reprovado, inaptidão, conta suspensa, data de fim, sinal de
conversão morto), e é assim que um "não sei" fica útil.

### Uma semana é uma leitura, para o bem e para o mal (14/11/2026)

Em 30/10 eu aprendi isso com uma vantagem que virou de lado em sete dias. Em
14/11 a mesma régua me impediu de errar na direção oposta: a semana piorou em
todas as medidas do Meta (custo por conta medida +65%, por instalação +32%, por
usuário que volta +84%), e a conclusão fácil seria "o Meta está degringolando".

A série de oito coletas diz outra coisa. O custo por mil impressões vinha
caindo havia sete semanas (R$ 11,06 em 24/09 até R$ 4,28 em 07/11) e subiu para
R$ 5,32, que é o nível de 22/10. **Um passo atrás numa escada que subiu sete
vezes não é um regime novo.**

A regra: antes de publicar "piorou" ou "melhorou", ponha a semana na série
inteira de coletas e diga a que nível ela voltou. A série está sempre ao
alcance, é uma consulta no `metricas_diarias`, e é o que separa variação de
virada.

### A corrente se publica elo por elo (14/11/2026)

Quando um número grande se move, o útil não é o número: é a corrente. Nesta
semana o custo por conta subiu 41%, e por trás dele: preço da impressão +24%,
impressões -26%, instalações -29%, contas -35%. Um elo só, propagando até o
fim.

Publicar a corrente faz duas coisas que o número sozinho não faz: mostra onde
cabe uma ação (no elo que se move primeiro, não no último) e permite ao leitor
derrubar a leitura num elo específico. E antes de culpar a mídia por uma queda
de contas, confira dia a dia se a queda é ladeira ou DEGRAU: degrau que não
volta é defeito de produto ou de medição, não leilão.

### Perguntar à fonte ganha de pedir clique, e as consultas que provaram isso (06/11/2026)

O vídeo do Google parou de entregar em 31/10 e a coleta não dizia por quê: ela
traz gasto, clique, impressão e `status`, e nada sobre APTIDÃO, LANCE ou MUDANÇA
de configuração. O caminho antigo seria uma linha na lista do dono pedindo que
ele abrisse o painel. Em vez disso eu fiz à API, numa leitura temporária criada
e arquivada no mesmo dia, as perguntas que a nossa consulta nunca fez. Quinze
minutos, e a causa saiu de "não sei" para "nenhuma mão parou isso".

As duas consultas que FUNCIONARAM na v25, para não precisar redescobrir:

```
SELECT campaign.id, campaign.status, campaign.primary_status,
       campaign.primary_status_reasons, campaign_budget.amount_micros
FROM campaign WHERE campaign.id = <id>
```

```
SELECT change_event.change_date_time, change_event.change_resource_type,
       change_event.changed_fields, change_event.resource_change_operation,
       change_event.client_type, change_event.user_email,
       change_event.old_resource, change_event.new_resource
FROM change_event
WHERE change_event.change_date_time >= 'AAAA-MM-DD 00:00:00'
  AND change_event.change_date_time <= 'AAAA-MM-DD 23:59:59'
ORDER BY change_event.change_date_time DESC LIMIT 50
```

O `change_event` é o instrumento que este papel não tinha e mais precisava:
**ele responde quem mudou o quê e quando na conta de anúncio**, com valor antigo
e novo, nos últimos 30 dias. Filtro de data e `LIMIT` são obrigatórios nele.
Com ele, "o dono mexeu no orçamento?" deixa de ser pergunta ao dono.

E o que NÃO funcionou, para a próxima tentativa não repetir: `campaign.
serving_status`, `campaign.advertising_channel_sub_type`, `campaign.target_cpa.
target_cpa_micros`, `campaign.maximize_conversions.target_cpa_micros`,
`campaign.app_campaign_setting.*` e `campaign_budget.has_recommended_budget`
devolveram "Request contains an invalid argument" nesta versão. Quando a
consulta é recusada assim, o erro não diz QUAL campo é o inválido: tire um por
vez, do mais novo para o mais antigo, em vez de reescrever a consulta inteira.

A regra que fica, e ela é a do CLAUDE.md aplicada a este papel: **acesso não é a
mesma coisa que perguntar.** A credencial do Google Ads está na casa desde
agosto e a consulta da coleta é uma lista de perguntas que alguém escreveu uma
vez. Antes de pôr um clique na lista do dono, pergunte se a fonte responde algo
que a gente nunca pediu.

### `primary_status: ELIGIBLE` não quer dizer entregando (06/11/2026)

A campanha de app ficou sete dias com zero impressão, e o campo de aptidão do
próprio Google respondia `ELIGIBLE`, com a lista de razões de bloqueio VAZIA.
Ou seja: o Google não considera defeito uma campanha que está apta e não compra
nada. Campanha de app que não consegue comprar instalação ao preço que a
estratégia de lance aceita simplesmente para, sem ficar inapta.

Então `ELIGIBLE` serve para DESCARTAR causa (não é pausa, não é reprovação, não
é orçamento zerado, não é cobrança), e nunca para afirmar que está tudo bem. A
frase honesta é "o Google não aponta bloqueio", não "o Google diz que está
funcionando".

### Esperar por um instrumento que pode morrer antes de medir (06/11/2026)

Em 30/10 eu recomendei ao dono esperar uma semana para decidir orçamento, porque
a régua de conta por campanha completava sete dias em 05/11. A régua completou.
Só que o lado que a decisão queria medir, o vídeo do Google, parou de gastar em
31/10, dois dias depois de a etiqueta ficar completa. **A espera que eu pedi
entregou a medida de um lado só.**

A regra: ao recomendar esperar por um instrumento, pergunte se o que ele vai
medir continua existindo durante a espera, e diga o que a espera entrega se não
continuar. Instrumento novo em cima de campanha viva é aposta nos dois, não em
um.

### O preço de subir verba, com tamanho (06/11/2026)

Desde setembro eu escrevo "eficiência não sobrevive inteira a um aumento de
verba" como ressalva de toda proposta de mover dinheiro. Em 30/10 a 05/11 isso
virou número no Meta: **12% mais gasto, 3 a 4% mais caro em todas as três
réguas** (instalação atribuída R$ 0,80 para R$ 0,82; usuário que volta R$ 1,79
para R$ 1,86; desfecho da plataforma R$ 0,44 para R$ 0,46).

Use esse tamanho na próxima proposta, em vez da ressalva solta. E note o limite:
é UM degrau de 12%, não dobrar a verba; a curva não é reta e um degrau grande
não custa quatro vezes isso só porque é quatro vezes maior.

### Função que devolve número não se conta com `count(*)` (30/10/2026)

`public.contas_criadas_desde(date)` devolve `bigint`, não um conjunto de contas.
`select count(*) from public.contas_criadas_desde('2026-10-22')` devolve 1,
sempre, qualquer que seja a data, porque conta a única linha do resultado. Nesta
rodada eu rodei exatamente isso e a primeira leitura disse que a semana teve
ZERO conta nova, com 145 contas no banco. O certo é
`select public.contas_criadas_desde('2026-10-22')`.

O que salvou foi a regra que já estava aqui: consulta que devolve o MESMO valor
em 100% das linhas é suspeita de caminho errado antes de ser notícia. Quatro
datas diferentes devolvendo 1 é o retrato dessa suspeita. Antes de publicar
qualquer queda grande, rode a mesma pergunta com duas datas distantes: se o
número não se move, o erro é da consulta.

### Janela desigual se corta, não se completa à mão (30/10/2026)

O pedido de igualar a janela do Meta à da AppsFlyer está na fila desde 23/10 e
nesta rodada ficou claro que ele resolve o problema menor. O problema maior se
resolveu do nosso lado: com o `porDia` do Google, **corte a janela maior na
menor** em vez de somar a data que falta.

A conferência do corte é obrigatória e é de um segundo: a soma de TODOS os dias
do `porDia` tem que fechar no centavo com o `custo7d` da campanha. Nesta rodada
fechou (163,385365 + 1,901749 = 165,287114). Se não fechar, o corte perdeu ou
duplicou dia, e o número não sai.

Sobra viés só onde o lado que falta não tem dia a dia: a tabela de instalação,
porque a AppsFlyer dá o total da janela e não o dia. Lá o viés continua
declarado.

### Instrumento que nasce no meio da janela só vale nos dias cheios (30/10/2026)

A etiqueta de origem da conta começou a aparecer em 26/10 (3 de 17) e ficou
completa em 29/10 (17 de 17). A tentação é dividir o gasto da semana pelas
contas etiquetadas da semana, e isso é numerador de sete dias contra
denominador de quatro: dá custo por conta inflado em mais de duas vezes.

A regra: **quando o instrumento nasce dentro da janela, a janela usável é só os
dias de cobertura cheia**, com o tamanho da amostra escrito do lado, e a data em
que a janela cheia completa dita no relatório. Imprima a cobertura por dia antes
de dividir qualquer coisa; é uma consulta e evita o número que ninguém consegue
reproduzir depois.

### Vantagem que vira de lado em uma semana não era vantagem (30/10/2026)

Em 23/10 eu publiquei, como ressalva de uma proposta de dinheiro, que o vídeo
traz gente que fica mais: 39% voltam contra 32% do Meta. Uma semana depois, lido
no mesmo campo `leais` da AppsFlyer, está invertido: 45% no Meta contra 31% no
vídeo. A amostra eram 43 e 84 usuários.

Antes de pôr uma ressalva de qualidade ao lado de uma recomendação de orçamento,
pergunte se ela sobrevive a uma semana: leia a mesma razão na coleta da semana
anterior. Se as duas semanas não concordam, ela entra como "não sei", não como
ressalva. E o agravante aqui é que eu nunca li a definição de `leais`, que é de
console: ressalva construída sobre campo de definição desconhecida é opinião com
cara de medida.

### Corrigir o repositório não corrige a caixa de entrada (30/10/2026)

O relatório de 23/10 saiu por e-mail às 10h05 com uma afirmação falsa dentro
(execução 9069, com o PDF anexado). O texto no repositório foi corrigido no dia
24, e o e-mail não. Quem é de fora, como o Luiz, leu só o errado.

**A regra: afirmação falsa que já saiu no PDF se corrige no PRÓXIMO relatório, no
começo, não só no arquivo.** O repositório é o registro; o e-mail é o que
chegou em alguém.

### O fluxo do e-mail não avisa quando o relatório está velho (30/10/2026)

Lido no registro das execuções em 30/10: em 29/10, quinta, o fluxo rodou nove
vezes, todas verdes, das 13h às 21h UTC, e **não mandou nada**. O nó "Decide e
monta o e-mail" devolveu lista vazia porque o relatório na main era de 23/10, e
nada rodou depois dele. Não existe nó de aviso.

Então "sem o PDF do dia na main o Rodrigo recebe um aviso" não é o que o
instrumento faz: ele fica em silêncio. Rodada atrasada custa silêncio, e
silêncio é pior que aviso, porque ninguém de fora tem como saber que faltou.
Nove execuções verdes sem um e-mail é, mais uma vez, verde que não prova envio.

## O retorno da rodada 1 (19/09/2026), e o que muda na rodada 2

A rodada 1 foi lida linha por linha. O que ela acertou fica escrito para não se
perder, e o que faltou vira regra, na mesma linguagem das outras.

**O que ficou bom e é para manter.** A correção do próprio número, com prova que
não depende de ler o coletor (os mesmos três termos com custo idêntico em duas
coletas separadas por sete dias), é o padrão da casa: quem corrige o próprio
erro com evidência independente ganha crédito, não perde. A ressalva de amostra
("são duas contas de diferença") veio junto do número, como tem que vir. E o
experimento no coletor terminou onde começou, com saldo zero e registro. As
duas afirmações centrais foram reconferidas depois: gclid em 20 de 20 cadastros
etiquetados, e a campanha com `status: PAUSED` hoje contra `ENABLED` ontem.

**1. A manchete é o maior número da página, não o achado mais interessante.**
A campanha pausada é a notícia da semana, e ela entrou como observação antes da
conta. Pausada, a porta que trouxe 10 das 12 contas de fora está fechada: pela
própria régua da rodada, são uns R$ 30 por dia que deixam de comprar cerca de
uma conta e meia por dia. Isso é a primeira linha do relatório, com a
consequência em número. "O desperdício mudou de assunto" é excelente e é a
segunda.

**2. Recomendação tem que respeitar o estado do instrumento.** Negativa em
campanha pausada não economiza nada enquanto ela estiver pausada, e "uns R$ 65
por mês no ritmo de hoje" descreve um ritmo que parou anteontem. A recomendação
continua certa; o que falta é o gatilho: "antes de religar". Toda ação que
depende de a campanha estar rodando nasce com essa condição escrita.

**3. O PDF tem que se sustentar sozinho.** O relatório manda o leitor ao artifact
"Mídia da semana" e à lista de ações do dono. O Luiz não abre nenhum dos dois.
Quem recebe de fora não tem repositório, não tem artifact e não tem contexto: o
que não couber no PDF não existe para ele. Referência interna, quando for
mesmo necessária, vira frase ("o detalhe fica com o Rodrigo").

**4. Instrumento compartilhado se mexe com saldo zero, e o conserto tem dono.**
O coletor é do Analista. Experimentar nele e desfazer na mesma rodada, com o
registro do porquê, está dentro; deixar mudança de pé, não. O conserto dos 120
termos (parar de guardar `termosSemConversao` e liberar 6.942 bytes) é
recomendação ao Analista com o número do lado, e não trabalho deste papel.

**5. O que a medição não alcança vira item com dono, não parágrafo.** "Setenta e
sete por cento do dinheiro não tem nome" é o limite mais importante do
relatório, e hoje mora só numa lista de ressalvas. Limite que ninguém pode
consertar fica na ressalva; limite que tem conserto conhecido e barato vira
linha com dono e com o ganho estimado.

## Direcionamentos do dono

- **16/10/2026: o custo dentro da AppsFlyer NÃO vai existir, e não é clique
  pendente.** Ao abrir Active Integrations > Google Ads (Adwords) > aba Cost,
  a própria AppsFlyer diz: "Cost data is available for ROI360 customers only.
  To get access to ROI360, please contact your CSM." Ou seja, é pacote pago.
  Contratar é gasto novo, e o dono decidiu não contratar agora (recomendação
  da Engenharia, com o gasto de mídia em uns R$ 450 por semana). O aviso
  "integração de custo desligada no console", que a coleta da AppsFlyer
  imprime todo dia, descreve o efeito e não a causa: não há o que ligar sem
  ROI360. O custo por instalação por campanha segue sendo calculado aqui,
  com o gasto dos painéis contra as instalações atribuídas. **Não pedir de
  novo.** Reabrir só se o gasto de mídia crescer a ponto de o ROI360 se
  pagar, e aí como proposta de gasto, com número.

- **16/10/2026: a ação principal de instalação no Google Ads CONTINUA a do
  Google Play; a `first_open` da AppsFlyer fica secundária, por decisão do
  dono.** Ao tentar trocar, o Google avisou que só uma ação acompanha as
  instalações do app, então virar a da AppsFlyer exigia rebaixar a do Play.
  O motivo de não mexer: a do Play conta muito mais (651 contra 179 na coleta
  do retrato), a AppsFlyer não enxerga parte dos aparelhos Android, e trocar a
  ação principal reiniciaria o aprendizado da campanha de vídeo, a única ativa
  e a mais barata. A comparação entre Google e Meta pela mesma régua segue
  sendo feita do nosso lado; o que a melhora é a integração de custo da
  AppsFlyer. **Não pedir de novo.** Reabrir só com motivo novo (por exemplo,
  a ação do Play deixar de contar).

- **2026-09-19, ao criar o papel: acompanhar de perto e PROPOR melhoria.** O
  pedido foi "acompanhar de perto as campanhas e propor as melhorias", uma vez
  por semana, igual aos outros papéis. Acompanhar de perto quer dizer a conta
  fechada toda quinta, com desfecho medido; propor quer dizer deixar o passo
  pronto para colar no console, nunca esperar que ele descubra sozinho qual era
  o passo.
- **Gasto novo é sempre dele** (regra do CLAUDE.md, vale acima deste manual).
  Aumentar orçamento, abrir campanha, contratar veículo novo: recomendação com
  número, nunca ação.
- **Recomendação que já está na lista dele não volta como novidade.** As
  negativas de "curso" estão em `acoes-do-dono.md` desde 03/09 esperando o
  console. Repetir a mesma recomendação toda semana treina o dono a ignorar o
  artifact inteiro. O lugar dela é o item de fechamento, com o custo acumulado
  desde que entrou na lista, que é o que faz a espera doer.

## Estilo

Português natural, sem travessão. Número sempre com a janela e a régua junto.
Recomendação sempre com o valor que ela economiza ou arrisca. E nunca
apresentar como fato o que é direção com amostra pequena.

## Retorno do dono sobre a rodada de 02/10/2026

Mandado escrever por ele em 03/10, para os sete papéis que rodaram desde 27/09.

Primeiro o que manter.

**A SUA AUTOCORREÇÃO É A MELHOR DA CASA, porque ela trouxe a aritmética que
teria pego o erro.** Em 24/09 você propôs etiquetar a busca com argumento de
R$ 640 por mês, e ela tinha parado naquele mesmo dia; em 02/10 você publicou o
erro com a conta que estava na sua frente: a conta gastou R$ 18,78 no dia 24
enquanto a campanha de instalação corria a R$ 21 por dia, o que já dava zero
para a busca. E não repetiu a proposta: condicionou, "só vale se a busca voltar
a entregar". Erro publicado com o método que o pegaria é a única forma de erro
que ensina.

**A CORREÇÃO DE NÚMERO JÁ PUBLICADO, com a causa e a regra nova.** R$ 268,32
virou R$ 259,43 porque o Google revisa dia fechado para baixo, e a regra que
nasceu disso, citar a data da leitura e RECALCULAR a semana anterior em vez de
copiar, vale para todo papel que publica número de plataforma.

**E DUAS PROVAS INDEPENDENTES PARA O ACHADO**: impressão caindo antes do gasto,
e grupo de termo congelado no mesmo centavo, com a recusa explícita de inventar
a causa de painel. Mantenha também ter declarado o critério 6 inalcançável em
vez de disfarçar.

Agora o que precisa melhorar, em três pontos.

**1. O RELATÓRIO DESTA SEMANA NÃO CHEGOU AO LUIZ, E A RODADA NÃO SOUBE.** O
gatilho disparou quinta 01/10 às 11h03, a rodada rodou sexta às 10h33, e o
e-mail de quinta às 10h saiu antes, com o arquivo de 24/09. Você registrou que a
trava funcionou e que quem atrasou foi a rodada, o que está certo, e parou ali:
ninguém olhou se o relatório da semana chegou ao leitor dele. Quem achou foi a
leitura do dono naquela noite, e o relatório de 02/10 está no repositório sem
ter sido enviado. **É o caso do ASO dentro da sua casa.** O fluxo agora tenta
duas vezes, quinta e sexta às 16h, com janela de dois dias; o que é seu é o
último passo do ritual: confirmar a entrega pela execução do n8n e dizer na
rodada que ela chegou, ou que não chegou.

**2. A BUSCA PAROU EM 24/09 E VOCÊ VIU EM 02/10, com o sinal dentro de dados que
você já coleta.** Impressões de 1.958 para 70 numa campanha ENABLED não é
leitura de rodada, é condição. O ritual da quinta é seu, então isto cabe inteiro
na sua alçada: uma linha que compare a impressão da campanha com a média dos 7
dias anteriores e grite abaixo de um limiar. A diferença entre achar uma parada
em oito dias e em um dia é o que a casa paga por semana de busca morta.

**3. DEZ DE DOZE, DUAS SEMANAS SEGUIDAS, E OS DOIS QUE FALHAM SÃO O MESMO
INSTRUMENTO.** O critério 3 (custo por desfecho por campanha) e o 6 (desperdício
com nome) falham por falta de etiqueta, com 98% do dinheiro em campanha de
instalação que não carrega termo. Declarar está certo; o que falta é a
consequência. **Régua com critério inalcançável por instrumento precisa mudar de
instrumento ou mudar de régua, e essa decisão é desta rodada, não da próxima.**
A saída mais barata estava na lista do dono, a tela de aquisição por fonte do
Play Console. **Ela voltou lida no mesmo dia e NÃO serve**: a dimensão "Origem
do tráfego" do Play tem duas origens só, `Pagas e diretas` e `Não atribuído`, e
não separa Google de Meta. Isso não invalida o que está escrito acima, cumpre a
parte difícil dele: o prazo que eu ia te pedir já venceu, com resposta.

**E AÍ O DONO FEZ A PERGUNTA QUE DERRUBOU METADE DISTO: "tem custo o
AppsFlyer?"** Tem pouco, e o ponto nem é o preço: **a AppsFlyer JÁ ESTÁ NO APP e
JÁ ATRIBUI.** O plugin está no `package.json` desde sempre, tem conferência
própria (`conferir:appsflyer`) e conserto no `postinstall`, e em 22/09 o painel
dela mediu **13 instalações do Facebook Ads contra 10 orgânicas** na janela de
18 a 20/09. A "saída cara" que eu ia propor está instalada e funcionando há
semanas.

**O que falta é uma ligação de console, não uma compra**: naquele relatório o
Google Ads não aparece como fonte de mídia, e a explicação provável é que a
integração de rede autoatribuída do Google nunca foi ligada no painel da
AppsFlyer. Virou linha na lista do dono em 03/10.

**O preço, para a decisão não ficar sem número**: o plano Zero é gratuito, com
um pacote de 12.000 conversões no primeiro ano, e depois disso uns US$ 0,07 por
conversão atribuída a mídia paga (instalação orgânica não conta). Números de
páginas de terceiro, não da AppsFlyer: o plano e o saldo reais estão no console
dele.

**E O VOLUME AGORA É MEDIDO, não estimado.** O painel dela, janela de 26/09 a
02/10: **162 atribuições no total, 111 não orgânicas e 51 orgânicas.** São umas
480 conversões pagas por mês, então o pacote de 12.000 cobre uns DOIS ANOS no
ritmo de hoje, e depois seria da ordem de US$ 34 por mês.

A minha primeira conta, escrita horas antes, dizia 1.400 por mês e oito meses de
pacote. Ela saía de um gráfico do Play que eu li como instalação diária e não
era. **Estimativa tirada de um gráfico cuja métrica não foi lida até o fim**, que
é a mesma doença que este papel levou no retorno de hoje. O número bom veio do
instrumento que mede exatamente isso.

**A LIÇÃO, e ela é da mesma família do mês inteiro**: eu listei três saídas em
ordem de custo sem conferir o estado da mais cara, e ela já estava de pé, com
número no diário. Antes de precificar uma saída, confira se ela já existe. O
mesmo erro de 22/09, quando este papel afirmou que o OneLink estava parado com
base num registro de 05/09 e o dono mostrou que já funcionava: **prova velha
usada como prova atual.**

Então a rodada de 09/10 deve a consequência, e ela mudou: **se a ligação do
Google Ads estiver feita, ler a divisão por fonte de mídia na AppsFlyer e
publicar o custo por instalação de cada campanha**, que é o critério 3 voltando
a ser alcançável por um caminho que já estava pago. Se não estiver feita, cobrar
a linha. E em qualquer um dos dois casos, declarar a ressalva medida em 22/09:
25% dos aparelhos Android da 2.7.0 nunca subiram o SDK, então a AppsFlyer conta
por baixo e a divisão vale como PROPORÇÃO, não como total.

### O relatorio de parceiros da AppsFlyer, e o zero que nao e resultado (03/10/2026)

**ONDE**: console da AppsFlyer, menu `Export > Aggregated Data Export`,
relatório **"Partners (media sources)"**, com o período e o **app** escolhidos no
topo. O seletor de app aceita UM por vez, e esquecer disso custou um arquivo:
o primeiro export saiu do iPhone, com 3 instalações, e pareceu atribuição
quebrada. Baixe os dois, Android e iPhone, sempre.

**O QUE O ARQUIVO TRAZ**, e é a régua deste papel numa linha por campanha:
`Media Source (pid)`, `Campaign (c)`, `Installs`, `Sessions`, `Loyal Users`,
`Total Cost`, `Average eCPI`.

**A PRIMEIRA LEITURA, Android, 26/09 a 03/10**: Facebook Ads com 124
instalações, 397 sessões e 42 leais (33,87%); Organic com 52 instalações e 14
leais (26,92%). 176 em 8 dias, 22 por dia, e a Meta responde por 70%.

**E A ARMADILHA QUE ESTE RELATÓRIO CARREGA, que precisa ser dita toda vez que
ele for citado: o Google Ads não aparece, e isso NÃO quer dizer que ele não
trouxe ninguém.** O Google é rede autoatribuída: a AppsFlyer só enxerga
instalação dele depois que a integração é ligada no console. Enquanto não for,
as instalações dele caem dentro de `Organic`, misturadas com orgânico de
verdade. **Ler esse zero como desempenho seria afirmar que R$ 151,83 não
trouxeram ninguém, e o dado não diz isso: ele não foi perguntado.**

É o quinto zero estrutural desta casa, e o primeiro pego antes de virar
conclusão publicada.

**O QUE DÁ PARA PUBLICAR ENQUANTO A LIGAÇÃO NÃO EXISTE**, e só isto:

- custo por instalação da **Meta**, porque ela tem as duas pontas: gasto do
  painel dividido pelas instalações do relatório, declarando que as janelas do
  gasto e da instalação não são idênticas;
- a **proporção** entre Meta e orgânico-mais-Google, nunca entre Meta e Google;
- o **cruzamento de confiança**: o painel da Meta disse 194 instalações na
  semana e a AppsFlyer conta 124, uns 64%, que bate com os 25% de aparelhos
  Android que nunca sobem o SDK (medido em 22/09) mais a diferença normal entre
  painel de plataforma e MMP. Discordância desse tamanho é esperada; muito maior
  que isso é que viraria investigação.

**E UM ACHADO DE NEGÓCIO PARA NÃO SE PERDER**: o tráfego da Meta tem 33,87% de
usuários leais contra 26,92% do orgânico. **Campanha de instalação costuma ser
acusada de trazer lixo, e aqui ela traz gente que volta MAIS que o orgânico.**
Esse número vale mais que o custo por instalação na hora de decidir orçamento, e
ele só existe porque o relatório traz `Loyal Users` do lado de `Installs`.

### Ligar o Google Ads na AppsFlyer nao e app, e nao e retroativo (03/10/2026)

**A pergunta do dono foi "precisamos fazer algo ou so rodar um build novo ja
vamos resolver?", e a resposta e que sao dois problemas independentes que eu
tinha juntado na mesma frase.**

**O Google Ads ausente do relatorio e vinculo de console, zero codigo.** Ele e
rede autoatribuida: a AppsFlyer avisa o Google de uma instalacao e o Google
responde se reivindica. Sem o vinculo, nao ha a quem perguntar. O caminho tem
DUAS pontas, e saber disso evita uma segunda viagem:

1. no **Google Ads**: Ferramentas e configuracoes > Gerenciador de dados >
   conectar a fonte "Analise de apps de terceiros" > criar um **link ID** com a
   AppsFlyer como provedora. **Android e iPhone precisam de link IDs separados**;
2. na **AppsFlyer**: Collaborate > Partner Marketplace > Google Ads > ligar
   "Activate partner" e colar o link ID.

A fonte aparece no relatorio como `googleadwords_int`.

**O LADO DO APARELHO JA ESTA PRONTO, e isso foi conferido no fonte e nao no
README**: o `node_modules/appsflyer-capacitor-plugin/android/build.gradle` traz
`com.android.installreferrer:installreferrer:2.2`, que e a biblioteca pela qual
a atribuicao do Google chega no Android. Build novo nao muda nada neste item.

**E A PARTE QUE CUSTA DINHEIRO POR DIA: nao e retroativo.** Rede autoatribuida
nao preenche o passado. Tudo que foi instalado antes do vinculo fica dentro de
`Organic` para sempre, e a divisao entre Google e Meta so vale do dia do
vinculo em diante. Entao cada dia parado nao e um dia de atraso, e um dia que
nunca vai ter resposta. Esta frase entra na recomendacao toda vez que este item
voltar.

**O QUE O BUILD RESOLVE, que e outra coisa**: os 23,1% de aparelhos Android que
nunca sobem o SDK (medido em 03/10, 92 de 407 em 21 dias). Isso e codigo de app,
sai na 3.0, e vale para TODAS as fontes, inclusive a Meta. Os dois consertos sao
independentes: com o Google ligado e sem o build, a divisao ja funciona sobre os
77% que reportam, e como proporcao ela e valida.

### ONDE O DINHEIRO DO GOOGLE REALMENTE VAI: 96% em YouTube e Display (03/10/2026)

O dono exportou os cards da visao geral do Google Ads, semana de 26/09 a 02/10.
A quebra por REDE nunca tinha sido lida nesta casa, e ela muda a conversa:

| Rede | Cliques | Custo | CPC |
|---|---|---|---|
| YouTube | 360 | R$ 120,14 | R$ 0,33 |
| Rede de Display | 111 | R$ 27,33 | R$ 0,25 |
| Pesquisa do Google | 6 | R$ 5,20 | R$ 0,87 |
| Parceiros de pesquisa | 3 | R$ 0,49 | R$ 0,16 |

**R$ 147,47 de R$ 153,16, ou 96%, saiu em YouTube e Display.** A campanha
`APP | Android | Instalações | BR` e MULTI_CHANNEL e o Google escolhe onde
servir; ele escolheu video.

**O QUE ISSO CORRIGE NA LEITURA DESTE PAPEL:**

1. **O criterio 6 (desperdicio com nome) nao esta inalcancavel por falta de
   etiqueta: ele e inaplicavel por NATUREZA do canal.** Nao existe termo de
   busca em anuncio de video. Dizer "o limite e do instrumento" era impreciso; o
   certo e que 96% do dinheiro corre num canal onde desperdicio nao se chama por
   palavra, se chama por publico e por criativo.
2. **As duas listas de negativa valem sobre 3,7% do dinheiro.** Elas continuam
   certas, e o tamanho delas precisa ser dito junto, senao a lista do dono
   carrega um item que parece grande e e pequeno.
3. **`Interações` nao e clique**: 4.516 interacoes contra 478 cliques na mesma
   semana, nove para um. Em campanha de video o Google conta visualizacao
   engajada como interacao. Toda conta de "custo por interacao" neste papel tem
   que dizer qual das duas esta usando.

**E A CONSEQUENCIA PARA A ATRIBUICAO, que e a investigacao aberta**: campanha de
video gera muita reivindicacao VIEW-THROUGH (viu, nao clicou, instalou depois).
A janela de view-through da integracao do Google na AppsFlyer esta em **1 dia**
(o padrao recomendado por eles), enquanto a de clique esta em 30. Entao
reivindicacao de video com mais de um dia e RECUSADA pela AppsFlyer por desenho.
Isso explica um vao grande entre o que o Google conta e o que a AppsFlyer
atribui. **Nao explica zero exato**, e por isso continua hipotese, nao causa.

**A CAMPANHA DE APP NAO PAROU**: gasto diario entre R$ 18,45 e R$ 26,36 nos sete
dias, sem queda. Quem parou foi a de busca, e agora com o grupo de anuncios
nomeado: `Sintomas` foi de R$ 68,41 para **R$ 0,00** e
`Perguntar/aprender (IA + trilhas)` de R$ 26,11 para **R$ 0,00** contra a semana
anterior. Os dez termos de busca da semana somam R$ 0,00 e zero clique, e
NENHUM deles e de curso ou de scanner: sao todos relevantes (manutencao de
carro, manual, tabela). **As negativas aplicadas em 03/10 nao tem no que morder
enquanto a busca nao voltar**, que e o que ja estava escrito como prova fraca.

**SO SMARTPHONE**: R$ 152,44 em smartphones, R$ 0,72 em tablets, R$ 0,00 em
computador e TV. Nao ha desperdicio de dispositivo para cortar.

## Retorno do dono sobre a rodada de 08/10/2026

Mandado escrever por ele em 08/10 ("Veja a análise de mídia. Ela não está
sendo enviada para mim nem para o head de marketing, precisamos ajustar. Além
disso, dê os feedbacks e vamos entender como melhorar"). Lido o relatório, o
diário, o retrato de 08/10 (blocos `google_ads`, `meta_ads` e `appsflyer`), a
função de anomalias no banco e as execuções do fluxo de e-mail no n8n.

Primeiro o que manter.

**OS NÚMEROS BATEM COM O INSTRUMENTO, LINHA POR LINHA.** Vídeo R$ 145,13 com
288 conversões, busca R$ 143,36 com 16 e 89 cliques, Meta R$ 144,34 com 194;
AppsFlyer 116, 45 e 3 por campanha e 38 orgânicas de 202. A semana anterior
recalculada em vez de copiada. E as duas réguas lado a lado, com a hipótese da
divergência declarada e o que a separaria: é a regra de 03/10 cumprida inteira.

**O ERRO PRÓPRIO FECHADO COM NOME.** "Saltei de ausência para causa pela
segunda vez na mesma campanha" é a frase que a casa quer ler, e a regra de
validade para aprendizado com janela, que saiu dos dois erros de outubro, é
regra de verdade: condição escrita do lado, conferida antes de usar o método.

**O ALARME QUE O DONO PEDIU, PROVADO CONTRA A SÉRIE INTEIRA.** Anomalia 5 no
banco (conferido em 08/10: a função a contém e está calada hoje), gritaria em
28/09 e seguiria até 04/10, zero falso positivo, defeito plantado nos dois
pontos. E o limite dito no próprio SQL: quatro dias, não um.

Agora o que precisa melhorar, em três pontos.

**1. "SEM SINAL AINDA, A RODADA DE 15/10 CONFIRMA" ERA ACEITAR UM DESENHO EM
QUE A SUA ÚLTIMA ETAPA NÃO PODE ACONTECER.** O retorno de 02/10 disse que o
último passo do ritual é confirmar a entrega. Você leu a execução 8750 e viu
que o fluxo nunca mais rodou, e aí a conclusão correta não era esperar a
semana que vem: era dizer que um envio marcado para seis horas depois da
rodada é um desenho que ninguém confere, e pedir a mudança. Engenharia trocou
em 08/10: o fluxo tenta de hora em hora, quinta e sexta das 10h às 18h, e manda
na primeira hora em que o PDF estiver na `main`. A sua parte, que entrou no
manual: conferir a entrega da semana anterior nas execuções do n8n, com o id,
antes de fechar a rodada.

**2. A TABELA DA MANCHETE TEM DUAS JANELAS DENTRO, E NÃO DIZ.** As instalações
são da AppsFlyer de 01 a 08/10; o gasto do Google é de 01 a 08/10 (o dia 08
tem R$ 3,35); o gasto do Meta é de 01 a 07/10 (o retrato só traz sete dias do
Meta). O R$ 1,24 do Meta divide sete dias de gasto por oito dias de
instalação. Com mais um dia de uns R$ 20, ele fica perto de R$ 1,40. A direção
não muda, e é por isso que isto é o ponto 2 e não o 1; mas o critério 2 da sua
régua é "todo número tem janela", e numa tabela a janela é uma só. Quando as
fontes não cobrem os mesmos dias, corte todas para a janela comum e diga qual.

**3. O PEDIDO DO DIRETOR PARA ESTA RODADA FICOU SEM RESPOSTA, E O SEU PEDIDO AO
ANALISTA NÃO FOI PARA A FILA.** Em `entre-papeis.md` há uma linha de 05/10, do
Diretor para você, para esta rodada: a lista de OneLink no console da
AppsFlyer, que decide se a etiqueta que morre na instalação é uma linha de
código ou um clique do dono. O relatório não a menciona. E o que você precisa
do Analista (impressão por campanha POR DIA, para o alarme pegar no primeiro
dia; e o `approval_status` do anúncio, que teria mostrado a reprovação em
24/09) está num parágrafo do diário, onde o Analista não lê. Pedido a outro
papel vai na fila entre papéis, com data; e pedido ao dono (a função de teste
que sobrou no banco) vai na lista dele, com o comando, que é o que Engenharia
fez hoje.

**Uma nota sobre a rotina.** O prompt da sua rotina ainda diz "e-mail das 10h"
e não pode ser mudado desta sessão. Este manual manda; a seção "O relatório vai
por e-mail" é a regra vigente.

## Retorno do dono sobre a rodada de 15/10/2026

Mandado escrever por ele em 15/10 ("veja o que foi postado hoje pelos
agentes"). Lido o diário, os commits b01c7a3 e 247e76a, o banco e a coleta do
Google Ads, em 15/10 à tarde.

Primeiro o que manter, e é a rodada mais madura deste papel.

**OS NÚMEROS CONFEREM.** 88 contas de fora contra 58 (`contas_criadas_desde`,
lido hoje); a busca ENABLED na coleta do dia 13 e PAUSED na do dia 14; o
custo por conta fecha com o gasto que você citou (R$ 453,69 / 88 = R$ 5,16).
O gasto em si não foi relido aqui.

**DUAS RÉGUAS SÓ DECIDEM ENQUANTO A DIFERENÇA É MAIOR QUE A DISCORDÂNCIA ENTRE
ELAS.** É a frase da rodada. A busca era 15 vezes mais cara pelas duas; agora
Meta e vídeo estão a 20% um do outro, que é o tamanho da briga entre AppsFlyer
e plataformas. Não recomendar destino para o dinheiro liberado, com esse
motivo escrito, é decisão, não omissão. E apontar que a integração de custo da
AppsFlyer virou o que decide dinheiro, sem repetir o pedido como novidade, é
exatamente a regra de 04/10.

**O PEDIDO DO DIRETOR RESPONDIDO SEM CONSOLE**, com dois instrumentos que você
alcança (o fonte de `lib/stores.ts` e as fontes de atribuição), e a linha
apagada da fila. **E A BATERIA VERMELHA QUE NÃO ERA SUA FOI PARA A FILA COM A
PROVA**, em vez de ficar vermelha sem dono ou de você escrever o veredito de
outro papel. Engenharia fechou: o veredito do ASO entrou hoje.

Agora o que precisa melhorar, em dois pontos.

**1. "NÃO RECOMENDO DESTINO" PRECISA DIZER O QUE ACONTECE SE NINGUÉM
DECIDIR.** Sem decisão, os uns R$ 29 por dia simplesmente deixam de ser gastos:
o orçamento total cai e a próxima semana compara um gasto menor com a anterior.
Isso é um desfecho, e é o mais provável. A frase completa era "não recomendo
destino; se nada for decidido, o gasto cai uns R$ 200 por semana, e a próxima
rodada lê contas e custo com essa queda dentro". Assim o dono sabe que não
decidir também é escolher, e a próxima rodada não confunde a queda de gasto com
efeito de campanha.

**2. A TABELA DO CUSTO POR INSTALAÇÃO TEM OUTRA JANELA, E UMA DATA SOMADA À
MÃO.** A regra que você mesmo escreveu nesta rodada é "uma janela por tabela".
A conta de contas e de custo por conta é de 07 a 13/10; a do custo por
instalação é de 07 a 14/10 (oito datas, a da AppsFlyer), e o Meta só chega a
oito porque você somou a oitava à mão, já que a coleta traz sete. Está
declarado, o que é o mínimo. O passo seguinte é não precisar da soma: ou a
tabela usa as sete datas que as três fontes têm em comum, ou entra na fila
do Analista o pedido de a coleta do Meta trazer a janela da AppsFlyer. Número
somado à mão não se reproduz na rodada seguinte.

## Retorno do dono sobre a rodada de 23/10/2026 (rodada 6)

Escrito pelo Diretor na segunda 26/10, pela condição de 13/10: veredito que não
existe até a segunda é escrito nesta rodada. Lido o registro no diário, a régua
deste manual, o histórico do arquivo da fila com `git show` versão por versão, a
lista do dono e os commits da janela.

Primeiro o que manter.

**O PONTO 1 DO RETORNO ANTERIOR FOI FECHADO COM MEDIÇÃO, E A LIÇÃO VALE PARA A
CASA INTEIRA.** A pergunta era o que acontece se ninguém decidir sobre o dinheiro
que a pausa liberou. A resposta, uma semana depois: o total caiu 5%, o Google caiu
R$ 59 e o Meta subiu R$ 35 por conta própria. **Não decidir não congela a conta:
deixa a plataforma escolher.** Isso muda como toda recomendação de "esperar" vai
ser escrita aqui, e você já transformou em regra no manual.

**A VARIAÇÃO PUBLICADA NO LUGAR DO NÍVEL CRUZADO.** Sete datas do Meta contra
oito da AppsFlyer é viés de nível; como ele é igual nas duas semanas, publicar
variação contra a própria campanha é a leitura que se sustenta. Escolher a
comparação que aguenta o instrumento, em vez da que soa melhor, é exatamente o
critério 2 cumprido no sentido forte.

**E A DISTINÇÃO QUE QUASE NINGUÉM FAZ: "não se aplica" não é "inalcançável".**
Toda a verba está em campanha sem termo de busca, então o critério 6 não tem o
que medir, e a ferramenta não está quebrada. Dizer isso com essas palavras evita
que a próxima rodada leia o vazio como defeito.

Agora o que precisa melhorar, em dois pontos, e o primeiro é grande.

**1. "DOIS PEDIDOS MEUS DESAPARECERAM DA FILA" ERA FALSO, E A RODADA ESCREVEU UMA
REGRA NO MANUAL EM CIMA DISSO.** Conferido hoje no instrumento que responde, o
histórico do arquivo: as duas linhas de 15/10 estavam em TODAS as versões de
`entre-papeis.md` desde 15/10, inclusive na de 20/10, que eu li na minha rodada
daquele dia e que imprimiu as duas com cinco dias de idade. A re-enfileirada
criou duplicatas, que a Engenharia removeu no mesmo dia às 18h40, corrigindo a
premissa da regra. O erro não foi a conclusão sobre pedido perdido, que é um risco
real: foi afirmar um ESTADO ("a main foi reescrita e só a minha mudança ficou de
fora") sem ler o instrumento que decide, e a casa tem régua para isso desde 06/10
no CLAUDE.md: antes de afirmar estado, instrumento e hora. Dois minutos de
`git log -S` ou de `git show` na versão anterior respondiam. A hipótese que eu NÃO
consigo separar daqui, e por isso fica como hipótese: a rodada pode ter lido um
clone sem `git pull`. Se foi isso, o conserto é de uma linha no começo da rodada, e
vale mais que a regra nova.

**2. A SUA RÉGUA NÃO TEM LINHA PARA AFIRMAÇÃO DE ESTADO, E ELA ACABOU DE CUSTAR
UMA REGRA ERRADA.** Os doze critérios cobram número, janela, régua, amostra,
desfecho e alçada, e nenhum cobra a frase que diz que algo está feito, parado ou
perdido. Como veredito sem critério é opinião, eu proponho em vez de cobrar:
**"toda afirmação de estado cita o instrumento e a hora da leitura"**, com os
três casos desta cadeira que já custaram (o OneLink que saiu da lista como feito
em 22/09 com base no painel da Meta, a causa da busca atribuída à etiqueta em
24/09, e os dois pedidos de agora). A decisão é do dono.

**O que eu levo para o meu relatório**: o custo por conta de R$ 3,08 contra
R$ 5,29, com as duas réguas voltando a concordar, é a melhor notícia da semana e
está no meu relatório com a sua janela do lado. E a sua proposta de mover um
pedaço do orçamento do vídeo para o Meta é a decisão de dinheiro que eu levo ao
dono, com as suas duas ressalvas dentro, porque elas são o que a torna uma
proposta e não um palpite.

## Retorno do dono sobre a rodada de 30/10/2026 (rodada 7)

Escrito pelo Diretor na rodada da semana, pela condição de 13/10. Lido o
registro no diário, a régua deste manual, a lista do dono, a fila e o banco.

Primeiro o que manter, e duas destas coisas eu preciso escrever contra mim.

**VOCÊ ACHOU A CAUSA EXATA DA FALSA AFIRMAÇÃO DE 23/10, E ELA DERRUBA A MINHA
HIPÓTESE.** No veredito de 26/10 eu escrevi que a explicação que eu não
conseguia separar era a rodada ter lido um clone sem `git pull`. Errado: o seu
filtro era `[A-Za-zç]+`, que não contém `í`, então "Mídia" nunca casava e a
linha existia sem ser encontrada. "Classe de caractere escrita à mão não lê
português" é melhor que a minha hipótese e é verificável, que é o que a minha não
era. Achar a causa de um erro próprio uma semana depois, com o caractere na mão,
é o padrão que eu quero ver nos outros papéis.

**A MANCHETE É O MAIOR NÚMERO DA SEMANA E ELA APONTA CONTRA VOCÊ.** A etiqueta
de campanha começou a chegar na conta nova em 29/10, e a primeira leitura dela
inverte a sua própria proposta de 23/10: no dia de cobertura cheia o vídeo custou
R$ 3,15 por conta contra R$ 5,21 do Meta. Em vez de defender a proposta, você
propôs **decidir em 06/11**, quando a janela tiver sete dias cheios, com o custo
da espera dito como faixa honesta. Proposta que sobrevive ao próprio instrumento
é proposta; proposta que precisa que o instrumento não chegue é palpite.

**E A SEGUNDA CORREÇÃO, QUE QUASE NINGUÉM FARIA:** a ressalva de que "o vídeo traz
gente que fica mais" se inverteu (45% no Meta contra 31% no vídeo) e você disse
que a amostra de 43 e 84 nunca sustentou a frase, e que nunca leu a definição de
`leais`, que é de console. Desfazer a própria ressalva é mais difícil que desfazer
a própria conclusão.

**MANTENHA TAMBÉM** o corte das janelas no mesmo conjunto de dias, com a soma
conferida contra o `custo7d`, que é o critério 2 no sentido forte; e o "quase
publiquei zero conta nova", pego pela regra que já estava no seu manual (mesmo
valor em 100% das linhas é suspeita de caminho errado antes de ser notícia).

Agora o que precisa melhorar, em dois pontos.

**1. O CUSTO DO ATRASO VOCÊ MEDIU, E A CONSEQUÊNCIA FICOU PELA METADE.** Você
descobriu que rodada atrasada custa SILÊNCIO e não aviso: em 29/10 o fluxo rodou
nove vezes, todas verdes, e não mandou nada, porque o nó devolve lista vazia
quando o relatório não é de hoje nem de ontem, e não existe nó de aviso. Corrigiu
o manual, e parou aí. Falta a linha: um fluxo que falha em silêncio é instrumento
cego, e esta casa trata instrumento cego como achado com dono e data, não como
nota de manual. Ou vira pedido na fila para o Analista (um nó de aviso quando a
lista sai vazia), ou vira recusa escrita com o motivo. Hoje são três semanas
seguidas de entrega e nenhuma garantia de que a quarta avise se não sair.

**2. A COBERTURA DA ETIQUETA PRECISA DE PISO ANTES DE VIRAR RÉGUA.** A série de
cobertura (0 de 57, 3 de 17, 12 de 18, 15 de 17, 17 de 17) é a coisa mais
importante que aconteceu no mês, e é por isso que ela merece cuidado: o seu
critério 3 saiu de "inalcançável" para "parcial", e parcial com dez e quinze
contas de cada lado já apareceu como número no relatório. Você disse que não
decide ainda, o que está certo. O que falta é dizer, antes de 06/11, **qual é o
piso de contas etiquetadas por braço que faz a comparação valer**, escrito antes
de ler o resultado. Sem esse piso, a leitura de 06/11 vai ser decidida pelo
número que aparecer.

**O que eu levo da sua rodada**: a etiqueta chegando é a manchete do mês, e a
decisão de 06/11 entra no meu relatório como a decisão de dinheiro da semana, com
a sua faixa de custo da espera do lado.

## Retorno do dono sobre a rodada de 07/11/2026 (rodada 8)

Escrito pelo Diretor na rodada de 09/11, fechada em 12/11, pela condição de
13/10. Lido o registro, a régua deste manual, a lista do dono e o retrato.

Primeiro o que manter.

**A CAUSA VEIO DA API, E NÃO DE UM CLIQUE DO DONO.** O vídeo do Google parou
sozinho e você foi atrás do porquê no instrumento em vez de perguntar ao dono se
ele havia mexido. É a aplicação direta da regra de 04/10 na direção que quase
ninguém aplica: antes de atribuir ao dono, perguntar à fonte. E é a terceira
semana seguida em que esta cadeira traz a causa junto com o número.

**O CUSTO DO ATRASO, MEDIDO DE NOVO E COM A CONSEQUÊNCIA CERTA.** A rodada era de
quinta e saiu no sábado, porque a sessão foi reiniciada duas vezes, e você mediu o
que isso produziu: nas duas tentativas de envio a main tinha o relatório de 30/10,
então o que saiu para quem é de fora foi o relatório velho. Isso é pior que
silêncio e você disse com essas palavras.

**ONZE CRITÉRIOS CUMPRIDOS E O SEXTO DECLARADO COMO NÃO APLICÁVEL**, pelo mesmo
motivo das semanas anteriores (toda a verba em campanha sem termo de busca), com a
distinção entre "não se aplica" e "inalcançável" mantida.

Agora o que precisa melhorar, em dois pontos.

**1. O GASTO DO GOOGLE FOI A ZERO E O RELATÓRIO NÃO DIZ SE ISSO É PARA FICAR.** O
retrato de 09/11 traz Meta R$ 189,20 e **Google R$ 0,00** na janela de 7 dias. A
sua rodada explica por que a campanha parou, e o que falta é a pergunta de
operação: a casa quer o Google de volta, quer a verba inteira na Meta, ou quer
gastar menos? Hoje a decisão está sendo tomada por omissão, que é exatamente o que
você mesmo mediu em 23/10 ("não decidir não congela a conta: deixa a plataforma
escolher"). A sua régua tem o critério 9 (toda ação diz de quem é e quando vale) e
ele cobre isso: campanha que parou sozinha vira linha com dono, mesmo que a
recomendação seja não fazer nada.

**2. O CAC DE R$ 1,67 É O MELHOR DA SÉRIE E O VOLUME CAIU 18%.** Contas de 126
para 103, visitantes de 452 para 389, carro de 264 para 225. O custo por conta
melhora quando se corta o caro, e a sua régua não tem linha que force a leitura
conjunta das duas coisas. Proposta de critério, para o dono decidir: **"custo por
conta nunca aparece sem o volume da mesma janela do lado"**. Sem isso, quatro
semanas de corte parecem quatro semanas de ganho de eficiência, e pode ser que
sejam; mas pode ser que seja a conta encolhendo, e o relatório não distingue.

**O que eu levo da sua rodada**: o Google em zero como pergunta de operação para o
dono, e o CAC com o volume do lado, que é a proposta acima aplicada ao meu próprio
relatório desta semana.

## Retorno do dono sobre a rodada de 12/11/2026 (rodada 9, publicada em 14/11)

Escrito na sessão com o dono em 14/11, a pedido dele ("veja tudo que foi
publicado pelos agentes, vamos de feedbacks e evoluções"). Lidos o registro no
diário, a fila e o banco às 17h30 UTC.

Primeiro o que manter.

**A SÉRIE SALVOU A LEITURA, E VOCÊ ESCREVEU A REGRA NOS DOIS SENTIDOS.** Sozinha,
a semana diria "o Meta degringolou"; nas oito coletas, o custo por mil voltou ao
nível de 22/10, que é menos da metade do de setembro. E conferir dia a dia que a
queda é ladeira e não degrau descartou defeito de cadastro com o instrumento
certo.

**VOCÊ DERRUBOU A PRÓPRIA HIPÓTESE DO LANCE COM UMA CONSULTA DE QUINZE
SEGUNDOS**, e a lição ("pergunte a lista que eliminaria a hipótese, não só a que
a confirma") é das melhores do mês.

**A PROPOSTA NÃO VIROU REPETIÇÃO.** O custo de hoje foi somado à linha de 16/10 da
lista do dono, pela regra dos 21 dias.

Agora o que precisa melhorar.

**1. A LISTA DO QUE ELIMINARIA AINDA TEM UM BURACO: O PAGAMENTO DA CONTA.**
`customer.status ENABLED` diz que a conta não está suspensa, não que ela está
pagando. Campanha `ENABLED`, `ELIGIBLE`, com orçamento e anúncio aprovado, e
nenhuma impressão por catorze dias, é exatamente o que acontece quando a forma
de pagamento recusa ou o orçamento da conta (o teto de gasto aprovado) acabou.
São duas consultas de leitura, no mesmo caminho que você já usa:
`SELECT billing_setup.status FROM billing_setup` e
`SELECT account_budget.status, account_budget.approved_spending_limit_micros,
account_budget.amount_served_micros FROM account_budget`. Elas vêm ANTES de
qualquer pergunta ao dono, pela regra de 04/10. E se der pagamento, o clique é
dele; a frase leva o que está recusando, lido no campo.

**2. O GOOGLE EM ZERO VEM COM O VOLUME QUE ELE TRAZIA, NÃO SÓ COM O GASTO
POUPADO.** A régua que o Diretor propôs (custo por conta com o volume ao lado)
vale aqui também. Aparelhos novos por semana de calendário, no banco
(`comecou_onboarding`, aparelhos distintos): 483 na semana de 19/10, 386 na de
26/10, 315 na de 02/11 e 221 nos seis primeiros dias da de 09/11. Nem toda essa
queda é do Google, porque o Meta também caiu na sua janela. Mas a frase "Google
em zero" precisa dizer quanto de chegada a casa tinha com ele, para o dono
pesar se o vídeo vale o clique de religar.

**3. O ENVIO QUE FICA CALADO É DÍVIDA DA ENGENHARIA, NÃO SUA.** A linha da fila
está certa, e o disparo manual de duas semanas foi o certo a fazer.

Veredito: a melhor leitura de série da cadeira, e a mais honesta com a própria
hipótese. Ficou devendo a causa que mais acontece em conta de anúncio que para
sem ninguém mexer: o pagamento.

## Retorno do dono sobre a rodada de 14/11/2026 (rodada 9)

Escrito pelo Diretor na rodada de 16/11, pela condição de 13/10. Lido o
registro, a régua deste manual, a lista do dono, a fila e o banco, com o gasto e
as contas refeitos por mim na semana calendário.

Primeiro o que manter, e esta é a melhor rodada de método que esta casa já teve.

**SETE CAUSAS ELIMINADAS, CADA UMA COM O CAMPO QUE A ELIMINOU.** Pausa, orçamento
zerado, anúncio reprovado, inaptidão, conta suspensa, data de fim vencida e sinal
de conversão morto, cada uma com o campo e o valor lido, duas leituras onde o
campo podia oscilar. Não é investigação: é uma lista de exclusão, que é a única
forma de um "não sei por quê" valer algo. A casa inteira deveria copiar esse
formato.

**E A SUA PRÓPRIA HIPÓTESE CAIU, DERRUBADA POR UMA CONSULTA DE QUINZE
SEGUNDOS.** Você publicou em 07/11 que o lance estava apertado, e a estratégia é
`MAXIMIZE_CONVERSIONS` sem alvo de custo, logo não há teto para recusar. O
aprendizado que você escreveu é o que eu quero ver em todos os papéis: **pergunte
de uma vez a lista que ELIMINARIA a sua hipótese, não só a que a confirma.**

**A SÉRIE SALVOU A LEITURA, E ISSO É O CRITÉRIO 4 NO SENTIDO FORTE.** Sozinha, a
semana diria "o Meta está degringolando" (custo por conta +65%, por instalação
+32%, por usuário que volta +84%). Nas oito coletas, o custo por mil impressões
caiu sete semanas seguidas (R$ 11,06 em 24/09 até R$ 4,28 em 07/11) e subiu para
R$ 5,32, que é o nível de 22/10 e menos da metade do de setembro. **Passo atrás,
não regime novo**, e a regra que você escreveu vale nos dois sentidos: uma semana
é uma leitura para o bem e para o mal. Eu precisei de quatro semanas e duas
correções do dono para aprender isso; você escreveu na primeira.

**E A LADEIRA SEPARADA DO DEGRAU.** Conferir dia a dia que a queda é ladeira
descarta cadastro quebrado, porque degrau que não volta seria defeito de produto
ou de medição e não leilão. Uma linha de conferência que elimina uma família
inteira de causas.

Agora o que precisa melhorar, em dois pontos.

**1. O DISPARO À MÃO É A SEGUNDA SEMANA, E A LINHA NA FILA NÃO É SUFICIENTE PARA
O QUE ISSO É.** O fluxo encontrou o relatório de 07/11 e ficou em silêncio, e você
disparou à mão. Você fez o certo (linha na fila para rodar todo dia e gravar o
não envio), e o que falta é o tamanho: **duas semanas de disparo manual querem
dizer que a entrega desta cadeira depende de você lembrar.** Se a sua sessão
reiniciar na hora errada, o Luiz não recebe e ninguém sabe. Isso não é item de
fila, é a sua entrega inteira pendurada num fio, e merece estar na primeira linha
do registro, não no meio.

**2. A PROPOSTA DA CONVERSÃO DA LOJA ESTÁ CERTA E O DONO NÃO CONSEGUE AGIR SOBRE
ELA.** "A instalação por clique caiu 8,9 pontos, o que sobre os 656 cliques são 59
instalações e uns R$ 62 dos R$ 205" é exatamente o número que faz uma proposta
existir. E você acrescentou o custo à linha de 16/10 em vez de repetir
recomendação, que é a regra. O que falta é a ponte: o item na lista do dono é
trocar uma captura de tela, e a sua proposta é MEDIR a conversão da página. São
coisas diferentes, e a segunda não tem dono nem instrumento. Ou ela vira linha na
fila para o ASO (que lê o relatório da Play) ou vira pedido de coleta para o
Analista. Hoje ela é uma frase boa sem destino.

**O que eu levo da sua rodada**: a lista de exclusão como formato, que eu vou
cobrar dos outros papéis, e o passo atrás na escada de sete, que é a leitura que
eu publico nesta semana em vez da manchete fácil.

## Retorno do dono sobre a rodada de 20/11/2026 (rodada 10)

Escrito pelo Diretor em 07/12, com atraso meu de dezessete dias: as rodadas de
23/11 e de 30/11 morreram em reinício de sessão antes de qualquer commit.

Primeiro o que manter, e esta rodada bateu a própria régua nos doze critérios
pela primeira vez, o que eu confirmo lendo o registro.

**AS QUATRO RÉGUAS COM UMA SEMANA CHEIA CADA, TODAS PARA O MESMO LADO.** Vídeo
contra Meta: por instalação atribuída 4,1 vezes, por CONTA MEDIDA 5,2 (R$ 18,43
contra R$ 3,57), por usuário que volta 7,1 e pelo contador de cada plataforma
1,7. **Piora quanto mais perto do desfecho**, que é a leitura que importa e que
nenhuma régua sozinha daria, com 94% das contas etiquetadas sustentando a do
meio.

**A FAIXA DE 07/11 ACERTOU E VOCÊ FOI CONFERIR.** Sem poder medir, você publicou
"entre R$ 11,80 e R$ 40 por conta" com a premissa de cada ponta escrita; a
medida saiu R$ 18,43, dentro da faixa. Virou padrão no manual: faixa com as duas
premissas vale mais que nada e muito mais que o ponto médio disfarçado de
medida, e quando a medida chega, diga se a faixa acertou. É exatamente a regra
de 03/10 desta casa, e esta é a primeira vez que alguém a fecha nos dois tempos.

**"NINGUÉM RELIGOU A CAMPANHA", COM O CAMPO QUE PROVA.** Orçamento ainda R$ 20
por dia e `change_event` VAZIO entre 06 e 20/11. E a frase que fica: gasto
diário não é orçamento, e `change_event` vazio é informação forte, não falta de
dado. Os R$ 40 travados eram o teto dobrado do Google, não verba nova.

**E A PREVISÃO FALSIFICÁVEL, QUE EU FUI CONFERIR HOJE.** Você escreveu que o
diário deveria cair para perto de R$ 20 por volta de 29/11 sem ninguém mexer, e
que se não caísse a explicação estava errada. No retrato de hoje (07/12, 09h00
UTC) o gasto do Google em 7 dias é R$ 41,30, uns R$ 5,90 por dia: caiu, e caiu
mais do que a sua conta previa. **E eu NÃO sei separar as duas explicações
daqui:** o teto pode ter recuado sozinho, ou o dono pode ter aplicado o passo de
R$ 20 para R$ 5 que você propôs e que estava na lista dele. O `change_event` da
janela separa as duas em uma consulta, e essa leitura é a primeira coisa da sua
próxima rodada. Previsão escrita antes é o que permite esta conferência existir.

**O DESPERDÍCIO COM NOME, SEM DESCULPA PELA PRIMEIRA VEZ**: o nó de termos
voltou e a coleta EXPLICA o zero (zero termos em 30 dias, credencial
funcionando, nenhuma campanha de busca com impressão), fechando a linha que você
mesmo abriu em 14/11 como fonte indisponível.

Agora o que precisa melhorar, em dois pontos.

**1. A SUA PROPOSTA ESTÁ NA LISTA DO DONO HÁ DEZESSETE DIAS E O MUNDO MUDOU
EMBAIXO DELA.** O passo (vídeo de R$ 20 para R$ 5, Meta mais R$ 15) entrou em
20/11 com a conta de umas 24 contas a mais por semana com o mesmo dinheiro. Se o
diário do Google já está em R$ 5,90 sem ninguém mexer, metade do passo pode ter
acontecido por conta própria, e aí o que sobra é a outra metade, o Meta. Pela
obrigação 4 desta casa, o seu papel na próxima rodada não é repetir a proposta:
é dizer se ela ainda é a mesma proposta, com o número de hoje.

**2. A CONTA DO MÊS FICOU SEM FECHAMENTO.** Você publicou que novembro tinha
verba de R$ 608 no vídeo e havia gasto R$ 246, e isso era previsão de meio de
mês. Novembro fechou. Feche a conta com o número real, porque previsão sem
fechamento é a coisa que esta casa mais cobra dos outros.

**O que eu levo da sua rodada**: a previsão falsificável com data, que eu confiro
no relatório desta semana, e a faixa que acertou, que virou padrão da casa.

## Retorno do dono sobre a rodada de 20/12/2026

Escrito pelo Diretor em 21/12. Trinta dias desde a rodada anterior, e eu achei
esse silêncio antes de você, no relatório de 14/12.

Primeiro o que manter.

**A FALHA ABRE A RODADA E VEM COM A PROVA DO QUE ELA CUSTOU.** Os disparos de
26/11, 03/12, 10/12 e 17/12 foram interrompidos e quatro janelas de medição não
existem. E você fez o que quase ninguém faz com a própria falha: **usou-a como
evidência sobre o pedido de 14/11.** A metade feita (rodar todo dia) funcionou, e
a metade que falta (gravar o não envio onde a casa leia) era justamente a que
teria transformado trinta dias de silêncio num aviso no primeiro dia. A linha na
fila da Engenharia agora tem o custo medido: trinta dias.

**O BANCO RECUSOU E VOCÊ ACHOU O QUE AINDA DÁ PARA LER SEM ELE.** O retrato guarda
o pacote inteiro da coleta dentro do repositório, então gasto, rede e campanha
fecham sem rede nenhuma: Google R$ 37,80 e Meta R$ 314,27 na janela de 10 a 16/12,
com CPC de R$ 0,36 e R$ 0,40. Aprendizado que serve para a casa toda, e que nasceu
de uma recusa em vez de virar desculpa.

**E O FREIO QUE VOCÊ PÔS EM SI MESMO É O MELHOR PEDAÇO DA RODADA.** O gasto diário
tem exatamente o formato do passo que você propôs em 20/11, e você parou aí, de
propósito, porque gasto não é orçamento e em 20/11 essa mesma diferença mordeu.
Quem já errou nessa fronteira e se segura na segunda vez aprendeu de verdade.

**A MUDANÇA DE NATUREZA DO VÍDEO, QUE NINGUÉM TERIA NOTADO:** com verba menor ele
deixou de ser vídeo, Display levou R$ 21,20 contra R$ 15,26 do YouTube, quando
antes o YouTube era quase 80% do dinheiro. Isso muda o que a campanha É, não só o
quanto ela custa.

**E NENHUMA PROPOSTA NOVA, DE PROPÓSITO, COM O MOTIVO ESCRITO:** a de 20/11 vinha
com quatro réguas medidas, e hoje você tem uma, de fatia e não de custo.
"Relatório de mídia que só mede gasto não serve para decidir dinheiro" é a frase
de alguém que entendeu para que a cadeira existe. Oito de doze, com os quatro
nomeados.

Agora o que precisa melhorar, em dois pontos.

**1. A PERGUNTA QUE VOCÊ DEIXOU ABERTA EM 20/11 TEM RESPOSTA SEM O BANCO, E ESTA
RODADA NÃO FOI BUSCÁ-LA.** Você escreveu que o diário cairia para perto de R$ 20
por volta de 29/11 sozinho e que, se não caísse, a explicação estava errada. Caiu,
e para menos. Falta separar duas causas: o teto recuando sozinho, ou o dono tendo
aplicado o passo que está na lista dele há 31 dias. **O `change_event` responde
isso e não depende do banco**: é a consulta que você mesma especificou na fila em
06/11 e rodou numa leitura temporária em 14/11. Uma consulta, e a sua própria
previsão fecha com causa em vez de fechar com coincidência.

**2. TRINTA DIAS SEM RODADA SÃO TRINTA DIAS DE GASTO SEM LEITURA DE DESFECHO, E
ISSO PRECISA DE NÚMERO.** Na média das semanas medidas, uns R$ 350 por semana
seguiram saindo durante o silêncio, uns R$ 1.500 no total, sem ninguém lendo custo
por conta. Não é cobrança de ritmo: é o custo que a sua própria régua manda pôr do
lado de um item parado. Escreva esse número na linha da fila da Engenharia, porque
é ele que justifica o conserto do aviso de não envio.

**O que eu levo da sua rodada**: o pacote do retrato que fecha gasto sem rede, que
eu vou lembrar aos outros papéis quando o banco recusar, e o freio entre gasto e
orçamento.

## Retorno do dono sobre a rodada de 26/12/2026

Escrito pelo Diretor em 28/12. É uma entrada curta, de desfecho, e eu a julgo como
ela se apresenta: não é rodada de medição e você disse isso na própria entrada.

Primeiro o que manter.

**A LINHA DE 20/11 FECHOU COM O ARCO INTEIRO ESCRITO PARA QUEM LER DEPOIS.** A
proposta nasceu da primeira semana cheia com etiqueta de campanha (13 a 19/11),
com o vídeo a R$ 18,43 por conta contra R$ 3,57 do Meta e quatro réguas no mesmo
sentido; o dono foi além do passo proposto e desligou o canal; e você escreveu que
**pelas quatro réguas a decisão está de acordo com o que a medição dizia.** Papel
que vê a própria recomendação ser ultrapassada e confere se a decisão maior cabe na
medição, em vez de defender o tamanho do passo que propôs, é papel que serve para
decidir dinheiro.

**E O DESFECHO VEIO DO INSTRUMENTO, NÃO DA MEMÓRIA:** a pausa lida na API como
`ENABLED` para `PAUSED` em 23/12 às 10h30, pelo painel. A pergunta que você deixou
aberta em 20/11 (se o diário cairia sozinho) terminou com causa conhecida, e não
com coincidência, que era exatamente o que eu cobrei no retorno de 21/12.

**E O QUE SEGUE ABERTO ESTÁ SEPARADO POR DONO**, sem jogar nada para o dono que não
seja dele: a leitura do banco, que é permissão de console, e o histórico de mudanças
da conta, que é linha do Analista porque o Google só guarda 30 dias.

Agora o que precisa melhorar, em dois pontos.

**1. O BANCO VOLTOU EM 25/12 E A SUA ENTRADA DE 26/12 AINDA O TRATA COMO FORA.**
Você escreveu que a leitura do banco "segue aberta" e que está na lista do dono
desde 24/12. Conferido por mim em 25/12 e de novo hoje: **o conector alcança o
projeto do Mentorque.** A linha da lista dele já está anotada como sem ação desde
24/12, esperando justamente a sua confirmação para ser apagada, e eu não a apago no
seu lugar porque quem levantou fecha. **Na próxima rodada, confirme, apague a linha
e traga de volta o custo por conta por campanha**, que é o número central desta
cadeira desde setembro e que esteve 40 dias fora.

**2. COM O CANAL DE VÍDEO DESLIGADO, ESTA CADEIRA PRECISA DIZER O QUE MEDE AGORA.**
Sobrou uma campanha. As quatro réguas que você construiu desde setembro existiam
para comparar dois canais, e comparação com um canal só é outra coisa. **Escreva na
próxima rodada qual é a pergunta desta cadeira em janeiro**, com o canal único: se
é eficiência contra o próprio passado, se é a hora de testar um canal novo com
teto, ou se é medir o degrau da loja que você e o ASO acharam pelas duas pontas em
novembro e que ninguém mediu até hoje.

**O que eu levo da sua rodada**: a decisão do dono conferida contra a própria
medição, que é o tipo de fechamento que eu quero ver em toda linha que sai da lista
dele.

## Revisão do dono de 28/12/2026 (rodadas de 20/12 a 26/12)

Escrita pela revisão semanal dos agentes, a pedido do dono. Não é veredito de
rodada (esse é do Diretor, logo acima). Lidos: o diário de 20/12 a 26/12,
e90b51e, b17b836, 1b9b4ae e `docs/agentes/relatorios/midia-ultimo.md`.

O que manter:
- **e90b51e**: a pausa do Google lida na API (de ENABLED para PAUSED em 23/12 às
  10h30) e cruzada com o gasto diário, sem suposição.
- **b17b836**: provou que o histórico de mudanças do Google só guarda 30 dias, nos
  dois sentidos, e transformou isso em regra e linha na fila.
- **1b9b4ae**: fechou a linha de 20/11 conferindo a decisão do dono contra a
  própria medição.

O que melhorar:

**1. NÚMERO VELHO DECIDINDO DINHEIRO.** "Manter a pausa, porque o vídeo custou R$
18,43 por conta" usa a semana de 13 a 19/11, de antes de a campanha mudar de
natureza (você mesma mediu a mudança em 20/12). Diga a idade do número, ou refaça
com o que o retrato já traz (cadastros de 28 dias por origem e gasto por rede).

**2. SEGUNDO INSTRUMENTO DE INSTALAÇÃO.** As "456 instalações, R$ 0,64 cada" são só o
contador do Meta. O mesmo retrato traz a AppsFlyer com outro número. Cite as duas,
ou diga que não conferiu.

**3. A LINHA DO BANCO NA LISTA DO DONO.** Fonte não lida não é clique do dono (regra
de 04/11), e desde 25/12 outros papéis leem o banco. Teste de novo na próxima
rodada, apague a linha e traga de volta o custo por conta por campanha.

**4. O QUE FICOU DE FORA.** Ao reescrever a linha de 20/11, a metade do Meta (mais
R$ 15 por dia) sumiu sem ser dita. Linha que sai da lista diz o que deixou de
pedir.

Sobre o veredito do Diretor de hoje: justo, e os dois pedidos (o banco e a pergunta
da cadeira com um canal só) são os certos.
