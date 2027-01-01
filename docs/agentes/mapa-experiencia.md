# Mapa vivo da experiência

O modelo do app inteiro na cabeça do CRO: cada tela com o seu trabalho, as
fricções conhecidas, o princípio BeSci que se aplica e o estado (quando foi
auditada, o que mudou). Toda rodada ATUALIZA este mapa em vez de redescobrir
o app; o Rodrigo consulta antes de cada build para ver o estado geral.

Formato de cada tela/fluxo:

    ## Tela ou fluxo
    - Trabalho da tela: o que ela precisa fazer a pessoa sentir/fazer
    - Fricções conhecidas: lista honesta
    - Princípios que se aplicam: da skill besci.md
    - Última auditoria: data · Mudanças feitas: commits/datas
    - Apostas em aberto: ids do caderno de experimentos

## Estado

v19 em 2027-01-01: rodada de CONVERSÃO, e ela é em boa parte de **conserto do meu
próprio trabalho**. A revisão do dono de 28/12 apontou cinco pontos e dois eram
erros meus: eu cortei antes e depois do conserto do checkout **por data onde só a
versão conta**, e publiquei uma frase de convite que era **falsa** para parte do
público. Os dois estão consertados. O que a rodada ACRESCENTA: o confundidor da
"separação perfeita" foi testado e a associação sobrevive a ele (mas "mecanismo"
não), e os dois portões de aviso foram comparados lado a lado, como o Diretor
pediu. **Nenhuma aposta nova**, e o motivo é instrução dele. Próxima rodada
alterna para RETENÇÃO.

# O INDÍCIO DO CONSERTO DO CHECKOUT NÃO EXISTIA (01/01)

Em 25/12 eu publiquei que, do conserto do `openExternal`, havia "20 sessões antes
com 0 pagas e 1 depois com 1 paga", e chamei de indício fraco. **Estava errado, e
não por pouco.** O conserto só existe na 3.6, e a sessão paga de 24/12 carrega
`versao: 3.4.0` no metadado do próprio Stripe: **ela é de antes do conserto.** Não
há nenhuma sessão pós-conserto nessa leitura, então o indício que eu publiquei não
existia.

**A régua que eu quebrei é a do dono, de 17/10:** no Android, o que vai no binário
só chega com a versão, então antes e depois se corta por `versao`, nunca por data.
O agravante é que eu apliquei essa mesma régua corretamente ao relógio de leitura
da mesma aposta em 04/12, e a esqueci no corte que decide a conclusão. **Régua
usada num lugar do registro e esquecida no outro dá a impressão de ter sido usada
em tudo.** A leitura nova é por versão: 3.6.0 ou mais nova, ao menos 10 sessões.

# A SEPARAÇÃO PERFEITA SOBREVIVE AO CONFUNDIDOR, E NÃO VIRA MECANISMO (01/01)

A revisão cobrou que "12 de 75 contra 0 de 377 é associação: quem concede a
permissão já é o mais engajado". Testei.

**O confundidor existe e tem tamanho:** quem concedeu tinha média de **15,1
eventos** antes do convite, contra **9,3** de quem não concedeu. A mediana é 9 nos
dois, então a diferença mora numa cauda de aparelhos muito ativos.

**E ele não explica o zero.** Estratificando por engajamento prévio:

| Eventos antes do convite | Com permissão | Voltaram | Sem permissão | Voltaram |
| --- | --- | --- | --- | --- |
| até 8 | 9 | 0 | 41 | 0 |
| 9 a 11 | 47 | 5 | 319 | **0** |
| 12 a 16 | 4 | 1 | 13 | 0 |
| 17 ou mais | 15 | 6 | 4 | 0 |

Na faixa mais populosa, com 366 aparelhos e o mesmo engajamento prévio, **5 de 47
com permissão voltaram e 0 de 319 sem permissão voltaram.**

**O que NÃO sobrevive é a palavra mecanismo.** Estratificar por contagem de eventos
não controla intenção, e **não existe evento nenhum que diga "abriu o app pelo
aviso"**: os únicos eventos de aviso são o convite, o aceite, a recusa e as duas
respostas do sistema. O caminho do aviso até a volta é **inferido, nunca
observado**.

# OS DOIS PORTÕES DE AVISO, LADO A LADO (01/01)

Pedido do Diretor em 28/12, para ser feito ANTES de investir mais em copy. Desde
26/10, por origem:

| Origem | Convites | Aceitou | Não no botão | % aceite | % não no botão |
| --- | --- | --- | --- | --- | --- |
| carro | 810 | 367 | 135 | 45% | 17% |
| quiz | 418 | 51 | 113 | 12% | **27%** |
| calendário | 402 | 28 | 88 | 7% | 22% |
| onboarding | 74 | 4 | 12 | 5% | 16% |

**O quiz é onde mais gente lê e diz não**, e isso muda a leitura: não é só
atenção, a pessoa encara o cartão e recusa. **O corte que isola a oferta da
atenção:** entre quem respondeu o cartão (sim ou não no botão), o carro converte
**73 por 100** e o quiz **31**. Mesmo entre os que olharam, a oferta do carro ganha
por 2,4 vezes.

**Ressalva de instrumento que invalida uma coluna:** o `saiu` não serve de taxa. No
calendário são **616 `saiu` para 402 convites**, porque o evento dispara no
desmonte do componente e pode disparar mais de uma vez. Quem dividir um pelo outro
publica "153 por 100 saíram".

**O que isso diz da aposta em curso:** o caminho do texto segue fazendo sentido,
porque oferta recusada ativamente é oferta, e **ele provavelmente não chega aos 45
do carro**, porque parte da vantagem do carro é o momento, e momento não se move
com copy.

# A QUEDA DE CADASTRO: CONFIRMADA, E A MINHA NARRATIVA CORRIGIDA (01/01)

| Semana | Visitantes | Cadastros | Cadastro por visitante |
| --- | --- | --- | --- |
| 23/11 | 487 | 134 | 27,5% |
| 30/11 | 460 | 117 | 25,4% |
| 07/12 | 415 | 86 | 20,7% |
| 14/12 | 429 | 93 | 21,7% |
| 21/12 | 261 | 46 | 17,6% |
| 28/12 (parcial) | 94 | 3 | 3,2% |

**A queda é real e mais forte do que eu disse:** só com semanas cheias, 23/11 e
30/11 somam 251 de 947 (26,5 por 100) contra 139 de 690 (20,1) em 14/12 e 21/12.
São 6,4 pontos, **z = 2,98**.

**E a minha narrativa de 18/12 estava errada em dois pontos.** Eu escrevi "três
semanas caindo" e usei a semana parcial de 14/12 (17,5 por 100) como se
corroborasse. **A mesma semana, já cheia, leu 21,7**, ou seja **a parcial leu 4,2
pontos A MENOS**, e a semana de 14/12 na verdade SUBIU em relação à de 07/12. Não
é escorregada monótona. **Semana parcial lê baixo porque o cadastro atrasa em
relação à visita dentro da semana**, e eu tratei uma parcial como indício de
direção.

**Pelo mesmo motivo, os 3,2 por 100 da semana de 28/12 não são leitura de nada:**
é parcial, no meio do feriado de fim de ano, com a campanha do Google pausada
desde 23/12. Quem ler aquela linha como colapso vai repetir o meu erro de 18/12 em
escala maior.

# O QUIZ ENGAJA E NÃO SEGURA, E O QUE SEGURA É O AVISO (25/12)

Lido por mim no banco hoje, sobre os 1.905 aparelhos que responderam o quiz do
onboarding entre 19/10 e 14/12:

| Degrau | Quantos |
| --- | --- |
| Responderam o quiz do onboarding | 1.905 |
| Fizeram um quiz DIÁRIO no dia 0 ou 1 | 452 (23,7 por 100) |
| Desses, viram o convite de aviso | 423 |
| **Concederam a permissão** | **75** (17,7 de cada 100 dos convidados) |
| Dos 75 com permissão, voltaram ao quiz no dia 2 a 7 | **12** |
| Dos 377 SEM permissão, voltaram ao quiz no dia 2 a 7 | **0** |

**A separação é perfeita e é o número mais forte que esta cadeira já publicou.**
Se não houvesse relação, a chance de os 12 retornos caírem todos dentro dos 75
seria da ordem de (75/452) elevado a 12, uns 10 elevado a menos 9.

**O que isso corrige na leitura da casa.** Em 11/12 eu escrevi que a volta da
primeira semana está parada em 19 por 100 e que nada no app traz a pessoa de
volta sozinho. A segunda frase eu mesmo marquei como forte demais naquele dia, e
agora ela tem a forma certa: **nada traz de volta sozinho mesmo, e o aviso traz.**
O quiz é a porta de engajamento (24 de cada 100 entram nela) e o aviso é a única
corda.

**E o gargalo tem tamanho: 75 de 423.** O portão do aviso no quiz é o pior da
casa. Com o veredito de hoje do convite do carro, a comparação fica assim:

| Origem do convite | Aceite |
| --- | --- |
| carro (depois do conserto de 23/10) | ~45 de cada 100 |
| calendário | ~8 de cada 100 |
| quiz | ~10 de cada 100 |

# POR QUE O CONVITE DO CARRO ACEITA 4,5 VEZES MAIS, LIDO NO FONTE (25/12)

Os dois usam o **mesmo** componente `ConviteDeAviso`, com as **mesmas** três
travas. A diferença está no que cada tela passa:

- o `<CarHub />` passa `titulo` e `corpo` próprios e **interpola o nome do
  carro**, falando da coisa que a pessoa acabou de criar;
- o `<Quiz />` passava **só** `momento="quiz"` e caía no texto genérico.

E tem mais, medido hoje: o componente já troca de argumento quando a sequência
chega a 2 dias ("você está com {n} dias seguidos"), que é um bom argumento. **Dos
470 convites na origem `quiz` desde 19/10, 465 foram para alguém com 0 ou 1 dia
de quiz.** O bom argumento alcançava 1 de cada 100; os outros 99 liam o genérico.

A aposta desta semana dá ao quiz um corpo próprio para quem acabou de responder a
primeira. **O título não muda, de propósito:** é frase do dono, palavra por
palavra, de 07/09/2026, e trocá-la é decisão dele.

# CINCO VEREDITOS FECHADOS COM O BANCO DE VOLTA (25/12)

- **`quiz-no-dia-1`: FUNCIONOU, nível 3.** De 0,7 para 23,2 por 100 de quem
  responde o onboarding e faz um quiz diário no dia 0 ou 1, z = 10,6. A semana de
  12/10, que pegou só a web, lê 5,1 por 100: **dose e resposta na ordem certa.**
- **`convite-do-carro-aparece-onde-a-pessoa-cai`: FUNCIONOU, nível 2.** O alcance
  foi de 14,5 para 87,5 por 100, e o aceite SUBIU de 27 para ~45.
- **`conta-que-sabe-que-veio-do-carro`: NÃO FUNCIONOU, nível 2.** +1,9 ponto com
  mínimo detectável de 3,8 e z = 1,01. Negativo de verdade, não falta de volume.
- **`compra-avulsa-por-momento`: resultado medido, causa deixou de ser
  desinteresse por padrão.** A primeira receita existe (R$ 1,90 em 24/12). A rota
  criou sessão para os 18 toques, sem uma falha. E o zero de rastros em
  `app_erros` **não** empurra para desinteresse, porque o modo de falha achado
  pelo QA em 23/12 não deixa rastro por construção.
- **`o-rastro-do-checkout-se-le-no-retrato`: não entregou como aposta, funcionou
  como trava.**

# A CONVERSÃO DE VISITANTE EM CADASTRO CAIU, E ISSO É SINAL (18/12)

Retrato de 18/12 às 09h00 UTC, `funilSemanas`, por pessoa:

| Semana | Visitantes | Cadastros | Cadastro por visitante |
| --- | --- | --- | --- |
| 02/11 | 399 | 113 | 28,3% |
| 09/11 | 366 | 82 | 22,4% |
| 16/11 | 439 | 127 | 28,9% |
| 23/11 | 487 | 134 | 27,5% |
| 30/11 | 460 | 117 | 25,4% |
| 07/12 | 415 | 86 | **20,7%** |
| 14/12 (parcial) | 285 | 50 | 17,5% |

**O teste, porque três semanas caindo pode ser ruído e aqui não é.** As quatro
semanas cheias de 09/11 a 30/11 somam 460 de 1.752, ou 26,3 por 100. A semana de
07/12 é 86 de 415, ou 20,7. A diferença de 5,5 pontos dá **z = 2,33**, fora do
ruído a 95%. A semana de 14/12 está parcial (cinco dias dos sete) e por isso não
entra na conta, mas aponta para o mesmo lado.

**O que eu NÃO consigo dizer, e é o principal: onde a pessoa some.** Os degraus
entre abrir o app e criar a conta (`comecou_onboarding`, `terminou_onboarding`,
`abriu_cadastro_de_carro`, `cadastrou_carro`) só aparecem no `quebraFunil`, que
vale desde 22/08 e portanto soma períodos de antes e depois de toda mudança
deste trimestre. A consulta por etapa JÁ RODA (ela está no `tempos` do retrato de
hoje), e o que falta é publicá-la por semana. Virou linha na fila.

**O que eu já descartei, com o que dá para ler.** A composição da chegada em 28
dias quase não se mexeu: Facebook Ads 266 contra 274 em 27/11, orgânico 97 contra
98, Google 26 contra 33, direto 29 contra 25. Então não é uma troca grosseira de
fonte. **Mas janela de 28 dias alisa mudança de semana**, então isto reduz a
hipótese de mix e não a fecha. É a aplicação da regra de 16/10 (cortar por onde a
exposição nasce ANTES de concluir que as pessoas mudaram), com o limite do corte
declarado.

**E o que eu não vou fazer:** inventar a causa. "Então deve ser porque" é
hipótese e precisa de um teste que a separe das outras, e o teste aqui é uma
leitura, não uma aposta.

# O QUE OS USUÁRIOS DISSERAM NESTA JANELA: NADA DE RUIM (18/12)

Treze avaliações nas duas lojas, **13 de 5 estrelas e zero abaixo disso**
(`porNota`). Não há fricção relatada para o mapa absorver nesta rodada. Isto é
informação e não ausência dela: a queda de cadastro de cima não aparece como
reclamação de quem avalia, o que é esperado, porque quem não cria conta
raramente avalia.

# OS DOIS VEREDITOS DE 16/12, FECHADOS EM 18/12

**A compra avulsa do dono: RESULTADO MEDIDO, CAUSA NÃO LIDA.** Em 30 dias, 162
podiam ver, **148 viram a folha, 9 aparelhos tocaram 12 vezes e ninguém
comprou**, com 26 recusas de limite. A regra de decisão dele pedia mais de 100
exposições e o relógio da versão fechou, então **o zero é veredito e não falta de
volume**. Mas a regra (a) dele conclui que "o problema não é a forma do preço", e
**essa conclusão tem uma premissa que a regra não escreveu: a de que a porta do
pagamento abria.** O rastro que separaria as duas coisas existe em `app_erros`
desde 02/12 e não chegou ao retrato.

O único limite que deu para pôr: o `erros7d` publica os cinco erros mais
frequentes de sete dias (11, 11, 3, 2 e 2, somando 29 de 34), então qualquer
mensagem fora da lista aconteceu **no máximo 2 vezes**, e nenhuma é de checkout;
na mesma janela houve 4 toques. **No máximo 2 dos 4 toques da semana bateram numa
exceção da rota.** E o limite do limite: o rastro só nasce quando a rota lança, e
no Android o pagamento abre FORA do app, que é a parte sem medidor nenhum.

**A minha aposta de instrumento: NÃO FUNCIONOU como aposta, FUNCIONOU como
trava.** A métrica era "em 16/12 a pergunta tem resposta", e ela não tem. O que
ela entregou foi impedir que o veredito de hoje virasse "ninguém quis comprar".
O aprendizado de desenho virou régua no manual: **aposta cuja métrica depende de
peça de outra cadeira não é aposta, é pedido com data**, e agora toda aposta
assim nasce com data de escalada.

# A VOLTA DA PRIMEIRA SEMANA ESTÁ PARADA, E AGORA COM TESTE (11/12)

Retrato de 11/12 às 09h00 UTC. Seis coortes com a janela de 1 a 7 dias fechada:

| Coorte | Voltaram em 1 a 7 dias |
| --- | --- |
| 19/10 | 18 de 124 (14,5%) |
| 26/10 | 23 de 126 (18,3%) |
| 02/11 | 22 de 103 (21,4%) |
| 09/11 | 17 de 86 (19,8%) |
| 16/11 | 31 de 126 (24,6%) |
| 23/11 | 22 de 132 (16,7%) |

Agregado: **133 de 697, 19,1 por 100.** O teste de homogeneidade dá
chi-quadrado de 5,09 com 5 graus de liberdade, bem abaixo do crítico de 11,1
para 95%: **as seis coortes são indistinguíveis de uma única taxa.** Em 20/11 eu
disse "parado" olhando a série; agora está medido. O erro padrão de uma coorte
de 120 é 3,6 pontos, e a coorte de 16/11, que é a maior da série com 24,6%, está
a 1,5 erro padrão da média: não é sinal.

# O ERRO QUE EU CARREGUEI POR TRÊS SEMANAS: AS DUAS JANELAS SE SOBREPÕEM (11/12)

A linha do retrato diz, por coorte: "103 cadastrados, 22 voltaram em 1 a 7 dias,
23 em 8 a 30 dias". Fui ler de onde vêm as duas colunas, em
`supabase/uso_views.sql` (linhas 80 a 93): são **dois `exists` independentes
sobre janelas de tempo disjuntas**. O primeiro procura um `abriu_app` entre o
cadastro e o oitavo dia; o segundo, entre o oitavo e o trigésimo primeiro.
**Quem voltou nas duas janelas é contado nas duas.**

Então as duas colunas se sobrepõem como conjuntos de gente e não se somam. As
duas leituras erradas que a frase convidava, e as duas já aconteceram:

- **somar** e dizer que 45 de 103 voltam em 30 dias (44 por 100), que é TETO;
- **usar só a primeira coluna** e chamar de retenção (21 por 100), que é PISO, e
  **foi isto que eu fiz em 20/11.**

Para a coorte de 02/11, a volta em 30 dias está **entre 23 e 45 de 103, ou seja
entre 22 e 44 por 100**, e o retrato não resolve qual, porque a view não dá a
união.

**A correção da minha própria conclusão.** Em 20/11 eu publiquei que a volta
estava parada em ~18 por 100 e concluí que "nada do que está no app hoje faz a
pessoa voltar sozinha". A primeira frase está certa, e é da primeira janela. **A
segunda é forte demais para o que eu medi:** se há gente voltando entre o oitavo
e o trigésimo dia, gente está voltando sozinha e eu não olhei para lá.

**O indício sobre qual ponta da faixa, e ele é indício.** Nas quatro coortes com
as duas janelas lidas, as colunas andam juntas, com dois pontos de diferença:
14,5 contra 12,9; 18,3 contra 19,0; 21,4 contra 22,3; 19,8 contra 18,6. Uma
segunda onda de gente DIFERENTE não teria motivo para ter precisamente o tamanho
da primeira em quatro coortes seguidas, então o mais provável é que seja em boa
parte a mesma gente fiel voltando de novo, e a união perto do piso. Só que as
duas colunas crescem com a qualidade da coorte de qualquer jeito, e essa
correlação apareceria nos dois mundos: **isto não decide.** O que decide é a
coluna de união, que é banco e virou linha para o Analista.

# NINGUÉM NUNCA PAGOU, E AGORA OS DOIS INSTRUMENTOS CONCORDAM (04/12)

Retrato de 04/12 às 09h00 UTC. **Semana a semana, por pessoa** (`funilSemanas`):

| Semana | Cadastros | Viram paywall | Abriram checkout | Assinaturas |
| --- | --- | --- | --- | --- |
| 19/10 | 132 | 80 | 0 | 0 |
| 26/10 | 116 | 79 | 2 | 1 |
| 02/11 | 113 | 60 | 0 | 0 |
| 09/11 | 82 | 53 | 0 | 0 |
| 16/11 | 127 | 67 | 4 | 1 |
| 23/11 | 134 | 74 | 2 | 1 |
| 30/11 (parcial) | 82 | 38 | 0 | 0 |

**O que a palavra "assinatura" esconde nessa coluna, e é o ponto.** O RevenueCat
de 04/12: `active_trials: 2`, `active_subscriptions: 0`, `revenue: 0`, `mrr: 0`.
O Stripe: 0 ativas, R$ 0 em 30 dias. E o `lojaConferida` do retrato, que em
27/11 acusava sobra nossa, hoje diz "RevenueCat 2 e banco 2: batem". **Os dois
instrumentos concordam, e o que eles dizem é que as duas assinaturas vivas são
TESTES.** Nenhuma assinatura paga existe hoje, e o dinheiro é zero nos dois.

Por coorte desde agosto: 7 começaram (2 em agosto, 1 em setembro, 2 em outubro,
2 em novembro) e 6 saíram. **A conta não fecha com os 2 testes ativos de hoje
(7 menos 6 é 1, não 2), e eu não reconciliei:** a tabela de coortes agrupa por
mês da conta e o RevenueCat conta assinatura viva agora, que são chaves
diferentes. O que os dois sustentam sem reconciliação nenhuma é o que importa:
**zero assinatura paga e receita zero.**

**A pergunta de 27/11 que ficou em aberto tem resposta parcial.** Eu perguntei
se os R$ 239,99 do primeiro ciclo possível (26/11) entraram. Pelo que dá ler:
não, porque `active_subscriptions` é 0 e a receita é 0 nos dois instrumentos. O
que continua sem instrumento é o repasse da loja, que nenhum coletor nosso lê,
então "pagou e cancelou com reembolso" não está formalmente descartado. A faixa
de 27/11 encolheu, mas não virou certeza.

# O RASTRO QUE DECIDE 16/12 NÃO SE LÊ NO RETRATO (04/12)

A compra avulsa está no ar desde 14/11 na 3.4. Desde então: **99 podiam ver, 89
viram, 6 aparelhos tocaram 9 vezes, 0 compraram**, e 22 levaram recusa de
limite.

O QA consertou em 02/12 duas coisas certas: a frase dizia "abriram o checkout"
para um número de TOQUE (o `tentou_avulsa` sai antes de `abrirCheckout`), e a
falha da rota ia só para o `console.error`. Agora a falha vai para `app_erros`
com origem `checkout-avulsa`, e a frase carrega a regra: zero compra sem rastro
é desinteresse, zero compra com rastro é defeito nosso.

**A regra está certa e o rastro existe. A leitura não.** O coletor lê `app_erros`
pedindo `criado_em, tipo, mensagem, plataforma, versao, anon_id`, e `origem` não
está na lista; o `erros7d` agrupa por mensagem e publica um top de cinco (hoje
42 erros, 29 nos cinco de cima, 13 fora da vista). Procurei em 04/12: as duas
ocorrências de "checkout-avulsa" no retrato são a própria frase explicativa, e
nenhuma é linha de erro. **Isso não é "não há falha", é "não dá para ver".**

Por que tem data: a aposta do dono fecha veredito em 16/12, e a regra de decisão
dele manda concluir "o problema não é a forma do preço" se o zero continuar.
Essa conclusão, sem o rastro lido, é ausência virando causa. A frase do retrato
agora avisa isso e manda consultar o banco; a coluna é do Analista e virou
linha na fila.

# O QUE CADA DEGRAU PRECISA MOVER PARA SER VISÍVEL, COM O TRÁFEGO DE HOJE (04/12)

Isto é para parar de abrir aposta que não pode fechar. Com o volume semanal de
hoje e quatro semanas de leitura, o mínimo detectável (95%, duas proporções do
mesmo tamanho):

| Degrau | Por semana | Em 4 semanas | Taxa hoje | Mínimo detectável |
| --- | --- | --- | --- | --- |
| visitantes para cadastros | ~400 | 1.600 | 27% | 3,1 pontos |
| paywall para checkout | ~60 | 240 | 1,7% | 2,3 pontos |
| viu a folha avulsa para tocou | ~30 | 120 | 6,7% | 6,3 pontos |

**A leitura que importa não é "2,3 pontos é pouco".** No paywall, 2,3 pontos
sobre 1,7% quer dizer que a taxa tem de MAIS QUE DOBRAR para aparecer, e foi
exatamente por isso que o `portao-unico-do-premium` fechou inconclusivo. Já
`visitantes para cadastros` precisa de 3,1 pontos sobre 27%, uns 11% relativos,
que é a única melhora plausível do funil que este tráfego consegue enxergar.

E uma ressalva sobre o `quebraFunil`: ele vale desde 22/08, então as taxas dele
somam períodos de antes e de depois das mudanças. O `abriu_cadastro_de_carro
para cadastrou_carro` (961 de 1.204) mistura o formulário antigo com o que o
`cadastro-em-duas-etapas` venceu, e por isso NÃO é a taxa de hoje.

# O CORTE DA PERGUNTA GRÁTIS DERRUBOU O USO EM 55% E COMPROU ZERO (04/12)

Em 05/11 o dono cortou o Biela grátis de 3 para 1 por mês, "para ver se forçamos
as pessoas a utilizarem". A própria aposta da compra avulsa mandou olhar isto.
Três janelas de 30 dias do mesmo pacote: **304 até 05/11, 185 até 27/11, 144 até
04/12.**

**As duas janelas de depois concordam sobre a taxa, e é isso que sustenta a
causa em vez de uma comparação solta.** A janela até 27/11 carrega 8 dias de
antes do corte e implica 4,72 perguntas por dia depois dele; a até 04/12 carrega
1 dia e implica 4,62. Duas contas independentes, 2% de diferença. A taxa de
antes era 10,13 por dia. **De ~10 para ~4,6 perguntas por dia, 55% menos, e zero
reais de compra avulsa no mesmo período.** A chegada não caiu (cadastros em 82,
134, 127 e 82; aberturas entre 435 e 666), então não é queda de público.
Ressalva: janelas deslizantes não são dois braços, então nível 2.

# A VOLTA DA PRIMEIRA SEMANA NÃO SE MEXEU EM NOVE SEMANAS (2026-11-20)

Lido no retrato de 20/11 às 09h00 UTC, pacote `coortes`, seis coortes d1-7 já
fechadas (a janela fecha pelo ÚLTIMO integrante, então estas seis são as que
têm os sete dias cumpridos por todo mundo):

| Coorte | Voltaram na semana 1 | Ativaram |
| --- | --- | --- |
| 1 | 12 de 57 (21%) | 49 por 100 |
| 2 | 8 de 69 (12%) | 41 por 100 |
| 3 | 28 de 131 (21%) | 42 por 100 |
| 4 | 18 de 124 (15%) | 43 por 100 |
| 5 | 23 de 126 (18%) | 52 por 100 |
| 6 | 22 de 103 (21%) | 37 por 100 |

**A leitura honesta é "parado", não "oscilando".** Com n perto de 100, o erro
padrão de cada linha é de uns 3,8 pontos, então a distância entre 12% e 21%
cabe inteira no ruído: as seis linhas são compatíveis com um único número de
~18 por 100. A ativação conta a mesma história (média ~44, nenhuma linha longe).
Isto é informação, e não ausência dela: nove semanas de mudanças de conversão
não moveram a volta, o que já era esperado (elas tratam a entrada), mas também
quer dizer que **nada do que está no app hoje faz a pessoa voltar sozinha**.

E a consequência de projeto, que vale mais que o número: **com ~100 pessoas por
coorte, uma mudança só é visível aqui se mover uns 8 pontos.** Trocar um texto
não move 8 pontos. É por isso que a próxima aposta de retenção não pode ser uma
troca de palavra: tem que ser um mecanismo novo, ou tem que ser medida num
degrau mais fino que a volta em 7 dias.

# A JORNADA DE E-MAIL NÃO É LIDA, E NÃO É O MEDIDOR QUE ESTÁ QUEBRADO (2026-11-20)

Mesmo retrato, pacote `email30d`, 30 dias, 1.219 envios. A jornada automática:

| Chave | Enviados | Entregues | Abertos | Cliques | Abertura |
| --- | --- | --- | --- | --- | --- |
| d0 | 491 | 477 | 8 | 3 | 1,6% |
| d2 | 459 | 457 | 4 | 1 | 0,9% |
| d5 | 163 | 161 | 2 | 0 | 1,2% |
| d9 | 25 | 25 | 0 | 0 | 0% |

**A primeira pergunta tinha que ser se o instrumento mede.** Taxa de abertura
depende de a pessoa carregar a imagem do e-mail, e Gmail e Apple distorcem isso;
1,6% poderia ser medidor cego, não gente sem ler. Duas conferências dizem que
não é:

1. **Comparação dentro do mesmo instrumento.** As chaves mandadas à mão, na
   mesma janela e pelo mesmo Resend, registram abertura normal: `convite-premium-2026-10`
   4 de 23 (17,4%, faixa de 95% de 7,0% a 37,1%) e `mes:2026-10` 3 de 9 (33,3%,
   faixa de 12,1% a 64,6%). A faixa do d0 vai de 0,8% a 3,2%. **As faixas não se
   encostam**, então a diferença sobrevive ao tamanho pequeno das campanhas: o
   carimbo de abertura funciona neste provedor.
2. **O clique não depende de imagem.** 3 cliques em 491 no d0, 1 em 459 no d2.
   Quatro cliques em 1.138 e-mails da jornada.

**O que NÃO se pode concluir daí:** que o texto da jornada é ruim. As campanhas
à mão foram para uma lista ESCOLHIDA (convidados a premium, gente que já estava
dentro) e a jornada vai para todo mundo que se cadastra, inclusive quem veio de
anúncio e nunca voltou. Seleção de público, sozinha, explica parte da distância.
O que fica provado é mais estreito e basta: **a jornada, como ela chega aos
cadastros de hoje, não é aberta nem clicada, e portanto não está trazendo
ninguém de volta.**

E o que este instrumento NÃO alcança, dito antes que alguém suponha: `entregues`
477 de 491 diz que o provedor aceitou, e **não diz em que aba caiu**. Promoções
não é legível daqui. Então "não abre" está medido; "não abre porque está em
Promoções" é hipótese, e precisa de outro teste.

# FONTE INDISPONÍVEL, E O QUE ISSO CUSTOU (2026-11-13)

O `list_projects` desta sessão traz a organização `ianjvpotzelxokbdupmx`
(financasrodlu e sipatgo) e NÃO traz o Mentorque; toda consulta responde "You do
not have permission to perform this action". Em 20/10 a mesma coisa parou a
rodada do Diretor e o dono reconectou em minutos. **Linha na lista dele desde
hoje**, com o precedente citado.

O retrato continua chegando (ele nasce no n8n, por outro caminho), então o
diagnóstico semanal vive. **O que morre é todo corte fino:** por `origem`, por
`versao`, por `detalhe`, e as leituras por aparelho que fecham veredito. O
`/api/funil`, que seria o plano B, não resolve duas vezes: o proxy desta sessão
recusa o host (403) e, mesmo liberado, ele devolve as mesmas semanas que o
retrato já traz. **Não propus liberar o host por isso**: seria aprovação pedida
ao dono para recuperar um número que eu já tenho.

# NENHUMA APOSTA NOVA HOJE, E ESSA É A APLICAÇÃO DO CRITÉRIO 11 (2026-11-13)

O critério 11 diz que a métrica da aposta é lida no instrumento no dia em que
ela abre. Com o banco fora, eu não consigo ler numerador nem denominador de
nenhum corte novo, e o retrato não carrega o degrau de nenhuma aposta que faça
sentido abrir nesta área. **Abrir aposta hoje seria abrir com a métrica
prometida para depois, que é exatamente o que produziu sete inconclusivas em
dois meses.**

O que fica no lugar: o `servico-em-tres-campos` segue PROPOSTO desde 06/11
(prioridade 1 do dono no relatório do Diretor), e a regra de decisão do repique
foi escrita hoje, que era a dívida do retorno de 12/11.

# CONVERSÃO: ZERO ASSINANTES, E O DEGRAU É O MESMO DE UM MÊS (2026-11-13)

Retrato de 13/11:

    cadastro -> iniciou_checkout     2 de 513     (0,4 de cada 100)
    iniciou_checkout -> assinou      1 de 2
    assinaturas ativas               ZERO
    MRR                              zero, no Stripe e na RevenueCat

`iniciou_checkout` por semana: 0, 2, 0, 0 nas últimas quatro. **A única
assinatura que existia saiu**, e as três coortes de assinante fecham com saída
igual à entrada (2 e 2, 1 e 1, 2 e 2).

**E a queda do paywall desta semana é MÍDIA, não produto.** Vistas de paywall
80, 79, 60 e 33, com cadastros 132, 116, 113 e 50: a chegada caiu junto, e o
gasto do Google foi a **R$ 0,00** nos últimos 7 dias (Meta 207,75). Ler produto
nessa queda seria atribuir a uma tela o que a torneira de mídia fez. O que
mudou de composição e vale registrar: **o Facebook passou a 175 dos 469
cadastros de 28 dias (37%)**, contra 88% direto um mês atrás, e o custo por
cadastro caiu para 1,84.

O degrau segue sendo o da loja, e ele é do dono (preço, planos, ofertas). A
recomendação é a mesma de 30/10 e de 06/11, pela terceira vez, e por isso ela
não volta como recomendação nova: **não se gasta rodada no paywall enquanto o
degrau de chegada for de duas pessoas.**

# O ZERO DA HOME, RESPONDIDO (2026-11-13)

Em 06/11 eu me recusei a chamar de veredito o `clicou_baixar` em 5, 8, 0 e 0, e
deixei duas hipóteses escritas. As duas caíram:

- **a emissão não parou**: `StoreBadges` continua emitindo, com as duas chamadas
  da home de pé (lido no fonte em 13/11);
- **o tráfego da home é de 38 pessoas por semana, e 30 vêm do site de portfólio
  de um terceiro** (`vilanovaalessandro.framer.website`, pacote
  `vercel_analytics`). Sobram **oito pessoas por semana** que chegaram por
  vontade própria.

Zero clique entre oito pessoas não é sinal em nenhuma direção. O
`landing-em-seis-blocos` fecha como INCONCLUSIVO, e o motivo é que ele nunca
teve como fechar: o denominador não cresceu em seis semanas, encolheu.

v12 em 2026-11-06: rodada de RETENÇÃO, e é de prestar contas: **cinco
experimentos fechados**, quatro deles inconclusivos com a causa nomeada, e três
dessas causas são métrica que eu mesmo escrevi errado. O achado é um degrau que
nenhum painel desta casa tem: **125 aparelhos pediram para registrar um serviço
e 85 de cada 100 nunca salvaram.** Próxima rodada alterna para CONVERSÃO.

# O DEGRAU QUE NÃO ESTÁ NO PAINEL, OUTRA VEZ (2026-11-06)

Desde 19/10, por aparelho e por semana, quem toca em "Registrar serviço" na tela
do carro e quem salva:

    semana    tocaram no atalho   salvaram em 1 h   salvaram algum dia
    05/10            16                  2                  3
    12/10            52                  6                  6
    19/10            59                 10                 13
    26/10            62                  9                 11
    02/11            36 (parcial)        5                  6

**85 de cada 100 que pedem para registrar um serviço nunca salvam um**, e a
razão é estável nas cinco semanas. O `quebraFunil` do retrato não tem linha para
este degrau, pela mesma razão do portão da conta em 16/10: ele não está no funil
canônico. É a segunda vez em quatro semanas que a maior perda de uma área está
fora do painel.

Por que isto é o degrau de retenção que importa: de 678 contas com estado, 651
têm carro e **62 têm serviço**. E dos 62, **31 têm dois ou mais**: quem atravessa
a primeira vez volta. A barreira é a primeira. O formulário tem **oito grupos de
campo**, três deles listas que crescem, contra os três que o cadastro de carro
passou a pedir quando venceu o A/B de 02/10. Proposta de teste A/B desta rodada,
aguardando o dono.

# TRÊS MÉTRICAS MINHAS, TRÊS MANEIRAS DE ERRAR (2026-11-06)

As três aparecem nos vereditos de hoje e as três são de desenho, não de leitura:

- **Estoque sobre estoque.** O `primeiro-servico-com-ganho-nomeado` mediu
  "contas com serviço sobre contas com carro": foi de 21 de 175 para 62 de 651,
  ou seja piorou, porque o denominador quase quadruplicou e conta nova não teve
  tempo de registrar nada. A leitura de fluxo (coorte da semana, 14 dias) dá 9,
  11, 8 e 11 de cada 100, caindo enquanto a chegada triplica: o que domina é
  composição, e o custo por conta caiu de 6,51 para 2,75 na mesma janela.
- **Zero lido de evento com trava de repetição.** Em 30/10 eu publiquei "0 de
  224 viram a folha uma segunda vez"; `convite_conta` é `umaVez` por sessão,
  então aquele zero era o tamanho da trava. E "73 fizeram algo de valor e nenhum
  criou conta" também cai: **7 criaram, cinco deles aceitando a folha de 1 a 3
  minutos depois de recusá-la**, quando ela reapareceu ao cadastrar outro carro.
  Correção do dono em 30/10, conferida por mim hoje.
- **Gatilho e tese com populações diferentes.** O denominador do repique que eu
  escrevi (30 a 38 por semana) era da tese larga, com Biela e sintoma dentro; o
  gatilho do código é serviço, abastecimento ou aula, e dá **18 a 25 por
  semana**. Relido hoje, como o retorno de 30/10 mandou.

# O QUE FECHOU, E POR QUE NENHUM DELES É "NÃO FUNCIONOU" (2026-11-06)

- `primeiro-servico-com-ganho-nomeado`: INCONCLUSIVO pela métrica de estoque. O
  corte por versão com braços limpos dá 4,4 de cada 100 na 3.1 (última sem a
  cópia) contra 6,0 na 3.2 (primeira com ela, metade madura): direção, no
  máximo.
- `resumo-mensal`: INCONCLUSIVO por volume, e o volume tem causa. O segundo
  envio saiu em 01/11 para **9 pessoas**, depois de 15 em 01/10. A máquina de
  retorno mais recorrente do app alcança **24 pessoas, 3,5 de cada 100 contas**,
  porque só quem tem lançamento ou data se qualifica. O gargalo não é o e-mail.
- `inicio-pergunta-unica` e `aba-biela`: INCONCLUSIVO, e não por falta de
  volume (500 aparelhos por semana). Biela por ativo fica em 7 a 10 de cada 100,
  dentro do ruído, e **três mudanças mexeram no mesmo degrau na mesma janela**,
  incluindo o limite grátis caindo de 5 para 3 em 17/10.
- `portao-unico-do-premium`: INCONCLUSIVO porque o degrau de chegada é de uma a
  duas pessoas por semana. **O primeiro `desistiu_da_compra` da história
  apareceu na semana de 26/10**, um aparelho: não é leitura, mas prova que o
  instrumento funciona.

# UM ZERO QUE EU NÃO VOU CHAMAR DE VEREDITO (2026-11-06)

O `clicou_baixar` dos selos da home deu **5, 8, 0 e 0** nas últimas quatro
semanas. Zero absoluto depois de 5 e 8 é o padrão de instrumento que parou, não
de comportamento que mudou, e esta casa já pagou cinco vezes por confundir os
dois. As duas hipóteses que separam: o evento parou de ser emitido, ou o tráfego
da home sumiu (a busca do Google tem 3 cliques em 28 dias). **Não consigo
separar nesta sessão**, então o `landing-em-seis-blocos` segue aberto com a
pergunta endereçada, e não com um veredito.

v11 em 2026-10-30: rodada de CONVERSÃO, e ela desce o portão da conta até o
fundo. Nenhum veredito venceu hoje, e isso está medido em vez de suposto. O
achado: **de 224 convidados que disseram "Agora não" à folha da conta, 73
depois fizeram algo de valor no app, nenhum criou conta, e nenhum foi
perguntado uma segunda vez.** Próxima rodada alterna para RETENÇÃO.

# O PORTÃO DA CONTA, OS DOIS DEGRAUS COM NÚMERO (2026-10-30)

Os eventos da 3.2 (17/10) tornaram a folha legível. Por aparelho, por semana:

    semana    a folha apareceu   tocou SIM   tocou "Agora não"   terminou a conta
    12/10            63              36             25                 25
    19/10           312             176            126                121
    26/10           162              85             69                 72

O primeiro degrau perde uns 45 de cada 100, e **a perda é um "não" explícito**:
126 de 142 recusas na semana de 19/10 tocaram o botão, e só 16 saíram sem
responder. É o inverso do portão de AVISO, onde o sair ganhava do botão em três
para um. Pela régua que eu registrei em 16/10 e liquidei em 23/10, **botão que
domina significa que o conserto é a promessa, não o momento.**

O segundo degrau (de quem toca sim até a conta existir) perde de 15 a 30 de
cada 100, e é o que a aposta de 16/10 atacou.

# QUEM DIZ "AGORA NÃO" ESTÁ CERTO, E ESSE É O ACHADO (2026-10-30)

O que a folha promete é verdade e é completo: o carro está só neste aparelho, e
a conta o leva para outro. O problema é que, naquele instante, a pessoa acabou
de digitar marca, modelo e ano e **não tem nada no app que doa perder**. A
promessa é seguro contra um futuro hipotético, e recusar é a resposta racional.

E a conta de verdade é esta, medida em 30/10:

    tocaram "Agora não"                               224
    seguem convidados                                 216
    DEPOIS fizeram algo de valor no app                73
    desses, criaram conta                               0
    foram perguntados uma segunda vez                   0

Setenta e três pessoas passaram a ter algo seu dentro do app (serviço,
abastecimento, aula, pergunta ao Biela) e **nenhuma delas foi perguntada de
novo, nunca**. A folha nasce só do cadastro de carro, e quem já tem carro não a
dispara outra vez. É a aposta desta semana, e é o conserto que o dono nomeou em
17/10 quando corrigiu a minha frase "o momento não volta".

# O FUNDO DO FUNIL, COM O INSTRUMENTO DA LOJA (2026-10-30)

A regra do dono de 17/10 ("a rodada de conversão anda até o pedido na loja, e
não até o nosso botão"), cumprida até onde esta sessão alcança:

- **`iniciou_checkout` está em ZERO há duas semanas fechadas**, com 80 e 48
  aparelhos vendo o paywall. O `desistiu_da_compra`, que existe desde a 3.2
  para contar quem abre a folha da loja e volta, também está em zero: ninguém
  chegou à folha. Os dois zeros são coerentes, e nenhum é instrumento quebrado.
- **A única assinatura que havia cancelou.** O retrato de hoje: 1 ativa com 1
  cancelamento agendado, MRR 0 no Stripe, `active_trials` 0 no RevenueCat.
- **FONTE QUE EU NÃO LI:** a API do Play e a do App Store Connect, que são onde
  mora a resposta sobre as ofertas. Elas vivem no coletor do n8n e não nesta
  sessão, então o estado das ofertas aqui vem do diário de 17 e 18/10 (o teste
  grátis de 7 dias foi criado no Play em 17/10; na Apple não existe e a chave da
  casa não deixa criar, item na lista do dono desde 17/10). **Não conferi eu
  mesmo, e por isso não afirmo o estado de hoje.**
- Então a leitura honesta do fundo: enquanto o teste grátis não existir nas
  duas lojas, nenhuma aposta nossa no paywall mede coisa alguma, porque o
  degrau de chegada é zero.

# O SORTEIO ESTÁ CERTO, E A RESSALVA DE 23/10 ERA ERRO MEU (2026-10-30)

Em 23/10 eu publiquei a promoção da variante A com uma ressalva ao lado: 891
contra 960 aparelhos, "cerca de três vezes o erro do próprio sorteio". O
retorno do dono de 26/10 disse, com razão, que conclusão e ressalva não podem
conviver em seções diferentes do mesmo registro, e mandou testar o sorteio.

Testado em 30/10, com a função real sobre os **1.996 anon_id reais** expostos:
`onboarding-curto` dá 973 contra 1023, **z = 1,12**; cinco ids de controle dão
z entre 0,36 e 1,16; e a concordância entre dois ids é 1.003 de 1.996,
exatamente 50%.

**O sorteio está certo. O erro era de conta minha:** eu comparei a diferença
entre os braços (69) com o desvio padrão de UM braço (21,5). A comparação certa
é contra o desvio padrão DA DIFERENÇA (43), e dá 1,6, que é ordinário. A
promoção de A não depende de ressalva nenhuma.

v10 em 2026-10-23: rodada de RETENÇÃO, e é a rodada de prestar contas: **nove
experimentos settlados**, seis fechados, um deles com braço comparável de
verdade. O achado é uma segunda tranca na mesma porta: o convite de permissão,
que é a única máquina de volta deste app, espera numa tela por onde a jornada
não passa. Próxima rodada alterna para CONVERSÃO, e o retorno do dono de 17/10
já disse onde ela começa: na folha da loja, não no nosso botão.

# O PRIMEIRO A/B QUE DECIDIU CONTRA A VERSÃO MAIS CURTA (2026-10-23)

O `onboarding-curto` rodou seis semanas e fechou com braço comparável:

    variante          começou   terminou   com carro   COM CONTA
    A, cinco páginas      891   672 (75)   435 (49)    214 (24)
    B, três páginas       960   759 (79)   444 (46)    179 (19)

B passa mais gente pela apresentação, entrega o mesmo número de carros e
entrega MENOS CONTAS: cinco pontos, quase três vezes o erro padrão, conferidos
por um segundo corte (a conta entre quem já tem carro, 206 de 428 contra 174 de
439, 2,4 vezes o erro). **A venceu e virou padrão; o experimento saiu do
código.**

A lição, e ela é a de 02/10 um grau acima: fricção retirada de um passo que a
pessoa só precisa SUPORTAR não desaparece, ela reaparece no pedido seguinte.
E de quebra o resultado resolveu sozinho a pergunta que estava com o dono desde
02/10, na direção que não desfaz decisão nenhuma dele: as cinco páginas ficam, a
prova social fica.

# A SEGUNDA TRANCA DA MESMA PORTA (2026-10-23)

O convite de permissão de aviso é a única máquina de volta que este app tem:
não há push, há lembrete local, e ele depende da permissão. Hoje **49 das 423
contas têm aviso ligado, 12 de cada 100**.

O conserto de 25/09 (a marca não queima mais no convidado) não moveu nada, e
agora se sabe por quê. De 341 pessoas que cadastraram o carro como convidadas e
depois criaram conta, **46 viram o convite, 13 de cada 100**, sem tendência de
melhora. A primeira hipótese era a trava do pedido, e ela foi TESTADA e caiu:
**339 dessas 341 tinham a trava livre.**

A causa está no fonte: `gravar()` manda a pessoa para a tela DO CARRO, e quem
consumia a marca era só a tela da GARAGEM. A marca é variável de módulo, morre
com a sessão, e ficava esperando uma montagem que aquele caminho não faz.
Conserto que resolve uma de duas travas da mesma porta não move número, e o
número não diz qual sobrou. É a aposta desta semana.

# O LUGAR DO PEDIDO, AGORA COM O DESFECHO INTEIRO (2026-10-23)

O `recusou_convite_aviso` chegou com a 3.2 em 18/10, e o portão deixou de ser
cego. **A previsão que eu registrei em 16/10 se resolveu:** eu escrevi que se o
"saiu" dominasse, o problema era o momento, e se o "botão" dominasse, era o
texto. Resultado, por aparelho:

    recusa por SAIR da tela sem responder    70
    recusa por TOCAR em "não"                24

Três para um a favor do momento. **O conserto é onde o pedido aparece, não o
que ele diz.** E por origem, desde a 3.2:

    depois de salvar o carro   11 convites   3 sim (27 de cada 100)   0 "não"
    no calendário              49 convites  10 sim (20)              7 "não"   32 saíram
    no quiz                    37 convites   2 sim (5)              16 "não"   19 saíram
    no onboarding              15 convites   1 sim                   1 "não"    4 saíram

O convite do carro é o melhor momento medido da casa e ninguém nunca tocou em
"não" nele. O do quiz é o pior, e é o único lugar onde a pessoa LÊ e recusa:
candidata do próximo teste, não desta rodada.

# A ROTINA DO CARRO, QUARENTA DIAS DEPOIS (2026-10-23)

As quatro apostas de 13/09 estavam vencidas desde 11/10 e nenhuma rodada as
leu. Falha minha, e os vereditos saem agora:

- **Caderno de gastos: NÃO FUNCIONOU na régua dele.** A régua era "lançamento
  em duas semanas seguidas": **1 pessoa**, de 27 que lançaram uma vez. A peça
  entrega o custo por km depois do SEGUNDO lançamento, ou seja o ganho mora do
  outro lado de uma barreira que 26 de 27 não atravessaram.
- **Modo motorista de app: zero de 402 contas expostas ligaram o interruptor.**
  Zero não estrutural: a chave existe no estado de 402 contas, então a peça foi
  publicada e vista. Este app não encontrou o público que a aposta supôs, e a
  decisão de público segue sendo do dono desde 13/09.
- **Datas do carro: INCONCLUSIVO, e a métrica era impossível desde que eu a
  escrevi** (ela pedia a origem `datas` no convite, que nunca existiu). O lado
  honesto: **37 das 423 contas têm data preenchida** e a jornada já disparou 12
  e-mails de vencimento. A leitura forte é o ciclo de IPVA, janeiro a março.
- **Resumo mensal: NÃO está vencida.** A condição era dois envios e houve um
  (`mes:2026-09`, 15 pessoas). O segundo cai em 01/11.

# A RETENÇÃO, LIDA COM IDADE IGUAL (2026-10-23)

O retrato mostra 12 de 57 e 8 de 69, o que parece queda. Lido com a janela de
cada pessoa fechada, que é a regra de 06/10:

    coorte 21/09    9 de 51    (18 de cada 100)
    coorte 28/09   12 de 57    (21)
    coorte 05/10    8 de 69    (12)
    coorte 12/10   12 de 46    (26, e só 46 das 131 pessoas têm janela fechada)

A de 05/10 é o fundo e a de 12/10 aponta para cima, mas **o subconjunto maduro
da de 12/10 é torto de propósito**: são as pessoas que se cadastraram no começo
da semana. Com coortes de 50 a 130, três pessoas movem cinco pontos. **Não há
tendência provável aqui**, e a faixa honesta é de 12 a 26 de cada 100. A
chegada, essa sim dobrou: 124 cadastros na semana de 12/10 contra 68 na
anterior, com custo por conta caindo de 6,51 para 3,51.

v9 em 2026-10-16: rodada de CONVERSÃO, e a primeira em que eu consultei o banco
ao vivo (as sessões anteriores tinham o Supabase do Mentorque fora de alcance e
o registravam como fonte indisponível). O achado da rodada é uma quebra que
nenhum painel desta casa mostra, porque a tela que a causa não grava evento
nenhum: **de cada 100 aparelhos que cadastram o carro como convidado, uns 60
nunca criam conta.**

CORREÇÃO de 17/10, pelo dono, e ela vale como regra: eu escrevi que "o momento
não volta" porque nenhuma conta nasce mais de uma hora depois do carro. O dado
corrige a frase: das 200 pessoas que não criaram conta, **43 voltaram ao app
depois de uma hora**. Uma em cada cinco volta; o que não volta é o CONVITE, que
é consumido. Zero conta depois de uma hora é ausência de PEDIDO tanto quanto de
vontade, e as duas leituras pedem consertos diferentes.

# A MAIOR QUEBRA DO PRODUTO NÃO ESTÁ NO PAINEL (2026-10-16)

Instrumento: `funil_eventos`, consulta própria em 16/10 às 11h08 UTC. Por
aparelho, por semana:

    semana    cadastrou carro sem conta    criou conta em 2 min    em algum momento
    21/09              101                        40                     45
    28/09              104                        52                     56
    05/10              165                        63                     68
    12/10              159 (aberta, piso)         60                     65

**São uns 100 aparelhos por semana que ganham carro e nunca ganham conta.** O
paywall inteiro é visto por 37 aparelhos na semana: esta quebra tem três vezes
mais gente dentro do que todo o fundo do funil, e sem conta não existe
assinatura, e-mail, aviso nem garagem em outro aparelho.

**A JANELA É DE DOIS MINUTOS.** Das 372 pessoas que cadastraram carro nas três
semanas fechadas de 21/09 a 11/10: 200 nunca criaram conta, 155 criaram em até
2 minutos, 14 entre 2 minutos e 1 hora, e **zero depois de mais de uma hora**.
Não é "poucas", é nenhuma. A conta se decide em cima da folha "Salve sua
garagem" e o momento não volta, porque o convite é consumido e não se repete.

Por que nenhum painel mostra isso: a folha `SalveSuaGaragem` não grava evento
de exibição, de aceite nem de recusa, então o degrau não existe em
`quebraFunil`. O que deu para medir sem evento novo foi a exposição por tabela
(`cadastrou_carro` com `user_id` nulo é praticamente toda a exposição: 165 de
165 na semana de 05/10, porque desde 12/09 o Android pede o carro antes da
conta).

E o defeito que isso expôs, que é a aposta da semana: a folha oferece o botão
**"Criar minha conta"** e a tela que abre é a de **"Entrar"**, com o herói
repetindo a mesma frase que a folha acabou de dizer. É a terceira vez que esta
casa acha o mesmo defeito (o "+" da garagem em 11/09, o login de quem veio
comprar em 18/09), agora no degrau com mais gente. Aposta
`conta-que-sabe-que-veio-do-carro`.

# O QUE O USUÁRIO DISSE NESTA SEMANA (2026-10-16)

**Avaliação nova: nenhuma.** São as mesmas 12, média 5,0, e isso agora tem
limite declarado em vez de ficar no ar: o relatório `stats/ratings/` da Play,
lido pela Engenharia em 16/10, diz que não entrou nota nenhuma entre 04/09 e
11/10. Então "zero avaliações novas" é ausência medida, não falta de coleta.

**A fricção repetida da semana é no login, e ela entra aqui como linha com
data.** No retrato de 16/10, dos 23 relatos de 7 dias: **10 aparelhos tocaram
no login do Google e cancelaram na caixa do sistema** ("Google Sign-In
cancelled by user"), e o retrato conta 11 relatos como desistência, o que ele
classifica como não sendo falha nossa. Classificar como "não é falha" está
certo tecnicamente e errado como conversão: a pessoa pediu para criar conta e
voltou atrás na tela seguinte.

E o número põe um TETO honesto no diagnóstico da aposta da semana: 10 aparelhos
por semana cancelando a caixa do Google contra uns 100 por semana perdidos no
portão da conta. **A caixa do Google explica no máximo um décimo da perda; o
resto acontece antes dela**, na nossa folha ou na nossa tela de entrar. Isso é
o que impede a aposta de virar "o problema é o Google".

Segunda fricção, em pé e sem dono nesta rodada: **8 fechamentos do app em 4
aparelhos, todos na tela Home.** Não é do CRO (é defeito, não jornada), já está
abaixo do teto de 10% dos aparelhos ativos, e fica registrado aqui porque a Home
é onde a aposta `inicio-pergunta-unica` é medida: app que fecha na Home polui o
degrau daquela aposta.

# O PEDIDO DE AVISO: O LUGAR DECIDE, E AGORA TEM NÚMERO (2026-10-16)

Resposta ao pedido do Diretor de 05/10. Desde 21/09, por aparelho:

    depois de salvar o carro      39 convites    11 aceitaram    28 de cada 100
    no calendário                 93 convites    15 aceitaram    16 de cada 100
    no onboarding                 54 convites     4 aceitaram     7 de cada 100

**Quatro vezes de diferença pelo LUGAR do pedido**, que é o timing do pedido da
skill `besci.md` medido na nossa base pela primeira vez. E a composição migrou
para as duas piores fontes (o calendário foi de 21 para 27 convites por semana,
o onboarding de 10 para 15), então boa parte da queda da aceitação total é mix,
não "as pessoas pioraram". O sistema operacional não é o culpado:
`permissao_aviso_negada` tem 5 eventos na vida inteira, ou seja as pessoas somem
na NOSSA folha, antes da caixa do sistema. Detalhe inteiro, com o evento que
falta e a divergência de leitura declarada, em
`docs/agentes/propostas/o-portao-do-aviso-grava-a-recusa.md`.

Área CONGELADA até 23/10 (aposta `convite-do-carro-nao-queima-com-convidado`),
então isto é candidata ao próximo teste e não mudança desta semana: mover o
pedido do onboarding para depois de uma primeira ação de valor.

# A ATIVAÇÃO GANHOU DEFINIÇÃO, E ELA DISCRIMINA (2026-10-16)

O conserto que a v8 apontou e que o dono devolveu como meu: a ativação por
coorte passa a ser "fez algo de valor que NÃO é cadastrar o carro, na janela de
7 dias de cada pessoa". O carro saiu da lista porque 263 das 289 contas com
estado têm carro (91 de cada 100), e métrica que todo mundo cumpre não mede
ativação.

    coorte      contas    view ATUAL    definição nova
    21/09         51          3             25        (subcontada: o perguntou_biela nasceu em 28/09)
    28/09         57          0             28        <- primeira comparável
    05/10         69          4 (piso)      28 (piso)
    12/10         64          1 (piso)      27 (piso)

Metade das contas novas faz algo além do carro na primeira semana, e metade
não. O número fica entre os dois absurdos da métrica antiga (0 de 57 por um
lado, 56 de 57 pelo outro), e é isso que faz dele métrica. SQL e ressalvas em
`docs/agentes/propostas/ativacao-alem-do-carro.md`; a aplicação é da
Engenharia, com linha na fila.

# O PAYWALL POR ORIGEM, QUE O RETRATO NÃO SEPARA (2026-10-16)

Terceira rodada com a mesma ressalva, agora respondida em vez de repetida.
`viu_paywall` por `origem`, aparelhos distintos:

    semana     health  revisions  learn  systemDetail  symptomCauses  home  cars  outros
    21/09         4        11        2         1             0          8     0     8
    28/09         6         6        6         3             5          8     0     8
    05/10        11         3        3         8             8          1     2     3
    12/10         8         6        6         5             1          1     1     9

Duas leituras: **`health` virou a porta principal do Premium** (a saúde do
carro), e **`home` caiu de 8 para 1** depois de o card do Premium sair do topo
do Início em 06/10, o que é esperado e está dito na aposta
`portao-unico-do-premium`. Quem for ler aquele veredito em 20/10 usa esta
tabela como o "antes" por origem, que não existia.

v8 em 2026-10-09: rodada de RETENÇÃO, e ela tem duas notícias grandes. A
primeira é boa: a coorte de 21/09 fechou com 9 de 51 voltando na primeira
semana, contra 0 de 16 e 1 de 11 nas anteriores. A segunda é um achado de
medição: o número de ativação que este mapa e os meus relatórios vinham citando
mede a ordem errada dos acontecimentos para este produto. Próxima rodada
alterna para CONVERSÃO.

# A retenção finalmente se moveu (2026-10-09)

    coorte 31/08     8 cadastrados   1 voltou em 1 a 7 dias
    coorte 07/09    11 cadastrados   1 voltou
    coorte 14/09    16 cadastrados   0 voltaram
    coorte 21/09    51 cadastrados   9 voltaram      <- primeira que se move
    coorte 28/09    57 cadastrados   11 até agora, janela aberta

A de 21/09 é a primeira coorte que NASCEU com as máquinas de recorrência
publicadas nas duas lojas. Isso é direção, não prova: não há braço comparável,
e a mesma janela trouxe mais quatro mudanças. Mas era exatamente a leitura que
a recomendação 3 de 25/09 pediu para esperar, e ela veio para o lado bom.

# ACHADO DE MEDIÇÃO: a ativação mede a ordem errada

Dois números nossos discordam, e discordância é achado, não obstáculo:

- `estadoDaBase` diz **175 das 212 contas têm carro** (83 de cada 100).
- A ativação por coorte diz **3 de 51** na coorte de 21/09 (6 de cada 100).

A causa está na definição da view `ativacao_coortes`: ela conta a primeira ação
de valor que acontece **em ou depois** do evento `cadastro`
(`e.criado_em >= c.cadastrado_em`). E neste produto a ordem natural é o
contrário: a pessoa explora sem cadastrar, cadastra o CARRO e só depois cria a
conta, com a folha "Salve sua garagem" em cima do mesmo cadastro. No Android,
que é 355 dos 388 aparelhos ativos, a última página do onboarding virou
"Cadastre o seu primeiro carro" em 12/09, ou seja, o produto passou a colocar o
carro ANTES da conta de propósito.

Consequência: o `cadastrou_carro` cai fora da janela e a ativação lê perto de
zero justamente porque o produto melhorou. É o quinto zero estrutural desta
casa, e o primeiro em que eu mesmo construí narrativa em cima dele (em 25/09
escrevi "ativação caiu de 6 em 11 para 3 em 16" como se fosse comportamento).

A régua honesta, enquanto a view não mudar: para "quem experimentou de
verdade", usar contas com carro sobre contas (175 de 212). A ativação por
coorte só vale para quem cadastrou a conta ANTES de usar, que é a minoria.
Consertar a view é do Analista ou do QA, não meu; a leitura corrigida é minha e
está aqui.

# Onde a conversão está, para a rodada que vem

    começou o onboarding      994
    terminou                  677   (68 de cada 100)
    abriu o cadastro de carro 603   (89 de cada 100)
    cadastrou o carro         341   (57 de cada 100)

De começar a ter carro: 341 de 994, 34 de cada 100, contra 23 na semana
passada e 7 no início de setembro. O caminho até o carro deixou de ser o
problema. **O degrau seguinte é o novo buraco: 21 das 212 contas têm serviço
registrado, contra 175 com carro.** É a aposta desta semana.


v7 em 2026-10-02: rodada de CONVERSÃO, e é a rodada de prestar contas. CINCO
vereditos vencidos foram fechados, incluindo o primeiro FUNCIONOU do caderno
(formulário curto de cadastro de carro, promovido a padrão no mesmo dia) e a
releitura pós primeira cobrança. Próxima rodada alterna para RETENÇÃO.

# O funil de conversão em 2026-10-02

A janela do funil, com os degraus comparáveis entre si (todos uma vez por
aparelho):

    começou o onboarding      871
    terminou                  482   (55 de cada 100)
    abriu o cadastro de carro 383   (79 de cada 100)
    cadastrou o carro         197   (51 de cada 100)

Comparando com o que este mapa registrou em 18/09, quando os mesmos degraus
davam 34, 35 e 33 de cada 100: o caminho até o carro deixou de ser o buraco
que era. De começar o onboarding a ter carro cadastrado são hoje 197 de 871,
perto de 23 de cada 100, contra 7 de cada 100 no Android antes de 10/09.

**A quem dar o crédito, e o que não dá para atribuir.** Quatro coisas caíram na
mesma janela: o formulário curto (que tem A/B próprio e VENCEU, com 108 de 173
contra 78 de 173), a saída da página de plano do onboarding no Android, o
onboarding de três páginas (empatado no degrau que decide) e o conserto do
certificado que fez o cadastro do Android funcionar em 10/09. Uma delas tem
prova isolada; as outras dividem o resto sem recibo.

# O fundo do funil, e o número mais importante da semana

A primeira cobrança real do produto passou em 01/10. E das TRÊS assinaturas
pagantes que o Mentorque já teve, as três cancelaram: 2 ativas com
cancelamento agendado e as coortes de assinante mostrando 1 saída na de 01/09
e 2 na de 08/01.

- As três entraram com cupom de 100% do primeiro mês, então 01/10 foi a
  primeira vez que o produto pediu dinheiro a elas. Cancelar quando o mês de
  graça acaba é comportamento de coorte de cupom, e com n igual a 3 não dá
  para separar isso de mais nada.
- Nenhuma delas reclamou: zero avaliações citando cobrança, nenhuma nota de
  uma estrela, nenhum pedido de reembolso registrado. O caminho de cancelar
  funcionou sem ninguém precisar falar com a gente, que era o que o texto
  prometia.
- O degrau de venda está em 10 de 125 (cadastro para iniciou_checkout) e ZERO
  assinaturas na janela. Com a ressalva de sempre, que o `iniciou_checkout` só
  nasce para quem tem conta, e o `tentou_assinar` que conserta isso só
  alcançou as lojas na 2.8.


v6 em 2026-09-25: rodada de RETENÇÃO, e ela fecha um ciclo. A pergunta aberta
em 11/09 ("quantos aparelhos têm permissão de aviso?") ganhou resposta porque a
instrumentação pedida foi implementada em 19/09. Os dois primeiros vereditos do
caderno também fecharam. Próxima rodada alterna para CONVERSÃO.

# O portão de permissão, agora com número (2026-09-25)

Em 11/09 registrei que as cinco máquinas de recorrência dependiam todas da
mesma permissão e que ninguém a media, e que o teto calculável era de um
dígito. A instrumentação subiu em 19/09 (`convite_aviso`,
`aceitou_convite_aviso`, `permissao_aviso_concedida`, `permissao_aviso_negada`).
O que ela diz:

    começaram o onboarding    ~367 aparelhos
    viram o convite             28
    aceitaram                    7
    permissão concedida          9

Três leituras, nesta ordem de importância:
- **O gargalo não é o convite, é quem chega a vê-lo.** Um em quatro aceita
  quando é convidado, o que é uma taxa boa. Só que 28 de ~367 viram convite.
- **Concedidas (9) passam de aceites (7)**, então existe pelo menos um caminho
  fora do convite que funciona: o interruptor do Perfil. Ele é hoje a única
  porta que não depende de a pessoa estar no momento certo.
- **RESSALVA DE JANELA, critério 11 do Diretor**: os quatro eventos subiram no
  código em 19/09 e só alcançaram as lojas com a 2.8, aprovada em 24/09. Esses
  números vêm quase todos da web e de um dia de loja. São PISO, não retrato da
  base, e quem for reler confere quantos dias de loja a janela tem.

## O buraco que isso expôs, e que virou a aposta da semana
O convite do carro é o melhor momento do pedido, porque é o único em que a
promessa é concreta e pessoal. Só que a marca que leva o pedido do cadastro
até a garagem era consumida ao montar a tela, sem olhar se havia conta, e o
convite só é desenhado para quem tem conta. Quem cadastrava o carro como
convidado queimava o momento sem ver convite nenhum. Corrigido em 25/09
(aposta convite-do-carro-nao-queima-com-convidado), com conferência própria
(`npm run conferir:convite`).

## O que a retenção diz nesta semana, sem enfeite
- Coorte de 14/09: 16 cadastrados, **0 voltaram em 1 a 7 dias**. Coorte
  fechada, sem ressalva de enchimento.
- Coorte de 07/09: 11 cadastrados, 1 voltou. Coorte de 31/08: 8, 1 voltou.
- Coorte de 21/09: 31 cadastrados, 4 voltaram, e ela AINDA ENCHE, então não é
  resultado (a régua nova das views de 24/09 diz isso sozinha agora).
- Ativação caiu de 6 em 11 (coorte de 07/09) para 3 em 16 (coorte de 14/09),
  enquanto a aquisição dobrava e a mídia subia para R$ 371 na semana. Duas
  leituras cabem, e nenhuma está provada: público pago mais frio chegando, ou
  produto igual com gente diferente. O que NÃO cabe é dizer que o produto
  piorou, porque as coortes antigas também voltavam perto de zero.


v5 em 2026-09-18: rodada de CONVERSÃO. O achado é o portão de conta no fundo
do funil, provado no navegador, e ele explica por que "iniciou_checkout" dá
zero sem que isso queira dizer desinteresse. Próxima rodada alterna para
RETENÇÃO.

# O fundo do funil tem um portão que não deixa rastro (2026-09-18)

PROVADO NO NAVEGADOR, não lido no código, e a distinção importa porque em
28/08 eu já errei generalizando leitura de código sem prova de campo.

O roteiro, num aparelho sem conta: abrir o paywall pelo Início grava
`viu_paywall` com origem `home`; tocar em "Começar 7 dias grátis" leva à tela
de entrar e **não grava evento nenhum**. O `iniciou_checkout` nasce depois do
`if (!user)`, então ele mede "quem JÁ TINHA CONTA começou a pagar", e não
"quem tentou comprar". São seis caminhos de compra no paywall (Stripe web,
loja, e as quatro ofertas de saída), todos com o mesmo portão.

O que isso muda na leitura dos números:
- Na semana de 14/09, 11 viram o paywall e 0 iniciaram checkout. Esse zero
  NÃO separa "não quis" de "não tinha conta". Nos quatro grupos de variante
  dos dois testes de onboarding, `iniciou_checkout` não aparece uma vez
  sequer.
- A base tem 34 contas, e `viu_paywall` conta APARELHOS. A maior parte de quem
  vê o paywall é convidado, ou seja, exatamente quem o portão torna invisível.
- Não é defeito de cobrança: a suíte `venda` passa inteira, o link de venda
  leva ao login, guarda plano e cupom e atravessa a recarga do login social.
  O buraco é do caminho de DENTRO do app, que não guarda nada.

O que foi feito em 18/09 (aposta login-sabe-que-veio-comprar): a tela de
entrar passou a reconhecer quem veio de um botão de assinar e a dizer que a
conta é o passo que falta para o teste começar, em vez do convite genérico de
salvar a garagem. É texto e contexto, não mexe em cobrança.

O que NÃO foi feito, de propósito, e virou recomendação: contar a tentativa do
convidado (hoje ela não existe em lugar nenhum) e devolver a pessoa ao
pagamento depois do login, reusando o `guardaVenda` que o caminho do link já
usa. Os dois mexem em fluxo de dinheiro ou em série do funil, e nenhum dos
dois é decisão de uma rodada de CRO sozinha.

Inconsistência registrada para quem cuidar disso: quem chega pelo LINK de
venda (`/app?assinar=...`) também cai no login, e lá a frase continua sendo a
genérica, porque aquele caminho usa a compra pendente e não a marca nova.

v4 em 2026-09-11: rodada de RETENÇÃO. Entraram a auditoria do portão que as
cinco máquinas de recorrência da 2.4 compartilham, a persona 5 (empresa
cuidando dos carros do trabalho, vinda das avaliações da Play) e a correção
das três regras de leitura que o dono passou sobre a rodada anterior (janela
real, sem casa decimal, esgotar as dimensões existentes). Próxima rodada
alterna para CONVERSÃO.

v3 em 2026-09-04: rodada de CONVERSÃO. Entraram "O que o usuário disse"
(primeiras avaliações reais) e "Onde a conversão quebra hoje" (auditoria do
onboarding com a instrumentação de 01/09). O passo 4 teve uma afirmação
ERRADA corrigida no lugar: o login social nunca esteve travado. Próxima
rodada alterna para RETENÇÃO.

v2 em 2026-08-28: primeira rodada semanal do ritual, foco RETENÇÃO. Entrou a
seção "O que traz a pessoa de volta" (auditoria das superfícies de retorno) e
a correção do login social ficou registrada no passo 4 da jornada.

v1 escrita na rodada especial de 2026-08-23 (análise do app inteiro pedida
pelo dono antes do build único das lojas). A rodada rodou na sessão
cse_01Lomhspp6q37YTZzgEB4sEz e publicou o artifact "Mapa do app"; o push
dela falhou por falta de permissão de escrita, então o conteúdo foi
reaplicado aqui pela sessão do Rodrigo. As rodadas semanais mantêm daqui
em diante.

# A jornada completa: do anúncio ao premium

Estado de medição de cada passo (a régua honesta do que sabemos hoje).

## 1. Anúncio → LP
- Estado: INSTRUMENTADO, sem gasto ainda.
- Pixel da Meta e conversão do Google Ads carregam na LP; a UTM da campanha
  fica guardada no aparelho (localStorage mq-utm) e viaja nos eventos.
- Sem campanha ativa, esta ponta não tem dado real para ler.

## 2. LP → clique na loja
- Estado: MEDIDO. O toque no selo da loja dispara a conversão nos dois
  pixels. É o último ponto medido antes de sair do nosso domínio.

## 3. Loja → download → primeira abertura
- Estado: BURACO CONFIRMADO. Sem install referrer (Android) nem deep link
  diferido, a campanha guardada na LP NÃO atravessa para o app instalado
  pela loja. Só sabemos a campanha de quem usa a versão web.
- Consequência prática: o CAC por campanha vai medir bem a web e ficar cego
  na loja até isso ser resolvido. Não é urgente antes da primeira campanha,
  mas precisa entrar na conta quando o Rodrigo for ler custo por assinante.

## 4. Abertura → criação de conta
- Estado: MEDIDO POR HEURÍSTICA. O evento de cadastro é inferido comparando
  a data de criação da conta com a janela de abertura do app, não pelo clique
  exato de criar conta. Serve para o funil, mas não é preciso no limite.
- CORRIGIDO EM 27/08 (rodada do QA): a janela era de 15 MINUTOS e por isso o
  evento nunca nascia. Nove contas em agosto, zero eventos. Consequência para
  quem lê o funil AGORA: a maior quebra do painel (abriu_app → cadastro, 11
  pessoas viraram 0) é em boa parte régua quebrada, não desinteresse. Antes de
  desenhar qualquer teste em cima dessa passagem, esperar duas semanas de
  medição já consertada.
- ~~CORRIGIDO EM 28/08: o login social do app das lojas travava para sempre no
  carregamento do plugin, sem erro na tela.~~
  > **ERRADO, e desmentido pelo dono em 28/08 com teste em aparelho real.** O
  > login social nunca esteve travado. A armadilha do `then` só existe em
  > pacote que exporta o proxy cru do Capacitor, e o pacote de login exporta
  > uma classe comum que embrulha o proxy, onde ela não se arma. A afirmação
  > nasceu de leitura de código sem nenhuma prova de campo, e virou "quebrado"
  > no relatório em vez de "hipótese para o QA testar". A mudança em si (o
  > plugin dentro de uma caixa) ficou no código porque é inofensiva, mas ela
  > não consertou nada. Regra que saiu daí, no manual do papel: leitura de
  > código produz hipótese; urgência só nasce de prova de campo.
- MEDIDO DE VERDADE DESDE 01/09: a primeira sessão deixou de ser caixa preta
  com os eventos comecou_onboarding, terminou_onboarding e
  abriu_cadastro_de_carro. É com eles que a auditoria de conversão de 04/09
  passou a trabalhar (seção própria abaixo).

## 5. Conta → primeiro valor
- Estado: PARCIAL. Cadastrar o primeiro carro é medido de verdade
  (evento cadastrou_carro). Concluir uma trilha, registrar o primeiro
  serviço e resolver um sintoma, os três candidatos mais fortes a "valor
  realmente sentido", não geram evento nenhum hoje.
- ACHADO TÉCNICO da rodada: o evento abriu_trilha, que o código trata como
  ativação, mede ABRIR uma categoria de navegação, não concluir um curso
  nem uma aula. É um sinal de intenção, não de valor consumado. Não existe
  hoje evento de conclusão de trilha, aula, serviço ou sintoma. É o próximo
  buraco de instrumentação a fechar.

## 6. Premium
- Estado: O TRECHO MAIS BEM MEDIDO. Viu paywall, iniciou checkout, assinou,
  renovou, cancelou e expirou, todos com a origem exata e confirmados no
  servidor (Stripe na web, RevenueCat nas lojas), nunca fabricados no
  cliente.
- 04/09: o degrau iniciou_checkout → assinou está em 100% (3 de 3) nos 28
  dias. Não é mérito de copy: as três vendas saíram com cupom de 100% do
  primeiro mês, então quem chegou ao checkout não tinha o que recusar. O caixa
  recebido é R$ 0,00 e o primeiro dinheiro de verdade cai em 01/10. Ler esse
  100% como "o paywall converte" seria o erro de unidade da semana.

# O que o usuário disse (atualizado em 2026-09-11)

Oito avaliações, todas cinco estrelas: 5 na Play e 3 na App Store. As cinco
novas são da Play, que passou a ser coletada.

- "para quem gosta de melhoramento automotivo é o melhor que tem"
  (Luiz Fernando Muniz Viana). Persona 3, entusiasta.
- "usamos para gerências as manutenções e dúvidas dos carros aqui da clínica"
  (Sorriso da Pele). EMPRESA.
- "Ajuda a tomar decisões e ter controle de frota. Eu também uso para meu carro
  particular" (Mindmill Brasil). EMPRESA, e diz a palavra frota.
- "me fez economizar quase 40% quando tive um problema no carro. bom que é
  grátis para 1 carro" (Triplyze). Economia com número, e o limite do plano
  grátis citado espontaneamente (o limite real é 2).
- "Aplicativo sensacional para estudos e identificação de problemas no carro"
  (Luana David).

O que muda: a persona 5 (empresa pequena cuidando dos carros do trabalho)
entra no mapa, e ela não é hipótese, é gente que escreveu. Ver a seção de
personas. O resto confirma o que já estava escrito em 04/09: ninguém elogia
recurso, todo mundo conta desfecho, e a palavra que mais aparece é economia.

# O que o usuário disse (primeiras avaliações, 2026-09-04)

Chegaram as três primeiras avaliações da vida do app, todas cinco estrelas na
App Store BR (a Play ainda não é coletada, então pode haver mais). Depois de
semanas lendo só número, esta é a primeira vez que dá para ouvir palavra.

- "Descobri o Mentorque e agora tenho controle dos gastos com meu carro além
  de economizar na oficina por não ser enrolado" (Moraes455). RESSALVA: o
  autor parece ser o próprio dono, então não vale como voz de cliente.
- "Me ajudou demais, exatamente o que eu precisava!" (joserenatom).
- "não sei muito de carros e o premium está me SALVANDO. suporte muito rápido
  também" (luana david).

O que isso confirma e o que muda no mapa:
- A persona 1 ("quer economizar e não ser enganado") sai da hipótese e ganha
  voz: as palavras usadas são "economizar na oficina", "não ser enrolado",
  "não sei muito de carros". É esse o vocabulário para a copy, no lugar de
  nomes de recurso como "garagem digital" e "histórico completo".
- O PREMIUM foi citado espontaneamente como o que resolve, por alguém que se
  descreve como leigo. É o argumento mais forte que já tivemos para o pedido
  de assinatura, e ele não está em lugar nenhum da jornada hoje.
- "Suporte muito rápido" apareceu sem ninguém perguntar. O atendimento é um
  ativo de conversão que o app não menciona.
- Nenhuma reclamação, nenhuma fricção repetida a registrar. Com três
  avaliações isso não é sinal de que não existe fricção, é ausência de amostra.

# Onde a conversão quebra hoje (auditoria de conversão, 2026-09-04)

Números de 28 dias, pessoas distintas, com a instrumentação nova de 01/09.

    começou o onboarding 36  →  terminou  17   (47,2%, 19 perdidas)
    terminou             17  →  abriu o cadastro de carro  5   (29,4%)
    abriu o cadastro      5  →  cadastrou o carro          1   (20%)

A cadeia começa em comecou_onboarding de propósito, e não em abriu_app: o
`abriu_app` dispara em TODA sessão, para todo mundo, então dividir um pelo
outro seria ato sobre estoque e produziria um número com cara de taxa que não
é taxa (a regra está em lib/funilCorreto.ts e na skill ler-a-operacao). Os
quatro degraus acima são todos de uma vez por aparelho, que é o que os torna
comparáveis entre si.

Régua de honestidade: 36 pessoas em 28 dias é amostra pequena. Uma pessoa a
mais ou a menos move a porcentagem em pontos inteiros, então isto é direção e
não lei, e por isso o número absoluto anda junto da taxa em todo lugar deste
documento.

A maior quebra do funil inteiro é a primeira: metade das pessoas some DENTRO
do onboarding. E o degrau seguinte é quase tão ruim, então das 36 que começam,
UMA chega a ter um carro cadastrado, que é a porta de todo o resto do app.

## CORREÇÃO de 2026-09-11: os números acima estavam mal apresentados
O dono corrigiu três coisas na leitura de 04/09, e elas valem para todo este
documento daqui em diante:
1. A janela dizia "28 dias" e era de QUATRO: `comecou_onboarding` só existe
   desde 01/09. Toda taxa declara a janela real de cada degrau, e degraus com
   janelas diferentes não se dividem (o `abriu_cadastro_de_carro` nasceu em
   03/09, dois dias depois do outro lado da conta).
2. Amostra pequena não leva casa decimal: "17 de 36", não "47,2%".
3. Antes de dizer "não dá para saber", esgotar as dimensões que a tabela já
   tem. Era o caso: cortando por `plataforma`, a perda não estava espalhada
   por cinco páginas, estava concentrada numa delas (web 16 começaram e 0
   terminaram; Android 21 e 12; iOS 6 e 5). A recomendação de criar evento por
   página era cara e desnecessária.

## O onboarding é uma caixa preta de cinco páginas
- São 5 páginas (3 cards de apresentação, prova social, montar o teste), e a
  medição só sabe dizer quem ENTROU e quem SAIU. Não existe evento de página,
  então as 19 pessoas perdidas sumiram num trecho onde não dá para apontar
  onde. Qualquer mudança de copy feita agora é chute com nome de aposta.
- Instrumentar por página não está na alçada deste papel: a lista de eventos
  válidos é uma restrição CHECK na tabela funil_eventos, e mexer no banco além
  de tabela nova depende do dono. Virou recomendação.

## Página 4, prova social: inventada, e agora existe a verdadeira
- Trabalho da página: emprestar a confiança de outras pessoas a quem ainda não
  usou nada.
- Fricção conhecida: os quatro depoimentos têm nomes que não existem, a nota
  "4,8" é apresentada como "média das avaliações" sem avaliação nenhuma por
  trás, e "10.000+ diagnósticos" e "5.000+ motoristas" convivem com 26 pessoas
  ativas na semana. O selo verde de verificado ao lado do nome é o detalhe que
  mais custa: ele afirma uma conferência que ninguém fez.
- Princípios: prova social (e a regra da skill, que é NUNCA inventar).
- Última auditoria: 2026-09-04 · Apostas em aberto: prova-social-de-verdade
  (PROPOSTO, aguardando o dono; ele decidiu em 01/09 manter, e nomeou
  "avaliação real chegando" como o que abriria conversa nova).

## Página 5, montar o teste: congelada até 20/09
- É onde o experimento cta-teste-por-plano está aberto, com veredito marcado
  para 20/09. Mexer nela agora apaga a única leitura que essa aposta ia ter.
- Fricção registrada para depois: a página pede cartão antes de qualquer valor
  sentido, e a saída ("Agora não") é um link de 12 pixels no canto de cima,
  enquanto o botão que leva ao pagamento ocupa a largura toda. Quem não quer
  assinar precisa procurar a saída. Candidato natural ao próximo teste, quando
  o veredito de 20/09 liberar a área.

# Retenção em 2026-09-11: cinco máquinas novas atrás de um portão sem medida

A semana de 04 a 11/09 mudou o mapa de retenção inteiro. A engenharia
construiu CINCO momentos de recorrência (cadastrou o carro e sumiu, serviço com
valor virando faixa da região, revisão vencida, trilha em ritmo, cuidados
básicos), todos como aviso LOCAL, todos entrando na 2.4.

## O que esta auditoria acrescenta, e não repete
Não vale reauditar o que acabou de ser construído e documentado. O que o CRO
tem a dizer é sobre a condição que as cinco compartilham.

- **As cinco dependem da MESMA permissão do sistema, e ninguém mede essa
  permissão.** Não existe evento de "convite mostrado", "convite aceito" nem
  "permissão concedida". Cinco máquinas de retenção podem estar todas mudas na
  2.4 sem que nada no retrato mude de cor, que é exatamente o modo de falha de
  28/08 voltando numa escala cinco vezes maior.
- **Dimensões existentes conferidas antes de pedir instrumentação nova**
  (regra do dono de 04/09): `plataforma`, `versao`, `origem`, `extra->'utm'` e
  os nove eventos do funil. Nenhuma responde a pergunta da permissão. O sinal
  mais próximo que existe é indireto e mora no aparelho, não no banco
  (`mq-avisos-ja-agendou`, em lib/app/notificacoes.ts).
- **O teto que dá para calcular sem instrumentação nova**: o convite só aparece
  em três lugares (depois do quiz, no calendário e depois do cadastro do
  carro). O caminho do carro alcança no máximo quem cadastrou carro, e a base
  toda tem 10 contas com carro (estado da base, 10/09). Ou seja, o número de
  aparelhos que hoje podem receber QUALQUER um dos cinco avisos é de um dígito.
  Não é motivo para não soltar; é motivo para não ler a coorte seguinte como
  veredito das cinco.
- **A régua do portão é apertada de propósito e ninguém revisou isso desde que
  eram dois avisos**: 3 convites por aparelho na vida, 4 dias entre eles. Com
  1,6 abertura por usuário na semana, a maioria dos aparelhos tem UMA chance na
  prática. Qual dos três momentos merece gastá-la é uma pergunta de CRO que
  hoje ninguém responde, porque quem chega primeiro leva.

## O que a 2.4 ainda não é
A App Store está na 2.1 (retrato de 11/09). Nenhum dos cinco momentos chegou a
usuário nenhum ainda. Qualquer número de retenção desta semana é ANTERIOR a
eles, e lê-los como efeito da 2.4 seria o erro de janela que o dono já corrigiu
uma vez.

# O que traz a pessoa de volta (auditoria de retenção, 2026-08-28)

O app não tem push. Isso não é um detalhe técnico, é a moldura de toda a
retenção: não existe hoje nenhuma forma de falar com quem parou de abrir o
app. Tudo o que traz de volta está DENTRO do aparelho e depende de a pessoa
abrir, ou de um lembrete local agendado enquanto ela ainda estava por perto.

## Lembrete local (quiz do dia e fim do teste)
- Trabalho: ser o único caminho de volta que não depende de a pessoa lembrar
  sozinha. Dois avisos, um por finalidade: o quiz do dia às 9h e o aviso de
  que o teste grátis está para acabar.
- Fricções conhecidas: a permissão do sistema é de UM TIRO (recusou, acabou),
  então cada pedido é caro; e quem para de abrir o app recebe UM aviso e
  depois silêncio, por decisão de projeto (nada rearma sozinho).
- Princípios: efeito de progresso (a sequência do quiz), clareza do próximo
  passo, timing do pedido (a permissão só é pedida depois de a pessoa
  responder um quiz, nunca na chegada).
- Última auditoria: 2026-08-28 · ACHADO: nenhum dos dois avisos jamais saiu.
  O carregamento do plugin ficava pendente para sempre, então o interruptor
  do Perfil não reagia ao toque, o convite depois do quiz nunca aparecia e
  nada era agendado. Corrigido no mesmo dia (lib/app/notificacoes.ts).
- Apostas em aberto: lembrete-que-chega, fim-do-lembrete-falso.

## Quiz do dia e a sequência
- Trabalho: dar um motivo de um minuto para abrir o app todo dia, e
  transformar isso em identidade ("cuido do meu carro").
- Fricções conhecidas: a sequência só existe dentro do app, então ela puxa
  quem já voltou e não alcança quem sumiu. O convite de aviso é o que fecharia
  esse vão, e era justamente ele que não aparecia.
- Princípios: efeito de progresso, compromisso e consistência.
- Última auditoria: 2026-08-28 · sem mudança de copy nesta rodada.

## Início: carro, saúde e próximas revisões
- Trabalho: responder "e agora?" em um olhar para quem abriu sem tarefa na
  cabeça. O card do carro mostra a nota de saúde; o card de revisões é o
  primeiro da fila quando existe carro.
- Fricções conhecidas: com carro incompleto (sem quiz de saúde, sem km ou sem
  data de compra) o card de revisões vira pedido de dado em vez de entrega de
  valor. É honesto (sem dado o plano não é preciso), mas é uma tarefa a mais
  entre a pessoa e a primeira coisa útil.
- Princípios: clareza do próximo passo, compromisso (pedir o micro antes do
  macro).
- Última auditoria: 2026-08-28 · sem mudança nesta rodada; candidato natural
  a teste quando houver volume.

## O que não dá para medir hoje (e por isso não dá para apostar)
- uso.coortes está VAZIO no retrato. A retenção por coorte é montada sobre o
  evento de cadastro, que só voltou a funcionar em 27/08. Ou seja: a pergunta
  "quem experimentou volta?" não tem resposta legível nenhuma esta semana.
- Continua sem evento de CONCLUSÃO (trilha, aula, serviço, sintoma), então
  "valor consumado" segue sem régua, como já estava anotado no passo 5.
- Consequência prática, e é a razão de esta rodada não propor teste A/B:
  medir retenção hoje é medir com régua quebrada. Duas semanas de cadastro
  medido de verdade vêm primeiro.

# Banner de premium: onde o pedido está e onde caberia melhor

Situação hoje: o pedido de premium aparece DUAS vezes antes de qualquer
valor percebido, na última página do onboarding e no banner fixo da Home,
este último mesmo para quem ainda não cadastrou carro nenhum.

- A favor de manter cedo: superfície máxima, custo zero de engenharia, e
  quem chegou decidido converte sem fricção extra.
- Contra: contraria o timing do pedido da própria skill BeSci. Pedir antes
  de qualquer valor sentido custa confiança, não só conversão.

Onde caberia melhor (recomendação da rodada):
1. No aviso de trilha concluída, que hoje não tem oferta nenhuma.
2. Depois do primeiro serviço registrado, e nunca junto do pedido de nota
   na loja (dois pedidos no mesmo instante se anulam).
3. No detalhe de um sintoma diagnosticado.

DECISÃO DO DONO (2026-08-23): adicionar os momentos novos, sem tirar os
antigos. Implementado no mesmo dia:
- Trilha concluída: UpgradeBanner dentro do aviso de celebração,
  ctx "trilha-concluida" (Learn.tsx).
- Histórico: UpgradeBanner a partir do SEGUNDO serviço registrado,
  ctx "pos-servico" (History.tsx). Do segundo em diante de propósito: é no
  primeiro que o app pede nota na loja, e a promessa de relatório de gastos
  só é concreta com histórico na mão.
- Ponto 3 NÃO recebeu banner novo: o detalhe do sintoma já tem três
  convites de Premium (causas bloqueadas, diagnóstico com a Biela e o
  banner de recomendações). Um quarto seria poluição, não conversão.
- O banner da Home para quem não tem carro FICA, por decisão do dono.

Como ler o resultado: cada ctx vira a origem do evento viu_paywall, então
a view experimentos e o funil por origem mostram qual momento converte
melhor. Comparar em 4 semanas contra o paywall do onboarding.

# Ebooks: onde a oferta de material aprofundado é natural

Hoje não existe nenhum lugar no app pensado para vender conteúdo
aprofundado por assunto. Três pontos se destacam por juntar timing certo
com interesse concreto:

1. Trilha concluída: quem terminou uma trilha sobre um assunto já provou
   interesse nele, e esse momento hoje está vazio.
2. Sintoma resolvido: o problema está concreto na cabeça da pessoa agora;
   um material "tudo sobre isso" é hiper-relevante.
3. Código OBD2 específico (menor, mas natural).

Cuidados registrados: a oferta precisa ficar visualmente diferente do
cadeado de premium que já existe nas mesmas telas, para não confundir dois
produtos; e ferramentas deliberadamente gratuitas (calculadora de
combustível) não devem ganhar oferta nenhuma.

# Personas: hipóteses ancoradas em sinal que já existe

Sem volume para clusterizar de verdade, então são HIPÓTESES, não segmentos
estatísticos. Cada uma se apoia num dado que o banco já guarda hoje.

**A de número 5 é diferente das outras quatro: ela não é hipótese, é gente que
apareceu sozinha e escreveu.** Ver a seção das avaliações logo abaixo.

5. **Empresa pequena cuidando dos carros do trabalho.** Não estava previsto em
   lugar nenhum, e é o achado de 11/09: TRÊS das oito avaliações são de conta
   com nome de empresa, e duas descrevem o uso por extenso. "usamos para
   gerências as manutenções e dúvidas dos carros aqui da clínica" (Sorriso da
   Pele) e "Ajuda a tomar decisões e ter controle de frota. Eu também uso para
   meu carro particular" (Mindmill Brasil).
   - Por que importa para retenção mais que qualquer outra: dono de um carro
     só volta quando tem problema, e problema é raro. Quem cuida de vários
     carros tem motivo de volta o ano inteiro, e é o perfil que sustenta
     frequência. As coortes atuais (1 em 6 e 1 em 8 voltando na primeira
     semana) são dominadas por carro único.
   - Onde ele bate primeiro: no teto de 2 carros do plano grátis
     (`LIMITS.freeCars`). Uma avaliação já cita o limite como característica
     ("bom que é grátis para 1 carro", Triplyze, que também tem nome de
     empresa; o número real é 2, não 1, o que sugere que a pessoa entendeu do
     texto da loja e não do app).
   - O que foi feito em 11/09: só a parte que é de texto e de alçada do CRO. A
     tela de garagem passou a dizer, ANTES do toque, que o plano grátis guarda
     2 carros e que adicionar outro passa pelo Premium (aposta
     limite-de-carros-com-aviso). Nada de plano, preço ou limite mudou: isso é
     decisão do dono.
   - O que ainda não existe e é decisão do dono: qualquer tratamento de frota
     (vários carros por conta com visão consolidada, usuários por empresa,
     ficha nas lojas falando com esse público). Fica como oportunidade
     registrada, não como recomendação disfarçada.
   - Sinal para reconhecer no banco: hoje NENHUM. Não há campo de uso
     profissional nem de empresa; o que denunciou foi o nome do autor na loja e
     o texto livre. Se o dono quiser perseguir este perfil, o primeiro passo é
     ter como identificá-lo.

1. **Quer economizar e não ser enganado** (a persona padrão): chegou com um
   problema concreto e quer saber se o preço da oficina faz sentido.
   Sinal: orçamento reportado no checklist de sintoma, histórico de
   manutenção fraco no quiz de saúde.
2. **Motorista de aplicativo**: carro parado é perda de renda. Urgência tem
   peso real aqui. Sinal: uso profissional declarado no quiz.
3. **Entusiasta ou modificador**: estuda por interesse, não só por
   necessidade. Público natural de conteúdo técnico e de ebook.
   Sinal: motor modificado no quiz + trilhas DIY abertas com frequência.
4. **Dono de usado com medo de ser enganado**: comprou carro de histórico
   incerto e quer confirmar que está tudo bem. Sinal: veículo mais antigo,
   histórico de acidente ou manutenção mal documentada no quiz.

Plano de personalização por estágio:
- HOJE: sem volume para estatística. Dá para variar TEXTO (nunca preço nem
  plano) usando o que a própria pessoa DECLAROU no quiz. É honesto porque
  não é inferência sobre ela, é repetição do que ela disse.
- COM VOLUME: cruzar conteúdo consultado, veículo e quiz para clusterizar
  de verdade e testar mensagem por cluster como A/B real.
- FALTA HOJE: registrar quando um sintoma é apenas visualizado (hoje só o
  orçamento fica gravado) e decidir se a campanha de origem deve ser
  persistida por conta, não só por evento.
