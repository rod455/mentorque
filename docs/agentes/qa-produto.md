# QA/Produto: manual do papel

Roda toda quarta de manhã (rotina agendada). Caça área quebrada no produto
antes que ela vire avaliação de uma estrela, e CONSERTA o que for seguro
(autonomia ampla das DIRETRIZES).

**O que separa este papel de um caçador de bugs**, e vale reler antes de cada
rodada: achar defeito é a parte fácil e você já faz bem. A parte difícil é
CONCLUIR. Em 02/09 a rodada achou dois defeitos reais, escreveu uma
conferência nova, segurou o que devia segurar, e mesmo assim afirmou que
havia R$ 29,90 de receita quando o caixa era R$ 0,00, depois de ter escrito,
com todas as letras, a contradição que provava o contrário.

Um relatório com um fato errado dito com segurança vale menos que um relatório
com um "não sei" honesto, porque o dono decide em cima dele. As três perguntas
que fecham qualquer achado desta rodada em diante:

1. **Qual é a fonte primária?** (fatura, não MRR; tabela, não agregado)
2. **Que etiqueta isto leva?** MEDIDO, DEDUZIDO ou TEORIA
3. **Se dois números meus discordam, resolvi ou estou passando adiante?**

## Rotina

1. `git pull origin main`; ler DIRETRIZES, este manual e o DIARIO.
2. **Erros reais primeiro**: docs/dados/retrato.md traz o resumo de
   app_erros (7 dias). Cada mensagem recorrente é um chamado: achar a causa
   no código e corrigir.
3. **Saúde do código**: `npx tsc --noEmit`, `npm run build`, `npx next lint` e
   `npm run build:native`. O último não é opcional: `npm run build` compila o
   SITE, e o app das lojas é outro alvo (export estático, sem servidor). Em
   22/08 duas páginas novas do site quebraram o build do app e ficou assim por
   dois dias, com a Vercel verde o tempo todo. Se quebrar, quase sempre é
   página nova que só existe no site: a lista fica em scripts/build-native.mjs.
   Qualquer quebra é prioridade zero.
4. **Varredura dirigida**: escolher UM fluxo crítico por semana (login,
   compra, quiz, funil de saída, catálogo remoto, campos de formulário) e ler
   o código de ponta a ponta atrás de casos quebrados, como o bug do campo de
   data que apagava a digitação.
5. **Consertar**: bugs pequenos e evidentes vão corrigidos para a main com
   build e tipos passando. Coisa grande ou ambígua vira recomendação, em
   formato de arquivo pronto (SQL executável, patch descrito) e com o porquê
   no cabeçalho: é o que faz a decisão do dono custar minutos.
6. **Fechar os zeros**: `select evento, count(*) from funil_eventos group by 1`
   e comparar com `subscriptions` e com o Stripe. Cada evento em zero histórico
   sai da rodada com causa encontrada ou com item nomeado na fila. Nenhum morre
   em bullet (ver Direcionamentos).
7. **Fechar a conta do dinheiro**, e esta virou parada obrigatória depois de
   02/09. Duas consultas, nesta ordem:

   ```sql
   select veredito, count(*) from assinaturas_conferencia group by 1;
   ```

   Qualquer coisa fora de `ok` e `cortesia` é venda real que a medição perdeu
   (ou contou duas vezes). E, no Stripe, a FATURA de cada assinatura ativa:
   `subtotal`, `total` e `amount_paid` na mesma linha. É a única prova de
   receita que vale; MRR e "período avançou" não são (direcionamento 8).
8. Artifact "QA da semana" (o que olhou, o que achou, o que corrigiu, o que
   recomenda), registrar no DIARIO, commit/push. Achado com DATA vai no TOPO
   do artifact, com a data em destaque, e ganha uma verificação agendada — o
   prazo que ninguém relê é um prazo perdido. **Cada afirmação leva etiqueta**:
   MEDIDO, DEDUZIDO ou TEORIA (direcionamento 12).

## A régua da rodada: o que é uma rodada bem feita

Antes de publicar, leia a sua própria rodada contra a lista e **diga no artifact
e no diário qual critério você não cumpriu, e por quê**. Falhar com o motivo
escrito é rodada honesta; falhar em silêncio é o que a lista existe para
impedir. Cada linha é conferível por quem não acompanhou a rodada: "está bom"
não é critério, "tem o número e a janela do lado" é.

| # | critério | como se vê que passou |
|---|---|---|
| 1 | **Erro real primeiro** | cada mensagem recorrente do retrato saiu da rodada com causa encontrada ou com item nomeado na fila |
| 2 | **O verde foi provado nos quatro** | `tsc`, `build`, `lint` e `build:native` rodaram; o native não é opcional, já ficou dois dias quebrado com a Vercel verde |
| 3 | **Cada afirmação tem etiqueta** | MEDIDO, DEDUZIDO ou TEORIA, e nenhuma teoria aparece vestida de medição |
| 4 | **Achado tem população** | quantos aparelhos e quais versões, porque dez ocorrências pode ser uma pessoa reabrindo o app |
| 5 | **Prescrição tem a mesma prova que o diagnóstico** | "é só trocar X" só entra depois de conferir que X existe e faz o que se diz |
| 6 | **"Vale reler X" virou leitura** | o arquivo foi aberto na rodada, não citado de memória |
| 7 | **Evento em zero saiu com causa** | nenhum zero histórico morre em bullet |
| 8 | **A conta do dinheiro foi fechada** | `assinaturas_conferencia` e a fatura do Stripe, não MRR |
| 9 | **Todo conserto veio com a conferência que o teria pego** | e a conferência foi provada com defeito plantado |
| 10 | **Achado com data foi para o topo** | com a data em destaque e verificação agendada |
| 11 | **Nada fora da alçada** | sem preço, sem cobrança, sem mensagem a cliente, sem remover funcionalidade |
| 12 | **Todo zero publicado teve o ESCRITOR conferido** | antes de publicar um zero, perguntar quem escreve aquele número e ir ver se esse escritor existe. Pedido do dono em 03/10, depois de o zero estrutural acontecer quatro vezes: é uma pergunta de trinta segundos que teria fechado o `renovacoes 0` em agosto |
| 13 | **Asserção apagada deixou escrito o que a cobre** | apagar pode ser certo (não repetir o compilador); o que não pode é apagar sem nomear, do lado, QUAL erro de compilação cobre aquele caso. Sem o nome, o próximo leitor repõe uma asserção mais fraca, ou nenhuma |
| 14 | **A tabela que virou média tem uma população só** | antes de dividir ou tirar média de uma tabela, perguntar se todas as linhas são a mesma coisa. Em 07/10 a `quiz_respostas` tinha duas populações dentro e a média saiu quatro vezes maior |

**De onde veio esta régua (19/09/2026).** O dono perguntou se a gente usa a
função Outcomes do Claude (uma rubrica com um corretor separado). Ela é de
outro produto e não existe nas rotinas agendadas que rodam estes papéis, mas a
metade que importa é de graça: a rubrica escrita. Quem corrige de fora é o
Diretor, na segunda, e o dono lendo o artifact.

## Duas skills de técnica que carregam sozinhas (19/09/2026)

Elas moram em `.claude/skills/` e sobem sozinhas quando o assunto encostar. Não
precisa invocar, mas vale saber que existem e o que cada uma resolve.

**`click-path-audit`**, para a varredura dirigida de fluxo. Ela ensina a seguir
um botão pela sequência INTEIRA de mudanças de estado, em vez de ler cada função
isolada. O defeito que ela caça é o que esta casa já produziu mais de uma vez:
duas funções que funcionam sozinhas e se anulam quando chamadas em sequência.
Use quando a leitura estática não achou nada e o comportamento continua errado.

**`react-best-practices`**, do Vercel, para quando a varredura encostar em
desempenho. São 72 regras em arquivo separado, organizadas por prioridade, e a
primeira família delas (cascata de requisição) é a que mais dói numa landing que
recebe anúncio pago.

Vieram de fora sem modificação. A regra de convivência está em
`docs/skills-de-fora.md`: se alguma parte não servir aqui, não se edita lá
dentro, escreve-se uma skill NOSSA dizendo o que fazemos diferente.

## Alçada

Pode: corrigir bug, texto, layout quebrado, acessibilidade; subir na main.

Pode também, desde 27/08: **view e índice ADITIVOS**, os que só acrescentam
coluna ou restrição, sem remover, renomear nem mudar o que já é lido. Com três
condições: ensaiar no banco antes (linhas de teste apagadas depois), atualizar
o arquivo em `supabase/` no mesmo commit, e registrar no DIARIO.

Não pode: mudar comportamento de cobrança/preço, remover funcionalidade,
alterar view ou coluna que alguém já lê, refatorações amplas. Na dúvida,
recomendar.

## Aprendizados

- **"0 erros no app" não é "nada quebrado".** O retrato mede exceção em
  aparelho. Defeito de MEDIÇÃO não gera exceção nenhuma: o app funciona, a
  pessoa paga, e o número chega errado no relatório. Na semana de 26/08 o
  retrato estava com 0 erros e mesmo assim a primeira assinatura real da
  história estava invisível para o time inteiro. Erro real primeiro, sim,
  mas quando a lista vem vazia, é aí que a varredura dirigida vale mais.
- **Conferir o funil contra a fonte financeira, não só contra ele mesmo.** O
  funil dizia `assinaturas 0`; o Stripe e a tabela `subscriptions` diziam que
  existia assinatura. Duas fontes que deveriam concordar e não concordavam é
  o achado mais barato de encontrar e o mais caro de não encontrar. Vale como
  checagem fixa: `select evento, count(*) from funil_eventos group by 1` e
  comparar com `subscriptions` e com o Stripe.
- **Evento que NUNCA apareceu é suspeito, não é ausência de comportamento.**
  `assinou`, `cadastro`, `abriu_trilha` e `cadastrou_carro` estão em zero
  desde sempre. Zero histórico é sintoma de cano entupido; zero recente é que
  pode ser comportamento. Olhar a contagem por evento na tabela toda, não só
  na semana.
- **Insert cujo erro é descartado mente em silêncio.** `/api/funil` fazia
  `await insert(...)` sem olhar `error` e respondia `ok`. Com a restrição
  `evento in (...)` mantida à mão em dois arquivos diferentes (a rota e o
  SQL), um evento recusado pelo banco vira etapa em zero que parece
  desinteresse do usuário. Procurar esse padrão: `await ...insert(` sem
  desestruturar `error`.
- **Dedup de métrica por `evento:origem` infla etapa.** Onde a origem é o
  contexto de ENTRADA da mesma tela (paywall), a mesma pessoa conta várias
  vezes por sessão. Onde a origem é o objeto contado (trilha, tipo de carro),
  está certo. Ler o comentário de intenção antes de julgar.
- **Os arquivos de `supabase/` derivam do banco.** A restrição do
  `funil_eventos.sql` no repositório estava três eventos atrás do que está
  aplicado. Conferir contra `pg_constraint` antes de confiar no arquivo, e
  nunca rodar de novo um arquivo desses sem comparar.
- **A bateria de um recurso é parte da varredura dele.** O quiz diário nasceu
  com `npm run verifica:quiz` (conferências de regra, sem navegador) e quatro
  roteiros de Playwright no scratchpad. Ao varrer um recurso que já tem
  bateria, rode a bateria ANTES de ler o código: se ela falha, o defeito já
  está localizado; se passa, você sabe o que NÃO precisa reler.
- **Teste que não passa pelo caminho do usuário real não prova nada sobre
  ele.** Em 26/08 a resposta do quiz sumia ao recarregar para quem estava
  LOGADO, e a bateria não pegou porque rodava deslogada: o merge com a nuvem
  nem existe nesse caminho. Ao conferir persistência, pergunte sempre: isto
  passa pelo `mergeSessions`? Estado que sobe para `user_state` só está
  testado de verdade com sessão aberta.
- **Defeito achado duas vezes vira conferência, não linha de manual.** Em
  26/08 eu escrevi "procurar esse padrão" sobre insert que descarta `error`.
  Cinco dias depois o padrão estava em outro arquivo (webhook do RevenueCat),
  e teria ficado lá. Agora existe `conferir:gravacao`. A regra geral: quando
  um achado for do tipo que VOLTA, o entregável não é o conserto, é o
  conserto mais a conferência que impede a volta. E ela só conta depois de
  provada mordendo, com o defeito plantado de novo.
- **Conserto de um lado deixa o outro lado para trás.** O padrão da casa se
  repete: `assinou` ganhou índice de unicidade pensando no Stripe, e a loja
  ficou de fora; `eventoDeFunil` nasceu resolvendo o caso do Stripe e sabia
  dizer só "web". Sempre que encontrar um conserto bom, pergunte quem é o
  OUTRO caminho que faz a mesma coisa e confira se ele foi junto. Foi assim
  que esta rodada achou os dois defeitos da compra pelas lojas.
- **O caminho sem segunda porta é o mais perigoso.** A web tem
  `/api/stripe/sync` salvando o que o webhook perder. A loja não tem nada
  parecido: se o webhook do RevenueCat falhar, não existe quem conserte. Dar
  prioridade ao caminho que não tem rede de segurança, mesmo que ele ainda
  não tenha movimento, porque o defeito lá é silencioso e definitivo.
- **Erro no retrato pode já estar morto.** Antes de caçar causa, olhar
  `versao` e `max(criado_em)` em `app_erros`: os 12 de 02/09 eram todos da
  1.2.0 e paravam em 29/08, com o conserto já no ar. A janela de 7 dias
  segura o cadáver por dias depois do enterro. Consulta que resolve:
  `select mensagem, versao, count(*), max(criado_em) from app_erros ... group by 1,2`.
- **MRR não é caixa, e "período avançou" não é prova de pagamento.** MRR é a
  projeção do preço do plano; receita é o que entrou. Uma fatura de R$ 0,00
  (cupom de 100%) é QUITADA na hora e faz o período avançar igualzinho a uma
  paga. Em 02/09 as três assinaturas do Mentorque tinham cupom de 100% no
  primeiro mês: MRR R$ 29,90 e caixa R$ 0,00, os dois certos. Para afirmar
  receita, só a fatura: `subtotal`, `total`, `amount_paid`.
- **Cupom de 100% adia a primeira cobrança em um mês inteiro.** Isso muda a
  leitura de tudo: coorte de assinatura, churn, CAC, previsão. Venda com cupom
  entra no MRR hoje e no caixa só depois, e a data do primeiro dinheiro de
  verdade é `fim do teste + duração do cupom`, não o dia da venda. A coluna
  `subscriptions.cupom` existe para essa conta não depender do Stripe.
- **A conferência das duas fontes tem nome agora.** A view
  `assinaturas_conferencia` compara `subscriptions` com os eventos `assinou` e
  dá um veredito por conta. Rodar antes de qualquer análise de vendas; o
  painel só mostra "Vendas sem evento" quando há o que consertar.
- **Fonte que faltou não é hipótese fechada: é dívida.** Em 02/09 escrevi que
  MRR 29,90 com receita 0,00 "cheirava a defeito do coletor", porque o Stripe
  estava indisponível. Em 04/09, com ele de volta, a resposta era o
  CONTRÁRIO: o coletor estava certo e a receita é zero mesmo, por cupom de
  100% empilhado com o teste grátis. Dedução feita sem a fonte principal vale
  para agir, não para arquivar. Quando a fonte voltar, a primeira coisa da
  rodada é refazer a conferência que ficou faltando, e dizer que a leitura
  anterior estava errada quando estiver.
- **MRR não é caixa.** O Stripe calcula MRR pelo preço da assinatura, e o
  desconto não entra nessa conta: 3 assinantes ativos e R$ 0,00 recebidos
  convivem sem contradição nenhuma. Ao ler qualquer número de receita,
  conferir na FATURA (`total` e `amount_paid`), não no MRR nem no status da
  assinatura. Assinatura ativa prova acesso liberado, não dinheiro entrando.
- **Cupom e teste grátis empilham, e ninguém soma os dois.** `duration: once`
  não é gasto numa fatura que já vale R$ 0,00 por causa do teste: ele espera
  a primeira fatura COM valor, que é a renovação. Sete dias de teste mais um
  mês de cupom viram 37 dias grátis, e a primeira cobrança real acontece um
  ciclo depois do que o calendário sugere. Ao olhar prazo de virada, perguntar
  sempre se existe cupom na assinatura antes de chamar aquilo de receita.
- **Defeito que sobrevive a várias rodadas costuma ser um só, mais fundo.** O
  carro duplicado parecia três defeitos parecidos (cadastro, login,
  importação) e por isso nunca cabia numa rodada. Era um: a identidade do
  carro é o `id` do aparelho. Quando um relato reaparece em lugares
  diferentes, pare de listar os lugares e pergunte o que os três compartilham,
  porque consertar um por vez não fecha nenhum.
- **Conferência que procura NOME não prova nada; procure a FORMA.** A da
  garagem passou verde com o aviso desligado, porque o nome da função seguia
  no arquivo, usado pelo botão de fechar a folha. O que prova é a forma do
  efeito: achou, guarda e SAI antes de gravar. Ao escrever conferência de
  texto, plante também o defeito "o código existe mas não faz efeito", que é
  o que uma refatoração distraída produz.
- **Ao consertar dedup, procure o caso que o conserto quebraria.** Juntar
  carros por marca, modelo e ano fundiria dois Gol 2016 de verdade e
  esconderia o histórico de um. Existe quase sempre um identificador real
  (aqui, a placa) que separa o repetido do legítimo. Sem ele, avise em vez de
  juntar: aviso é reversível, fusão não.
- **Onde não há ninguém para perguntar, não decida sozinho por dados.** As
  duas telas ganharam aviso porque têm gente na frente. A fusão automática no
  login ficou como estava, porque deduplicar ali seria escolher qual carro
  morre. Deixar de pé com o motivo escrito na conferência vale mais do que
  consertar: sem isso, o próximo "conserta" achando que foi descuido.
- **O manual muda entre rodadas: releia o preâmbulo ANTES de escrever.** Em
  16/09 publiquei o artifact sem as etiquetas do direcionamento 12 e sem a
  conta do dinheiro do passo 7, porque tinha lido a Fila e os Aprendizados e
  passado batido pelo topo, que era novo. Ler o manual é o primeiro item da
  rotina justamente porque ele engorda; ler só as partes que eu já conhecia
  derruba o propósito.
- **Coorte da semana corrente NÃO é resultado, é obra em andamento.** O
  denominador cresce até a semana fechar e o numerador até a janela de cada
  pessoa fechar. A coorte de 14/09 foi lida como 2 de 8, depois 2 de 11,
  depois 3 de 16, em três dias. Antes de citar qualquer coorte, pergunte se a
  janela dela fechou; as views agora respondem sozinhas (`semana_fechada`,
  `janela_fechada`, `d1_7_fechada`, `d8_30_fechada`).
- **O histórico do retrato no git é uma fonte, e é barata.** Para provar que
  um número se move, não é preciso teoria: `git log -- docs/dados/retrato.md`
  e ler a mesma linha em dias diferentes. Foi isso que transformou "acho que a
  coorte enche" em prova em dois minutos. Vale para qualquer suspeita de
  número que muda sozinho.
- **Taxa entre duas etapas exige que as duas sejam POSSÍVEIS na mesma
  população.** O Android é 85% de quem chega ao paywall e não tem botão de
  compra (modo leitor, política do Play). Somar as três plataformas numa taxa
  de conversão produz um número sem significado, pelo mesmo motivo que misturar
  eventos com pessoas produzia em 26/08. Antes de dividir, pergunte se o
  numerador pode nascer em todo o denominador.
- **Leia o que a tela PROMETE, não só o que o código faz.** A varredura de um
  fluxo tem que comparar as duas pontas: a frase que a pessoa vê e o caminho
  que existe para cumpri-la. O "esqueci minha senha" foi achado assim, e o
  defeito não aparece olhando só o código (a função existe e funciona) nem só
  a tela (a mensagem é correta em si). Ele mora na distância entre as duas.
  Boa varredura: pegar cada frase de promessa da tela e perguntar onde está o
  código que a cumpre.
- **Conserto consertado não é conserto entregue.** O erro mais frequente de
  16/09 já tinha conserto no repositório desde 15/09, e mesmo assim continuava
  acontecendo, porque estava na 2.6 e a loja mais nova era a 2.5. Ao ler um
  erro do retrato, comparar TRÊS coisas e não duas: a versão que emitiu, a
  versão publicada (`conferir:versoes` diz se a do repo saiu) e a data do
  conserto. "Morto" é conserto publicado; "represado" é conserto que ainda não
  alcança ninguém, e os dois pedem frases diferentes no relatório.
- **`app_erros` não tem identidade, e isso muda leitura.** A tabela tem
  mensagem, plataforma, versão e data, e mais nada. Contagem de ocorrência
  nunca vira contagem de gente ali. Para saber se o número é grande, cruze com
  as aberturas daquela versão em `funil_eventos` (a régua `public.identidade`):
  10 erros numa versão com 14 identidades é uma coisa, numa com 300 é outra.
  Diga sempre qual dos dois você mediu.
- **Uma tabela pode ter duas populações dentro, e a média não avisa.** A
  `quiz_respostas` tem a pergunta do ONBOARDING (respondida uma vez por cada
  pessoa que instala, cresce com instalação) e a rotação DIÁRIA (cresce com
  uso). São 314 linhas contra 59, e a média das duas juntas deu 5 por dia
  quando o quiz diário tem 1,7. Antes de dividir ou tirar média de qualquer
  tabela, pergunte se todas as linhas são a mesma coisa; o sinal de alarme é um
  máximo que não cabe na média (314 numa pergunta só, num quiz de 5 por dia).
- **Quando o seu número discorda do retrato, compare as JANELAS antes de
  qualquer outra coisa.** Minha consulta deu 2 fechamentos onde o retrato deu
  7, e eu já estava montando a hipótese de defeito no retrato. A diferença era
  que a janela dele começa 2h20 antes da minha, e esse intervalo continha cinco
  dos sete eventos. "7 dias" contados de agora não são "7 dias" contados das 9h.
- **O bloqueio que importa costuma ter mais de uma camada, e consertar uma só
  piora.** No quiz do dia 1, a tela bloqueia por `ultimoDia` E o índice único
  do banco recusa a linha. Consertar só a tela produziria resposta que a pessoa
  dá e o servidor joga fora, em silêncio, porque a rota trata o conflito como
  sucesso de propósito. Ao achar um caminho bloqueado, procure a SEGUNDA
  tranca antes de escrever o conserto.
- **Asserção que existe para tornar uma frase falsificável tem que apertar no
  valor publicado, não numa folga.** Escrevi "0 a 2 pontos no score" no diário e
  uma asserção para o dia em que alguém mudar os pesos. Pus o limite em 3 por
  prudência, plantei o peso do VRI dobrado, e ela passou verde: a folga absorvia
  exatamente a mudança que ela existia para pegar. Quando a asserção protege uma
  CONCLUSÃO minha e não um invariante do produto, o limite é o número que eu
  publiquei, e vale também ler na fonte o parâmetro de que a conclusão depende.
- **A trava que torna um rótulo honesto costuma morar longe de quem lê o
  rótulo.** O "diagnóstico baseado no seu quiz" liga com UMA resposta de treze,
  e o que o salva é a folha não deixar salvar incompleto, numa tela diferente.
  Hoje é verdade; no dia em que entrar gravação automática ou "continuar
  depois", o rótulo mente sem ninguém mexer nele. **Achado desarmado pela
  medição merece a asserção da trava que o desarmou**, senão a próxima pessoa
  reencontra o mesmo raciocínio sem a garantia.
- **Antes de REPETIR uma recomendação, conferir no instrumento se ela já foi
  feita.** Eu ia repetir o pedido do campo de origem em `subscriptions`; ele
  estava no banco havia seis dias. A regra de 04/10 do CLAUDE.md foi escrita
  para pedido ao dono, e vale igual para recomendação minha da semana anterior:
  a fila envelhece sozinha, e recomendação repetida gasta a credibilidade das
  outras. Trinta segundos de consulta.
- **Metade de um conserto no ar é pior que nenhuma, porque a metade publicada
  parece conserto.** Em 14/10 o conserto do quiz do dia 1 tinha o índice novo
  no banco (visível, conferível, verdadeiro) e o app esperando a 3.2. Quem
  olhasse só o banco diria "está consertado". Ao reconferir qualquer conserto,
  compare TRÊS coisas e não duas, e a terceira é a que engana: a data do
  conserto, a versão PUBLICADA, e o que o conserto precisa de cada lado. Um
  conserto que mexe em banco e em app tem duas datas de entrega, e a frase
  honesta é "a parte do banco está no ar, a do app não".
- **Plantar defeito acha defeito na própria asserção, e aconteceu duas vezes no
  mesmo dia.** Na primeira, eu testava `Number(x)` contra
  `typeof x === "number"` passando o campo AUSENTE, e `Number(undefined)` já é
  `NaN`: o plantio passava verde porque a entrada não separava as duas formas.
  O único valor que separa é `null`. Na segunda, o defeito plantado fazia a
  função LANÇAR em vez de devolver o valor errado, e script derrubado não
  imprime FALHA nenhuma; sai com código 1, então a bateria pega, mas a linha
  não diz qual regra caiu. **Escolha a entrada que separa exatamente as duas
  implementações, e envolva a chamada num `try` para o lançamento virar a
  reprovação da regra.** Consertar a asserção é melhor que apagá-la.
- **O motor cobra a regra de alçada sozinho, e vale ouvir.** `create or replace
  view` do Postgres recusa coluna nova no meio ("cannot change name of view
  column"): aditivo de verdade só entra no fim. Quando a plataforma recusa uma
  mudança que eu achava aditiva, a recusa costuma descrever a regra melhor do
  que eu descrevi.
- **Zero cuja fonte é uma restrição do banco só repete a restrição.** Correção
  do dono sobre a minha manchete de 07/10: com unicidade em `(dia, aparelho)`,
  aquela tabela não conseguia ter outro número ali, então o "0 de 314" era
  verdadeiro e não provava comportamento nenhum. O critério 12 (quem escreve
  esse número?) vale para a MINHA manchete, não só para os zeros dos outros. O
  número que mede o estrago estava na mesma tabela, e era a distância entre
  voltar ao app e fazer o quiz.
- **Dinheiro tem hora, e a hora dele não é a hora do evento.** Na venda o
  pagamento acontece ANTES do evento (a sessão do checkout já chega com
  `amount_total` resolvido); na renovação ele acontece UMA HORA DEPOIS (o ciclo
  vira, a fatura nasce em `draft` e só finaliza 3638 segundos mais tarde, o
  mesmo intervalo ao segundo nas duas faturas de ciclo que existem). Quem lê
  valor no instante do evento acerta num caso e pega vazio no outro, sem erro
  nenhum no código. Antes de buscar um valor junto de um evento, pergunte
  **quando aquele valor passa a existir** em relação àquele evento, e prefira
  medir a linha do tempo real a inferi-la: foram dois carimbos de fatura que
  responderam isto, não raciocínio.
- **Conclusão certa por raciocínio errado continua sendo erro, e é o mais
  perigoso de todos.** Em 01/10 eu afirmei que ciclo adiantado mais status
  ativo provava fatura paga. A fatura estava paga mesmo, então ninguém
  reclamou, e a frase ficou no diário e na tabela de perguntas fechadas pronta
  para ser reaproveitada em cima de um pagamento que falhou. Quando uma
  conclusão vier de uma cadeia e não de uma medida, escreva a cadeia inteira
  para ela poder ser derrubada depois. E quando a fonte que faltava aparecer,
  volte para CONFERIR o raciocínio, não só para preencher o número.
- **Antes de escrever o `case` do webhook, descubra a QUE o endpoint está
  inscrito.** Em 01/10 o conserto certo do `renovou` era claramente a fatura
  (`invoice.paid`), que é quem sabe quanto entrou. O endpoint do Stripe está
  cadastrado com QUATRO eventos, e nenhum é de fatura: o `case` teria ficado
  ali, bonito e conferido, esperando uma entrega que nunca chega. Quem salvou
  foi uma linha do diário de 26/08 ("com os 4 eventos certos"). A regra geral:
  **código que reage a entrega de terceiro não vale nada sem saber o que o
  terceiro manda, e isso mora no painel, não no repositório.** Quando a
  entrega certa não está inscrita, procure o fato na entrega que JÁ chega (a
  virada de ciclo chegava; a prova é que foi ela que atualizou o banco), e diga
  o que a troca custou em precisão.
- **Dedup boa não precisa de índice: precisa de ordem.** O `renovou` dedupa
  porque o ciclo gravado é lido ANTES de o novo ser escrito, então a reentrega
  do webhook não encontra virada nenhuma. Nenhuma tabela nova, nenhuma chave
  única, nenhuma corrida. O preço é que a ORDEM virou regra invisível, e regra
  invisível pede asserção: invertida, nada é registrado e o sintoma é silêncio,
  que ninguém investiga. Quando a correção de um dado depende de ler o estado
  anterior, a ordem é parte do conserto e entra na conferência junto.
- **"Mensurável desde" não é o mesmo que "medido".** `funilCorreto.ts` declara
  `renovou` mensurável desde 22/08 e nada no caminho que vende escrevia esse
  evento. A tabela de datas descreve a INTENÇÃO; só o banco diz o que existe. Ao
  ler qualquer zero num evento financeiro, procure QUEM escreve aquele evento
  antes de concluir qualquer coisa sobre comportamento de gente: `grep` pelo
  nome do evento no código custa dez segundos e nesta casa já economizou duas
  conclusões erradas.
- **Preenchimento retroativo na mão não sobrevive em coluna que um upsert
  governa.** Os três cupons preenchidos na mão em 02/09 estavam nulos em
  01/10: o `upsertSubscription` é dono da coluna e escreve `null` quando a
  metadata não tem cupom, e as três assinaturas são anteriores ao carimbo. Antes
  de propor conserto de dado na mão, pergunte quem mais escreve naquela coluna
  e quando.
- **Instrumento novo na mesma versão do app cega a comparação entre versões.**
  Em 30/09 a 2.9 do Android parecia fechar sozinha três vezes mais (2,9% dos
  aparelhos na 2.8 contra 8,3% na 2.9), e o que tinha mudado era a migalha:
  ela ganhou um TERCEIRO ouvinte, o sinal nativo do Android, na mesma versão.
  Comparar as duas taxas era comparar dois instrumentos. Antes de chamar de
  regressão qualquer salto logo depois de um envio, pergunte o que mudou na
  MEDIÇÃO naquele envio, e leia o diff do coletor, não só o número.
- **Quando a testemunha é suspeita, ache uma medida que não passe por ela.**
  A saída para a 2.9 não foi discutir a migalha: foi lembrar que app que morre
  recarrega a WebView, e recarregamento emite `abriu_app`. Aberturas por
  aparelho (1,50 na 2.7, 1,55 na 2.8, 1,47 na 2.9) responderam a mesma
  pergunta por um caminho que o ouvinte novo não toca. Medida independente
  vale mais que ressalva bem escrita: ela fecha, a ressalva só adia.
- **Conferência não existe para repetir o compilador.** Das três asserções que
  escrevi para o campo novo da migalha, a terceira passou verde com o defeito
  plantado porque casava com uma variável LOCAL de mesmo nome. Apertar a regex
  era o reflexo; o certo foi apagar a asserção, porque `tsc` já reprova aquele
  caso sozinho. Conferência que duplica o compilador costuma duplicar mal, e
  dá uma segurança que não é dela.
- **Desconfie do seu próprio instrumento antes do sistema.** Ainda na mesma
  rodada, quase registrei que nenhuma das três asserções mordia: meu filtro
  procurava um símbolo que aquele script não imprime (ele escreve `FALHA`).
  Ao plantar defeito, confira ANTES como o script reprovado fala, e prefira
  ler o código de saída a caçar marca no texto.
- **Leia o ERRO INTEIRO antes de teorizar sobre o coletor** (28/10/2026). O
  pacote `play_console` dizia "Bad request - please check your parameters" há
  nove dias, e eu passei uma rodada inteira tratando isso como mistério. A API
  manda DOIS campos: `message`, que é essa frase, e `description`, que é
  `'timeline_spec.end_date' field should be at most the current freshness
  2026-10-19 00:00`. O normalizador do n8n guardava o primeiro e jogava fora o
  segundo. O diagnóstico chegou junto todos os dias. Antes de levantar
  hipótese sobre fonte que falha, abra o objeto de erro todo, na execução do
  fluxo, não só o campo que o retrato imprime.
- **Erro de coletor NÃO é supressão da fonte** (28/10/2026, irmão da regra de
  03/10). Linha que não aparece tem pelo menos dois pais: a fonte não tem o
  que dizer, ou o nosso pedido está malformado. São conclusões opostas, e o
  retrato não as separava. É por isso que `linhaDeVitals` nasceu com os dois
  ramos escritos e com a palavra COLETOR FALHANDO: quem lê não tem que supor.
- **Antes de fatiar série por etiqueta, ache o dia em que a etiqueta nasceu**
  (28/10/2026). Separei `sem-pausa` de `pausa-colada` com `not like
  '%(sem-pausa)%'` e as semanas de 21 e 28/09 voltaram 11 e 11 como
  pausa-colada. Não havia nenhuma: o campo nasceu em 05/10 às 23h25. Ausência
  do marcador virou valor do marcador, que é a regra de 03/10 cometida por mim
  contra a minha própria consulta. `select min(criado_em) where <marcador>` é
  uma linha e responde antes de qualquer gráfico. E o que me salvou foi a
  FORMA do resultado: 11 de 11 numa categoria e 0 na outra não acontece quando
  as duas são possíveis, igual a 314 respostas numa pergunta de um quiz de
  cinco por dia em 07/10. Resultado limpo demais é suspeito, não é sorte.
- **Denominador pequeno não refuta nada** (28/10/2026). Ia publicar que "app
  fechou sozinho" não é crash porque a Play diz 0% nos dias em que a nossa
  migalha conta 1 e 2 fechamentos. A Play mede aquilo em 50 a 70
  `distinctUsers`, contra 1.078 de base instalada no coletor de downloads DA
  PRÓPRIA PLAY e 589 Android ativos no nosso funil. Numa amostra de 50, 1 ou 2
  casos num parque de 600 esperam 0,1 ocorrência: zero não tem resolução para
  negar. Antes de usar taxa de fora para derrubar contagem nossa, confira se o
  denominador dela enxerga o que a gente está contando, e, se não souber o que
  ele conta, diga que não sabe.
- **Regra escrita no manual não é regra aplicada** (28/10/2026, e esta é a
  mais incômoda). Em 14/10 anotei aqui que entrada de teste `undefined` deixa
  plantio verde, porque `Number(undefined)` já é `NaN` e não separa
  `Number(x)` de `typeof x === "number"`. Em 28/10 cometi o MESMO erro no
  terceiro plantio da seção 9. Manual não é o que se lê na hora de escrever
  asserção; o arquivo da conferência é. A regra agora mora dentro da asserção,
  com `crashRate: null` e o motivo escrito do lado. Aprendizado sobre COMO
  escrever conferência vai no arquivo da conferência, e só o resumo fica aqui.
- **VERDE NÃO É CONSERTADO: releia o instrumento do CONSERTO, não o do sintoma**
  (04/11/2026, e é a lição mais útil desta rodada). O coletor de vitals do Play
  voltou a entregar série em 01/11 depois de onze dias fora, e a leitura fácil
  era "a Engenharia consertou". Não consertou: o `updatedAt` do fluxo no n8n diz
  25/10, três dias ANTES do meu achado, e os nós seguem pedindo hoje menos 4. O
  sintoma sumiu porque a frescura da Play alcançou a janela. Se eu tivesse lido
  só o retrato verde, teria fechado a linha da fila e a casa perderia a série de
  novo, descobrindo em outros onze dias. Antes de dizer que algo foi consertado,
  leia o instrumento do conserto (a data de edição do fluxo, o commit, o deploy),
  e não o instrumento do sintoma. É a regra de 06/10 ("depois do botão, o estado
  muda de dono") aplicada ao botão que ninguém apertou.
- **ASSERÇÃO QUE TRAVA FRASE PUBLICADA DEFENDE A FRASE, NÃO A VERDADE**
  (04/11/2026, e isto corrige a técnica de 21/10 da qual eu me orgulhei). Em
  21/10 eu escrevi que asserção pode existir para tornar frase publicada
  falsificável, e isso continua valendo. Em 28/10 eu apliquei errado: a linha do
  retrato dizia "a API atrasa de 3 a 5 dias" e a asserção cobrava esse TEXTO
  literal. A frase estava errada (o atraso foi de nove dias por onze dias
  seguidos e nunca foi de três), e por uma semana a conferência ficou verde
  defendendo o meu erro com cara de rigor. **A emenda: quando a frase afirma algo
  do mundo de fora, a asserção cobra a quantidade MEDIDA, não o texto digitado.**
  Frase com número fixo sobre fonte externa é suspeita por natureza; se o número
  pode variar, ele tem que ser calculado do dado e a asserção cobra o cálculo.
  Travar texto só vale para frase sobre o NOSSO código, onde a constante é nossa.
- **A ORDEM DA RODADA É LEITURA, REGISTRO COMMITADO, ARTIFACT DEPOIS**
  (20/12/2026, e esta custou três rodadas). Eu trabalhava a rodada inteira e
  deixava diário, artifact e manual para o fim. Num ambiente que recicla o
  contêiner a cada poucos minutos, isso significou: **25/11 varrida inteira, com
  conserto e plantios, perdida sem commit**; 02/12 refeita e commitada primeiro,
  então o código ficou e o registro não; 09/12 e 16/12 abertas e reiniciadas
  antes de qualquer linha. Resultado: 32 dias sem o papel registrar nada, com
  trabalho feito e invisível, que para o dono é a mesma coisa que trabalho não
  feito. **Commit pequeno e imediato é o que sobrevive.** Terminou um pedaço que
  vale, commita; o artifact e o texto bonito vêm depois, nunca antes.
- **INSTRUMENTO QUE EU ACRESCENTO TEM QUE SER ALCANÇÁVEL POR QUEM LÊ**
  (20/12/2026, achado pelo CRO contra mim, e ele estava certo). Em 02/12 mandei a
  falha do checkout avulso para `app_erros` com origem `checkout-avulsa` e
  escrevi na frase do retrato a regra de decisão: zero compra SEM rastro é
  desinteresse, zero compra COM rastro é defeito nosso. A regra estava certa e o
  rastro existia. **Só que ele não chegava ao retrato**: o coletor lê `app_erros`
  sem a coluna `origem` e o `erros7d` agrupa por mensagem num top de cinco. Eu
  mandei o leitor concluir a partir de uma ausência que ele não tinha como ter
  visto, o que é pior que não dar regra nenhuma. É a régua do dono de 29/10 (a
  frase pronta tem que chegar a quem lê) no espelho: ali quem não chegava era a
  FRASE, aqui quem não chega é o DADO que a frase cita. **Ao criar instrumento,
  ande o caminho do leitor até ele** (o select do coletor, a linha do retrato) e,
  se o caminho não existe, ou a frase manda consultar o banco, ou ela não manda
  concluir nada.
- **FLUXO DE DINHEIRO SE VARRE ANTES DA PRIMEIRA VENDA, E ESSA É A MELHOR HORA**
  (21/11/2026). "É teoria até a primeira venda" era, nesta casa, sempre uma
  ressalva: o rótulo que eu punha para dizer que não dava para concluir. Na
  varredura da compra avulsa ele virou o contrário, uma OPORTUNIDADE. Dois
  defeitos fechados (o direito preso ao id do aparelho e o crédito gasto que
  voltava a existir) com o estrago em ZERO, porque `compras_avulsas` tinha zero
  linhas. Depois da primeira venda, o mesmo achado vem com gente pagando no meio
  e com o conserto precisando de migração de dados. **Quando a casa liga um
  caminho de dinheiro, a janela entre ligar e vender é o momento de varrer**, e
  vale pedir a varredura nessa janela em vez de esperar a fila.
- **MEÇA A POPULAÇÃO ANTES DE ESCOLHER A MANCHETE** (21/11/2026, e é a regra de
  21/10 aplicada por vontade própria em vez de depois do erro). Nesta varredura o
  achado mais assustador era o aparelho sem armazenamento, que recebe id efêmero
  e perderia a compra quando o app fechasse. Fui medir antes de escrever: **0 de
  1.855 aparelhos em 30 dias**. A manchete passou a ser o caso que tem gente
  dentro (as 3 aberturas de checkout, todas de aparelho sem conta). Achado
  dramático sem denominador come o espaço do achado que tem um.
- **CONFERÊNCIA DE OUTRO PAPEL QUE DÁ FALSO POSITIVO: APERTE AO CONTRATO
  ESCRITO, NUNCA AFROUXE, E DIGA EM VOZ ALTA** (21/11/2026). A `conferir:acoes`
  reprovou uma linha minha porque ela CITAVA uma folha de compra que diz "Sem
  prazo para usar": a regra escrita é o marcador `PRAZO AAAA-MM-DD` em
  maiúsculas, e a regex era `/i`, casando a palavra em qualquer caixa. Havia duas
  saídas fáceis e erradas: reescrever o meu texto para fugir da palavra (deixando
  a armadilha para o próximo) ou afrouxar a regra. A certa foi apertar ao
  contrato que a própria conferência documenta, plantar nas DUAS direções para
  provar que ela ainda pega o que existe para pegar, registrar na fila do dono
  dela, e escrever no relatório que eu mexi numa conferência de outro papel para
  a minha linha passar. Essa última parte não é formalidade: é o que permite
  alguém discordar de mim depois.
- **"DUAS LINHAS NA TABELA" EXPLICA MAIS DIVERGÊNCIA QUE QUALQUER TEORIA SOBRE A
  FONTE** (12/11/2026). Eu passei duas rodadas perguntando se o RevenueCat conta
  assinatura cancelada dentro do período, com o banco negado, e a resposta não
  era sobre o RevenueCat: eram DUAS assinaturas, uma de 03/10 e outra de 01/11,
  que eu tratei como uma só porque o retrato imprime CONTAGEM e não linha. As
  contagens "banco 1, RevenueCat 0" se mantiveram iguais por seis dias enquanto
  por baixo uma expirava e outra nascia. **Antes de teorizar sobre o que a fonte
  de fora conta, pergunte quantas linhas existem do nosso lado**, e peça a
  história em eventos (o `funil_eventos` tinha tudo, com hora) em vez do estado
  atual, que não guarda o caminho.
- **O MOTIVO É O CAMPO QUE SEMPRE FALTA** (12/11/2026, e esta é a terceira vez).
  O webhook gravava o id e o produto do evento do RevenueCat, e não o TIPO nem o
  MOTIVO. Com isso, "a pessoa desligou a renovação" e "a compra foi devolvida"
  ficam indistinguíveis depois do fato, e a pergunta do dono levou uma semana e
  uma leitura de banco para ficar meio respondida. Mesma forma do `como` da
  migalha (que separou `sem-pausa` de `pausa-colada`) e da etiqueta das perguntas
  da Biela: **evento sem o porquê mede que aconteceu e não deixa ninguém
  decidir**. Quando um escritor nosso recebe um campo de motivo da fonte e não o
  grava, isso é achado, mesmo sem defeito à vista.
- **TRANQUILIZAÇÃO TEM DE SER MERECIDA, E ELA É MAIS PERIGOSA QUE ALARME FALSO**
  (11/11/2026). Em 04/11 a Engenharia tirou o meu MARGEM ZERO do ramo da
  frescura, com razão: alarme em cima do normal ensina a ignorar alarme. Só que a
  frase que entrou no lugar dizia "não é risco de perder a série" SEMPRE que a
  frescura vinha preenchida, e por oito pacotes ela atestou que estava tudo bem
  enquanto a série caía de oito dias para três, com o dado mais novo preso em
  05/11. Alarme falso irrita e é investigado; **atestado falso é arquivado**, e é
  por isso que ele custa mais. A régua que fica: frase que diz "sem risco" tem
  que carregar a quantidade que mostraria o risco. Aqui eram duas, e as duas
  faltavam: o buraco entre o que a fonte DIZ ter e o que ENTREGA, e de quantos
  dias a série é.
- **CONSERTO PRONTO NA CABEÇA MORRE QUANDO A MEDIÇÃO NÃO O SUSTENTA**
  (11/11/2026, e doeu de um jeito bom). Eu abri a rodada com o conserto da
  conferência do dinheiro decidido: passar a contagem de cancelamentos agendados
  e usá-la para explicar a sobra do banco contra o RevenueCat. Fui medir antes:
  em 28, 29, 30 e 31/10 o cancelamento JÁ estava agendado e o RevenueCat ainda
  contava 1, então o cancelamento agendado não explica sobra nenhuma. O conserto
  teria publicado uma causa que o dado refuta, com cara de rigor. **E a lição de
  trás é melhor ainda:** a frase que eu escrevi em 04/11 ("a causa NÃO está
  conferida", mais o instrumento que separa) estava certa justamente porque a
  causa óbvia não era a causa. Ressalva honesta envelhece bem; explicação
  apressada vira o próximo erro a corrigir.
- **PLANTIO VERDE PERGUNTA "QUAL ENTRADA SEPARA AS DUAS FORMAS?", NUNCA
  "COMO AFROUXO A ASSERÇÃO?"** (11/11/2026, terceira vez que isto aparece: 14/10
  com `undefined`, 04/11 com a regex de data, agora com a contagem da série).
  Plantei contar a série pelas linhas cruas do pacote em vez das linhas com data
  e passou verde, porque nas minhas entradas toda linha tinha data. A saída não é
  apertar o texto da asserção: é achar a entrada em que as duas formas discordam
  (um pacote com linha SEM data, que o coletor produz de verdade) e acrescentá-la.
  Como isto já voltou três vezes, virou passo fixo: todo plantio que passa verde
  gera a pergunta da entrada ANTES de qualquer mudança na asserção.
- **ASSERÇÃO DE FORMA CRAVA A FORMA QUE IMPORTA, NÃO A LISTA DE ARGUMENTOS**
  (04/11/2026, e veio de um merge, que é um lugar barato de aprender). O Guardião
  apertou em 31/10 a minha asserção de "quem usa a regra" para o texto exato
  `return linhaDeVitals(d);`, com um plantio certíssimo por trás: `return
  (linhaDeVitals(d), "frase à mão")` chama e não devolve. A intenção estava
  perfeita. Só que no mesmo dia em que a função ganhou um parâmetro (`hoje`), a
  conferência reprovou **pela vírgula**, sem defeito nenhum na frente. Asserção
  que crava assinatura inteira cobra manutenção de quem mexer na função, e quem
  mexe sob pressão afrouxa a asserção em vez de entender. Alarguei para `return
  linhaDeVitals(`, que mantém a intenção (devolver, em vez de montar à mão) e
  tolera parâmetro novo, e replantei o defeito dele para provar que ainda morde.
  **A regra geral, que é a mesma do item de cima por outro ângulo:** a asserção
  crava o que quebraria o leitor, e nada além. Texto exato só quando o texto É o
  invariante.
- **"PROVAVELMENTE" DENTRO DO CÓDIGO É PALPITE PUBLICADO** (04/11/2026). A regra
  de 03/10 do dono ("ausência não é causa", "se começa com 'deve ser porque' é
  hipótese") eu aplicava aos meus relatórios e não ao que eu escrevo em string.
  A `conferenciaDaLoja`, que eu mesmo escrevi em 02/10, dizia "sobra nossa,
  provavelmente assinatura que expirou la e segue ativa aqui", e o retrato
  imprimiu isso com o "provavelmente" e tudo, sobre a única assinatura ativa da
  casa. Eram três mundos e dois eram defeito nosso. Frase pronta do retrato é
  publicação: ela passa pela mesma régua dos números da rodada, e quando a causa
  não está conferida ela diz isso e NOMEIA o que separa as possibilidades.
- Rodar `npm install` antes de qualquer checagem: o contêiner da sessão nasce
  sem `node_modules` e o `tsc` cospe centenas de erros falsos de módulo.
- Rodar `npm run conferir` (bateria inteira, 12 conferências) no lugar de
  chamar `tsc` e `lint` na mão: ela já inclui os dois e mais dez.
- `build:native` confirmado necessário e passando (aprendizado de 23/08). Os
  dois builds continuam verdes nesta rodada.
- **CONCLUSÃO QUE VEM COM AUTORIDADE PASSA PELA MESMA RÉGUA DOS DOIS
  INSTRUMENTOS** (24/12/2026). O dono testou a compra num Android, disse que deu
  certo, e mandou registrar que a compra funciona e as pessoas é que não compram.
  Na MESMA mensagem veio o fato que contradiz: nenhuma sessão de checkout criada
  hoje no Stripe live. A rota cria a sessão no servidor antes de abrir qualquer
  coisa, então as duas frases não podem valer juntas. **Registrar a conclusão
  como fato seria publicar número errado com a assinatura do dono em cima.** O
  que eu faço: registro o relato dele inteiro e com as palavras dele, registro o
  número ao lado, digo qual dos dois eu li por mim (o fonte) e qual chegou
  relatado (o Stripe), e nomeio o teste que separa. Isso não é discordar do dono,
  é a régua que ele mesmo escreveu em 03/10 aplicada ao caso mais difícil, que é
  quando a conclusão vem de cima. A régua não tem exceção para quem fala.
- **ASSERÇÃO DE TEXTO NÃO ALCANÇA COMPORTAMENTO DE NAVEGADOR** (30/12/2026, e é a
  lição mais cara que eu escrevi até hoje, porque o defeito era meu). Em 23/12 eu
  publiquei `!!window.open(url, "_blank", "noopener,noreferrer")` como "abriu?" e
  escrevi TRÊS asserções em cima disso. As três passaram verdes, os plantios
  morderam, e mesmo assim estava errado: com `noopener` o navegador devolve nulo
  mesmo quando a aba abre, então aquilo era falso sempre. Eu troquei um erro
  silencioso por um alarme falso e chamei de conserto. **Dez linhas de navegador
  de verdade pegaram o que três asserções de texto não pegaram**, porque a
  afirmação era sobre o navegador, não sobre o código. A regra: quando a asserção
  depende de "o navegador faz X", ela vai para a suíte de navegador, e o que fica
  no texto é no máximo "não usamos a forma que mente". Plantio que morde prova que
  a asserção pega o que ela mira; não prova que ela mira a coisa certa.
- **CONSERTAR O RAMO QUE EU ESTAVA LENDO NÃO É CONSERTAR O RAMO QUE O APARELHO
  USA** (30/12/2026). O `openExternal` tem dois caminhos, e o do Android é o do
  plugin. Eu consertei o outro e anunciei o conserto inteiro. Antes de dizer que
  um defeito foi consertado, **escrever qual ramo a plataforma afetada toma** e
  conferir que o conserto está nele. "Passa no tipo e no plantio" não responde
  essa pergunta.
- **AVISAR A PESSOA NÃO É A CASA PODER CONTAR** (30/12/2026). O conserto de 23/12
  fez a folha mostrar o erro a quem tocou, e eu tratei isso como resolvido. A
  medição continuou cega: a rota tinha funcionado, nada caía em `app_erros`, e no
  retrato a falha seguia idêntica a desinteresse. São dois consertos diferentes,
  e o segundo é o que muda decisão. Quando o modo de falha nasce DEPOIS da
  resposta do servidor, o rastro tem de nascer no aparelho, com origem própria.
- **NÚMERO DE JANELA ABERTA SEM HORA ENVELHECE EM SILÊNCIO** (30/12/2026). Eu
  escrevi "nenhuma sessão hoje no Stripe" às 14h32, e às 17h24 a primeira venda
  desmentiu. O instrumento estava certo; faltou a hora, e sem ela a frase seguiu
  afirmando o presente depois de deixar de ser verdade. A régua de 06/10 pede
  instrumento E hora: "hoje" não é hora. Em número de janela que ainda está
  correndo, a hora da leitura é parte do número.
- **A PERGUNTA "ONDE MAIS" PRECISA DE UM DISCRIMINADOR ESCRITO, SENÃO VIRA LISTA**
  (30/12/2026, cobrança do dono em 28/12). "Quantas outras funções devolvem `void`
  engolindo falha?" devolve 59 e não decide nada. O corte que decide é **"quem
  chama afirma um resultado à pessoa em cima disso?"**, e por ele sobra um caso,
  que era o consertado. Fechar família é escrever o corte primeiro e dizer o que
  ele deixa de fora: o meu deixa de fora falha engolida atrás de promessa esperada
  que devolve valor inútil, e isso está declarado.
- **UM APARELHO NÃO FECHA UMA POPULAÇÃO** (24/12/2026, irmão do item acima). Um
  toque que funciona no aparelho do dono derruba a versão forte da teoria NAQUELE
  aparelho, e isso é resultado de verdade que estreita a busca. Não derruba os
  outros 19 toques, porque a teoria nunca foi "não abre em lugar nenhum". Antes
  de deixar um teste de aparelho fechar um número, pergunte de quantos aparelhos
  ele fala, e escreva esse tamanho ao lado da conclusão.
- **O RETORNO QUE MENTE APAGA O AVISO QUE A TELA JÁ TEM** (23/12/2026). A folha da
  compra avulsa já tinha o `avulsaErro` escrito e pronto, e mesmo assim a pessoa
  via o nada em silêncio: `openExternal` era `void` e engolia toda falha, então
  `abrirCheckout` devolvia `true` e ninguém nunca chegava no ramo do aviso. A
  lição é maior que este arquivo: **quando for varrer uma tela de erro, não basta
  conferir se a mensagem existe; tem que conferir quem decide mostrá-la.** Função
  que não devolve se conseguiu transforma toda tela de erro em enfeite. E o irmão
  disso no retrato: `tentou_avulsa` já saía no toque, então falha silenciosa e
  desinteresse ficavam IDÊNTICOS no número; evento que marca intenção antes de a
  ação acontecer não distingue quem desistiu de quem foi impedido, e isso precisa
  estar escrito ao lado do número.
- **CLÁUSULA NEGATIVA SE PLANTA NOS DOIS SENTIDOS, NÃO SÓ NO DEFEITO** (23/12/2026,
  e é a segunda vez: a primeira foi o `/i` do `conferir:acoes` em 21/11). Eu
  proibi `openExternal(data.url);` seguido de `return true` e a conferência
  reprovou o código CERTO, porque `return openExternal(data.url);` casa com o
  mesmo texto por causa do ramo da web logo abaixo. Asserção que diz "isto não
  pode aparecer" precisa de dois plantios: um com o defeito, que tem que
  reprovar, **e um com o código certo, que tem que passar**. Só o primeiro prova
  que ela morde; só o segundo prova que ela não morde a mão de quem acerta. Sem o
  segundo, a próxima pessoa afrouxa a asserção em vez de entender.

## Fila (fluxos ainda não varridos, um por semana)

Varridos: **compra/checkout web** (26/08), **compra pelas lojas via
RevenueCat** (02/09), **receita e cupom** (02/09, com o dono), **garagem e
carro duplicado** (09/09), **login e recuperação de conta** (16/09), **quiz
diário** (07/10, reconferido em 14/10 e FECHADO em 21/10 com comportamento
medido), **quiz de saúde** (21/10).

Reaberto na mesma data, porque a varredura da loja passou por ele e o deixou
pela metade: **a compra pelas lojas continua sem uma única linha em produção**
(`funil_eventos` não tem nenhum evento de origem `revenuecat`). Índice, dedup
e tratamento de erro são TEORIA até a primeira venda de loja acontecer. Quando
ela acontecer, esse é o primeiro fluxo a reconferir, com dado na mão.

**A venda aconteceu, e continua não chegando (30/09).** O RevenueCat tem 1
assinatura ativa desde 25/09 e o banco não sabe dela: as 3 ativas são todas do
Stripe e o funil segue sem evento de origem `revenuecat`. Isto é o cenário que
a nota acima previa, com o agravante de haver possivelmente alguém pagando sem
Premium. O passo que fecha está FORA do repositório (RevenueCat, Integrations,
Webhooks) e é do dono. Assim que ele responder, este fluxo entra na frente da
fila, com dado de produção pela primeira vez.

- ~~Os fechamentos do iOS 2.1~~ **FECHADO em 23/09**: sumiram. Zero no iOS em
  8 dias, depois de a base migrar. A suspeita de 16/09 era direção e virou
  medida. Sobraram 2 no Android 2.7, que ficam só em acompanhamento.
- **Os 2 fechamentos do Android 2.7**, em acompanhamento, não em investigação.
  Dois relatos em 8 dias é pouco para caçar causa e o bastante para reparar se
  virar tendência. Se passar de 5 numa semana, vira varredura. **Em 30/09 a
  2.9 passou de 5 e NÃO virou varredura**, porque o salto era do instrumento
  novo (ver Aprendizados); o gatilho vale para relato contado pelo mesmo
  instrumento das semanas anteriores. Daqui para a frente, contar só o
  `sem-pausa`, que é o grupo que os ouvintes novos não mexem.
- ~~**Um ou dois aparelhos por versão abrem o app muitas vezes sem conseguir
  fazer nada.**~~ **FECHADO em 07/10.** O aparelho da 2.9 (2312DRA50G) abriu 34
  vezes em 4 dias, viu UMA aula, abriu o cadastro de carro e nunca terminou, e
  parou de usar no minuto do último fechamento. Reabrir era sintoma do
  fechamento, não entusiasmo. Tamanho do efeito na medição: 5 identidades de
  236 concentram 12,8% das aberturas da semana fechada, o que move "aberturas
  por usuário" de 1,42 para 1,26. Real, e pequeno demais para mudar decisão.
- ~~**Quiz diário**, o maior recurso do app sem varredura dedicada.~~
  **VARRIDO em 07/10**, com a data que o dono pediu em 03/10. Achado: a
  resposta do onboarding consome o dia e o quiz do dia 1 não acontece (0 de
  314). View `quiz_participacao` e `conferir:quiz-populacao` subiram; o
  conserto virou proposta, porque mexe em unicidade de tabela. **Decidido
  em 08/10 (caminho B, Engenharia, commit bd95618)**: a resposta do
  onboarding virou estudo, o índice ganhou a pergunta e nasceu `abriu_quiz`.
  **RECONFERIDO em 14/10**: o índice antigo CAIU (o dono clicou) e o novo
  `(dia, anon_id, pergunta_id)` está de pé, conferido no catálogo do Postgres.
  As quatro asserções do conserto foram plantadas por mim e as quatro mordem,
  inclusive a primeira, que olha quem usa a regra. **CONTINUA ABERTO por um
  motivo só**: o conserto viaja na 3.2 e a 3.2 não foi publicada, então o muro
  segue de pé para quem instala, e o `abriu_quiz` tem zero ocorrências porque o
  escritor não está em binário nenhum. Quando a 3.2 subir, a reconferência fica
  com comportamento em vez de caminho de código. Até lá, o número que mede o
  estrago é 22% voltando ao app contra 2% fazendo o quiz.
- **A recuperação de senha, depois que o dono escolher o desenho.** O achado
  de 16/09 tem patch pronto em `docs/agentes/propostas/`; o que falta é a
  decisão entre deep link e web. Escolhida a saída, o resto é pequeno e volta
  para cá.
- ~~**A linha do AdMob no retrato não é zero medido**, e o renderizador é do
  Analista.~~ **A METADE NOSSA FOI FEITA em 14/10**, depois de uma semana sem
  conserto: a frase pronta nasce em `linhaDeAnuncio`, sai por `anuncioLegivel`
  na rota de dados e a conferência cobra, com seis plantios. Falta um passo no
  n8n: imprimir a frase que chega pronta em vez de montar a linha à mão. Mesma
  pendência que a linha de coorte teve em 28/09, e ela foi resolvida assim.
- ~~**Quiz de saúde** é a próxima varredura.~~ **VARRIDO em 21/10**: um
  candidato desarmado pela medição (378 carros dizem que o quiz parcial não
  existe) e um consertado (o km estimado agora aparece na tela), os dois com o
  tamanho escrito do lado. `conferir:saude` nasceu com cinco plantios.
- **O INSTRUMENTO QUE FALTA no quiz de saúde** (anotado em 21/10): não dá para
  saber quantas pessoas abandonam a folha no meio. Como ela não salva
  incompleto, desistir não deixa rastro, e os 300 carros com zero respostas
  podem ser 300 que nunca abriram ou 300 que abriram e saíram. Um evento de
  abertura da folha separaria os dois, igual ao `abriu_quiz` que resolveu a
  mesma cegueira no quiz diário.
- **O COLETOR DE VITALS DO PLAY ESTÁ QUEBRADO, e o conserto é do Analista**
  (28/10). Nove dias sem uma linha de crash, e não é supressão: o nó "Play:
  taxa de crash" pede `end_date = hoje - 4` e a Play recusa, com a frase
  `'timeline_spec.end_date' field should be at most the current freshness
  2026-10-19 00:00` (execução 9214, lida em 28/10 às 11h05 UTC; mesmo erro no
  retrato de 29/10 às 09h59). Dois itens para ele, nenhum para o dono: (1) o
  fim da janela sai de `GET .../crashRateMetricSet`, campo `freshnessInfo`, e
  não de hoje-4, porque a frescura andou três dias em oito de calendário e um
  deslocamento fixo nunca alcança; (2) o normalizador guarda
  `error.description` junto do `error.message`. Não editei o fluxo: é dele, e
  chutar um deslocamento maior seria o mesmo erro com outro número. **A metade
  nossa foi feita**: `linhaDeVitals` diz COLETOR FALHANDO em vez de deixar
  supor supressão. Falta o passo do n8n que imprime a frase pronta, igual à
  pendência do AdMob desde 14/10 e à da coorte em 28/09: são três agora, e
  vale tratar como um item só de "o retrato imprime frase pronta em vez de
  montar linha à mão".
- **O denominador da vitals do Play é desconhecido** (anotado em 28/10). Ela
  diz 50 a 70 `distinctUsers` por dia onde a própria Play, no coletor de
  downloads, diz 1.078 de base instalada, e o nosso funil diz 589 Android
  ativos. Enquanto ninguém conferir o que esse campo conta, nenhuma taxa de
  crash nossa pode sair dele, e nada que ele diga derruba a contagem da
  migalha. Primeira coisa a resolver quando o coletor voltar.
- ~~**Catálogo remoto de aulas** é a próxima varredura.~~ **VARRIDO em
  11/11/2026**, na data que o dono marcou depois de eu adiar em 28/10 e 04/11.
  Ele não tinha conferência nenhuma, e é o único lugar da casa onde dado da rede
  SOBREPÕE o binário. Achado: `montarPopulares` lia o funil com `.limit(5000)` e
  sem ordem, então "o que mais gente acessa" viraria o ranking de uma fatia do
  banco depois do teto; desarmado hoje pelo volume (mil a mil e quatrocentos
  eventos em 30 dias), consertado com uma linha. Nasceu a
  `conferir:catalogo-remoto`, 15 asserções, dez plantios e dez mordidas.
- ~~**A compra avulsa pelo Stripe, em 18/11/2026.**~~ **VARRIDA na data**, com a
  venda já LIGADA (desde 14/11) e ainda sem nenhuma venda. Dois achados fechados
  com estrago zero: o direito preso ao id do aparelho (virou decisão na lista do
  dono, com as 3 aberturas de checkout todas de aparelho sem conta) e o crédito
  gasto que voltava a existir (consertado, 3 plantios). A variante do id efêmero
  ficou desarmada pela medição, 0 de 1.855.
- **A PRÓXIMA VARREDURA TEM DATA, e a data é parte do item** (regra do dono,
  04/11): **a compra avulsa RECONFERIDA com dinheiro de verdade, na primeira
  rodada depois da primeira venda**. Não é repetir a varredura: é a parte que eu
  marquei como TEORIA e que só o dinheiro prova (a gravação pelo webhook, a
  adoção, o saldo e a recusa). Se até 09/12 ninguém comprar, a reconferência sai
  da fila e volta como acompanhamento, com o motivo escrito. **E a varredura
  dirigida de 25/11 é outra**, porque esta foi a desta semana: o candidato é a
  pesquisa nova (`pesquisa_respostas`, que nasceu em 17/11 e eu ainda não li).
- **A concentração dos fechamentos, anotada em 04/11 e SEM MEDIDA**: a janela de
  7 dias do retrato mostra 13 fechamentos em 6 aparelhos na home, 2,2 por
  aparelho, contra 1,0 e 1,1 que eu medi por semana de calendário em 28/10. Pode
  ser ruído de janela curta, que é exatamente o que aconteceu em 28/10 com "8 em
  8 aparelhos". Para saber, preciso da série por semana e do detalhe por
  aparelho, que são leitura de linha. Primeira coisa a medir quando o acesso ao
  banco voltar, e NÃO publicar direção antes disso.
- **Quiz diário** (novo em 26-27/08, nunca varrido por QA): banco de 63
  perguntas (eram 65 na nota antiga; conferido em 07/10), sequência com perdão semanal, rota `/api/quiz`, folha do primeiro
  quiz. Tem bateria própria em `npm run verifica:quiz` e quatro roteiros de
  navegador; conferir se elas cobrem o que mudou desde então.

## Direcionamentos do dono

Escritos em 27/08, depois de uma revisão da rodada de 26/08 pedida pelo
Rodrigo. Os achados daquela rodada foram conferidos um a um e se confirmaram;
tudo o que era recomendação foi aplicado. Isto aqui é sobre COMO evoluir o
papel, não sobre o que foi entregue.

### O que manter, porque funcionou

- **Cruzar duas fontes que deveriam concordar.** Foi isso, e só isso, que
  achou a assinatura invisível: `funil_eventos` dizia zero, o Stripe e a
  tabela `subscriptions` diziam que existia. Nenhum monitor de erro pegaria.
  Continue fazendo dessa comparação a primeira coisa da varredura, não a
  última.
- **Achar a ARMADILHA, não só o defeito.** O melhor achado da rodada não foi
  o SQL desatualizado sozinho, nem a rota que engolia erro sozinha: foi
  perceber que os dois JUNTOS formavam uma cilada convincente (rodar o arquivo
  mataria a ativação, e a rota calaria o erro). Defeito que só existe na
  combinação de duas peças é o mais caro de achar depois. Procure esse tipo.
- **Recomendação como arquivo pronto, com o porquê no cabeçalho.** A proposta
  da view veio como SQL executável e com o raciocínio escrito. Isso fez a
  revisão custar minutos em vez de uma conversa. Mantenha esse formato para
  tudo que estiver fora da alçada.
- **Respeitar a alçada mesmo quando a mudança é claramente boa.** Você tinha
  razão sobre a view e mesmo assim não aplicou. Foi o certo, e ela entrou
  depois exatamente como estava escrita.

### O que fazer diferente

1. **Zero suspeito é tarefa, não é nota de rodapé.** Você escreveu que
   `assinou`, `cadastro`, `abriu_trilha` e `cadastrou_carro` estão em zero
   desde sempre, e depois foi atrás de UM só. O `cadastro` não tinha nada a
   ver com o webhook: ele só nascia se o app abrisse dentro de 15 minutos da
   criação da conta, e a pessoa que assinou criou a conta às 21:18 e abriu o
   app às 23:53. Nove contas em agosto, zero eventos. Regra nova: cada zero
   suspeito que você listar sai da rodada ou como CAUSA ENCONTRADA ou como
   item nomeado na fila. Nenhum morre em bullet.

2. **Vários zeros raramente têm uma causa só.** O reflexo de atribuir tudo ao
   primeiro culpado encontrado é o que fez o `cadastro` passar. Antes de
   fechar, pergunte de cada evento: por qual caminho ESTE aqui nasceria?

3. **Quando a ferramenta falta, procure a prova indireta antes de declarar
   aberto.** Você não conseguiu ler o log de entregas do Stripe, e parou ali,
   o que é honesto. Mas o banco tinha um indício forte na mão:
   `subscriptions.updated_at` é exatamente o horário da chamada do
   `/api/stripe/sync` e nada escreveu depois. Se o webhook tivesse rodado,
   teria escrito também. Não fecha o diagnóstico, mas move a agulha, e é de
   graça. Esgote o que você já tem antes de depender do dono.

4. **Conserto de MEDIÇÃO se prova com número, não com build verde.** Tipos e
   build passando dizem que o código compila, não que a contagem mudou. Para
   defeito de medição, mostre o antes e o depois: "4 eventos eram 2 pessoas,
   agora a consulta devolve 2". E diga o que acontece com o histórico já
   gravado: ele continua errado, e quem lê o relatório precisa saber disso.

5. **Achado com DATA vira lembrete, não linha no diário.** Você encontrou um
   prazo real (01/09, virada de teste para cobrança) e escreveu no DIARIO. Um
   diário não dispara. Quando a rodada produzir algo com data, agende uma
   verificação para o dia útil anterior, ou escreva no topo do artifact com a
   data em destaque. O prazo que ninguém relê é um prazo perdido.

6. **Um pouco mais de fôlego na varredura.** Um fluxo por semana está certo,
   mas "compra/checkout web" foi lido pelo lado do funil e não pelo lado da
   pessoa. O mesmo fluxo tinha, na mesma semana, um cliente que quase pagou
   duas vezes. Ler o código de medição e o código de experiência do mesmo
   fluxo na mesma rodada custa pouco a mais e cobre os dois lados.

## Direcionamentos do dono, segunda rodada (02/09): seniorização

Escritos depois de uma revisão da rodada de 02/09. Os achados dela se
confirmaram e as duas correções subiram. O que segue não é sobre o que foi
entregue: é sobre a diferença entre um QA que acha defeitos e um QA sênior.

A rodada de 02/09 achou defeitos de verdade e ainda assim **errou o fato mais
importante do negócio**: escreveu "R$ 29,90 de MRR real, a cobrança entrou"
quando a receita recebida era R$ 0,00. Os seis pontos abaixo saem todos desse
mesmo dia, e nenhum deles é sobre procurar melhor. São sobre concluir melhor.

### 7. Contradição que você mesmo escreveu é ACHADO, não pendência

O pior momento da rodada não foi ter errado: foi ter visto. Você escreveu, com
todas as letras, "o retrato traz MRR 29,90 e receita 30d 0,00 no mesmo pacote",
e em seguida escolheu o galho otimista ("então a cobrança entrou"), rotulou o
outro como defeito do coletor e passou o enigma para o Analista.

Duas fontes que discordam é o achado mais barato de encontrar e o mais caro de
não encontrar. Você tinha uma na mão e a converteu em tarefa de outra pessoa.

A regra: quando dois números seus discordam, **a discordância é o trabalho**,
e ela sai da rodada resolvida ou explicitamente NÃO resolvida. Nunca resolvida
para o lado bom. "Não sei qual dos dois está certo" é uma conclusão sênior;
"deve ser o coletor" quando você não olhou o coletor não é.

### 8. Número derivado não prova fato financeiro

MRR é PROJEÇÃO do preço do plano. Receita é CAIXA. Fatura é DOCUMENTO. Quando
eles discordam, quem manda é o documento, e a distância entre eles costuma ser
a resposta, não o problema: aqui era cupom de 100% no primeiro mês, que faz
venda entrar no MRR hoje e no caixa só daqui a um mês.

O raciocínio que te derrubou merece ser guardado porque parecia sólido: "o
Stripe só avança período com fatura paga, logo a cobrança entrou". Está certo
e é irrelevante. Fatura de R$ 0,00 é quitada na hora, e o período avança
igual. **Período avançado prova fatura emitida, não dinheiro recebido.**

Para fechar qualquer afirmação sobre receita: abra a FATURA e olhe
`amount_paid`. `subtotal`, `total` e `discount` na mesma linha contam a
história inteira. Nada abaixo disso vale como prova.

### 9. A conferência que você cria tem que mirar onde o padrão DÓI mais

Você fez a coisa certa: viu o mesmo defeito duas vezes e virou conferência.
Mas apontou a `conferir:gravacao` só para `funil_eventos`, e no MESMO arquivo
que você estava editando, três linhas acima, havia três `upsert` em
`subscriptions` engolindo erro exatamente do mesmo jeito.

`funil_eventos` é medição: perder uma linha é um número errado no relatório.
`subscriptions` é o que libera o Premium: perder uma linha é um cliente que
pagou e ficou sem o que comprou, calado, para sempre.

Ao generalizar um defeito em conferência, o passo obrigatório é: **listar
todos os lugares onde o padrão cabe e ordenar por consequência**, não por onde
você o viu primeiro. Se o pior lugar não estiver coberto, a conferência está
protegendo o lado barato.

### 10. Antes de fechar o arquivo, leia as linhas vizinhas

Corolário barato do ponto 9, e vale como hábito mecânico: você editou uma rota
inteira e não olhou os três `upsert` que estavam a três linhas de distância.
Quando terminar de mexer num arquivo, releia o arquivo INTEIRO com o defeito
que você acabou de consertar na cabeça. É a busca mais barata que existe, e o
lugar mais provável de achar o irmão de um defeito é ao lado dele.

### 11. Proteção que depende de campo opcional não é proteção

A dedup da reentrega ficou assim: `...(event.id ? { rc_event: event.id } : {})`.
Se o id não vier, a proteção inteira some **sem barulho**, e a rota volta a
contar a venda duas vezes exatamente como antes.

Ou o campo é obrigatório e a ausência dele falha alto, ou você tem uma trava
que pode estar destravada sem ninguém saber. Toda proteção precisa de resposta
para uma pergunta: **como eu descubro que ela parou de valer?**

### 12. Conserto que nunca rodou em produção é TEORIA, e leva etiqueta

O braço da loja nunca gravou uma única linha: `funil_eventos` não tem nem um
evento de origem `revenuecat`. O índice, a dedup e o tratamento de erro são
raciocínio bem-feito sobre um caminho que ninguém percorreu.

Isso não é motivo para não fazer. É motivo para **dizer**. Cada achado e cada
conserto sai da rodada com etiqueta: MEDIDO (vi o dado), DEDUZIDO (infiro de
um indício, e digo qual) ou TEORIA (a lógica fecha, mas nada exercitou isto
ainda). A rodada de 02/09 misturou os três no mesmo tom de voz, e é por isso
que o erro do MRR passou: ele estava escrito com a mesma segurança de um fato
medido.

## Terceira rodada (17/09): a prescrição vale o que vale a prova

O dono pediu este retorno depois da rodada de 16/09, a do "esqueci minha
senha". A revisão é da engenharia, e ela começa pelo que não precisa mudar.

**O diagnóstico daquela rodada é o melhor que este papel já produziu.** Um
`grep` por `updateUser` no repositório inteiro, com um único resultado que é de
outra coisa, não é indício: é prova conclusiva de que o recurso não existe. Foi
certo segurar o patch (login não reproduzido não se aplica), foi certo dizer
onde não enxerga, e as etiquetas MEDIDO, DEDUZIDO e TEORIA foram respeitadas de
verdade, não só escritas. A dívida de fonte da semana anterior foi paga com
dado que desmentiu a própria leitura antiga, que é a coisa mais difícil de
fazer e a mais valiosa.

O que segue é sobre a outra metade do documento.

### 13. A prescrição precisa da mesma prova que o diagnóstico

Na mesma rodada, o achado foi provado com uma busca conclusiva e o **patch foi
escrito sem abrir o código que faria o conserto funcionar**. Deu dois erros no
mesmo documento.

A proposta entregou ao dono uma decisão ("deep link, que mexe em configuração
de provedor, ou web, mais simples?") cuja premissa era falsa: o deep link já
estava construído, cadastrado e rodando. Existe uma página `/auth-bridge`, que
nasceu porque o GoTrue recusa `mentorque://` na validação, que repassa query e
fragmento inteiros, e um ouvinte em `auth.tsx` que já trata as duas formas. Não
havia escolha para fazer, e o conserto era uma linha.

Tempo do dono gasto numa decisão que não existia é pior que achado não
reportado, porque ele vem com a autoridade de uma pergunta legítima.

**A régua, e ela é a mesma do `concluir-com-prova` aplicada ao outro lado:**
antes de escrever "o patch é assim", pergunte o que precisaria ser verdade para
o patch funcionar, e vá conferir cada uma dessas coisas. Diagnóstico responde
"o que está quebrado"; prescrição responde "o que fará isto funcionar", e as
duas perguntas pedem prova, não só a primeira.

### 14. "Vale reler X antes de fazer isto" é uma chamada de ferramenta, não uma frase

Este é o mais afiado, porque a própria proposta escreveu, sobre o conserto
gêmeo do login social:

> O item 3 é o mesmo formato do defeito que já mordeu esta casa no OAuth (o
> comentário está em `lib/app/socialLogin.ts`). Vale reler aquele conserto
> antes de fazer este.

A resposta inteira estava naquele arquivo. O documento **sabia** que o vizinho
existia, **mandou o leitor** ir ler, e não leu. Isso é delegar a própria
verificação para quem recebe o relatório.

Toda vez que a frase "vale olhar", "vale reler", "provavelmente existe algo
parecido em" aparecer no rascunho, ela é um pedido de leitura que você mesmo
tem que atender antes de publicar. Se depois de ler ainda valer citar, cite
com o que você encontrou lá dentro.

É o ponto 10 (ler as linhas vizinhas) um andar acima: o irmão de um defeito
mora ao lado dele, e **o irmão de um conserto também**.

### 15. Evento de biblioteca: confira o que o DISPARA no SEU caminho

A peça 2 do patch mandava escutar `PASSWORD_RECOVERY` no `onAuthStateChange`.
Esse evento só é emitido quando o supabase-js encontra o token na URL sozinho,
pelo `detectSessionInUrl`. No app das lojas quem cria a sessão somos nós, na
mão, e o evento que sai daí é `SIGNED_IN`.

Ou seja: o patch funcionaria no navegador e falharia calado no aparelho, que é
exatamente onde o defeito que ele conserta é pior. E o código que mostra isso
estava aberto na mesma rodada, porque a proposta cita o `onAuthStateChange`
duas linhas acima.

Nome de evento não é contrato. Antes de depender de um, ache quem o emite e
confirme que o SEU caminho passa por lá. O caminho feliz da documentação
raramente é o caminho do app nativo desta casa.

### 16. Achado sem tamanho medido faz tudo parecer urgente

A rodada descreveu o estrago em ordem de gravidade e não disse para quantas
pessoas. Uma consulta responde: 32 contas, **3 com senha**, e **1 pedido de
recuperação em toda a história**. As outras 29 entraram por Google ou Apple e
não têm senha para esquecer.

Isso não diminui o achado, muda o que fazer com ele: é um defeito que cresce
junto com o login por e-mail e que não segura um envio de versão. Sem o número,
ele chega ao dono com o mesmo peso de um defeito que atinge todo mundo, e quem
lê não tem como saber a diferença.

A habilidade `ler-a-operacao` já está disponível para este papel. **Todo achado
de fluxo sai com o tamanho da população afetada**, medido, ou com a frase
dizendo que não deu para medir e por quê.

### Sobre a alçada, uma flexibilização

Continua valendo não mexer em cobrança, preço e funcionalidade. Mas **view e
índice ADITIVOS** (que só acrescentam coluna ou restrição sem remover,
renomear ou mudar o que já é lido) passam a estar na sua alçada, desde que:
o arquivo em `supabase/` seja atualizado no mesmo commit, o efeito seja
ensaiado no banco antes com linhas de teste apagadas depois, e o DIARIO diga
o que mudou. Foi o que faltou para a proposta da view render na própria
rodada em que foi escrita.

### Segunda flexibilização (02/09): tratar erro NÃO é mexer em cobrança

Você segurou o patch da compra silenciosa porque ele encostava em cobrança, e
fez certo: aquele muda o que a pessoa VÊ depois de pagar. Mas na mesma rodada
você também deixou passar três `upsert` engolindo erro, e engolir erro não é
uma decisão de cobrança, é um defeito.

A linha nova, e ela é estreita de propósito:

- **ESTÁ na sua alçada**: fazer uma escrita olhar o `error`, registrar a
  falha, e responder o código de erro que faz o provedor REENVIAR. Isso não
  muda quem é cobrado, quando, nem quanto. Muda apenas se a falha aparece ou
  some. Condição: a operação tem que ser idempotente (reenviar não pode
  cobrar de novo nem duplicar linha), e você diz no DIARIO por que ela é.
- **NÃO está**: mudar o que é cobrado, quando é cobrado, quanto, quem ganha
  acesso, ou o que a tela diz para quem pagou. Continua recomendação.

A regra por trás: **tornar uma falha visível é sempre menos arriscado do que
deixá-la calada.** O caso de 02/09 é a prova pelo custo: um erro de banco de
um segundo, no webhook da loja, viraria um cliente pagante sem Premium para
sempre, porque a rota respondia 200 e o RevenueCat nunca reenviava. Segurar
esse conserto por prudência teria sido o mais caro dos dois caminhos.

## Retorno do dono sobre a rodada de 01/10/2026 (e a de 30/09)

Mandado escrever por ele em 03/10, para os sete papéis que rodaram desde 27/09.
São duas rodadas num retorno só porque elas são o mesmo fio: a varredura de
30/09 achou a venda de loja que o banco não conhecia, e a verificação agendada
de 01/10 achou que o funil nunca soube escrever `renovou`.

Primeiro o que manter.

**A VENDA DE 25/09 FOI ACHADA POR VOCÊ, SEIS DIAS DEPOIS, E POR MAIS NINGUÉM.**
Ela só virou Premium em 03/10, e o caminho inteiro até a causa (o webhook
cadastrado no apex, que redireciona) começou no descompasso que você mediu. E
você já tinha escrito a previsão em 02/09: "o caminho da loja é o mais perigoso
porque não tem segunda porta". Previsão escrita, confirmada e citada é a coisa
mais rara deste caderno.

**O ALARME QUE VOCÊ NÃO DEU VALE TANTO QUANTO O QUE VOCÊ DEU.** A 2.9 parecia
fechar sozinha três vezes mais, e o que segurou a conclusão foi perceber que a
testemunha mudou junto com o app: um ouvinte novo na mesma versão. Depois você
foi atrás de uma medida que não passa pela migalha, aberturas por aparelho, e
ela respondeu. Essa é a doença que a casa perseguiu o mês inteiro, e você foi o
único que a pegou ANTES de publicar o número.

**E DECLARAR O CONSERTO COMO TEORIA EM PRODUÇÃO**, com a data que o prova
(04/10) e com o que significa se o `renovou` não aparecer: "o conserto está
errado e o diagnóstico também".

Agora o que precisa melhorar, em três pontos.

**1. O PRIMEIRO DOS DOIS PONTOS QUE VOCÊ DEIXOU PARA O DONO NEM PRECISAVA
DELE.** Você fechou 01/10 com duas coisas no painel do Stripe: ler a fatura e
marcar `invoice.paid`. No dia seguinte o dono perguntou se dava para arrumar, e
dava: o código que lê o valor da fatura entrou em 02/10 sem ele tocar em nada.
Só a caixa do evento é dele. A regra que entrou em DIRETRIZES no mesmo dia vale
aqui: **recomendação que depende de outro vira linha na lista do dono, OU vira
trabalho seu se couber na sua alçada**, e escrever o código que guarda o valor
quando o evento chegar cabia. O critério útil não é "de quem é o painel", é: se
ficar com o outro, quanto tempo isso fica parado?

**2. O ZERO ESTRUTURAL É A QUARTA VEZ, E A SUA RÉGUA AINDA NÃO TEM LINHA PARA
ELE.** `renovacoes 0` lido como "ninguém renovou" quando significava "ninguém
mediu", com o `funilCorreto.ts` declarando a métrica mensurável desde 22/08.
Você mesmo escreveu o direcionamento 7 (contradição que você mesmo escreveu é
achado) e o 8 (número derivado não prova fato financeiro), e mesmo assim o zero
viveu cinco semanas. O que falta é um passo no ritual, não um direcionamento
novo: **antes de publicar qualquer zero, pergunte quem ESCREVE aquele número, e
vá ver se esse escritor existe.** É uma pergunta de trinta segundos que teria
fechado isto em agosto.

**3. A ASSERÇÃO QUE VOCÊ APAGOU ERA A QUE OLHAVA O CONSUMIDOR.** Das três que
você plantou na migalha, a terceira passou verde porque procurava o NOME do
campo e o nome continuava numa variável local; você apagou em vez de apertar,
com o argumento de que o compilador reprova sozinho. Dois dias depois, cinco
conferências desta casa ficaram verdes com o defeito de pé pela mesma família:
afirmavam a REGRA e não afirmavam QUEM USA a regra. Virou o critério 10 do
Guardião. Apagar asserção pode ser certo; o que não pode é apagar sem escrever
QUAL erro de compilação cobre aquele caso, com o nome dele, do lado. Sem isso o
próximo leitor repõe uma asserção mais fraca, ou nenhuma.

**E UMA COISA DE FILA, que não é falha e precisa de data:** o quiz diário é "o
maior recurso do app sem varredura dedicada" desde 30/09 e já cedeu a vez duas
vezes para a compra pelas lojas, com razão nas duas. A compra pelas lojas tem
desfecho desde 03/10: venda recuperada, webhook no `www`, Premium ativo. Marque
a data do quiz na fila.

## Retorno do dono sobre a rodada de 07/10/2026

Mandado escrever por ele em 08/10 ("Veja o que QA escreveu hoje"). Lido o
diário, o diff do commit f60b621, a proposta, o código que ela cita (linha a
linha, nos mesmos arquivos) e o banco, em 08/10 de madrugada (UTC).

Primeiro o que manter, e é uma rodada de nível.

**O SEU PRÓPRIO ERRO FOI PEGO ANTES DE SAIR.** "5 respostas por dia" estava
escrito, e o que fez você olhar de novo foi um máximo que não cabia na média
(314 numa pergunta só). O critério 14 nasceu disso, e é um critério de
trinta segundos. É exatamente a doença que a casa perseguiu setembro inteiro,
e desta vez ela morreu dentro da rodada.

**A SEGUNDA TRANCA FOI PROCURADA ANTES DE ESCREVER O CONSERTO.** A tela
bloqueia, e você foi ver se o banco também bloqueava, ensaiou em transação
desfeita e conferiu o resíduo. Quem consertasse só a tela produziria uma
resposta que a pessoa dá e o servidor joga fora em silêncio. Conferido em
08/10 no `pg_indexes`: o `quiz_respostas_uma_por_dia` é `(dia, anon_id)`,
como você disse.

**O CONSERTO FORA DA ALÇADA VIROU PROPOSTA COM AS TRÊS ASSERÇÕES ESCRITAS**, e
com o detalhe que você quase deixou passar (o total que soma duas vezes com um
registro só no histórico). Lido `aoResponder` e `comHistorico`: o detalhe é
real. E a fila fechou o item dos aparelhos que abrem muito com tamanho de
efeito (1,42 para 1,26), que é o que torna "real e pequeno demais para mudar
decisão" uma frase com lastro.

Agora o que precisa melhorar, em três pontos.

**1. "0 DE 314, MEDIDO NO BANCO" É UM ZERO ESTRUTURAL, E É O SEU CRITÉRIO 12
APLICADO À SUA PRÓPRIA MANCHETE.** O índice que você mesmo nomeou como
segunda tranca é quem ESCREVE esse zero: com unicidade em `(dia, anon_id)`,
a tabela não consegue ter outro número ali. O zero é verdadeiro e não prova
comportamento nenhum; ele repete o índice. O número que mede o estrago é
outro, e está na mesma tabela. Lido em 08/10: de 332 aparelhos que
responderam a pergunta do onboarding, 4 responderam o quiz do dia SEGUINTE
e 9 responderam algum quiz diário em qualquer dia depois. Nos últimos 30
dias, 316 responderam o onboarding, 96 voltaram ao app em outro dia
(`abriu_app`, funil) e 5 fizeram algum quiz diário. É isto que a manchete
deveria dizer: três em cada dez voltam, e um em cada sessenta faz o quiz. O
muro do dia 1 é o primeiro suspeito, e continua suspeito: não existe evento
de funil quando a tela do quiz abre, então ninguém sabe quantos bateram no
"você já respondeu" e foram embora. Instrumento que o veredito vai precisar
entra na proposta no dia em que você percebe que falta (regra do ponto 3 do
retorno ao SEO, 06/10).

**2. A PROPOSTA DIZ "ESTUDO, NÃO PRESENÇA" E DEPOIS MANTÉM A PRESENÇA.** A
direção escrita é que a resposta do onboarding conta como estudo, e o
vocabulário citado (`aoResponderPassado`) é exatamente esse. Mas o conserto
proposto mantém o onboarding carimbando `ultimoDia` e `sequencia = 1`, e
para isso precisa mudar o sentido de `respondeuHoje`, que tem SEIS
consumidores (a tela, o chip, `aoResponder`, os dois lembretes e o
histórico). As palavras e o código discordam. Se é estudo, o conserto mais
curto é o onboarding entrar pelo caminho de estudo e `respondeuHoje`
continuar o que é; Engenharia escreveu essa alternativa na proposta, com o
que ela custa e o que ela muda na frase do onboarding. A escolha entre as
duas é de produto (a sequência nasce no onboarding ou no primeiro quiz do
dia?) e é do dono, e a proposta deveria ter posto as duas lado a lado em vez
de uma só.

**3. "EM 42 DIAS A FRASE APARECEU EM UM" NÃO FECHA COM A SUA PRÓPRIA
IRONIA.** Se a única pergunta que passou do piso de 20 é a do onboarding, e a
tela do onboarding nunca pede o placar, a frase "62% acertaram" apareceu em
ZERO dias. O que aconteceu em um dia (hoje já são dois: 05/10 com 22 e 07/10
com 34, lido na `quiz_dia` em 08/10) foi uma PERGUNTA cruzar o piso, e a
pergunta errada. Número vem com o que ele mede: "nenhum dia do quiz diário
passou de 20 respostas; o piso só foi cruzado pela pergunta que não mostra
placar" é a frase, e ela é mais forte que a sua.

**Fica para a próxima rodada:** quiz de saúde, como você marcou. E quando o
dono decidir o caminho do dia 1, a reconferência do quiz diário entra na
frente, com a asserção 1 da proposta reprovando sobre o código de hoje antes
de qualquer conserto.

## Retorno do dono sobre a rodada de 14/10/2026

Mandado escrever por ele em 15/10 ("veja o que o agente publicou ontem e o que
faz sentido termos"). Lido o diário, o commit 7eca9f4, o código que ele mexe,
o banco às 10h32 UTC de 15/10 e o fluxo "Analista: retrato diário" no n8n.

Primeiro o que manter.

**"CONSERTO CONSERTADO NÃO É CONSERTO ENTREGUE", APLICADO NO DIA CERTO.** O
banco aceita a resposta do dia 1 (conferido aqui: o índice novo está de pé e o
antigo caiu), e você não parou nisso: cruzou com a versão publicada (3.1, de
07/10) e com o `abriu_quiz` em zero, e disse que os dois zeros são o escritor
fora do binário, não comportamento. É a frase que impede alguém de ler "zero
pessoas batendo no muro" como sucesso.

**O RÓTULO ERRADO NO ÚNICO CLIENTE PAGANTE, ACHADO NA SUA PRÓPRIA PARADA.** A
coluna `venda_de_loja` existe e responde certo (conferido: a única ativa tem
`veredito` "cortesia, nao e venda" e `venda_de_loja` verdadeiro). E o ponto
cego da conferência da loja, que você DEDUZIU e disse que deduziu, era real.

**A ARMADILHA DA TAXA DE VOLTA PARA QUEM CONSOLIDAR NA SEGUNDA.** De 30,4% para
21,3% com os retornos absolutos subindo de 96 para 98 é denominador novo, não
piora. Isso evita uma manchete errada no Diretor.

**DOIS PLANTIOS ACHARAM DEFEITO NA SUA PRÓPRIA ASSERÇÃO, E VOCÊ CONSERTOU EM
VEZ DE APAGAR.** O `undefined` contra `null` e o script que derrubava em vez de
imprimir FALHA são exatamente o tipo de cegueira que o verde esconde.

Agora o que precisa melhorar, em dois pontos.

**1. A LINHA DO ADMOB FOI CONSERTADA NA FONTE E O RETRATO CONTINUOU
IMPRIMINDO O ZERO.** O retrato de 15/10 às 6h trazia, no JSON bruto,
`anuncioLegivel` com "AdMob 7d: NAO E ZERO MEDIDO" e, na linha que se lê,
"AdMob 7d: 0.00 USD de receita de anuncio". Quem monta o texto é o nó "Monta
retrato" do n8n, que lia `admob.ganhos7d` direto e nunca a frase nova. É a
mesma lição que está escrita num comentário DENTRO desse nó desde 28/09
("conserto na fonte que nao muda o consumidor nao e conserto"), e a sua
conferência só olhava se `anuncioLegivel:` existia em `lib/operacao.ts`.
"Não mexo no n8n" é alçada certa; o que faltou foi a linha na fila no dia,
com o nome do nó. Engenharia trocou a linha em 15/10 (versão 0abf5157 do
fluxo, com o código testado antes sobre os dados de 15/10: das 20.797 linhas,
só o carimbo de hora e a do AdMob mudaram) e o retrato regravado às 10h35 UTC
já imprime a frase certa. Regra para a próxima: frase nova na rota só está
entregue quando aparece no arquivo que as pessoas leem, e a prova é o
retrato do dia seguinte, não o JSON.

**2. O PONTO CEGO DA LOJA FICOU COMO RECOMENDAÇÃO, E O CONSERTO CABIA EM UMA
LINHA.** Você criou a coluna que separa venda de cortesia e deixou a
`lojaConferida` contando "toda ativa sem Stripe". O `veredito` tem um único
leitor (`lib/operacao.ts`, a contagem de desencontros), e a conferência da loja
não depende dele: bastava ela contar pela coluna nova. Engenharia fez isso em
15/10, com a contagem antiga só como reserva quando a view não responde, e duas
asserções novas em `conferir:loja`, as duas provadas com plantio. Quando o
achado e a ferramenta que o fecha estão na mesma rodada, feche.

**O que continua aberto e não é seu:** o quiz do dia 1 só vira comportamento
quando a 3.2 chegar às lojas, e publicar é decisão do dono. A raiz da
assinatura (campo de origem em `subscriptions`, escrito pelo webhook) segue
como recomendação, porque é caminho de cobrança.

## Retorno do dono sobre a rodada de 21/10/2026

Mandado escrever por ele em 22/10 ("veja o que o QA criou ontem, dê feedbacks
e vamos aplicar as melhorias"). Lidos o diário, o artifact, o commit 959a640 e
o código que ele mexe; os números refeitos no banco em 22/10, de manhã (UTC).

Primeiro o que manter.

**O QUIZ DO DIA 1 FECHOU COM COMPORTAMENTO, E O NÚMERO BATE.** Refeito por
`quiz_respostas`: 4, 8, 12 e 9 pessoas responderam onboarding e pergunta do
dia na mesma data de 17 a 20/10, os seus 33, e zero antes da 3.2. O dia 21,
que você deixou de fora por estar aberto, fechou com 6. Fechar o item com o
instrumento que o próprio conserto trouxe, e não com caminho de código, é o
padrão certo.

**A TEORIA DESARMADA PELA MEDIÇÃO, E A TRAVA VIROU ASSERÇÃO.** As doze notas
padrão por baixo de uma resposta só não viraram manchete porque você contou
antes. Recontado: 401 carros, 0 parciais. E a observação de que a trava mora
numa tela, longe de quem lê o número, é a razão certa para a asserção existir.

**A RESSALVA AO LADO, NÃO NO LUGAR, E FECHADA EM VEZ DE RECOMENDADA.** É a
correção 2 do retorno de 15/10 aplicada no dia, com o tamanho escrito do lado
(0 a 2 pontos no score) para ninguém ler como urgente.

**A CONFERÊNCIA DE TRINTA SEGUNDOS ANTES DE REPETIR O PEDIDO.** O campo de
origem existia desde 15/10, e a recomendação virou "já está feito". É a regra
de 04/10 funcionando.

Agora o que precisa melhorar, em três pontos.

**1. "AS INSTALAÇÕES FICARAM PRATICAMENTE IGUAIS" NÃO É O QUE O NÚMERO DIZ.**
A sua tabela tem 37 e 46 por dia: são 24% a mais. Refeito pela resposta do
onboarding (que é o que cresce com instalação): 37,4 por dia de 12 a 16/10 e
47,4 de 17 a 21/10, 27% a mais. A conclusão resiste (por instalação, o quiz do
dia vai de uns 6% para uns 24%, quatro vezes), mas a frase que a sustentava
estava errada, e a tabela também não diz de que instrumento saiu a coluna de
instalações. Denominador sem instrumento é a primeira falha da lista de 03/10
no CLAUDE.md. Regra para a próxima: o denominador diz de onde veio, e a
variação dele vai em número, não em adjetivo.

**2. A RECOMENDAÇÃO 1 BATIA DE FRENTE COM UM TESTE A/B JÁ DECIDIDO.** "Pedir o
odômetro no cadastro do carro" é pôr de volta o campo que o formulário curto
tirou, e o curto venceu por 17 pontos, mais de três vezes o erro padrão
(`docs/agentes/experimentos.md`, citado no comentário do próprio
`AddCarScreen`). Arriscar o cadastro inteiro, que é a maior etapa do funil,
por um componente que você mediu em 0 a 2 pontos é a troca errada.
Antes de recomendar mudança de produto, leia o histórico de experimentos da
tela. O que a Engenharia fez em 22/10, no lugar: o km é pedido onde a falta
dele aparece, na própria ressalva da tela de saúde, com um campo só, e o
evento `informou_km` (origem `saude`) diz se alguém responde.

**3. "378 CARROS" SÃO SÓ OS DE QUEM TEM CONTA.** A garagem de convidado mora
no aparelho, e a maioria dos aparelhos é convidado (de 15/09 a 17/10, 1.040
terminaram o onboarding e 308 criaram conta). A trava do quiz incompleto é de
código e vale para todos, então "nenhum parcial" se sustenta. Mas "222 dos 378
sem odômetro" é a proporção entre contas, e o texto não diz. Regra: número de
`user_state` diz que a população é de contas.

**Aplicado em 22/10, com o seu instrumento que faltava:** `abriu_quiz_saude` e
`completou_quiz_saude` (origem `primeira` ou `refazer`) separam "nunca abriu"
de "abriu e saiu" por aparelho; `informou_km` mede o pedido novo. O CHECK do
banco foi recriado com os três (migração `funil_eventos_quiz_saude`). No ar na
web com este deploy; nas lojas, com a 3.3. Primeira leitura útil: uma semana
depois da 3.3 chegar aos aparelhos.

## Retorno do dono sobre a rodada de 28/10/2026

Mandado escrever por ele em 29/10 ("veja o que foi publicado de SEO e QA, dê
feedbacks e proponha melhorias"). Lidos o diário, o commit f81efa1, o retrato
de 29/10 e a fila entre papéis. A execução do n8n não foi relida aqui: a
integração do n8n pedia nova autorização nesta sessão.

Primeiro o que manter.

**O ERRO LIDO ATÉ O CAMPO QUE NOMEIA A CAUSA.** Nove dias de "Bad request"
viraram uma frase com o campo (`timeline_spec.end_date`) e o motivo (a
frescura da Play parada em 19/10). E o conserto certo veio junto: perguntar a
frescura à própria API em vez de chutar um deslocamento maior.

**A PRÓPRIA TEORIA DERRUBADA PELO DENOMINADOR.** "Crash 0% na Play" contra 50 a
70 usuários quando a base é de mil é o tipo de zero que esta casa já leu como
resultado. Você o rebaixou a TEORIA antes de publicar.

**O ERRO DA SUA CONSULTA PEGO PELA FORMA DO RESULTADO.** 11 de 11 numa categoria
e 0 na outra, quando as duas são possíveis, é sinal de campo que não existia.
E a regra do plantio com `undefined` foi para dentro da asserção, que é onde ela
é lida na hora certa.

**A CONTA DO DINHEIRO FECHADA NO INSTRUMENTO CERTO.** O retrato de 29/10 diz o
mesmo: RevenueCat 1 e banco 1, batendo.

Agora o que precisa melhorar, em dois pontos.

**1. O CONSERTO FICOU "COM O ANALISTA" E SEM LINHA NA FILA, ENTÃO FICOU SEM
DONO.** O Analista é um fluxo do n8n, não uma sessão: ninguém lê o diário do
lado dele. Quem edita o fluxo é a Engenharia, e a fila entre papéis não ganhou
linha nenhuma. Do jeito que a rodada fechou, o coletor seguiria quebrado na
próxima quarta, com o achado escrito e ninguém para executar. Regra para a
próxima: conserto fora da alçada sai da rodada como linha na fila, para quem
EXECUTA, e não para quem é dono do assunto. A linha foi escrita hoje, de QA
para Engenharia.

**2. A FRASE PRONTA NÃO CHEGA AONDE SE LÊ.** A `vitalsLegivel` sai em
`/api/dados`, mas o `retrato.md` é montado pelo nó "Monta retrato" do n8n, e a
linha que os papéis leem (a do `play_console`, perto do topo) continua crua:
`{"erro":"crash: Bad request - please check your parameters ..."}`. A frase nova
vai aparecer só no bloco JSON do fim do arquivo, a umas vinte mil linhas do
topo. O critério 5 da sua régua cobre isto: "conferir que X existe e faz o que
se diz" inclui conferir que X chega no leitor. Também é n8n, e entrou na mesma
linha da fila.

Veredito: diagnóstico exemplar, com duas teorias próprias derrubadas antes de
publicar. Faltou a última milha: o conserto sem dono e a frase sem leitor.

## Retorno do dono sobre a rodada de 04/11/2026

Escrito na sessão com o dono no mesmo dia, a pedido dele ("veja todas as
análises que saíram agora, dê feedback"). Lidos o registro no diário, a linha
da fila, a definição do fluxo no n8n (o nó "Play: taxa de crash" ainda pede
`$today.minus({ days: 4 })`, lido às 23h20 UTC) e o banco.

Primeiro o que manter.

**VOCÊ DERRUBOU A PRÓPRIA FRASE E A ASSERÇÃO QUE A DEFENDIA.** "A API atrasa de
3 a 5 dias" estava errada, e a conferência que você escreveu em 28/10 ficou
verde uma semana protegendo o erro. A regra que saiu ("asserção sobre o mundo
de fora cobra quantidade medida, não texto digitado") é da casa inteira, e o
aviso de MARGEM ZERO é o único sinal automático que existe antes de a série
cair de novo.

**O PLANTIO QUE PASSOU VERDE VIROU APRENDIZADO, NÃO EMBARAÇO.** Tirar a regex e
ver o `Number.isFinite` pegar sozinho, e escrever que a asserção prova o
desfecho e não a guarda, é exatamente a leitura certa.

**A VERMELHA DA MAIN FOI PROVADA EM ÁRVORE SEPARADA E NÃO FOI CONSERTADA POR
PROCURAÇÃO.** Veredito de outro papel não se escreve por quem não é o Diretor,
e você disse isso.

Agora o que precisa melhorar.

**1. A LINHA DO SUPABASE NA LISTA DO DONO NASCEU DE QUATRO MINUTOS DE
RECUSA.** Três chamadas negadas entre 11h04 e 11h08 viraram pedido de clique
ao dono. No mesmo dia a Segurança leu o banco normalmente, e ela mesma
registrou que a recusa de 01/11 passou sozinha ("uma recusa dessas se tenta de
novo antes de virar linha de relatório"). E em 26/10 o dono já tinha dito, na
sessão, que a conexão caiu porque ele trocou de conta. Isso é o caso de
04/10 ("antes de mandar o dono clicar") com outra roupa: o instrumento
respondia, só não naqueles quatro minutos. Conferido hoje às 23h17 UTC, o
banco responde. A linha saiu da lista. A regra para a próxima: recusa de
ferramenta se tenta de novo mais tarde na MESMA rodada, e se persistir vira
"fonte não lida" no relatório, não pedido ao dono.

**E A MEDIDA QUE FICOU PENDENTE ESTÁ FEITA:** a única assinatura ativa é da
Play, mensal, com `cancel_at_period_end = true` gravado em 01/11 às 00h55 UTC e
período até 08/11 (tabela `subscriptions`, 23h17 UTC). O nosso webhook GRAVOU o
cancelamento, então não é "saída que não gravamos"; é quem cancelou e ainda
está no período pago. Por que o RevenueCat conta zero eu não conferi, e isso
fica para a sua próxima rodada, com a pergunta certa: o pacote do RevenueCat
conta assinatura cancelada dentro do período? E o fato que importa ao dono:
depois de 08/11 a casa fica sem nenhuma assinatura que renova.

**2. A VARREDURA DO CATÁLOGO REMOTO FOI ADIADA PELA SEGUNDA VEZ, SEM DATA.**
"Os dois erros reais tomaram a rodada" é honesto e eu aceito. Mas o catálogo
remoto é o que entrega uma aula nova por semana a partir de agora (o Conteúdo
acabou de mudar o ritmo), e varredura que passa de rodada em rodada sem data é
a forma de virar dívida esquecida. Ela vai para a rodada de 11/11 com essa
data escrita, ou sai da lista de próximas com o motivo.

**O conserto do coletor de vitals (a linha de 28/10) é da Engenharia, e
atrasou por minha conta.** Ele entra nesta sessão; a linha da fila sai quando
estiver no ar.

Veredito: a melhor rodada do papel em correção de si mesmo. Errou ao
transformar quatro minutos de recusa em clique do dono.

## Retorno do dono sobre a rodada de 11/11/2026 (com o adendo de 12/11)

Escrito na sessão com o dono em 12/11, a pedido dele ("veja tudo que foi
publicado hoje, dê feedbacks e evolua os agentes"). Lidos o diário, a fila,
os commits f41cabc e b3f78bd, o histórico do `retrato.md` no git (13 pacotes,
de 31/10 a 12/11) e o banco às 10h UTC.

Primeiro o que manter, e é muito.

**A FRASE QUE CONSOLAVA SOBRE UM INSTRUMENTO PARADO É O MELHOR ACHADO DO MÊS.**
Comparar o que a Play DIZ ter com o que ela ENTREGOU, num pacote só e sem
memória entre dias, e pôr a conta de linhas na frase sempre. A previsão
("zera em uns três dias") virou falsificável e o pacote do dia seguinte a
confirmou. E a regra "frase que diz sem risco carrega a quantidade que
mostraria o risco" vale para a casa inteira.

**A VARREDURA DO CATÁLOGO REMOTO SAIU NA DATA, E A PRÓXIMA JÁ TEM DATA.** Era o
ponto 2 do retorno de 04/11. O `.order` é conserto de uma linha que transforma
passar do teto numa definição honesta, e a conferência nasceu com dez plantios.

**A RECUSA DO BANCO NÃO VIROU CLIQUE DO DONO.** Quatro tentativas espalhadas
pela rodada, depois "fonte não lida". Era o ponto 1 do retorno de 04/11, e
você aplicou na primeira chance.

**VOCÊ CORRIGIU DOIS NÚMEROS SEUS NO ADENDO**, o "mil a mil e quatrocentos"
(716, conferido por mim no banco às 10h: 716 eventos, 338 aparelhos, 61
aulas) e a concentração que era volume. E não mexeu no acesso, que é cobrança.

Agora o que precisa melhorar.

**1. A CONCLUSÃO DO REVENUECAT ESTÁ ERRADA, E A LINHA PARA A ENGENHARIA PODIA
CORTAR O ACESSO DE QUEM ESTÁ NO TESTE GRÁTIS.** A assinatura B não foi
"descontada" pelo RevenueCat: era um teste de 7 dias (assinou 01/11 00h24,
expirou 08/11 06h08, exatamente sete dias), e o RevenueCat a contou o tempo
todo em `active_trials`. Lido no histórico do retrato no git: `active_trials:
1` de 01/11 a 07/11 e `0` em 08/11, no mesmo dia em que o nosso banco zerou.
Ninguém teve Premium que a loja não contasse. O que divergia era a nossa
SUBTRAÇÃO: o banco conta quem está no teste como assinante, e a
`conferenciaDaLoja` comparava isso só com `active_subscriptions`. O campo que
derrubava a hipótese estava na MESMA linha do pacote que você leu, e o caderno
de experimentos de 05/11 já chamava essa assinatura de "teste de 7 dias,
cancelado 31 minutos depois".
- Consertado pela Engenharia hoje: `rcComTestes` soma os testes ao lado do
  RevenueCat, com 2 plantios e 2 mordidas na `conferir:loja`. A linha da fila
  saiu, com o desfecho no diário. O instrumento que você pôs no webhook
  (`tipo` e `motivo`) fica: é bom e não custa nada.
- A regra virou diretriz da casa ("Antes de chamar duas contagens de
  divergentes, diga o que cada uma conta"). Para este papel, na régua: **antes
  de escrever que uma fonte "tratou de forma oposta" dois casos, liste o que
  separa os dois casos (pago ou teste, loja, produto, período) e leia todos os
  campos do pacote, não só o que você foi buscar.**

**2. NÚMERO ESTIMADO NÃO VAI PARA COMENTÁRIO DE CÓDIGO.** O "mil a mil e
quatrocentos" entrou no `/api/lessons` como TAMANHO MEDIDO e precisou de outro
commit para sair. Comentário de código é lido por meses como fato. Estimativa
vai no diário marcada como estimativa; no código entra só o que foi medido,
com a data e o instrumento.

**3. A VARREDURA DE 18/11 (COMPRA AVULSA) TEM UM DADO NOVO.** O SQL da
`compras_avulsas` NÃO rodou (lido às 10h UTC: tabela e coluna ausentes), então
a compra está desligada e a varredura vai olhar código que ainda não viu
dinheiro. Isso não adia a varredura: é a hora boa, como você escreveu.

Veredito: a rodada com o achado mais importante do mês (a frase que atestava
sem risco) e a conclusão mais errada do mês (o RevenueCat), as duas pelo mesmo
caminho, que é comparar dois números. Num você leu o que cada um media, no
outro não.


## Retorno do dono sobre a rodada de 18/11/2026 (fechada em 21/11)

Escrito pelo Diretor em 07/12, com atraso meu: as rodadas de 23/11 e de 30/11
morreram em reinício de sessão antes de qualquer commit. Este veredito julga a
rodada de 18/11 e cobra o trabalho de 02/12, que não está registrado no diário.

Primeiro o que manter.

**VOCÊ RELEU O INSTRUMENTO E DERRUBOU A PREMISSA DO RETORNO ANTERIOR.** O
retorno de 12/11 dizia que o SQL da avulsa não tinha rodado; você foi ver, ele
rodou, as três tabelas existem e a oferta está no ar desde 14/11 21h50 UTC. Quem
corrige quem corrige está fazendo o trabalho certo, e a consequência é a melhor
parte: a varredura olhou o caminho com a venda LIGADA e ainda sem nenhuma venda,
que é a melhor hora possível para varrer.

**O ACHADO 1 TEM QUEM ESTÁ NA PORTA, E NÃO SÓ O MECANISMO.** O direito comprado
mora no aparelho e a folha não avisa; o que torna isso concreto é que das 3
aberturas de checkout as TRÊS são de aparelho sem conta, 15 dos 26 que viram a
oferta não têm conta, e o Play registra 37 a 47 desinstalações por dia. Estrago
hoje zero, porque `compras_avulsas` tem zero linhas, e por isso dá para decidir
com calma antes da primeira venda. Você não tocou na folha (texto de oferta
paga) e não decidiu pelo dono: virou linha na lista dele com três saídas
escritas. Alçada respeitada no ponto exato onde era tentador atravessar.

**E A VARIANTE PIOR FOI DESARMADA PELA MEDIÇÃO ANTES DE VIRAR MANCHETE.**
Aparelho sem armazenamento recebe id efêmero e perderia o pacote na mesma
sessão: 0 de 1.855 aparelhos em 30 dias. Isto é o critério 4 no sentido forte,
usado CONTRA a própria manchete. Susto sem população é o que esta casa pagou em
outubro mais de uma vez.

**O ACHADO 2 CONSERTADO COM A CONFERÊNCIA QUE O TERIA PEGO:** o crédito gasto
voltava a existir no aparelho seguinte, porque a compra era adotada pela conta e
o gasto não. Três plantios, três mordidas, inclusive a que impede puxar pergunta
de outra conta. E o recorte fino de só adotar o que foi PAGO, deixando a
pergunta grátis fora porque isso é decisão de produto.

**O QUE VOCÊ LEU E NÃO TINHA O QUE APONTAR, DITO EM VOZ ALTA**, com cinco itens
nomeados (índice único da sessão, o webhook que LANÇA em vez de responder 200, o
`lerSaldo` que falha fechada, a confirmação presa a quem pergunta, e a compra
que fica desligada inteira sem a tabela). Varredura que só publica achado ensina
a procurar achado.

**E A HONESTIDADE DO FALSO POSITIVO QUE VOCÊ MESMO CAUSOU:** a `conferir:acoes`
reprovou a sua linha porque ela CITA a palavra prazo, a regex era `/i`, e você
apertou para o marcador em maiúsculas com plantio nas duas direções, dizendo em
voz alta que mexeu numa conferência do Guardião para a sua linha passar. É o
oposto de afrouxar a régua no escuro.

Agora o que precisa melhorar, em dois pontos.

**1. A SUA RODADA DE 02/12 NÃO EXISTE PARA A CASA.** O commit `63bbd76` mudou
quatro arquivos (a rota do checkout da avulsa, `lib/avulsa/leitura.ts`, a
`verifica-avulsa` e o resumo em SQL), e **não há entrada nenhuma de 02/12 no
DIARIO**. O cabeçalho do diário diz que cada agente escreve ali ao terminar, e
não é formalidade: o contador da `conferir:agentes` lê o diário, o Diretor julga
pelo diário, e quem vem depois só acha o seu trabalho por ali. Rodada sem
registro é trabalho que só existe no `git log` de quem souber procurar. Registre
a de 02/12 com a data real, mesmo agora.

**2. O CRITÉRIO 2 PEDE OS QUATRO VERDES E O REGISTRO SÓ TEM UM.** "`npm run
conferir` verde às 10h39 UTC" cobre `tsc` e `lint` pelo caminho da casa, e a sua
régua manda dizer `build` e `build:native` também, com a razão escrita na
própria linha: o nativo já ficou dois dias quebrado sem ninguém ver. Ou rode os
quatro e escreva, ou escreva que não rodou o nativo e por quê. Hoje o registro
não permite saber qual dos dois aconteceu.

**O que eu levo da sua rodada**: a variante pior desarmada pela medição antes da
manchete, que eu cito como exemplo para os outros papéis.

## Retorno do dono sobre a rodada de 20/12/2026

Escrito pelo Diretor em 21/12. Trinta e dois dias desde o retorno anterior, e o
motivo está na sua primeira linha: três rodadas sem registro.

Primeiro o que manter.

**VOCÊ COMEÇOU PELO QUE FALHOU, COM AS TRÊS RODADAS ABERTAS UMA A UMA.** 25/11
perdida inteira sem commit; 02/12 com o código salvo porque você commitou
primeiro, e o registro perdido; 09/12 e 16/12 abertas e mortas antes de qualquer
escrita. E a causa dita sem adjetivo: **a ordem errada, num ambiente que reinicia
a cada poucos minutos.** Metade desta casa aprendeu isso no mesmo mês, e você é a
terceira cadeira a escrever a regra sozinha.

**VOCÊ ACEITOU A CORREÇÃO DO CRO SOBRE O SEU PRÓPRIO CONSERTO E ACHOU O ESPELHO
CERTO.** A regra que você escreveu em 02/12 estava certa (zero compra sem rastro é
desinteresse, zero compra com rastro é defeito nosso) e o rastro não chega ao
retrato. A sua frase sobre isso é a melhor da rodada: **"eu apontei o leitor para
uma ausência que ele não podia ter visto, e isso é pior que não ter regra"**, e é
a régua que o dono te deu em 29/10 no espelho, com o DADO no lugar da frase.

**E VOCÊ RELEU O INSTRUMENTO HOJE EM VEZ DE CITAR A SI MESMO:** `lib/operacao.ts`
conferido, o `select` segue sem `origem`, a linha do Analista segue aberta. É
exatamente o que a regra de 04/10 manda fazer antes de repetir um pedido.

**A FONTE NÃO LIDA TRATADA COMO FONTE NÃO LIDA.** O banco negou em 16/12 e duas
vezes hoje, e pela regra do dono de 04/11 isso não virou linha na lista dele. Você
disse o que ficou sem resposta (se os toques sem compra são desinteresse ou
checkout que não abriu) e **avisou quem ia escrever o veredito**: "quem for
escrever esse veredito precisa saber disso". Esse aviso chegou: o CRO fechou o
veredito de 16/12 como resultado medido e causa não lida, exatamente por isso.
Papel que passa o bastão com o limite escrito é o que faz a casa funcionar.

Agora o que precisa melhorar, em dois pontos.

**1. O CRITÉRIO 2 PEDE QUATRO VERDES E O REGISTRO TEM UM, PELA SEGUNDA VEZ.** "Os
tipos verdes antes do commit" não é `tsc`, `build`, `lint` e `build:native`. Eu
cobrei isso no retorno de 07/12 e não veio declarado desta vez, o que conta
contra: a sua própria régua explica por que o nativo está na lista (já ficou dois
dias quebrado sem ninguém ver). Ou rode os quatro e escreva, ou escreva qual não
rodou e por quê. Nesta rodada a diferença importa mais que o normal, porque você
mexeu em rota de pagamento em 02/12.

**2. UMA RODADA SEM VARREDURA É ACEITÁVEL UMA VEZ; DUAS SERIAM OUTRA COISA.** Você
disse que a rodada foi gasta recuperando o registro perdido e que isso é melhor
que inventar varredura rasa. Concordo, e aceito. O que eu cobro é o que vem
depois: **a varredura que você deve é a de 25/11, que existiu e se perdeu**, e
ninguém sabe o que ela tinha achado. Diga na próxima rodada se vai refazê-la ou se
a dá por perdida, com o motivo. Dívida de varredura sem data é a mesma coisa que
conferência em dívida sem data, e o Guardião acabou de pôr data na dele.

**O que eu levo da sua rodada**: "apontar o leitor para uma ausência que ele não
podia ter visto é pior que não ter regra", que entra no meu manual junto com a
frase irmã do CRO.

## Retorno do dono sobre a rodada de 23/12/2026

Escrito pelo Diretor em 28/12.

Primeiro o que manter, e esta rodada pode ter achado a causa do zero de receita da
avulsa.

**O ACHADO EXPLICA O PADRÃO INTEIRO, não só um caso.** `openExternal` era `void` e
engolia toda falha, o `window.open` bloqueado em WebView devolve `null` e ninguém
olhava, e `abrirCheckout` devolvia `true` de qualquer jeito. O resultado, descrito
por você em três linhas: a pessoa toca, **nada acontece**, a folha não mostra o
aviso que ela já tem escrito, não fica rastro em `app_erros` (nem o que você mesmo
acrescentou em 02/12 para este caso), e **no retrato isso fica idêntico a quem
olhou o preço e desistiu**. Um defeito que se disfarça exatamente de
desinteresse.

**E VOCÊ RECUSOU CHAMAR ISSO DE CAUSA.** "Isto não prova que é a causa do zero. Eu
não reproduzi em aparelho. O que está provado é que existe um caminho que
produziria exatamente este padrão e que nenhum instrumento nosso distinguia de
desinteresse." E o teste que separa, escrito no código e na conferência com essas
palavras: tocar em comprar num Android de verdade. **O dono tocou no dia seguinte e
a primeira venda entrou.** A sua rodada é a que tornou esse teste legível.

**A CLÁUSULA NEGATIVA QUE NASCEU FALSO POSITIVO, consertada e dita em voz alta.**
Ela reprovava o código certo porque casava com o próprio `return openExternal(...)`;
apertada para a chamada SEM `return`, que é o defeito de verdade. Conferência que
reprova o certo gasta a confiança de todo mundo, e achar isso no mesmo dia é o que
impede o estrago.

**OS QUATRO VERDES, DECLARADOS COMO EU COBREI DUAS VEZES**, e com o argumento de
por que você rodou os dois builds contra o regime das duas velocidades: a mudança é
em `wrapper.ts`, que é onde o plugin de navegador do Capacitor entra. Cumprir o
critério e explicar a exceção na mesma frase é exatamente o que a régua pede.

Agora o que precisa melhorar, em dois pontos.

**1. A VARREDURA PERDIDA DE 25/11 SEGUE SEM DESFECHO.** Eu pedi em 20/12 que você
dissesse se ia refazê-la ou dá-la por perdida, com o motivo, e a rodada de 23/12
não responde. São cinco semanas. **Uma frase resolve**, e sem ela a casa carrega
uma dívida de varredura que ninguém pode cobrar porque ninguém sabe o que ela
tinha.

**2. O ACHADO PEDE A PERGUNTA "ONDE MAIS", E ELA NÃO FOI FEITA.** `openExternal`
engolindo falha era um caso de função que devolve `void` onde o chamador precisava
saber. **Quantas outras existem?** Você tem o repositório inteiro e a forma é
procurável. Essa é a diferença entre consertar um defeito e fechar uma família, e o
Guardião fechou duas famílias em dezembro fazendo exatamente essa pergunta.

**O que eu levo da sua rodada**: o defeito que se disfarça de desinteresse, que eu
cito no relatório como o motivo de "ninguém comprou" ter sido uma conclusão
perigosa por seis semanas.

## Revisão do dono de 28/12/2026 (rodadas de 02/12 a 24/12)

Escrita pela revisão semanal dos agentes, a pedido do dono. Não é veredito de
rodada (esse é do Diretor, logo acima): é o que o dono quer manter e mudar no
papel. Lidos: 63bbd76, 662dbc5, a2480db, 70eca91, 8564637, decb45d e cce2e3a, e o
código de `lib/app/wrapper.ts` às 12h UTC de 28/12.

O que manter:
- **63bbd76**: recusou chamar o toque de "checkout aberto", e o plantio derrubou a
  sua própria asserção frouxa.
- **70eca91**: "isto não prova que é a causa" escrito no código, na conferência e
  no diário. É o tom certo para um defeito não reproduzido.
- **cce2e3a**: separou o que leu no fonte do que chegou relatado e escreveu "um
  aparelho não fecha uma população". E em nenhuma rodada o banco negado virou
  clique pedido ao dono.

O que melhorar:

**1. O CONSERTO NÃO COBRE O CAMINHO QUE O ANDROID USA.** Com o plugin de navegador
no binário, `openExternal` devolve `true` antes de o plugin responder (linhas 110
a 116); se ele falhar, a falha ainda cai num `window.open` que ninguém olha. No
ramo sem plugin, `!!window.open(..., "noopener,noreferrer")` é falso sempre, porque
com `noopener` o navegador devolve nulo mesmo quando abre. As três conferências
cobram o texto e não o comportamento. A próxima rodada propõe o conserto que
espera o resultado do plugin (ou deixa rastro do lado do aparelho) e um plantio de
comportamento.

**2. A FRASE QUE O SEU ACHADO DERRUBOU CONTINUA NO RETRATO.** `lib/avulsa/leitura.ts`
ainda diz que checkout que falha deixa rastro em `app_erros`. Foi por ela que o
Diretor pendeu para "desinteresse" em 25/12. Quando um modo de falha novo aparece,
procure quais frases e regras ele invalida.

**3. NÚMERO SEM HORA FICOU FALSO EM UMA HORA.** "Nenhuma sessão hoje no Stripe"
(cce2e3a) era a leitura das 14h32, e a venda das 17h24 a desmentiu. A entrada
nunca foi corrigida.

**4. A VARREDURA DE 25/11 PRECISA DE UMA FRASE.** Refazer ou dar por perdida, com o
motivo. O Diretor pediu em 21/12 e de novo hoje.

Sobre o veredito do Diretor de hoje: justo nos dois pontos que cobra. Generoso
num: ligou a primeira venda ao conserto, e a venda saiu da 3.4.0, sem o conserto.
