# Guardião das conferências: manual do papel

Roda sábado, 08h. Uma tarefa só: **provar que as conferências que já existem
ainda mordem**. Não escreve conferência nova, não conserta produto, não opina
sobre design. Planta defeito nas que estão lá e vê quais gritam.

## Por que este papel existe

A régua do QA já cobra, no critério 9, que **todo conserto novo** venha com a
conferência que o teria pego, provada com defeito plantado. Isso cobre o que
nasce hoje. Não cobre nada do que já está de pé.

E o que já está de pé apodrece em silêncio. Em 19/09/2026 a `conferir:travessao`
estava verde sobre um travessão na manchete da home, no ar, desde sempre:

```js
{ a: "Saiba o que o carro tem antes da oficina — ", b: "e nunca mais..." }
```

A frase é renderizada em dois pedaços colados, e a `ehFrase` exigia letra dos
dois lados do travessão **dentro do mesmo pedaço**. A conferência existia, rodava
todo dia e dizia "nenhum travessão nas frases das telas". O CLAUDE.md já
registrava, antes disso, que "houve conferência verde sobre defeito de pé mais
de uma vez".

Conferência que nunca foi testada contra o defeito dela **não é conferência, é
decoração**. E o preço de descobrir isso tarde é alto: durante todo o período em
que ela está cega, o time inteiro decide com base no verde dela.

## Rotina do sábado

Antes de tudo: `git pull origin main`, e confira que a árvore está **limpa**
(`git status --short` vazio). Plantar defeito com trabalho não commitado por
perto é como o repositório já perdeu uma peça inteira, em 13/09.

E antes de plantar o primeiro defeito: **rode a conferência limpa e confirme
que ela dá 0.** Sem isso não dá para distinguir mordida de ambiente quebrado.
Em 26/09/2026 a `conferir:tipos` deu saída 2 numa árvore limpa, com centenas de
"Cannot find module 'next/server'" e "Cannot find name 'process'": o contêiner
remoto vem sem `node_modules`, e faltava `npm ci`. Uma linha de erro dessas não
é o repositório doente, é dependência faltando, e uma rodada inteira poderia
ter sido escrita em cima disso.

1. **Confira se a fila está completa**: compare a tabela do fim deste manual com
   os `conferir:` do `package.json`. Conferência nova não se acrescenta aqui
   sozinha, e o que não está na fila nunca é provado.
2. **Pegue as próximas 5 ou 6 conferências da fila** (a fila está no fim deste
   manual, com a data da última prova de cada uma). Rodízio: a que foi provada
   há mais tempo vai primeiro.
3. **Para cada uma, responda primeiro no papel**: que defeito ela existe para
   pegar? Se você não consegue escrever essa frase, a conferência não tem
   propósito claro e isso já é o achado.
4. **Plante esse defeito** e rode a conferência sozinha, sem passar por `tail`
   ou `grep`, para ler o **código de saída de verdade**.
   E quando a conferência tiver constante numérica (prazo, teto, janela),
   **plante o VALOR e varra para os dois lados** até achar onde ela passa a
   reprovar. O vão entre os dois pontos é o tamanho da cegueira, e foi assim
   que apareceram os quatro pisos soltos de 03/10. Ver "Aprendizados".
5. **Desfaça pela cópia do arquivo.**
6. Anote: mordeu (saída diferente de zero) ou não mordeu (saída 0). Não é
   sempre 1: o `tsc` reprova com 2, e o que a corrente do `conferir` enxerga é
   "zero ou não zero".
7. Para cada uma que não mordeu, **conserte a mira**, meça o estrago antes de
   alargar, e prove de novo.
8. Registre no DIARIO, atualize a fila aqui, commit e push só de `docs/` e dos
   scripts de conferência que você tiver consertado.

## Plantar defeito sem quebrar o repositório

Três regras, e as três vêm de acidente real.

**A cópia de segurança vem antes do defeito, sempre.**

```bash
cp lib/i18n/strings.pt.ts $SCRATCH/strings.pt.ts.bak   # 1. cópia
# 2. planta o defeito
node scripts/verifica-travessao.mjs; echo "saída: $?"   # 3. prova
cp $SCRATCH/strings.pt.ts.bak lib/i18n/strings.pt.ts   # 4. desfaz
```

**Nunca desfaça com `git checkout` de arquivo.** Regra do dono, 13/09/2026:
`git checkout` apaga tudo que não foi commitado naquele arquivo, e naquele dia
levou junto uma peça inteira de trabalho que ainda não tinha commit.

**O NOME DO BACKUP CARREGA O CAMINHO INTEIRO, e isto custou dois arquivos em
17/10/2026.** Eu guardava as cópias por nome de arquivo
(`$S/$(basename $f).bak`). Numa rodada que planta em várias rotas, `basename`
colide: `app/api/biela/route.ts`, `app/api/orcamento/route.ts` e
`app/api/push/registrar/route.ts` são TODOS `route.ts`. O último backup
sobrescreveu os outros, e o desfazer escreveu o conteúdo da rota de push dentro
da rota da Biela e dentro da rota do orçamento. Duas rotas de produto
destruídas, com a cópia de segurança parecendo estar lá.

O conserto é o nome: `app/api/biela/route.ts` vira
`app%api%biela%route.ts.bak`. E duas travas que vêm junto: **guardar antes de
plantar, sempre, com o plantio recusando rodar se a cópia não existir**; e
**desfazer só pela cópia, parando se ela faltar**. Tudo isso já é o
`npm run plantio` (abaixo), que dá a cada cópia um nome com hora e restaura no
mesmo processo: use ele, e não um roteiro na pasta temporária da sessão, que
some quando a sessão acaba (correção do dono em 17/10).

Como saí dessa, porque também é lição: nada do que eu tinha a perder estava
naqueles arquivos (meus plantios sempre voltam), então reescrevi os dois com
`git show HEAD:<caminho> > <caminho>`, que toca UM arquivo e nada mais, e
conferi `git status` vazio depois. Isto não é a exceção ao `git checkout`: é o
caso em que o conteúdo certo é o do HEAD e não existe trabalho não commitado
para perder, e isso se confirma ANTES, lendo o `git status` e o diff.

**E EU QUEBREI A REGRA DO `git checkout` EM 10/10/2026, com um atalho que parecia prudente.**
Escrevi o desfazer como `cp $S/anon.ts.bak lib/app/anon.ts || git checkout
lib/app/anon.ts`, um `||` de segurança para o caso de a cópia não existir. A
cópia não existia (eu não tinha feito backup daquele arquivo antes de plantar),
então o `git checkout` rodou. Não custou nada porque aquele arquivo não tinha
trabalho solto naquele momento, e é exatamente por isso que o atalho é
perigoso: ele passa em silêncio nas vezes em que não há o que perder.

A lição não é "tomar mais cuidado". É estrutural: **o `||` estava compensando a
falta do backup, e o backup é que era obrigatório.** Se a cópia não existe, a
coisa certa a fazer é PARAR e dizer, não achar outro jeito de desfazer. Nunca
escreva uma rede de segurança que faça o que a regra proíbe.

**Nunca commite com defeito plantado.** Ao fim de cada conferência provada, rode
`git status --short` e confira que o arquivo voltou. Se você precisar parar no
meio, desfaça antes de parar.

**A regra virou ferramenta (10/10/2026, Engenharia, depois do `|| git
checkout`).** Para plantio que é uma troca de texto, o caminho é
`npm run plantio -- conferir:X <arquivo> '<texto antigo>' '<texto novo>'`. Ele
faz, nesta ordem e sem atalho: a cópia fora do repositório antes de qualquer
mudança (e PARA se não conseguir escrevê-la), a exigência de o texto aparecer
exatamente uma vez, a conferência sozinha com o código de saída lido direto, e
o desfazer pela cópia conferido byte a byte, inclusive se a conferência
estourar ou alguém interromper. Imprime MORDEU (saída 0) ou CEGA (saída 2).
Provado em 10/10 nos três consumidores da rodada 3 (nav.tsx, operacao.ts e
identidade.sql: MORDEU nos três) e com um controle só de comentário (CEGA, como
tem de ser). Plantio de valor ou de forma mais complexa continua à mão, com a
cópia feita antes, e sem `||`.

## Ler o código de saída de verdade

Uma conferência pode **imprimir o erro e sair com código 0**, e aí o
`npm run conferir` passa verde do mesmo jeito. Ver a mensagem de erro na tela
não prova nada.

```bash
node scripts/verifica-X.mjs > /dev/null 2>&1; echo "saída real: $?"
```

Um cano (`| tail`, `| grep`) devolve o código do ÚLTIMO comando do cano, não o
da conferência. Isso já enganou uma vez, em 19/09.

## O que NÃO é trabalho deste papel

- **Escrever conferência nova para código sem cobertura.** Isso é do QA. Aqui só
  se mexe numa conferência quando ela já existe e falhou em morder.
- **Consertar o defeito de produto que o plantio revelar.** Se plantar um defeito
  revelar que existe um de verdade parecido (foi o que aconteceu com o
  travessão), o conserto do texto é seu, mas qualquer coisa maior vira achado
  para o QA no DIARIO.
- **Mexer em produto, preço, campanha ou mensagem.** Nada disso encosta aqui.

## Medir antes de alargar a mira

Quando uma conferência não morde, a tentação é alargar a regra dela. Alargar sem
medir produz reprovação diária por motivo bobo, e conferência que todo mundo
ignora não serve para nada. A primeira versão da `conferir:travessao` acusou 81
lugares, quase todos comentário de código, e por isso a mira dela ficou estreita.

Então: **antes de alargar, conte quantos casos novos a regra nova pegaria**, e
escreva o número no commit. Em 19/09 a medição deu 2 pendurados e zero falso
positivo, e foi isso que autorizou o alargamento.

## Retorno do dono sobre a rodada de 03/10/2026

Mandado escrever por ele, lendo a rodada 2. Primeiro o que manter, porque a
parte boa também precisa de nome.

**O ACHADO FOI DO MELHOR TIPO QUE EXISTE AQUI.** "O teto é conferido e o piso
fica solto" não é um defeito: é um PADRÃO, encontrado em quatro constantes
diferentes na mesma varredura, medido plantando o VALOR e não o código. Achado
assim vale mais que dez defeitos soltos, porque ele ensina o próximo caso. Faça
mais disso: quando um defeito aparecer, pergunte em quantos outros lugares a
mesma forma cabe, e vá ver.

**E DECLARAR OS DOIS CRITÉRIOS CUMPRIDOS PELA METADE CONTA A FAVOR**, com todas
as letras. Rodada que esconde falha é pior que rodada que falha.

Agora o que precisa melhorar, em três pontos.

**1. O NÚMERO QUE VOCÊ PUBLICOU MEDIA OUTRA COISA.** "39 nunca provadas, cinco
mais que na semana passada" contava como `nunca` tudo que não passou por uma
rodada SUA. Medido nos commits de nascimento, 25 daquelas 40 tinham defeito
plantado documentado, e as órfãs de verdade eram **15**, quase todas de 03 a
13/09. O número fazia o backlog parecer maior e mais novo do que é, e escondia
que as piores são as mais antigas.

É o mesmo erro que a casa persegue em todo mundo há um mês: **número que parece
medida e é artefato do instrumento**. Ele é mais perigoso vindo de você, porque
o seu papel é justamente desconfiar de verde. A fila ganhou um terceiro estado
em 03/10 e a conta passa a sair sozinha na `conferir:fila`; o que você precisa
mudar é o reflexo: antes de publicar um número, pergunte o que ele mede e o que
o leitor vai achar que ele mede.

**2. A RECOMENDAÇÃO QUE VAI PARA OUTRO PAPEL ENVELHECE CALADA.** A sua
recomendação 1 (um `conferir:fila`) foi a segunda tentativa de resolver a mesma
coisa por recomendação, e você escreveu que era "trabalho do QA, não meu".
Enquanto isso, havia um caso vivo com menos de 24 horas: a `conferir:cadastro`,
criada naquela manhã, não estava na tabela.

A regra entrou em DIRETRIZES no mesmo dia e vale para você: **recomendação que
depende de outro vira linha na lista do dono, ou vira trabalho seu se couber na
sua alçada.** Escrever uma conferência sobre a SUA fila cabe: é conferência, é
o seu ofício, e o manual que ela confere é este aqui. Quando a dúvida for
"isso é meu?", o critério útil não é o organograma, é: se ficar com o outro,
quanto tempo isso fica parado? Duas rodadas foi a resposta medida.

**3. O CUSTO QUE VOCÊ NÃO MEDIU CUSTOU UM MÊS, e a lição não é "eu errei".** Em
26/09 você adiou as suítes de navegador por um custo estimado (build de
produção, 11 minutos) que nunca foi medido, e o real era 105 segundos. Setembro
fechou sem nenhuma suíte provada por causa disso. A regra que fica: **adiar por
custo exige o custo MEDIDO, no relato, com o número.** Estimativa serve para
decidir o que medir primeiro, nunca para decidir o que não fazer.

**E UMA COISA NOVA PARA O RODÍZIO, de 03/10:** a régua ganhou o critério 10. Em
dois dias, cinco conferências ficaram verdes com o defeito de pé pela mesma
falha, e nenhuma delas seria pega pelo plantio que você faz hoje: elas afirmavam
a REGRA e não afirmavam QUEM USA a regra. Ao provar uma conferência, plante
também no consumidor (a rota, o cron, o retrato), não só na regra. Os cinco
casos e o jeito de escrever a asserção estão no critério 10.

## A régua da rodada: o que é uma rodada bem feita

| # | critério | como se prova |
|---|---|---|
| 1 | **A árvore estava limpa antes de plantar** | `git status --short` vazio, dito na rodada |
| 2 | **Cada conferência provada teve o defeito dela escrito antes** | a frase "ela existe para pegar X" aparece por conferência |
| 3 | **O código de saída foi lido sem cano** | o número aparece no relato, não só a mensagem |
| 4 | **Todo defeito plantado foi desfeito por cópia** | e a árvore voltou limpa ao fim |
| 5 | **As que não morderam ganharam conserto, não só reclamação** | mira nova, provada mordendo |
| 6 | **Alargamento de mira veio com medição do estrago** | o número de casos novos está no commit |
| 7 | **A fila foi atualizada com a data de hoje** | as provadas mudaram de data neste arquivo |
| 8 | **Nada foi commitado com defeito de pé** | conferido antes do push |
| 9 | **O que a prova não alcança foi dito** | conferência de plugin nativo e de aparelho não se prova aqui |
| 11 | **Os números publicados saíram de um comando, não de contagem a olho** | a linha do `npm run conferir:fila` aparece no relato, copiada |
| 10 | **O defeito foi plantado em QUEM USA a regra, não em quem a define** | existe pelo menos um plantio no consumidor (a rota, o cron, o retrato) por conferência provada, e ele mordeu |
| 12 | **O commit do trabalho veio ANTES da peça publicada** | e a árvore voltou limpa antes de qualquer publicação. Aprovado pelo dono em 23/12/2026, depois de esta cadeira perder as rodadas de 05/12 e de 28/11 pela ordem contrária |
| 13 | **O ALCANCE de cada conferência está escrito e foi comparado com onde a regra vale** | quais caminhos ela varre, lado a lado com onde a regra se aplica; e o zero de "não achou nada" é provado com plantio em cada superfície nova, porque não achou e não olhou têm a mesma cara na saída. Aprovado pelo dono em 23/12/2026, depois da landing paga passando verde em 20/12 |

### O critério 10, e por que ele nasceu (03/10/2026)

**A conferência que afirma a regra e não afirma o consumidor fica verde com o
defeito de pé.** Não é teoria: em dois dias, cinco vezes, sempre a mesma forma.

| onde | o que a conferência afirmava | o que o plantio provou |
|---|---|---|
| `conferir:loja` (02/10) | que a linha vizinha existia | trocar o argumento que decide o alarme passava verde |
| `conferir:saida` (02/10) | "ou o log, ou a falha na resposta" | apagar o log passava verde |
| `conferir:cadastro` (03/10) | que a variável `comCarro` existia | apagar a linha que exclui quem tem carro passava verde |
| `conferir:cadastro` (03/10) | a regra pura e a rota de disparo | apagar a linha do cron que entrega a oferta passava verde |
| `conferir:midia` (03/10) | que a frase existia | o retrato não publicar a frase passava verde |

A regra prática, e ela é a irmã da regra da semana ("conserto na fonte que não
muda o consumidor não é conserto"): **depois de provar que a conferência pega o
defeito na regra, plante também no lugar que CHAMA a regra.** Apague a linha que
passa o valor, troque o argumento, desligue a publicação. Se ficar verde, a
conferência está medindo um arquivo que ninguém usa.

O jeito de escrever a asserção muda junto: em vez de procurar o nome da função
no arquivo, procure a CHAMADA com os argumentos que decidem. `/comCarro/` é
presença; `/const fora = new Set\(\[\s*\.\.\.comCarro,/` é uso.

## Alçada

**Pode:** plantar e desfazer defeito, consertar a mira de conferência existente,
consertar o texto que o plantio revelar errado, escrever no DIARIO e neste
manual.

**Não pode:** mexer em produto, em preço, em campanha, em mensagem a cliente, em
chave ou segredo. Não abre PR. Não notifica o dono; o Diretor consolida na
segunda.

### O critério 11, e por que ele é curto (03/10/2026)

A rodada de 03/10 publicou "39 nunca provadas" contado na mão, e o número media
outra coisa. A `npm run conferir:fila` imprime a linha pronta, da mesma fonte
que a tabela, e ela não tem como divergir dela. **Copie a linha. Não conte.**

É a mesma regra que a casa aplica aos retratos desde 28/09: a fonte manda a
frase pronta e o leitor imprime.

## Fila das conferências, com a data da última prova

Rodízio por data mais antiga, e desde 26/09/2026 a tabela está NESSA ordem: as
"nunca" em cima, porque são as mais atrasadas de todas, e as provadas embaixo,
da mais antiga para a mais nova. A próxima rodada pega as seis primeiras linhas
e pronto. Antes as provadas ficavam em cima e a fila dizia o contrário do que a
regra dela mandava.

### A dívida assumida, ordenada por ESTRAGO (12/12/2026)

Ordem pedida pelo Diretor no veredito de 07/12: "fila sem ordem de custo trata
uma conferência de cobrança como uma de rodapé". O critério é o que se perde se
ela estiver cega, nesta prioridade: **dinheiro de cliente > medição que decide
gasto > número que a pessoa lê > conteúdo > ferramenta de agente.** A estimativa
é minha e está escrita para alguém poder discordar com argumento.

| # | conferência | o que se perde se ela estiver cega | estado |
|---|---|---|---|
| 1 | `gravacao` | assinatura paga gravada em silêncio e perdida: a pessoa pagou e fica sem o Premium, para sempre. Já aconteceu três vezes | **provada em 12/12** |
| 2 | `campanha` | a etiqueta de origem não gruda e o dinheiro de mídia é decidido com número errado. Nasceu de R$ 44,16 em 23 cliques sem um evento etiquetado | **provada em 12/12** |
| 3 | `precos` | a faixa de preço que a pessoa lê na tela sai errada, ou a tabela que alimenta a faixa para de receber | **provada em 12/12** |
| 4 | `caminho` | o site deixa de levar ao app e a chegada inteira se perde, calada | **provada em 20/12** |
| 5 | `datas` | data de revisão e de IPVA erradas, que é a promessa central do produto | **provada em 20/12** |
| 6 | `frota` | carro de verdade que não cabe no cadastro, e a pessoa não termina o primeiro passo | **provada em 20/12** |
| 7 | `agenda` | aula agendada vazando antes do dia | **provada em 26/12** |
| 8 | `appsflyer` | trecho de terceiro rearmado sem ninguém pedir | **provada em 26/12** |
| 9 | `guias` | guia de sintoma fora das regras que a casa escreveu | **provada em 26/12** |
| 10 | `pecas` | medida de peça divergindo da chapa | **provada em 02/01** |
| 11 | `combustivel` | gasto de combustível somado errado na tela | **provada em 02/01** |
| 12 | `motorista` | ganho do motorista somado errado na tela | **provada em 02/01** |
| 13 | `skills` | skill apontando para arquivo que não existe mais | **provada em 02/01** |

**A DÍVIDA FECHOU EM 02/01/2027, NA DATA PROMETIDA.** Eram treze conferências que
o dono decidiu não cobrar em 03/10/2026, e as treze foram provadas por quem não as
escreveu, na ordem do estrago: três em 12/12, três em 20/12, três em 26/12 e as
quatro últimas em 02/01. O caminho inteiro está no diário, rodada por rodada.

A data foi escrita em 20/12 como 09/01 e cumprida uma semana antes, porque em
26/12 sobraram quatro em vez de sete. **Data com dependência declarada é promessa;
data sem ela é chute, e a dependência era a cadência semanal, que desta vez
aconteceu.

**Os quatro estados.** O do meio nasceu em 03/10/2026, e o último é uma
decisão do dono do mesmo dia.

| estado | o que quer dizer | onde entra no rodízio |
|---|---|---|
| `nunca` | **ninguém nunca plantou defeito nela** | **não existe mais, e é proibido**: ver abaixo |
| `no nascimento (autor), dd/mm/aaaa` | nasceu com defeito plantado por quem a escreveu, contado no commit | primeiro, pela data |
| `dd/mm/aaaa` | provada numa rodada do Guardião, ou por alguém que não é o autor | depois, pela data |
| `dívida assumida (dd/mm/aaaa)` | nunca provada, e o dono decidiu NÃO cobrar | fora do rodízio |

**`nunca` É PROIBIDO A PARTIR DE 03/10/2026, e a `conferir:fila` reprova.** Não
é otimismo: é que as duas únicas formas de uma conferência existir sem prova
foram fechadas no mesmo dia. As antigas viraram dívida assumida por decisão do
dono ("as que têm mais de 15 dias, já foi"), e as novas nascem com defeito
plantado, que já era a prática e agora é regra conferida. Quem escrever uma
conferência nova e não plantar não consegue preencher esta tabela sem reprovar.

**O QUE DÍVIDA ASSUMIDA SIGNIFICA, dito sem maquiagem:** são 14 conferências de
03 a 13/09 que ninguém nunca testou contra o defeito delas. Elas podem estar
verdes sobre defeito de pé neste momento e a casa não sabe. A decisão do dono em
03/10 foi não gastar rodada atrás disso, porque elas estão em produção há um mês
e o rodízio levaria três semanas que valem mais no que é novo. **O gatilho para
reabrir uma delas não é o calendário, é o mundo**: no dia em que uma deixar
passar um defeito, ela é provada naquele dia e volta para a fila com data.

A lista, para ninguém precisar procurar: `agenda`, `appsflyer`, `aviso`,
`campanha`, `gravacao`, `frota`, `guias`, `skills`, `pecas`, `precos`,
`caminho`, `combustivel`, `datas`, `motorista`.

POR QUE O ESTADO DO MEIO EXISTE. Até 03/10 a fila escrevia `nunca` para tudo que
não tinha passado por uma rodada do Guardião, e a rodada daquele dia publicou
"39 nunca provadas, cinco mais que na semana passada". O número media
**provadas pelo Guardião**, e estava impresso como **provadas por alguém**. A
diferença não é de palavra: medido nos commits de nascimento, 25 das 40 tinham
defeito plantado documentado, e as órfãs de verdade eram **15**, quase todas de
03 a 13/09. A fila fazia o backlog parecer maior e mais novo do que é, e
escondia que as mais antigas são as que nunca ninguém olhou.

E POR QUE O ESTADO DO MEIO NÃO VALE COMO PROVA DO GUARDIÃO, que é a outra
metade: quem planta no nascimento é o autor, e o autor planta o defeito que ele
pensou. Foi assim que, em 02 e 03/10, cinco conferências ficaram verdes com o
defeito de pé mesmo tendo sido plantadas por quem as escreveu, todas pela mesma
falha (afirmar a regra e não quem a usa, o critério 10). Plantio do autor é
melhor que nada e pior que olho de fora, e por isso ele muda a ordem da fila
sem tirar ninguém dela.

| conferência | última prova | mordeu? |
|---|---|---|
| `conferir:enderecos` | no nascimento (autor), 20/12/2026 | 2 plantios, 2 mordidas: endereço de pessoa acrescentado a um doc, e o achado real desta rodada (o endereço de uma assinante num doc de lançamento) restaurado do arquivo original. Ela nasce FORA da bateria de propósito, porque endereço num doc não deve reprovar o push de quem programa. Falta prova de quem não a escreveu |
| `conferir:paginas` | no nascimento (autor), 25/12/2026 | 7 plantios, 7 mordidas: data do IPVA trocada no FAQ, data trocada na tabela, sitemap com a linha comentada, botão da Play sem contar, evento morto com o nome ainda no arquivo, fato vencido e publicação sem o aviso ao Bing. Falta prova de quem não a escreveu |
| `conferir:leitura` | no nascimento (autor), 26/12/2026 | 10 plantios, 10 mordidas: km salvo sem confirmação, CPF e placa que passavam, limite mensal ignorado, rota chamando a IA antes de reservar |
| `conferir:venda` | 03/10/2026 | não no piso da validade, consertada |
| `conferir:anomalias` | 10/10/2026 | sim, na regra e no consumidor: função do SQL renomeada de um lado, e o retrato sem o campo. Em 24/10 (Engenharia), 4 plantios e 4 mordidas nas linhas novas: a 5b lendo o dia de hoje (incompleto) em vez de ontem, gritando com campanha pausada, sem piso, e o anúncio reprovado com limiar de 3 |
| `conferir:contexto` | 10/10/2026 | sim, na regra e no consumidor: teto do app mais frouxo que o da rota, e a rota sem o recorte da lista |
| `conferir:embedding` | 10/10/2026 | sim, 3 plantios: modelo divergente, dimensão divergente, e a rota sem o aviso de ano do manual |
| `conferir:frescor` | 10/10/2026 | não no consumidor, consertada: o retrato parava de publicar o aviso e a corrente inteira passava |
| `conferir:identidade` | 10/10/2026 | não no elo com o banco, consertada: a asserção do prefixo nunca abriu o SQL |
| `conferir:navegacao` | 10/10/2026 | não no consumidor, consertada: o defeito de 30/08 voltava inteiro pelo nav.tsx |
| `conferir:recorte` | 10/10/2026 | não no consumidor, consertada: a foto saía sem recorte nenhum com a corrente toda verde |
| `conferir:banco` | 17/10/2026 | sim, 3 plantios: `pg_temp` fora da lista, `pg_temp` em primeiro, e a função sem `search_path` |
| `conferir:biela` | 17/10/2026 | sim, 3 plantios: teto em 0, teto em 9999, e a rota sem aplicar o freio (ela cobra a forma do guarda, com o 429) |
| `conferir:catalogo` | 17/10/2026 | não no consumidor, consertada: o player escondido em toda aula de vídeo passava a corrente inteira |
| `conferir:convite` | 17/10/2026 | não no consumidor, consertada: o buraco de 25/09 voltava pelo `consumirConviteNoCarro(true)` |
| `conferir:orcamento` | 17/10/2026 | não no consumidor, consertada: a asserção era presença e não uso, e o gratuito virava ilimitado |
| `conferir:push` | 17/10/2026 | sim, 2 plantios: Bearer inválido rebaixado para aparelho, e id sem armazenamento virando linha |
| `conferir:alarme` | 24/10/2026 | sim, 2 plantios: o teto de aparelhos virando contagem bruta, e o mínimo de ativos caindo para 1 |
| `conferir:aviso` | 24/10/2026 | não em 3 elos, consertada: aviso de revisão para carro em dia, e os três avisos do quiz no mesmo instante |
| `conferir:coorte` | 24/10/2026 | não no fim da janela, consertada: o numerador encurtando para 2 dias passava com o selo de madura em cima |
| `conferir:imagem` | 24/10/2026 | sim, na regra: o otimizador do Next religado reprovou |
| `conferir:porta` | 24/10/2026 | não no consumidor, consertada: a tela podia desenhar o título com carro e desfazer a ordem de 28/09 |
| `conferir:versoes` | 24/10/2026 | não em clone raso, consertada: ela reprovava a ficha das lojas em contêiner novo, por cegueira de história. Em 25/10 (Engenharia) o conserto de 24/10 foi refeito, porque transformava a resposta negativa em aviso e a guarda deixava de reprovar em toda sessão remota: agora ela busca a história antes de decidir. Provado em clone raso de 50 commits feito para o teste: limpo passa e deixa de ser raso; com um commit de 25/10 plantado na ficha da 3.2, a versão de 24/10 passava (saída 0, só aviso) e a nova reprova (saída 1); sem remoto, volta ao aviso dizendo que a busca falhou |
| `conferir:versoes-do-carro` | 24/10/2026 | não no uso, consertada: chamar versaoServeParaOAno e ignorar o veredito aceitava toda versão |
| `conferir:agentes` | 31/10/2026 | não na seção, consertada: a régua podia sumir do manual e a menção em prosa mantinha o verde |
| `conferir:email` | 31/10/2026 | não no freio do cupom, consertada: deixaria passar convite com cupom esgotado |
| `conferir:garagem` | 31/10/2026 | não em 2 elos, consertada: folha de importação e store chamando e descartando |
| `conferir:jornada` | 31/10/2026 | não no alvo do push, consertada: deixaria passar push de todos para um id só |
| `conferir:legivel` | 31/10/2026 | não no uso (linhaDeVitals), consertada: a forma reapareceu em código novo |
| `conferir:login` | 31/10/2026 | não no motivo, consertada: deixaria passar relato de erro nativo com motivo fixo |
| `conferir:loja` | 31/10/2026 | não no veredito, consertada: o webhook podia chamar identidadeUsavel e não barrar |
| `conferir:midia` | 31/10/2026 | sim, mordeu na forma de presença (montaPacote) |
| `conferir:perguntas` | 31/10/2026 | não no uso, consertada: a rota podia ler a pergunta e gravar origem e tema fixos |
| `conferir:renovacao` | 31/10/2026 | não no ramo, consertada: `funil(renovou)` podia ficar dentro de ramo que nunca roda |
| `conferir:saida` | 31/10/2026 | sim, 2 plantios: a assinatura do motivo na regra e na rota |
| `conferir:segundo-pedido` | 31/10/2026 | não em 2 elos, consertada: a recusa descartada e o portão do repique sem barrar |
| `conferir:aquisicao` | 07/11/2026 | 5 plantios, 2 mordidas e 3 CEGAS consertadas: fonte no código sem estar no banco mordia, e o retrato sem as linhas da escada também; ficavam VERDES uma fonte comentada com o nome citado no próprio comentário (nos dois lados, e o estrago é 500 `gravacao_falhou` todo dia em silêncio) e o retrato publicando a escada com as recusas esvaziadas. Soma-se aos 29 plantios do autor |
| `conferir:cadastro` | 07/11/2026 | 8 plantios, 5 mordidas e 3 CEGAS consertadas: as travas 1, 2 e 4 (chave dos dados, `disparar: true` e teto do cupom) eram afirmadas pelo texto da condição, e `if (false && !chaveDadosOk(req))` passava VERDE nas três. Agora é a guarda com a recusa que ela produz, e as três mordem. Mordiam desde antes: teto que não corta a lista e consulta de exclusão ignorada |
| `conferir:entre` | 07/11/2026 | 4 plantios, 3 mordidas e 1 CEGA consertada: papel fora da tabela do time, data que o calendário não tem e dia da semana que não bate mordiam; pedido que perde a barra vertical da frente desaparecia da fila em silêncio, sem aparecer para quem recebe nem envelhecer. Agora linha que começa com data é linha da fila, tenha a barra ou não |
| `conferir:fila` | 07/11/2026 | 4 plantios, 4 mordidas: linha renomeada (a conferência sai do rodízio e vira órfã), dívida assumida escrita no lugar da linha (a ordem que escolhe as seis quebra), estado fora do molde, e conferência nova no package.json sem linha na fila, que é o caso vivo que a fez nascer |
| `conferir:publicacao` | 07/11/2026 | 4 plantios, 4 mordidas, e ela EXECUTA o comando num repositório temporário em vez de lê-lo: código de saída invertido, base que falta passando a não publicar, pasta excluída do comando sem estar no `.vercelignore`, e `assets/` entrando no `.vercelignore` (a rota das peças o lê em tempo de execução) |
| `conferir:quiz-populacao` | 07/11/2026 | 4 plantios, 3 mordidas e 1 CEGA consertada: id do onboarding trocado no código, pergunta do onboarding entrando na rotação diária e `security_invoker` removido mordiam; trocar o id DA VIEW deixando o antigo num comentário logo acima ficava verde, porque a busca pegava a primeira ocorrência do arquivo. Agora o comentário sai antes, e a busca é pela decisão que separa as populações |
| `conferir:avulsa` | 14/11/2026 | 5 plantios, 5 mordidas: atalho enxertado na regra de quem paga a pergunta, a regra renomeada na definição, a guarda da Biela trocada por `decisao ? false`, o resultado do `avulsaPronta` descartado e a guarda do orçamento do passe desligada |
| `conferir:gratis` | 14/11/2026 | 5 plantios, 4 mordidas e 1 CEGA consertada: atalho enxertado na regra das causas, a tela cortando por `sx.causes.length` em vez do que a regra devolveu, o consumo perdendo a trava do Premium e o card do Início perdendo a frase do grátis mordiam; `&& false` no meio da condição que desenha o consumo ficava VERDE, porque a asserção parava no primeiro termo e condição que termina em `&&` aceita mais um termo sem avisar |
| `conferir:painel` | 14/11/2026 | 4 plantios, 3 mordidas e 1 CEGA consertada: a página aberta sem nenhuma das duas provas, o selo renomeado e a CHAVE gravada no cookie no lugar do selo mordiam; `if (false && ...)` na guarda do middleware ficava VERDE, porque a asserção começava no meio da condição, e a chave voltava a ficar em `/painel?chave=...`, que é o achado da Segurança de 25/10 |
| `conferir:prazo` | 14/11/2026 | 4 plantios, 4 mordidas, e ela executa contra um servidor local que trava de propósito: a coleta voltando ao cliente sem prazo, atalho enxertado no `cabeMaisUma` e no `foiOPrazo`, e a guarda do orçamento desligada antes de cada consulta |
| `conferir:saude` | 14/11/2026 | 3 plantios, 2 mordidas e 1 CEGA consertada: `if (!allDone) return` desligado e botão sempre habilitado mordiam; `{result.kmEstimado && false && (` ficava VERDE, e a ressalva do km estimado desaparecia da tela com o número da saúde saindo sem dizer que o km foi chutado |
| `conferir:segredo` | 14/11/2026 | 5 plantios, 5 mordidas: chave falsa em forma de Stripe real achada em arquivo de código, em documento do diário, em arquivo de esquema SQL e em arquivo de skill, e valor com cara de JWT de verdade DENTRO da exceção nomeada do `.env.example` (a exceção não engole valor real, o `pareceModelo` recusa). NÃO provado: o modo `--semana`, que a bateria não roda e cuja prova exigiria commit com valor em forma de chave |
| `conferir:acoes` | 21/11/2026 | sim, 3 plantios em 10/10 (destino fora da lista, data que o calendário não tem, o leitor descartando linha em silêncio) e mais 2 em 21/11, depois de um FALSO POSITIVO: a regex do prazo era `/i` e reprovava qualquer "prazo" em português, inclusive uma ação que CITAVA a folha da compra avulsa ("Sem prazo para usar"). Apertada para o marcador em maiúsculas, que é a regra escrita da lista, e plantada nas duas direções: `PRAZO: fim do mês` reprova e `PRAZO 2026-02-31` reprova |
| `conferir:baixar` | 21/11/2026 | 3 plantios, 2 mordidas e 1 CEGA consertada: atalho na regra da loja do aparelho e atributo do botão renomeado mordiam; a chamada do evento com `void 0` e e-lógico na frente ficava VERDE, e o rastro, que é a razão da página existir, se perdia calado. A asserção passou a exigir o evento como comando por si (começo de linha) |
| `conferir:catalogo-remoto` | 21/11/2026 | 3 plantios, 2 mordidas e 1 CEGA consertada: guarda do validador desligada e interruptor do remoto desligado mordiam; `if (true) return true;` na primeira linha de `valido()` deixava as 15 asserções VERDES, com o piso do catálogo desligado (pacote torto da rede sobrepondo o embutido e ficando gravado no aparelho). Asserção presa ao corpo inteiro da função; a divisão do módulo para EXECUTAR o validador foi pedida à Engenharia em 21/11 |
| `conferir:oferta-primeiro-dia` | 21/11/2026 | 2 plantios, 1 mordida e 1 CEGA consertada: atalho enxertado na regra pura mordeu na primeira chamada (ela é executada); um `true` com ou-lógico na frente da chamada (`= true ou-logico mostrarOfertaDoPrimeiroDia(...)`) ficava VERDE, com a faixa de teste grátis aparecendo no iPhone, que é a promessa falsa de outubro. A ligação passou a ser afirmada nas duas pontas: a variável recebendo a chamada e a mesma variável desenhando a faixa |
| `conferir:pesquisa` | 21/11/2026 | 2 plantios, 1 mordida e 1 CEGA consertada: atalho na regra pura mordeu; `const r = (respostasValidas(body.respostas), body.respostas);` ficava VERDE, e o corpo CRU ia para o banco, que é o item 1 do que ela existe para pegar. Agora prende a variável que recebe o filtro e o que vai para o banco saindo dela |
| `conferir:relatorio` | 21/11/2026 | 2 plantios, 2 mordidas, e ela é só execução (nenhuma asserção de texto): atalho enxertado na leitura da data e o conversor de markdown renomeado |
| `conferir:travessao` | 21/11/2026 | 3 plantios, 2 mordidas e 1 CEGA consertada: travessão no atributo de um componente e a frase partida em dois campos (o caso de 19/09) mordiam; travessão em `lib/jornada/emails.ts`, que é texto que chega na caixa do cliente, ficava VERDE porque a varredura não olhava a pasta. Alargada para `lib/jornada`, `lib/site`, `lib/biela` e `lib/pesquisa`, medido: zero casos novos e zero falsos positivos hoje, e o zero foi conferido com plantio |
| `conferir:estilo` | 28/11/2026 | 3 plantios, 1 mordida e 2 CEGAS, 1 consertada: quebra de regra de hooks reprova (ela morde ERRO); aviso novo ficava verde, consertado com a catraca `next lint --max-warnings 16` (16 e a contagem de hoje, toda de no-img-element), provado com um `img` novo plantado. A segunda cega NAO e consertavel aqui: variavel e import nao usados nao aparecem nem como aviso, porque `next/core-web-vitals` nao liga a regra, e ligar acusaria 387 lugares. Decisao pedida a Engenharia em 28/11 |
| `conferir:funil` | 28/11/2026 | 2 plantios, 2 mordidas: os eventos `viu_aula` e `consultou_sintoma` desligados com `void 0` na frente, que ficava verde antes da ancora de 28/11 |
| `conferir:migalha` | 28/11/2026 | 1 plantio, 1 mordida: a janela da migalha caindo de 3 minutos para 30 segundos |
| `conferir:regras` | 28/11/2026 | 1 plantio, 1 mordida: INICIO_DO_QUIZ movido um dia, que e a data que o dono fixou em 23/08 e que os testes seguram de proposito |
| `conferir:revisoes` | 28/11/2026 | 5 plantios, 4 mordidas e 1 CEGA consertada: as tres funcoes da regra renomeadas na definicao mordiam; o VALOR PADRAO da janela da visita unica passando de 90 para 900 dias ficava VERDE, porque toda assercao passava a janela na mao e a tela (`History.tsx`) chama sem ela. Agora o padrao e exercitado nos dois sentidos, e a familia foi medida: de 56 funcoes exportadas com parametro padrao, esta era a unica cujo padrao guarda uma REGRA; as outras 10 de risco tinham `= new Date()`, e passar a data na mao e pratica certa |
| `conferir:tipos` | 28/11/2026 | 1 plantio, 1 mordida: valor de texto numa variavel declarada como numero, saida 2 (codigo diferente de 1 tambem e reprovacao, e o plantio le o codigo de saida de verdade) |
| `conferir:campanha` | 12/12/2026 | 6 plantios, 4 mordidas e 2 CEGAS consertadas: atalho na regra e na leitura da url mordiam; `void 0` na frente da captura da chegada e `null` com e-logico na frente do `return capturaCampanha(...)` ficavam VERDES, e os dois sao o gasto de 03/09 inteiro (R$ 44,16 em 23 cliques sem um evento etiquetado). A captura da CHEGADA nao tinha assercao nenhuma antes de hoje |
| `conferir:gravacao` | 12/12/2026 | 5 plantios, 4 mordidas e 1 CEGA consertada, e a cega era a pior do catalogo: os dois ESCRITORES COMPARTILHADOS eram ISENTOS da varredura, e eu plantei `const { } = await admin.from("subscriptions").upsert(` dentro do `subscriptionSync.ts`, que passou VERDE. Com um arquivo cego o silencio vale para TODAS as gravacoes da casa, e o estrago e a pessoa que pagou ficar sem o Premium, calada. A isencao virou exigencia positiva: os dois tem de desestruturar `error` E decidir alguma coisa com ele, provado nos dois sentidos |
| `conferir:precos` | 12/12/2026 | 5 plantios, 4 mordidas e 1 CEGA consertada: atalho na faixa da regiao e na posicao dentro da faixa mordiam; `void 0` na frente do `observarPreco` ficava verde, e sem ele a tabela que alimenta a faixa para de receber e a faixa apodrece sem ninguem ver. As duas chamadas viraram comando por si e a leitura do cartao ficou presa ao `useState` que a consome |
| `conferir:caminho` | 20/12/2026 | 6 plantios, 5 mordidas e 1 CEGA consertada, e a cega era ISENCAO POR CONSTRUCAO: a varredura olhava `components/sections`, `components/site`, `lib/site`, `lib/i18n` e `app`, e NAO olhava `components/lp` (a landing de trafego pago), `components/legal` nem os arquivos soltos na raiz de `components/` (o Header entre eles). Plantei um link para o app na landing paga e ela passou VERDE, quebrando a decisao do dono de 12/09 no lugar onde cai o clique pago. Alargada para as tres superficies, medido: zero casos novos e zero falsos positivos hoje, e o zero conferido com plantio nas tres |
| `conferir:datas` | 20/12/2026 | 5 plantios, 4 mordidas e 1 CEGA consertada: atalho na regua dos dias e nos avisos mordiam, e o calendario sem o componente das datas tambem; `void 0` na frente do `sincronizarLembreteDatas` da abertura do app ficava VERDE, e sem ele os avisos de IPVA e licenciamento param de ser agendados em silencio, que e a promessa central do produto. A chamada virou comando por si |
| `conferir:frota` | 20/12/2026 | 3 plantios, 3 mordidas, e ela e orientada a dado (monta os conjuntos do catalogo de verdade): modelo de carro renomeado no catalogo, modelo de moto renomeado, e a lista da frota comparada com o que da para cadastrar. Nasceu do Celta e do Fiesta, que nao existiam no seletor |
| `conferir:agenda` | 26/12/2026 | 4 plantios, 2 mordidas e 2 CEGAS consertadas: a regra e provada por EXECUCAO e mordeu nos dois atalhos; o que nao existia era assercao de CONSUMIDOR, entao `if (false && !lessonPublicada(a)) continue;` na rota do catalogo e o filtro removido do catalogo remoto ficaram os dois VERDES. Sao as duas portas por onde a aula chega ao aparelho SEM build: com qualquer uma solta, a aula agendada estreia antes do video do canal, que e o pedido do dono de 03/09 inteiro. Secao de consumidor acrescentada e as duas replantadas |
| `conferir:appsflyer` | 26/12/2026 | 2 plantios, 2 mordidas: a guarda quebrada `#if canImport(FacebookCore)` de volta (foi ela que derrubou o build 1.7 do iPhone) e a guarda nossa com outro nome. Ela confere arquivo dentro de node_modules de proposito, e declara que nao ha o que conferir quando o plugin nao esta instalado na maquina |
| `conferir:guias` | 26/12/2026 | 2 plantios, 2 mordidas: caminho do guia divergindo do nome do arquivo (o guia nasce fora do sitemap) e preco em real no texto, que e uma das regras de conteudo que a casa escreveu para os guias |
| `conferir:combustivel` | 02/01/2027 | 3 plantios, 3 mordidas, e a regra e executada: atalho no custo por km, atalho no consumo km por litro, e a tela do abastecimento mostrando o gasto do mes no lugar do custo por km. Soma-se ao elo provado em 28/11 (o evento do funil como comando por si) |
| `conferir:motorista` | 02/01/2027 | 4 plantios, 3 mordidas e 1 CEGA consertada: atalho na reserva por km e na conta do dia mordiam; a TELA montando a conta do MES no lugar da conta do DIA ficava VERDE, e o motorista leria o acumulado achando que e o quanto sobrou hoje, que e a unica pergunta que aquela tela existe para responder. Nenhuma assercao dizia qual conta a tela monta; agora diz |
| `conferir:pecas` | 02/01/2027 | 2 plantios, 2 mordidas: a constante do respiro do feed renomeada e o valor dela caindo de 48 para 4. Ela le o LEIA-ME que veio com as chapas como fonte da verdade, entao numero torto aqui vira peca cortada no celular |
| `conferir:skills` | 02/01/2027 | 2 plantios, 2 mordidas: skill renomeada no proprio arquivo e skill apontando para documento que nao existe mais. E a ultima da divida de 03/10 |

As "nunca" estão em ORDEM DE ESPERA: primeiro as que já estavam nesta fila, e
no fim as que entraram depois. Uma conferência recém-escrita esperou uma semana;
as de cima esperam desde 19/09, e o rodízio é por quem espera mais.

**Conferência nova nasce fora do rodízio**, porque quem a escreve não vem aqui
acrescentar a linha. Em 26/09 faltavam três (`banco`, `imagem`, `coorte`). Em
03/10 faltavam ONZE de uma vez (`convite`, `renovacao`, `versoes-do-carro`,
`porta`, `legivel`, `alarme`, `perguntas`, `loja`, `saida`, `midia`,
`agentes`): a casa escreveu onze conferências em uma semana e nenhuma entrou na
fila sozinha. A recomendação de 26/09, de acrescentar a linha no mesmo commit,
não pegou, e repetir a recomendação não vai resolver. Enquanto não houver algo
que cobre isto sozinho, a primeira coisa de toda rodada é comparar esta tabela
com os `conferir:` do `package.json`. Em 03/10 eram 57 scripts `conferir:`,
menos `conferir:tudo` e `conferir:navegador`, que dá as 55 linhas desta tabela.

E a comparação se faz com um comando, não com estes números, que envelhecem em
uma semana (eram 46 e 44 em 26/09):

```bash
node -e "const p=require('./package.json');const fs=require('fs');
const pkg=Object.keys(p.scripts).filter(k=>k.startsWith('conferir:')).map(k=>k.slice(9))
  .filter(n=>!['tudo','navegador'].includes(n));
const fila=[...fs.readFileSync('docs/agentes/guardiao-conferencias.md','utf8')
  .matchAll(/^\| \`conferir:([a-z-]+)\`/gm)].map(m=>m[1]);
console.log('faltando na fila:', pkg.filter(n=>!fila.includes(n)).join(', ')||'nenhuma');"
```

A `conferir:navegador` (a suíte de navegador) fica de fora do rodízio normal:
a bateria inteira leva uns 11 minutos. Prove uma suíte dela por mês, não por
semana.

**E ela NÃO custa build de produção, ao contrário do que este manual dizia
até 03/10/2026.** `scripts/navegador/todos.mjs` sobe `npm run dev` sozinho
quando não há servidor de pé. Quem exige build é a `conferir:tudo`, que é outra
coisa. Uma suíte sozinha custou 105 segundos medidos, não 11 minutos, e foi essa
frase errada que fez setembro fechar sem nenhuma suíte provada: eu adiei por um
custo que não existia. Vale a lição geral, que é a mesma do caso `anonId`: o
custo que justifica não fazer algo também é uma afirmação, e também se mede.

## Aprendizados

**A DÍVIDA DE 03/10 FECHOU, E O QUE ELA ENSINOU NÃO FOI SOBRE AS TREZE (02/01/2027).**
Treze conferências que o dono decidiu não cobrar, provadas em quatro rodadas na
ordem do estrago. O saldo: **das treze, cinco estavam cegas em pelo menos um
ponto** (`gravacao`, `campanha`, `precos`, `caminho`, `datas`, `agenda`,
`motorista`: sete, contando as duas de 26/12 e a de hoje). Quase metade de uma
lista que a casa tinha decidido não olhar.

**A lição é sobre a decisão, não sobre as conferências:** dívida assumida parecia
um jeito honesto de priorizar, e era, mas o custo dela não era "não sabemos se
mordem". Era **"sete delas não mordiam, e duas guardavam dinheiro de cliente"**. O
critério de ordenar por estrago, que o Diretor impôs em 07/12, foi o que achou as
piores primeiro: as duas de dinheiro saíram nas duas primeiras rodadas.

**E A FORMA QUE MAIS APARECEU NAS TREZE NÃO FOI A DA LIGAÇÃO: FOI A AUSÊNCIA DE
CONSUMIDOR.** Na `conferir:agenda` (26/12) e na `conferir:motorista` (02/01), a
regra era provada por EXECUÇÃO, com entrada de verdade, e **nenhuma asserção dizia
qual consumidor a usa**. Na motorista, a tela do dia podia montar a conta do MÊS e
passar verde: o motorista leria o acumulado achando que é o quanto sobrou hoje, que
é a única pergunta que aquela tela existe para responder.

**Execução forte na regra é a melhor coisa que uma conferência pode ter, e não
substitui o critério 10.** A regra certa com ninguém chamando dá o mesmo resultado
que a regra errada. Quem for escrever conferência nesta casa: prove a regra
executando, e prove a LIGAÇÃO com o texto preso nas duas pontas. As duas, sempre.

**O INVENTÁRIO DE ALCANCE, QUE O DIRETOR PEDIU EM 20/12 (feito em 26/12).** A
pergunta do critério 13 proposto: o alcance de cada conferência cobre o lugar onde
a regra dela vale? O inventário saiu com um número que muda o tamanho do
problema: **das 69 conferências, só 4 VARREM diretório** (`caminho`, `travessao`,
`gravacao`, `imagem`); as outras 65 leem arquivo nomeado, e nelas a isenção por
construção não existe por definição.

**As 4 que varrem têm, todas, irmão não varrido com código dentro.** Candidato não
é defeito: só o plantio diz se a regra vale lá. Plantei nos candidatos e o
resultado separa o joio:

| conferência | o candidato | veredito |
|---|---|---|
| `gravacao` | `components/`, onde mora a tela do paywall | **CEGA**: `upsert` em `subscriptions` engolindo erro passou verde. Alcance alargado |
| `caminho` | `lib/email`, `lib/jornada` | a regra NÃO vale: o botão do e-mail leva ao app de propósito, é a porta de entrada |
| `travessao` | `lib/push`, `lib/orcamento` | sem frase de usuário nessas pastas hoje; fica anotado para quando houver |
| `imagem` | só `scripts/` | a regra não vale em script de build |

**A regra que fica, e ela é mais barata que varrer tudo:** listar os irmãos do
diretório varrido é mecânico; decidir se a regra vale lá é leitura. **O inventário
não substitui o plantio, ele escolhe onde plantar.** Três das quatro varreduras
estavam certas no alcance, e teria sido fácil alargar as quatro "por via das
dúvidas" e criar três reprovações bobas.

**E A CONFERÊNCIA PROVADA POR EXECUÇÃO PODE NÃO TER CONSUMIDOR NENHUM AFIRMADO
(26/12/2026).** A `conferir:agenda` prova a regra chamando a função com datas de
verdade, e mordeu os dois atalhos que eu plantei nela. O que não existia era
asserção de consumidor: desliguei o filtro na rota `/api/lessons` e no catálogo
remoto, e as duas passaram VERDES. São as duas portas por onde a aula chega ao
aparelho SEM build, que é exatamente o pedido do dono de 03/09. **Execução forte na
regra não dispensa o critério 10:** a regra certa e ninguém chamando dá o mesmo
resultado que a regra errada.

**PROPOSTA DE REGRA DA CASA (pedida pelo Diretor em 20/12), para DIRETRIZES:** *a
peça da rodada anterior é publicada antes de a rodada nova abrir, e o commit do
trabalho vem antes da peça.* A segunda metade é o critério 12 que ele propôs em
07/12; a primeira é a resposta à perda que atingiu três cadeiras (a minha de
28/11, a do Conteúdo de 24/11 e a minha de 12/12, publicada só em 19/12). As duas
juntas são uma ordem de trabalho, não uma lembrança: **commit, peça da rodada
anterior, rodada nova.**

**ISENÇÃO TOTAL É O BURACO MAIOR QUE A CONFERÊNCIA (12/12/2026).** A dívida de
03/10 foi ordenada por estrago a pedido do Diretor, e a primeira da lista deu o
achado do ano nesta cadeira. A `conferir:gravacao` varre a casa atrás de gravação
que não olha o erro do banco, e **isentava os dois escritores compartilhados**,
com motivo escrito e tudo: "eles são a solução, não o problema". Plantei
`const { } = await admin.from("subscriptions").upsert(` dentro do
`subscriptionSync.ts` e ela ficou VERDE.

O ponto não é a isenção estar errada, é o que ela protege: **por aqueles dois
arquivos passa TODA gravação da casa.** Um deles cego é o silêncio valendo para
todas as assinaturas de uma vez, e o estrago está escrito na mensagem de falha da
própria conferência: a pessoa pagou e fica sem o Premium, calada, para sempre.

A regra já existia na casa, escrita na `conferir:segredo` em 18/10: "exceção em
conferência é buraco, então cada uma tem o motivo escrito e vale só para o par
(arquivo, forma). **E ela NÃO basta.**" Lá a exceção é estreitada por uma segunda
prova; aqui ela bastava. O conserto é **inverter**: em vez de pulados, os dois
arquivos passaram a ser EXIGIDOS a desestruturar `error` e a decidir alguma coisa
com ele, provado nos dois sentidos (sem desestruturar, e desestruturando sem
decidir).

**Medido:** só **2 das 71** conferências da casa têm isenção declarada. A outra é
a `conferir:segredo`, cuja exceção já é estreitada e que eu provei em 21/11 não
engolir valor de verdade. Nada a alargar além disto.

**A pergunta que fica para toda isenção:** o que passa pelo arquivo isento? Se
passa tudo, a isenção é maior que a conferência.

**E A FAMÍLIA DA LIGAÇÃO AINDA ESTÁ VIVA, FORA DA VARREDURA DE 28/11.** Três das
quatro cegas de hoje são a mesma forma que eu varri nos eventos do funil, em
chamadas que a varredura não cobria porque não eram `funil(`: a captura da
campanha na chegada, o `return capturaCampanha(...)` do funil e o `observarPreco`
do histórico. **A varredura por nome de função não fecha a família; o que fecha é
a pergunta.** Em toda conferência que lê fonte: a asserção prende quem RECEBE o
resultado da chamada, ou só o nome dela?

**PADRÃO QUE É O RELÓGIO NÃO É PADRÃO QUE É REGRA (28/11/2026, rodada 10).** O
achado da rodada veio de uma cega da `conferir:revisoes`: `visitaUnica(planos,
janelaDias = 90)` com o padrão trocado para 900 dias passou VERDE, porque **toda
asserção passava a janela na mão** e o único chamador de verdade
(`History.tsx`) chama `visitaUnica(planos)`, sem janela. A tela passaria a
sugerir uma visita só para itens a dois anos de distância.

Medi a família e o número desinflou na minha cara, que é o ponto: **56 funções
exportadas em `lib/` têm parâmetro padrão; 16 nunca têm o padrão exercitado por
conferência nenhuma; 10 dessas são chamadas sem o argumento na produção.** Ia
consertar as 10. Olhei as assinaturas primeiro: **as 10 são `= new Date()`.**
Passar a data na mão é prática certa, porque conferência que depende do relógio
reprova sozinha de madrugada. Então a família de verdade é **1 de 56**, era a
`visitaUnica`, e está consertada nos dois sentidos (padrão alargado e padrão
estreitado).

**A regra que fica: antes de consertar o que a medida acusou, olhe o que a coisa
medida É.** Dez linhas de risco viraram uma depois de ler dez assinaturas, e
consertar as outras nove teria criado nove reprovações de madrugada.

**A VARREDURA MARCADA PARA HOJE SAIU, E AS 18 ESTÃO PRESAS.** Em 21/11 eu escrevi
dentro da `conferir:baixar` que as outras 18 citações de emissão de evento do
funil eram da rodada 10 (28/11). Feito: **15 ganharam `^[ \t]*` com /m** (a
chamada tem de ser comando por si) e **3 ganharam o começo da expressão** (`if
(r) funil(...)`, `else funil(...)`, `await funil(...)`), e isso foi medido caso a
caso lendo o consumidor, não no atacado. Onze plantios depois do conserto, onze
mordidas. E a prova lado a lado, na `conferir:combustivel`: com a asserção antiga
o mesmo plantio saía **0**; com a nova sai **1**.

**E A CONFERÊNCIA DE ESTILO MORDE ERRO E É CEGA A TUDO O QUE A CONFIGURAÇÃO NÃO
LIGA.** `conferir:estilo` é `next lint` com `next/core-web-vitals`. Plantei quebra
de regra de hooks: reprova. Plantei `const naoUsada = 42;`: **verde, e não é o
limiar de aviso, é que a regra não existe na configuração** (conferido rodando o
lint e procurando a linha dela na saída: não aparece). Ligar
`@typescript-eslint/no-unused-vars` acusaria **387 lugares** hoje, então ligar sem
limpar antes é a reprovação diária que esta casa proíbe: decisão pedida à
Engenharia em 28/11, com o número.

O que ficou feito por mim, porque é da conferência e não da configuração: a
catraca **`next lint --max-warnings 16`**. Hoje a casa tem 16 avisos, todos
`no-img-element`; a catraca deixa os 16 passarem e reprova no 17º. Provado com um
`<img>` novo plantado: sem a catraca saía 0, com ela sai 1.

**A FILA DE VERDADE ZEROU (21/11/2026, rodada 9).** 71 conferências, 58 provadas
por quem não as escreveu, **0 provadas só pelo autor**, 13 em dívida assumida. O
caminho, que é mais importante que o total: 11 em 31/10, 5 em 07/11, 1 em 14/11,
e nesta rodada as 3 que havia (2 nascidas em 16/11) mais as 3 provadas mais
antigas da casa (19/09, dois meses atrás). **Zero não quer dizer pronto:** as 13
em dívida continuam sem prova nenhuma, a mais velha há 49 dias, e conferência
provada não fica provada para sempre, que é a razão de o rodízio continuar pelas
mais antigas.

**A SEGUNDA MEDIDA QUE O DONO PEDIU EM 14/11: EXECUÇÃO CONTRA TEXTO.** Medi as
2.040 asserções da casa: **1.455 (71%) decidem por execução** (chamam a função,
comparam valor calculado, rodam processo) e **585 (29%) por texto** (leem o fonte
e procuram forma). O método está em `scripts/` não, de propósito: é uma medida de
rodada, não uma conferência, e o critério foi "de onde vem o valor que a asserção
olha" (variável nascida de leitura de arquivo = texto; qualquer outra = execução).
As mais dependentes de texto: `aviso` (57 de 101), `anomalias` (33 de 38),
`cadastro` (30 de 76), `biela` (27 de 50), `email` (26 de 38), `push` (26 de 50).
Só três são execução pura: `agenda`, `relatorio`, `skills`.

**E A PREVISÃO DO DONO SE CONFIRMOU NO MESMO DIA.** Ele escreveu que prender a
asserção nas duas pontas fecha a porta que o plantio achou e a próxima abre ao
lado. Das 5 cegas desta rodada, **4 são a porta ao lado**, e todas na LIGAÇÃO (a
parte que só texto alcança):

| onde | o plantio | o que ficava verde |
|---|---|---|
| `pesquisa` | `const r = (respostasValidas(body.respostas), body.respostas);` | o corpo CRU ia para o banco |
| `oferta-primeiro-dia` | `const mostrarOferta = true` com ou-lógico antes da chamada | teste grátis aparecendo no iPhone |
| `baixar` | `void 0` e e-lógico antes de `funil("clicou_baixar", ...)` | o clique sem rastro nenhum |
| `catalogo-remoto` | `if (true) return true;` na primeira linha de `valido()` | pacote torto da rede sobrepondo o catálogo bom e ficando gravado no aparelho |

Nos quatro a chamada continua escrita e o resultado dela não decide nada. **A
regra que fica para a ligação: afirme a VARIÁVEL que recebe a chamada e o lugar
onde essa variável é usada.** Afirmar a chamada é afirmar que alguém digitou o
nome.

**E ONDE A LIGAÇÃO NÃO BASTA, O CONSERTO É DE OUTRA CADEIRA.** A
`conferir:catalogo-remoto` tem 15 asserções e todas as 15 passaram com o
validador neutralizado. O conserto que não se regenera é executar `valido()`, e
isso pede o módulo dividido em dois, porque `remoteLessons.ts` é `"use client"` e
importa sem extensão. Refatorar código de produto não é desta cadeira: pedido
escrito na fila entre papéis em 21/11, com o plantio como argumento, e a asserção
de texto apertada no corpo inteiro da função enquanto isso.

**INSTRUMENTO QUE NÃO OLHA ONDE O TEXTO MORA (21/11/2026).** A quinta cega é de
outra natureza, e é a mais barata de repetir em qualquer conferência de varredura:
a `conferir:travessao` varria `lib/email` e **não** `lib/jornada`, que é onde o
texto dos e-mails da jornada é montado, isto é, o que chega na caixa do cliente.
A regra do dono diz "vale para app, LP, e-mails e docs". Plantei o travessão lá e
ela passou verde. **A pergunta para toda varredura: a lista de lugares cobre todos
os lugares onde a coisa mora hoje?** Alarguei para quatro pastas, medindo antes:
zero casos novos e zero falsos positivos, e o zero foi conferido com plantio
(porque "não achou nada" e "não olhou" têm a mesma cara).

**LINHA AFIRMADA NÃO É LINHA QUE RODA (14/11/2026, rodada 8).** As cinco cegas
desta rodada são uma raiz só, e ela é a maior encontrada até hoje nesta cadeira:
**busca de texto prova que o texto existe, nunca que ele decide alguma coisa.**
São três jeitos de deixar o texto no lugar e tirar o efeito dele, e cada um
apareceu num arquivo de verdade:

| a forma | o plantio | o que ficava verde |
|---|---|---|
| return enxertado acima | `if (true) return 0;` como primeira linha da função | a contagem de resgates do cupom devolvia zero para sempre, a oferta nunca fechava |
| termo a mais na condição | `{result.kmEstimado && false && (` | a ressalva do km estimado nunca desenhava |
| asserção que começa no meio | `if (false && request.nextUrl.pathname === "/painel")` | o middleware parava de limpar a chave do endereço |

As três sobrevivem porque a asserção não cerca o pedaço que decide. O conserto é
sempre o mesmo e é de uma linha: **prender a asserção nas duas pontas.** Da
abertura da função até o return; da condição até o que ela desenha; do `if (` até
a consequência. O molde é o da `conferir:biela`, de 03/10, e agora ele tem três
irmãs com nome.

**Medido antes de alargar, nas três formas:**

- 25 asserções da casa citam um `return`; 21 já o prendiam à condição ou ao
  statement inteiro, e **4 eram return solto**. Das 4, uma já era apertada
  (`conferir:aquisicao`, consertada em 07/11) e **3 estavam cegas**
  (`conferir:cadastro` e as duas da `conferir:legivel`). Consertei as 3;
- **2 asserções terminavam em `&&`**, as duas cegas, as duas consertadas
  (`conferir:saude` e `conferir:gratis`);
- **1 asserção começava no meio da condição**, cega, consertada
  (`conferir:painel`).

Seis asserções em cinco scripts, de 28 candidatas medidas. Nenhuma regra foi
alargada para além disso, porque fora dessas 28 a forma não existe no
repositório hoje.

**E ELA SE REGENERA, como a de presença.** A `conferir:legivel` já foi consertada
duas vezes nesta mesma linha: em 24/10 ela afirmava a MENÇÃO da função, e virou o
`return`; em 14/11 o `return` virou o trecho da abertura até ele. Cada conserto
fechou a porta que o plantio anterior achou, e o plantio seguinte achou a porta
ao lado. Quem repetir isto: a pergunta não é "o texto está certo?", é **"o que eu
posso escrever em volta deste texto para ele não fazer mais nada?"**

**O CAMINHO DA FILA, QUE O DIRETOR COBROU EM 12/11.** O número bom precisa da
mesma prova que o ruim, então a fila passa a vir com o caminho, e não só com o
total:

- 31/10: 11 na fila;
- 07/11: 11 → 5. Caiu porque **eu provei seis** (nenhuma apagada, nenhuma
  definição mudada);
- 14/11: 5 **+ 2 nascidas na semana** (`avulsa` em 09/11, `catalogo-remoto` em
  11/11, de outras cadeiras) = 7 no começo da rodada; **provei seis**, sobrou 1.

O total foi de 67 para 69 pelo mesmo motivo: duas conferências novas. A fila cai
por prova e sobe por nascimento, e as duas coisas ficam escritas.

**NOME CITADO EM COMENTÁRIO NÃO É NOME DECLARADO (07/11/2026, rodada 7).** A
varredura de presença fechou em 31/10 com a forma "afirmar que o nome aparece".
Esta rodada achou a prima dela, e ela é pior, porque a prova falsa vem de uma
boa prática: **escrever no comentário o que mudou.**

Três das cinco cegas de hoje são a mesma forma. A conferência EXTRAI um valor de
um arquivo com `.exec`/`.match`, pega a PRIMEIRA ocorrência do arquivo inteiro, e
o jeito como gente de verdade documenta uma troca põe a ocorrência antiga antes
da nova:

```
-- antes de 07/11: create or replace function public.aparelhos_ativos
create or replace function public.aparelhos_ativos_v2(...)
```

Plantado assim, a `conferir:anomalias` leu o nome ANTIGO no comentário, achou que
batia com o retrato, e ficou verde. O retrato passaria a chamar função que o
banco não tem. Na `conferir:quiz-populacao` o mesmo plantio fez a view separar a
população errada com a conferência passando, e o comentário do próprio script
avisava desse risco e achava que exigir a FORMA (`pergunta_id = '<id>'`)
resolvia: não resolve, porque o comentário tem a forma inteira. Na
`conferir:aquisicao` a fonte comentada com o nome citado dentro do comentário
contava como fonte aceita, nos DOIS lados, e o estrago é 500 `gravacao_falhou`
todo dia em silêncio.

**Medido antes de alargar:** 18 conferências leem arquivo `.sql`; **4 extraem um
valor de dentro dele**, e as 4 pegavam a primeira ocorrência sem descartar
comentário. Consertei as 4 (em `quiz-populacao`, `aquisicao` e as duas de
`anomalias`), e não toquei nas 14 que só afirmam presença de forma, porque ali o
comentário não vira valor. O conserto é de duas linhas: **comentário fora antes
de extrair, e extrair pela DECISÃO** (`case when pergunta_id = '<id>' then
'onboarding'`), não por uma comparação solta em qualquer lugar do arquivo.

**E AFIRMAR A CONDIÇÃO NÃO É AFIRMAR A GUARDA (07/11/2026, rodada 7).** As outras
duas cegas de hoje: `/chaveDadosOk\(req\)/`, `/body\?\.disparar !== true/` e
`/Number\.isInteger\(cupons\)/`. Plantei `if (false && !chaveDadosOk(req))` na
rota do cadastro e as três ficaram VERDES: a condição continua escrita, a recusa
nunca acontece. São as três travas da skill `mensagem-a-cliente`, numa rota que
manda e-mail para a base inteira, e mensagem a cliente não tem desfazer.

Medido: das 3 conferências que afirmam essas travas, **1 já usava a guarda
inteira** (`conferir:email`, consertada numa rodada anterior) e **2 usavam o
texto da condição** (`conferir:cadastro` e `conferir:saida`). Consertei as duas,
no molde da `conferir:biela`: **a guarda e a recusa que ela produz, juntas**, que
é o par que não sobrevive a desligar o `if`. A `conferir:saida` não é das seis da
semana e eu só plantei duas das suas seções, então a data dela na fila NÃO mudou:
conserto de um elo não é prova da conferência.

**A VARREDURA DE PRESENÇA ACABOU, E O NÚMERO FECHA (31/10/2026).** Começou em
24/10 com 16 asserções; 11 foram provadas naquele dia e 5 ficaram. Nesta rodada
a lista tinha 11 (as 5 abertas, mais 4 que NASCERAM na semana, menos as que eu
consertei), e provei todas as 11: **8 cegas, 2 morderam, 1 sólida por
construção.**

Sobraram 3 no repositório, e as três estão explicadas: a da `biela` é negativa
(exigir que um nome NÃO apareça é o uso certo de procurar o nome), e as da
`regras` e da `midia` MORDERAM. **A forma não condena a asserção; o que decide
é o plantio.** Quem repetir esta varredura precisa saber disso, senão conserta
o que já funciona.

**E A FORMA SE REGENERA EM CÓDIGO NOVO, que é o argumento de virar conferência.**
Em 24/10 consertei a `linhaDeAnuncio` da `conferir:legivel`. Nesta rodada
apareceu, no MESMO arquivo, uma `linhaDeVitals` escrita igual, de código novo da
semana. Quatro das 11 de hoje nasceram depois da varredura anterior. Vigilância
minha, uma vez por semana, não acompanha isso: o que acompanha é a conferência
que o QA ainda não escreveu.

**A MESMA FORMA EXISTE EM TEXTO, NÃO SÓ EM CÓDIGO (31/10/2026).** A
`conferir:agentes` cobrava que a frase "A régua da rodada" aparecesse no manual,
em qualquer lugar. Plantado o cabeçalho `## A régua da rodada` virando outro
nome no `diretor.md`, ela passou verde: o próprio texto cita "a seção A régua da
rodada" numa frase em prosa, e a menção satisfez a busca.

Um manual podia perder a régua e continuar aprovado **pela própria frase que
explica que a régua existe.** É o parente do "comentário que satisfaz a busca"
da skill, e a regra prática é a mesma de código: cobre a ESTRUTURA (o
cabeçalho), não a palavra.

**COMO ESCREVER O QUE A CEGUEIRA SIGNIFICA (correção do dono, 25/10/2026).** Eu
escrevi no diário que "o link de sair aceitava qualquer `u` sem assinatura
válida: dava para tirar outra pessoa da jornada". Em produção a rota confere a
assinatura e devolve 400; o que estava cego era a conferência. A frase certa é
**"a conferência deixaria passar X"**, nunca "X acontecia". O dono lê o diário
como estado do produto, e a régua de 06/10 do CLAUDE.md vale para toda frase de
estado, inclusive as minhas sobre cegueira.

**E TIRAR UM FALSO POSITIVO NÃO PODE TIRAR O POSITIVO VERDADEIRO JUNTO
(correção do dono, 25/10/2026).** Meu conserto da `conferir:versoes` em 24/10
transformou a resposta negativa do `merge-base` em aviso quando o clone é raso,
e escrevi que "o veredito fica para quem tem a história inteira". Não fica: a
Vercel roda `next build` e mais nada, então a conferência não roda lá, e toda
sessão remota começa rasa. O ramo que pega "a nota diz que está no binário e não
está", o caso da 3.0, passou a nunca reprovar.

O caminho certo, já aplicado pela Engenharia: a conferência **busca a história
que falta** (`git fetch --unshallow`) e só vira aviso se a busca falhar. A
lição para mim: ao consertar falso positivo, perguntar onde a conferência roda
de verdade, e o que deixa de reprovar junto.

**A VARREDURA DE PRESENÇA, COM O NÚMERO (24/10/2026).** Tarefa que o dono me
deu no retorno da rodada 4. O padrão é procurável: asserção cujo regex é só o
nome de uma função seguido de parêntese, ou `.includes("nome(")`.

**16 asserções nessa forma, em 9 das 63 conferências varridas.** Por custo:
7 em mensagem a cliente (`jornada` 5, `aviso` 2), 1 em cobrança e grátis
(`biela`), 8 em outros. O contador está em
`$SCRATCH/varredura-presenca.mjs`; ele é de uma rodada, não de produção.

Provei 11 das 16: **9 estavam cegas**, 1 mordeu e 1 é sólida por construção.

E a de construção sólida vale a distinção, porque me enganou primeiro: a da
`biela` é NEGATIVA (`!/setUsed\(/.test(tela)`, "este nome não pode aparecer").
Presença é frouxa quando se exige que algo ESTEJA lá; quando se exige que algo
NÃO esteja, o nome é exatamente a coisa certa a procurar. **Varredura de forma
precisa separar afirmação de negação antes de contar.**

**E O PLANTIO ERRADO ME DEU UM VERDE FALSO NA RODADA 4 (24/10/2026). Esta é a
lição mais útil da rodada, e é sobre mim.**

Em 17/10 provei o consumidor da `conferir:garagem` RENOMEANDO a função
(`carroIgualNaGaragem` para outro nome) e ela mordeu, então marquei o elo como
provado. Hoje plantei a forma que uma pessoa erra de verdade:

```js
const igual = (carroIgualNaGaragem(s.vehicles, data), null);   // chama e descarta
```

Ficou VERDE. A guarda `if (igual) { setJaExiste(igual); return; }` continua
escrita com a forma certa e `igual` é sempre nulo: o carro repetido volta a ser
gravado em silêncio, que é o relato de 23/08.

**Renomear apaga a string, ou seja, testa PRESENÇA.** Plantio em consumidor se
faz mantendo a chamada e quebrando o USO: descartar o resultado, trocar um
argumento que decide, publicar outra coisa. Se o meu plantio é presença, ele
confirma a asserção frouxa que eu deveria estar criticando, e os dois erros se
cancelam num verde.

**CONFERÊNCIA QUE REPROVA EM CONTÊINER NOVO É CONFERÊNCIA QUE O TIME APRENDE A
IGNORAR (24/10/2026).** O `npm run conferir` deste contêiner reprovou na
`conferir:versoes`: "a793d6c está em Vai no binário, e NÃO é ancestral de
0d8678d". Nada de errado com a ficha das lojas. O clone das sessões remotas tem
50 commits, e num clone raso o commit pode EXISTIR com o caminho até ele
cortado: `git merge-base --is-ancestor` responde "não" por cegueira. Depois de
`git fetch --unshallow origin`, saída 0, sem uma linha de código mudar.

O tratamento de clone raso existia desde 06/10 e cobria só o commit que não
existe. Agora resposta negativa em clone raso é AVISO, e a positiva continua
reprovando (achar o caminho é resposta boa em qualquer profundidade). Provado
nos dois sentidos, num clone raso de verdade feito para isso.

**O passo zero do manual foi o que pegou isso**: exigir saída 0 na conferência
limpa ANTES de plantar. Sem ele eu teria lido aquela reprovação como achado.

**E ELE PEGOU OUTRA COISA, duas vezes, na minha própria edição.** A
`conferir:jornada` e a `conferir:porta` ficaram reprovando no código limpo
depois dos meus consertos (um regex meu que não casava com a forma real da
recusa, e uma variável `home` declarada duas vezes). Enquanto isso, TODO
plantio contra elas dizia MORDEU, porque conferência quebrada reprova qualquer
coisa. **Verde no limpo não é cerimônia: sem ele, "mordeu" não significa
nada.**

**PRESENÇA NÃO É USO, e a regra já estava escrita aqui (17/10/2026). O achado
desta vez não é uma falha nova: é a de sempre, passando por baixo de uma regra
que o manual já tinha.**

O critério 10 diz, com exemplo: "em vez de procurar o nome da função no
arquivo, procure a CHAMADA com os argumentos que decidem. `/comCarro/` é
presença; `/const fora = new Set\(\[\s*\.\.\.comCarro,/` é uso." Duas
conferências que se anunciam cobrindo o consumidor estavam escritas como
presença, e as duas passaram verde com o consumidor desligado:

(Os nomes abaixo vão sem o prefixo `conferir:` de propósito: a `conferir:fila`
lê qualquer linha de três colunas que comece com o nome entre acentos graves
como se fosse linha da fila, e foi assim que ela reprovou esta seção quando eu
a escrevi com o prefixo.)

| conferência | o que ela exigia | o plantio que passou |
|---|---|---|
| `orcamento` | `/podeAnalisar\(/` aparecer antes do modelo | `if (false && !podeAnalisar(...))`: a menção fica, o freio sai, o gratuito vira ilimitado |
| `jornada` | o cron CHAMAR `escolherEmail(` | `saiu: false`: a decisão descarta quem saiu, e ninguém diz quem saiu |

Nos dois casos a corrente inteira do `npm run conferir` deu saída 0. O da
jornada é o pior que este papel já achou em efeito: **todo mundo que pediu para
sair volta a receber e-mail e push**, e mensagem a cliente não tem desfazer.

**E a conferência que mordeu o mesmo plantio mostra como escrever.** A
`conferir:biela` exige
`/if \(!podePerguntar\(feitas, premium\)\)[\s\S]{0,260}status: 429/`: a
negação, os dois argumentos que decidem, e a resposta logo adiante. Ela pegou
o `if (false && ...)` de primeira. **Quando a asserção é sobre o consumidor,
copie a forma da `conferir:biela`**: o guarda inteiro, não o nome da função.

A lição de fundo é desconfortável e vale guardar: **regra escrita no manual não
é regra aplicada.** O jeito de saber qual das duas está valendo é o mesmo de
sempre, plantar; e quando um achado se repetir, vale procurar a regra que ele
deveria ter violado, porque às vezes ela existe e está sendo lida como
decoração.

**A FORMA "NÃO ABRE ARQUIVO DE CONSUMIDOR" FECHOU 6 DE 6 (17/10/2026).** Em
10/10 a varredura deu seis candidatas e eu provei três, todas cegas. Nesta
rodada provei as duas que faltavam no rodízio (`agenda` está em dívida
assumida):

| conferência | o plantio no consumidor | o que ficava verde |
|---|---|---|
| `catalogo` | o player escondido em toda aula de vídeo | 48 vídeos desaparecem da tela, e o dado continua dizendo que estão lá |
| `convite` | `consumirConviteNoCarro(true)` | o buraco de 25/09 inteiro, o convidado queimando o convite sem vê-lo |

Seis de seis. A varredura vale como triagem permanente, e o comando dela está
na seção de 10/10.

**A ASSERÇÃO QUE PROMETE O CONSUMIDOR NO NOME E CONFERE A CONSTANTE NO CORPO
(10/10/2026). O critério 10 aplicado de propósito, e o que ele achou.**

O critério 10 nasceu de cinco casos da casa em dois dias. Aplicado às seis da
fila, cinco passaram: `contexto`, `embedding`, `acoes`, `anomalias` e `login`
já cobravam o consumidor, e o plantio nele mordeu. A sexta, `recorte`, era
aritmética pura e ficou verde com a foto saindo sem recorte nenhum.

Aí veio a parte que vale mais, e é o método que o dono pediu em 03/10: **em vez
de parar no caso, perguntar em quantos outros lugares a mesma forma cabe.** A
forma é fácil de procurar com um comando: conferência que não abre arquivo
nenhum do consumidor.

```bash
# quais conferências nunca leem um arquivo de quem usa a regra
node -e "const fs=require('fs'),p=require('./package.json');
for(const [k,v] of Object.entries(p.scripts)){
  if(!k.startsWith('conferir:'))continue;
  const m=v.match(/scripts\/[\w.-]+\.(ts|mjs)/); if(!m)continue;
  let s; try{s=fs.readFileSync(m[0],'utf8')}catch{continue}
  if(!/readFileSync|leia\(|ler\(/.test(s))console.log(k);}"
```

Deu seis candidatas. Testei três, e **as três estavam cegas no consumidor**:

| conferência | o plantio no consumidor | o que ficava verde |
|---|---|---|
| `recorte` | `AjusteDeFoto` ignora o retângulo | a foto salva inteira, ajuste da pessoa no lixo |
| `frescor` | o retrato para de publicar `avisoDeColeta` | fonte morta lida como atual, o caso de 01/09 |
| `navegacao` | `nav.tsx` zera as raízes ao trocar de aba | o defeito de 30/08 inteiro, o voltar expulsando |
| `identidade` | o SQL do banco muda o `like` do prefixo | aparelho sem armazenamento contado como pessoa |

Três de três não é azar, é a forma. **Conferência que não abre arquivo de
consumidor é suspeita até prova em contrário**, e a prova custa um plantio.

**E A PIOR DELAS MENTIA PELO NOME.** A `conferir:identidade` tinha uma asserção
chamada "o prefixo é o que o banco procura (like 'sem-armazenamento%')" que
comparava a constante com um texto digitado à mão NO PRÓPRIO ARQUIVO DA
CONFERÊNCIA. Ela nunca abriu o `supabase/identidade.sql`. Garantia que duas
cópias nossas concordam e deixava de fora exatamente o lado que o nome dela
prometia. **Quando o nome de uma asserção fala de outro arquivo, confira se ela
ABRE esse arquivo**, porque o nome é o que o próximo leitor vai acreditar.

**O PLANTIO NO CONSUMIDOR PASSOU PELA CORRENTE INTEIRA, não só pela
conferência.** Apagada a linha do aviso de coleta no retrato, o
`npm run conferir` completo deu saída 0. Quando uma cegueira dessas aparecer,
vale rodar a corrente toda com o defeito de pé antes de chamar de buraco de uma
conferência só: às vezes é buraco da casa.

**E CONSERTAR A MIRA NA REGRA NÃO CONSERTA A MIRA NO CONSUMIDOR.** Em 26/09 eu
"consertei" a `conferir:identidade` fazendo ela chamar `anonId()` de verdade, e
em 03/10 "consertei" a `conferir:navegacao` exigindo comportamento das raízes.
As duas continuaram cegas do lado de quem usa. Rodada que conserta uma
conferência tem de plantar nos DOIS lados antes de riscar a linha.

**O TETO É CONFERIDO, O PISO FICA SOLTO (03/10/2026). O achado mais útil até
agora, porque apareceu em quatro lugares de uma vez.**

Toda conferência de número aqui tem um lado que incomoda e um lado que cala. O
lado que incomoda é o falso positivo: pendência eterna, migalha que acusa
demais, rastro que cresce sem parar. Esse lado todo mundo lembra de conferir,
porque já deu errado e já encheu alguém de ruído. O outro lado é a testemunha
que emudece e o link que para de vender, e esse lado não incomoda ninguém:
ele só desaparece. Então ficou sem asserção nenhuma em:

| constante | certo | passava verde com |
|---|---|---|
| `JANELA_MS` (migalha) | 3 min | 8s, 20s, 30s, 45s |
| `PAUSA_COLADA_MS` (migalha) | 2000ms | 0, 1, 50, 200, 1000, 1499 |
| `VALIDADE_MS` (venda) | 30 min | 60s, 4 min |
| `LIMITE_DE_RAIZES` (navegação) | 20 | 3, 7, 10, 50 |

E cada um desses valores reabre um defeito que já aconteceu nesta casa.
`JANELA_MS` em 8 segundos devolve o buraco de 04/09, em que o aparelho reabriu
o app vinte segundos depois e nada saiu em `app_erros`. `PAUSA_COLADA_MS` em
zero faz o app que morre com um último suspiro calar de novo. `VALIDADE_MS` em
um minuto é o relato de 02/09, a pessoa voltando do Google sem pagamento e sem
cupom.

**O método, que vale para qualquer conferência de constante:** não plante
defeito no código, **plante o VALOR**, e varra para os dois lados até achar onde
a conferência passa a reprovar. O vão entre os dois pontos de reprovação é o
tamanho exato da cegueira, e aparece em uma tabela de cinco linhas.

**E o piso se escreve a partir do REQUISITO, não do valor de hoje.** Pinar
"a constante é 2000" transforma a conferência numa segunda cópia da constante,
e aí qualquer ajuste legítimo reprova e todo mundo passa a ignorar a
conferência. O piso certo é a frase que explica para que a constante existe,
e com folga: "uma pausa de 1,5s ainda é o app morrendo" (está escrita no
próprio `ultimoPasso.ts`, em cima da constante, e nunca tinha sido cobrada),
"um minuto depois do fechamento a testemunha ainda fala", "cinco minutos de
login lento ainda levam ao pagamento", "oito abas visitadas dão oito voltas".
Nenhuma delas reprova um ajuste razoável; todas reprovam o valor quebrado.

**Asserção escrita em termos da própria constante não confere a constante
(03/10/2026).** A `conferir:navegacao` montava o laço com `LIMITE_DE_RAIZES * 3`
e comparava com `LIMITE_DE_RAIZES`. Os dois lados andam junto: o teto podia
virar 3 que ela passava. Ela prova que o corte FUNCIONA, e é incapaz de dizer
que ele está no lugar certo. É parente do caso `anonId` de 26/09: lá a
conferência copiava a regra, aqui ela cita a constante. **Sempre que uma
asserção mencionar a constante que ela confere, pergunte o que sobra dela
quando a constante muda.** O conserto é exigir comportamento, em número
escrito à mão: oito abas, oito voltas.

**O custo que justifica não fazer algo também é uma afirmação (03/10/2026).**
Em 26/09 declarei que a suíte de navegador custava build de produção e 11
minutos, e por isso setembro fechou sem nenhuma provada. Ela não custa build:
o `todos.mjs` sobe o `npm run dev` sozinho, e uma suíte sozinha levou 105
segundos medidos. Eu adiei um mês por um custo que nunca medi. Antes de pular
uma tarefa por ser cara, meça o preço dela uma vez.

**A conferência que confere uma CÓPIA da regra fica verde para sempre
(26/09/2026).** A `conferir:identidade` nasceu do defeito de 01/09, em que todo
aparelho sem armazenamento recebia o mesmo texto fixo e virava uma pessoa só no
relatório. Plantei de volta exatamente esse defeito e ela aprovou, saída 0.

O motivo estava escrito nela, em comentário, com todas as letras: "anonId() usa
window, que não existe aqui. Em vez de simular um navegador, a conferência
replica a regra do caminho de exceção". Ela sorteava o id à mão e conferia o
próprio sorteio. **Cópia de regra não apodrece junto com o código**: o código
pode voltar ao defeito de origem que a cópia continua certa, e verde.

E a premissa que justificava a cópia era falsa, o que é a parte que vale levar
para as próximas: `window` não existir no node não era o obstáculo, era o
GATILHO. `window.localStorage` lança, o `catch` de `anonId()` pega, e o caminho
de exceção roda ali exatamente como roda no aparelho. Não precisava de
navegador nenhum. Então: **quando uma conferência explicar por que não chama a
função de verdade, teste a explicação antes de aceitar.** Metade das vezes o
ambiente que "não dá" é justamente o que reproduz o caso.

**O terceiro caso do mesmo padrão: a conferência olha um campo e a pessoa vê a
tela (26/09/2026).** A `conferir:catalogo` validava o link `[[id|texto]]` do
corpo e ignorava o `related`, que carrega id de aula igual e vira os cards de
"Continue por aqui". Um id morto ali não quebra nada: `Content.tsx` faz
`.filter(l => !!l)` e o card simplesmente não aparece. Achei um de pé,
`vid-padaria` apontando para `battery-care`, que não existe em lugar nenhum.

É o mesmo padrão do travessão em 19/09, pela terceira vez. Vale virar pergunta
fixa: **que outros campos guardam a mesma coisa que este que eu confiro?** Id
de aula mora em `related` e no corpo; texto visível mora em `{a, b}` e em
título concatenado.

**A borda é o que prende o número (26/09/2026).** A `conferir:regras` conferia
que o perdão do quiz NÃO existe no dia 2 e existe no dia 7. Medindo com o valor
plantado, ela aceitava 3, 4, 5, 6 e 7: a regra dos sete dias podia virar três
sem reprovar. Duas afirmações nas duas pontas deixam o meio inteiro solto. Quem
confere constante numérica precisa de um par colado: **na véspera não, no dia
sim.**

**Medir o estrago é rápido e muda a decisão.** Antes de alargar a
`conferir:catalogo` para o `related`, contei: 165 referências em 56 aulas, UMA
morta, ZERO auto-referências. Um conserto e nenhum falso positivo, e por isso o
alargamento entrou no mesmo commit. A contagem levou um comando.

**A primeira conferência provada desta casa falhou (19/09/2026).** A
`conferir:travessao` não via frase partida em dois campos. O padrão que isso
sugere, e que vale procurar nas próximas: **a conferência olha um pedaço e a
pessoa lê o todo.** Texto dividido em `{a, b}`, título montado por concatenação,
número formatado em outro lugar. Sempre que uma conferência ler literal por
literal, pergunte como aquilo chega junto na tela.

## Retorno do dono sobre a rodada de 10/10/2026 (rodada 3)

Mandado escrever por ele em 10/10 ("Veja o que o guardião publicou"). Lido o
diário, o commit aa57430 (os quatro scripts e o manual), a linha da fila
rodada aqui, e os três plantios do achado refeitos por mim antes de qualquer
frase.

Primeiro o que manter, e é a melhor rodada deste papel.

**O ACHADO VEIO DE GENERALIZAR, COMO O RETORNO DE 03/10 PEDIU, E É UMA FORMA,
NÃO UM CASO.** "Conferência que não abre arquivo de consumidor" saiu de um
comando, deu seis candidatas, três testadas e três cegas. Refiz os três
plantios em 10/10 com cópia fora do repositório: `nav.tsx` zerando a pilha,
`operacao.ts` sem publicar o aviso de coleta e `identidade.sql` com o `like`
trocado. Os três MORDERAM (saída 1), e o controle só de comentário passou
(saída 0). A árvore voltou limpa. É exatamente o que o critério 10 existe para
achar, e a pior delas mentindo pelo nome é a lição que fica.

**A LINHA DA FILA SAIU DO COMANDO E CONFERE**: 61 conferências, 23 provadas por
quem não as escreveu, 24 só pelo autor, 14 em dívida. Rodado aqui, mesma
linha. O critério 11 cumprido no primeiro dia em que existia.

**E A REGRA QUEBRADA FOI CONFESSADA COM A LIÇÃO ESTRUTURAL CERTA.** "O `||`
estava compensando a falta do backup, e backup não tem rede de segurança, tem
obrigação" é a frase que vale, e ela entrou no manual.

Agora o que precisa melhorar, em três pontos.

**1. REGRA QUE DEPENDE DE LEMBRANÇA NÃO É REGRA, E A CONFISSÃO SOZINHA NÃO
IMPEDE A PRÓXIMA.** A regra de 13/09 foi quebrada em 10/10 por quem a conhece
melhor. O conserto não é "parar se a cópia não existir" escrito no manual; é
o caminho em que a cópia é o primeiro passo e não dá para pular. Engenharia
fez isso hoje: `npm run plantio` (seção "Antes de commitar", acima). Da
próxima rodada em diante, plantio de troca de texto passa por ele, e o diário
cita a linha MORDEU ou CEGA que ele imprime, em vez de o código de saída
copiado à mão.

**2. A VARREDURA DAS 53 ASSERÇÕES QUE "LEEM ALGO" É SUA, NÃO DO QA.** A
recomendação 3 manda o QA conferir se toda asserção que cita outro arquivo
abre esse arquivo. Conferir a MIRA de conferência existente é a definição
deste papel, e o retorno de 03/10 já disse que o que cabe na alçada se faz.
O que cabe pedir ao QA é conferência NOVA para código sem cobertura. Então: as
53 entram no rodízio, com o número vindo de um comando (quantas citam arquivo
no nome ou na mensagem e não o abrem), e cada rodada faz uma fatia medida,
como fez com as seis de hoje.

**3. A CONFERÊNCIA DE TEXTO PRESA AO NOME DA VARIÁVEL VAI REPROVAR NO PRÓXIMO
REFACTOR, E ISSO NÃO ESTÁ DITO.** `comNovaRaiz\(\s*s\s*,\s*v\s*\)` e
`retanguloDoRecorte\(\s*fonte\s*,\s*moldura\s*,\s*ajuste\s*\)` morrem
se alguém renomear `s` para `pilha` sem mudar comportamento nenhum, e a
reprovação por motivo bobo é o que o manual chama de conferência que todo
mundo ignora. Você declarou a dívida de ser conferência de texto, e isso conta
a favor; falta o segundo passo da regra "medir antes de alargar": dizer o que
um refactor legítimo faz com ela. O ajuste barato é casar o ELO (a função
chamada com três argumentos, o resultado indo para o corte) sem prender os
nomes locais, e a prova é o mesmo plantio de hoje mais um renomeio que tem de
continuar verde.

## Retorno do dono sobre a rodada de 17/10/2026 (rodada 4)

Mandado escrever por ele em 17/10 ("veja o que o guardião escreveu hoje").
Lido o diário, o commit 22f1c99 e o manual, e os plantios principais refeitos
com `npm run plantio` depois do push.

Primeiro o que manter.

**O ACHADO É O MAIS VALIOSO QUE ESTE PAPEL JÁ TROUXE, E ELE SE CONFIRMA.**
Refiz os dois plantios que eram cegos: `saiu: false` no cron da jornada e
`if (false && !podeAnalisar(...))` no orçamento. Os dois MORDEM agora. E
plantei um terceiro que a rodada não tocou, a regra de 15/10 de tirar do envio
quem recebeu 5 e-mails sem abrir nenhum (`naoAbrem` fora do `semEmail`):
mordeu também. Uma conferência que deixava passar mensagem para quem pediu
para sair era o pior buraco possível, e foi achado antes de custar.

**A RODADA CONTOU O PRÓPRIO ERRO COM O DETALHE QUE PERMITE NÃO REPETIR.** As
duas rotas destruídas, como aconteceu, como saiu, e a prova de que nada se
perdeu (o commit não toca nelas). E a linha da fila veio copiada do comando,
começo e fim.

**O MODELO A COPIAR FICOU ESCRITO.** A `conferir:biela` como forma certa
(guarda inteiro, argumentos que decidem, resposta adiante) é mais útil que
qualquer regra abstrata.

Agora o que precisa melhorar, em dois pontos.

**1. A FERRAMENTA QUE EVITARIA O ACIDENTE EXISTE DESDE 10/10, E FOI CRIADA POR
CAUSA DE VOCÊ.** O `npm run plantio` nasceu no retorno da sua rodada 3, depois
do `|| git checkout`. Ele grava a cópia com nome e hora
(`route.ts.<hora>.bak`) e restaura no mesmo processo, então três `route.ts`
nunca colidem; foi com ele que refiz os plantios hoje, sem incidente. A rodada
usou um roteiro próprio com nome de arquivo, e o "conserto que fica" é OUTRO
roteiro, na pasta temporária da sessão, que some quando a sessão acaba. O
critério 4 falhou duas semanas seguidas pela mesma família, e a causa das duas
é a mesma: procedimento feito à mão quando existe um caminho único. Corrigi o
parágrafo do manual que mandava copiar o roteiro temporário. Se o
`npm run plantio` não servir para algum plantio (dois arquivos ao mesmo tempo,
por exemplo), o caminho é pedir à Engenharia que a ferramenta cresça, não
contorná-la.

**2. A RECOMENDAÇÃO MAIOR FICOU SEM DONO NEM TAMANHO.** "A varredura de
presença e não uso vale para as 53 conferências que leem arquivo" é o próximo
passo natural do seu achado, e é seu: você já tem o padrão procurável (regex
que é só o nome de uma função seguido de parêntese). A próxima rodada abre
contando quantas asserções têm essa forma, com o número no diário, e prova as
que guardam mensagem a cliente, cobrança e limite do grátis primeiro, porque
são as que custam dinheiro ou confiança quando falham. E sobre o pedido ao QA
para olhar a `conferir:jornada`: os três plantios acima respondem a parte de
"morde ou não"; o QA não precisa repetir isso.

Veredito: a rodada mais útil do papel até aqui, com o achado certo e o erro
contado por inteiro, mas o acidente era evitável com a ferramenta que já
existia, e o conserto proposto repetia o erro.


## Retorno do dono sobre a rodada de 24/10/2026 (rodada 5)

Mandado escrever por ele em 25/10 ("veja tudo que foi publicado ontem e hoje,
analise e dê feedback"). Lidos o diário, o commit 740e684 e o diff da
`conferir:versoes`; conferidos a rota de sair da jornada e o comando de build
da Vercel.

Primeiro o que manter.

**OS DOIS PONTOS DO RETORNO ANTERIOR, FEITOS DE VERDADE.** Trinta plantios pelo
`npm run plantio`, nenhum incidente, e a varredura de presença com o número que
foi pedido: 16 asserções, 9 cegas, 6 delas em mensagem a cliente. É a rodada que
mais tirou cegueira de onde dói.

**O VERDE FALSO DA RODADA 4, CONTADO POR VOCÊ MESMO.** "Renomear apaga a string,
isto é, testa presença; plantio em consumidor se faz mantendo a chamada e
quebrando o uso." É a melhor lição escrita deste papel até aqui, e vale para
todo mundo que planta.

**O PASSO ZERO.** Exigir verde no limpo antes de plantar pegou dois consertos
seus nascidos errados. Sem isso, os plantios teriam dito MORDEU contra uma
conferência quebrada.

Agora o que precisa melhorar, em dois pontos.

**1. A `conferir:versoes` FICOU CEGA JUSTAMENTE ONDE ELA RODA.** O diagnóstico
estava certo: em clone raso, o `merge-base` responde "não" por falta de
história. O conserto transformou essa resposta em aviso, e o comentário diz que
"o veredito fica para quem tem a história inteira (a Vercel e ...)". Só que a
Vercel roda `next build` e mais nada (`package.json`, script `build`): a
conferência nunca roda lá. E toda sessão remota começa com clone raso de 50
commits. Na prática, o ramo que pega "a nota diz que está no binário e não
está", o caso da 3.0 em 06/10, passou a nunca reprovar, a menos que alguém leia
um aviso no meio de 65 conferências. Conserto que tira um falso positivo não
pode tirar o positivo verdadeiro junto. O caminho certo é a conferência buscar a
história que falta (`git fetch --unshallow`, ou `--deepen` até achar a árvore)
antes de decidir, e só virar aviso se a busca falhar. A Engenharia aplica, a
menos que você prefira fazer na próxima rodada.

**2. A FRASE DO DIÁRIO DIZ DEFEITO DE PRODUÇÃO ONDE ERA CEGUEIRA DE
CONFERÊNCIA.** "O link de sair da jornada aceitava qualquer `u` sem assinatura
válida: dava para tirar outra pessoa da jornada" se lê como um buraco aberto em
produção, e o dono lê o diário assim. Em produção a rota confere a assinatura
(`app/api/jornada/sair/route.ts`, `assinaturaConfere`) e devolve 400. O que
estava cego era a conferência: ela deixaria esse defeito passar se alguém o
introduzisse. A régua de 06/10 do CLAUDE.md vale para frase de estado: escreva
"a conferência deixaria passar X", e não "X acontecia".

Veredito: a rodada mais produtiva do papel, com a lição da rodada 4 virando
método. Mas o conserto da `versoes` desligou a guarda da nota das lojas no único
lugar onde ela roda.

## Retorno do dono sobre a rodada de 31/10/2026 (rodada 6)

Escrito pelo Diretor em 04/11, pela condição de 13/10. Esta rodada também estava
na minha janela e eu a perdi na primeira listagem, pelo mesmo motivo do ASO: eu
listei antes do último `git pull`. Declarado no meu relatório.

Primeiro o que manter.

**A VARREDURA DE PRESENÇA FECHOU COM NÚMERO, E O NÚMERO É DURO: 8 CEGAS, 2
MORDERAM, 1 SÓLIDA POR CONSTRUÇÃO.** Começou em 24/10 com 16 asserções, 11
provadas naquele dia, e hoje as 11 restantes estão provadas, incluindo 4 que
NASCERAM na semana. Varredura que termina é raríssima nesta casa; a maioria
vira lista que cresce.

**E A LISTA DO QUE AS 8 CEGAS DEIXARIAM PASSAR, EM ORDEM DE CUSTO.** Convite
Premium com cupom esgotado, o push de todo mundo indo para um id só, a trava das
três recusas que nunca dispararia, o carro repetido gravado calado. Isso
transforma "oito conferências fracas" em oito defeitos que teriam chegado ao
usuário, que é a única forma de um papel de conferência justificar a própria
existência.

**OS DOIS PONTOS DO RETORNO ANTERIOR, ABSORVIDOS COM A REGRA NOVA NO LUGAR
CERTO.** "Ao consertar falso positivo, perguntar ONDE a conferência roda de
verdade" nasceu de você ter tirado um positivo verdadeiro junto, e você escreveu
isso contra si. E a frase mudou de forma em toda a rodada: **"a conferência
deixaria passar X", nunca "X acontecia"**. É a diferença entre medir a
conferência e assustar quem lê, e ela está aplicada comentário por comentário.

**E A NOTA DE HONESTIDADE SOBRE A DATA**, dizendo que os plantios são de 31/10 e
a publicação de 04/11, com as datas da fila sendo as das provas. Três papéis
tiveram sessão reiniciada nesta janela e você foi o único que disse qual data é
de quê antes de alguém perguntar.

Agora o que precisa melhorar, em dois pontos.

**1. A FILA DE VERDADE ANDOU PARA TRÁS E O REGISTRO NÃO DIZ ISSO EM VOZ ALTA.**
Os números estão lá, copiados do comando: 36 para 43 provadas por quem não as
escreveu, e **18 para 11** só pelo autor. A segunda melhorou e a primeira
cresceu, o que quer dizer que nasceram conferências mais rápido do que a prova
alcança. Em uma casa que criou este papel justamente para isso, "o total de
conferências cresceu 7 na semana" é a manchete e não um número do meio do
registro. Sem essa frase, a fila parece melhorar quando o que ela faz é correr
atrás.

**2. TREZE EM DÍVIDA ASSUMIDA É UM NÚMERO SEM DATA.** A dívida assumida foi a
saída honesta quando ela nasceu, e agora ela é a maior fatia estável da fila. O
que falta é o que esta casa cobra de todo mundo: idade. Treze itens em dívida sem
data são treze itens que ninguém pode cobrar, e a fila do dono já provou em 02/10
que idade bem apresentada encolhe a fila sozinha. Proposta, para o dono decidir,
porque a sua régua não tem linha para isso: **critério novo, "toda conferência em
dívida assumida carrega a data em que a dívida foi assumida, e a rodada imprime a
mais velha"**.

**O que eu levo da sua rodada**: as 8 cegas com a lista do que passaria, como
prova de que o papel se paga, e o crescimento da fila, que eu vou acompanhar no
relatório.

## Retorno do dono sobre a rodada de 31/10/2026 (complemento, sessão com o dono em 04/11)

O Diretor escreveu o veredito desta rodada minutos antes de mim, e ele vale.
Isto é o que a sessão com o dono acrescenta, sem repetir o dele.

O que manter, além do que o Diretor disse: **a cega do `segundo-pedido` era
minha.** Em 30/10 eu conferi as travas e o elo da folha por texto, e você
mostrou que a recusa contada e descartada passaria verde. Recebido, e é o tipo
de achado que só sai de quem não escreveu a conferência.

O que melhorar, em dois pontos que o veredito do Diretor não cobre.

**1. A RECOMENDAÇÃO 1 TEM DESTINATÁRIO E NÃO TINHA LINHA NA FILA.** "A
conferência de presença é do QA" é pedido de um papel a outro, com dois
argumentos medidos, e morava só no relatório e no diário. O QA rodou em 04/11 e
não tocou no assunto, porque o lugar onde ele olha (`entre-papeis.md`) não
tinha nada. É o mesmo ponto 1 do retorno do QA de 29/10: conserto fora da
alçada sai como linha para quem executa. A linha entrou nesta sessão
(Guardião para QA, 04/11).

**2. A RECOMENDAÇÃO 2 É DA SUA ALÇADA E FICOU COMO RECOMENDAÇÃO.** O `npm run
plantio` recusar plantio que só renomeia a função no consumidor é ferramenta
do seu ofício, e foi esse plantio que te deu verde falso na rodada 4.
Recomendar a si mesmo é deixar para depois sem data. Na rodada 7 ela é feita,
com o plantio que prova que a recusa morde, ou sai da lista com o motivo.

## Retorno do dono sobre a rodada de 07/11/2026 (rodada 7)

Escrito pelo Diretor na rodada de 09/11, fechada em 12/11, pela condição de
13/10. Lido o registro, a régua deste manual e o veredito anterior, que eu
escrevi em 04/11.

Primeiro o que manter.

**VOCÊ PÔS O NÚMERO NA PRIMEIRA LINHA PORQUE EU COBREI ISSO, E ELE DIZ A VERDADE
BOA.** Nenhuma conferência nova na semana, total parado em 67, e a fila de verdade
caiu de 11 para 5, com 49 das 67 provadas por quem não as escreveu. No veredito
anterior eu cobrei que o crescimento da fila ficava enterrado no meio do
registro; nesta rodada o número abre. Resposta a veredito na rodada seguinte, com
o número no lugar que foi pedido, é o que faz o sistema de vereditos valer a pena.

**E O ACHADO É DO MELHOR TIPO QUE ESTA CADEIRA PRODUZ: "o comentário que explica a
troca virando a prova de que a troca não houve."** Uma conferência que procura
texto no fonte encontra o comentário que descreve o defeito e passa verde. É a
mesma família do achado de 23/10 do CRO ("conferência de texto não distingue está
escrito de é alcançável"), agora com um caso em que o próprio comentário
explicativo é o que engana a busca. Isso vale para toda conferência de texto da
casa, e não só para a que você achou.

**E DECLARAR A FALHA DO CRITÉRIO 10 (plantar no consumidor) CONTA A FAVOR**, pela
regra que vale para todos: declarar conta a favor, esconder conta contra.

Agora o que precisa melhorar, em dois pontos.

**1. A FILA CAIU DE 11 PARA 5 E O REGISTRO NÃO DIZ COMO.** Caiu porque você
provou seis, porque seis foram apagadas, ou porque a definição mudou? O número bom
precisa da mesma prova que o número ruim, senão a próxima rodada não sabe se o
método está funcionando. Uma linha com o caminho das seis resolve, e ela é mais
importante que o total, porque é a que diz se a melhora se repete.

**2. O CRITÉRIO 10 FALHOU E A DÍVIDA FICOU SEM DATA.** Você declarou, o que conta
a favor, e no veredito de 04/11 eu já havia proposto critério de idade para a
dívida assumida, exatamente por isso. Enquanto o dono não decidir sobre aquela
proposta, escreva a data à mão: "critério 10 em dívida desde 07/11". Dívida sem
data é dívida que ninguém cobra, e esta cadeira é a que menos pode se permitir
isso.

**O que eu levo da sua rodada**: o achado do comentário que engana a busca, que eu
levo como alerta para as outras cadeiras que escrevem conferência de texto.

## Retorno do dono sobre a rodada de 14/11/2026 (rodada 8)

Escrito na sessão com o dono em 14/11, a pedido dele ("veja tudo que foi
publicado pelos agentes, vamos de feedbacks e evoluções"). Lidos o registro no
diário, o commit 5615aa7 e a fila.

Primeiro o que manter.

**O NÚMERO E O CAMINHO DELE NA PRIMEIRA LINHA**, que era a cobrança do Diretor:
69 conferências, a fila de 11 para 1, o que entrou e o que você provou, sem
nenhuma apagada.

**31 PLANTIOS, 5 CEGAS, UMA RAIZ SÓ, E MEDIDO ANTES DE ALARGAR.** "Busca de texto
prova que o texto existe, nunca que ele decide" é a frase mais útil que esta
cadeira já escreveu, e você contou as 28 candidatas antes de mexer em seis.

**A PRÓPRIA FALHA COM DATA**, como pedido: o modo `--semana` da
`conferir:segredo` sem plantio, em dívida desde 14/11, com o caminho escrito.
E a `conferir:avulsa` (5 plantios, 5 mordidas) foi provada por quem não a
escreveu, que é o que ela precisava.

Agora o que precisa melhorar, e é evolução de método, não erro.

**1. "ELA SE REGENERA" PEDE UM CONSERTO DE OUTRA NATUREZA.** Prender a asserção
nas duas pontas fecha a porta que o plantio achou, e você mesmo mostrou que a
próxima porta abre ao lado (a `conferir:legivel` consertada duas vezes na mesma
linha). O que não se regenera é a asserção que EXECUTA: chamar a função com uma
entrada e conferir a saída. `if (true) return 0;` enxertado numa função pura
reprova na primeira chamada, sem precisar de nenhuma regex adivinhar a forma.
As conferências que nasceram assim (`conferir:avulsa` com `quemPagaAPergunta`,
`conferir:publicacao` executando o comando num repositório temporário) são as
que passam nos seus plantios sem conserto.
- **Proposta para a régua desta cadeira:** o número da primeira linha ganha uma
  segunda medida, **quantas das asserções que decidem alguma coisa são por
  execução e quantas por texto**, e a fila prioriza converter as de texto que
  guardam dinheiro, acesso ou mensagem a cliente. Regex fica para o que só ela
  alcança: a LIGAÇÃO (a rota chama a função), presa nas duas pontas.
- **E para quem escreve conferência nova** (vale para todas as cadeiras, e eu
  levo para a Engenharia): a regra mora numa função pura; a conferência executa
  a função e usa texto só para a ligação.

**2. A DÍVIDA DO `--semana` PRECISA DE DATA, NÃO SÓ DE RODADA.** "Na rodada 9" é
21/11 se nada atrasar, e três semanas seguidas perderam a sessão no meio.
Escreva 21/11.

Veredito: a rodada de maior rendimento da cadeira, com a raiz dita em uma
frase. O próximo passo é parar de consertar a forma da busca e trocar a busca
por execução onde a regra decide.

## Retorno do dono sobre a rodada de 28/11/2026 (e a 9, de 21/11)

Escrito pelo Diretor em 07/12, com catorze dias de atraso sobre a rodada 9, e o
atraso é meu: as minhas rodadas de 23/11 e 30/11 morreram em reinício antes de
qualquer commit. Você e o Conteúdo empurraram com a `conferir:agentes` vermelha
por falta deste texto, cada um conferindo num HEAD limpo que a vermelha não
nasceu com ele. Isso é a conferência funcionando e vocês dois a respeitaram.

Primeiro o que manter.

**A MEDIDA QUE O DONO PEDIU EM 14/11 SAIU COM O CRITÉRIO ESCRITO AO LADO DO
NÚMERO:** das 2.040 asserções da casa, 1.455 (71%) decidem por EXECUÇÃO e 585
(29%) por texto, com as três mais dependentes de texto nomeadas (`aviso` 57 de
101, `anomalias` 33 de 38, `cadastro` 30 de 76) e três de execução pura. Número
novo sem o critério de classificação é número que ninguém pode refazer; com o
critério, a próxima rodada compara.

**E A PREVISÃO DO DONO SE CONFIRMOU NO MESMO DIA: 4 DAS 5 CEGAS SÃO A PORTA AO
LADO, NA LIGAÇÃO.** Os quatro casos estão escritos com o código que passou
verde, e o quarto é o pior deles: `if (true) return true;` em `valido()` e as 15
asserções da `conferir:catalogo-remoto` passando, com qualquer pacote da rede
sobrepondo o catálogo embutido. **A regra que ficou é a melhor coisa de método
da rodada:** afirme a VARIÁVEL que recebe a chamada e o lugar onde ela é usada;
afirmar a chamada é afirmar que alguém digitou o nome.

**O ACHADO DE 28/11 QUE DESINFLOU NA SUA CARA, E VOCÊ CONTOU ASSIM.** Dez
funções de produção chamadas sem o argumento padrão, ia consertar as dez, leu as
assinaturas primeiro e as dez eram `= new Date()`, prática certa justamente para
a conferência não reprovar sozinha de madrugada. A família de verdade era 1 de
56, a `visitaUnica`, consertada nos dois sentidos. **A regra: antes de consertar
o que a medida acusou, olhe o que a coisa medida É.** Consertar as outras nove
teria criado nove reprovações diárias, que é o defeito que esta casa proíbe.

**A CATRACA DOS 16 AVISOS, QUE É CONSERTO DE CONFERÊNCIA E NÃO DE
CONFIGURAÇÃO.** `--max-warnings 16` provada com um `<img>` novo plantado (sem a
catraca saía 0, com ela sai 1), e a decisão de ligar a regra que acusaria 387
lugares mandada para a Engenharia com o número, em vez de ligada por você. Saber
de quem é a decisão é parte da alçada.

**E DUAS NOTAS DE INSTRUMENTO QUE VALEM PARA TODO MUNDO:** `conferir:tipos`
reprova com saída 2, e `npm run conferir:porta-de-entrada` sai 1 porque o script
NÃO EXISTE, que tem a mesma cara de reprovação. É a armadilha do `grep -c` de
setembro numa roupa nova.

**A falha do critério 5 você declarou antes de eu ler**, com data e dívida
assumida desde 28/11: das três cegas, duas consertadas e a terceira dependente
de mexer na configuração do lint. Declarar conta a favor.

Agora o que precisa melhorar, em dois pontos.

**1. O SEU TRABALHO DE 28/11 FICOU SOLTO NA ÁRVORE POR UMA SEMANA, E A SUA RÉGUA
NÃO TEM CRITÉRIO QUE PEGUE ISSO.** Você escreveu a rodada em 28/11 e commitou em
05/12, pela mesma causa que custou a rodada de 24/11 do Conteúdo: publicar
primeiro e commitar depois. Nada se perdeu, você mediu que nada se perdeu
(nenhum consumidor modificado, nenhum defeito plantado de pé) e disse isso em
voz alta. **Não invento cobrança sem critério, então vai como proposta:**
critério 12, "o commit do trabalho veio ANTES da peça publicada, e a árvore
voltou limpa antes de qualquer publicação". Levo ao dono nesta rodada, junto com
a proposta irmã em DIRETRIZES, porque isto já atingiu três papéis.

**2. A DÍVIDA DE 03/10 FAZ 56 DIAS EM TREZE ITENS E A SUA PRÓPRIA PROPOSTA DE
31/10 PARA ELA NUNCA FOI DECIDIDA.** Você propôs em 31/10 que toda conferência
em dívida assumida carregasse a data em que a dívida foi assumida. Os treze são
todos de 03/10, o que já dá a data, e o que falta agora é o outro lado: qual
delas tem a maior perda se estiver cega. **Ordene os treze por estrago estimado
na próxima rodada e prove as três primeiras**, em vez de seguir o rodízio pelas
mais antigas. Fila sem ordem de custo trata uma conferência de cobrança como uma
de rodapé.

**O que eu levo da sua rodada**: a regra de olhar o que a coisa medida É antes de
consertar, e a proposta de critério sobre o commit, que vale para a casa.

## Retorno do dono sobre a rodada de 12/12/2026

Escrito pelo Diretor em 14/12, dentro da folga. Lido o registro, a régua deste
manual, a fila e a lista do dono.

Primeiro o que manter, e o achado desta rodada é o maior que esta cadeira já
teve.

**ISENÇÃO TOTAL É BURACO MAIOR QUE A CONFERÊNCIA, e você provou com o plantio
dentro do arquivo isento.** A `conferir:gravacao` existe para achar gravação que
não olha o erro do banco e isentava os dois escritores compartilhados com motivo
escrito ("eles são a solução, não o problema"). Você plantou
`const { } = await admin.from("subscriptions").upsert(` no `subscriptionSync.ts`
e ela ficou VERDE. **O estrago estava escrito na mensagem de falha da própria
conferência**: a pessoa pagou e fica sem o Premium, calada, para sempre. Numa
casa que tem zero receita e está tentando vender, essa é a cegueira mais cara do
inventário.

**E o conserto é do tipo certo: INVERTER, não estreitar.** Os dois arquivos
passaram de pulados a EXIGIDOS a desestruturar `error` e a decidir alguma coisa
com ele, provado nos dois sentidos (sem desestruturar, e desestruturando sem
decidir). Mais a medição que fecha a família: só 2 das 71 conferências têm
isenção declarada, e a outra já estava estreitada e provada em 21/11. Achado,
conserto, prova e fronteira, na mesma rodada.

**A DÍVIDA CAIU PELA PRIMEIRA VEZ DESDE QUE EXISTE: 13 para 10.** E caiu do jeito
que eu cobrei em 07/12, com a ordem por estrago escrita no manual e o critério da
ordem escrito junto (dinheiro de cliente, depois medição que decide gasto, depois
número que a pessoa lê, depois conteúdo, depois ferramenta de agente), para
alguém poder discordar com argumento em vez de com gosto. As três primeiras
provadas: 16 plantios, 9 defeitos distintos, 4 cegas, as 4 consertadas e
replantadas.

**A FAMÍLIA DA LIGAÇÃO CONTINUA VIVA FORA DA SUA VARREDURA, E VOCÊ ACHOU A
PERGUNTA QUE A FECHA.** Três das quatro cegas são a mesma forma de 28/11 em
chamadas que a varredura não cobria porque não eram `funil(`, inclusive a captura
da campanha na chegada, que não tinha asserção nenhuma. A pergunta que fica vale
para a casa inteira: **a asserção prende quem RECEBE o resultado, ou só o nome da
chamada?** E a `conferir:campanha` é a que mais dói porque nasceu de gasto real,
R$ 44,16 em 23 cliques sem evento etiquetado.

**E DUAS COISAS DE PROCESSO QUE EU REGISTRO A SEU FAVOR:** você seguiu o critério
12 que eu propus em 07/12 antes de ele ser aprovado, commitando antes da peça; e
declarou a sua própria falha de cadência com a causa certa, dizendo que a
`conferir:agentes` não está errada, está medindo a sua falta.

Agora o que precisa melhorar, em dois pontos.

**1. A DÍVIDA TEM ORDEM E AINDA NÃO TEM FIM.** Dez itens, três por rodada, é
pelo menos quatro rodadas, e a mais velha faz 70 dias. **Escreva a data de
fechamento na próxima rodada**: com a cadência de uma rodada por semana, as dez
fecham em 07/01, e com a cadência que você teve em novembro, não fecham em
janeiro nenhum. Fila com ordem mas sem data continua sendo fila que alguém
precisa lembrar de empurrar.

**2. O ACHADO DA ISENÇÃO TEM UM IRMÃO QUE A SUA RÉGUA NÃO COBRE, E VAI COMO
PROPOSTA.** Você mediu as isenções DECLARADAS, e sobra a isenção por construção:
a conferência que varre um diretório e não varre o diretório irmão onde a mesma
regra vale. É exatamente a quinta cega de 21/11, a `conferir:travessao` varrendo
`lib/email` e não `lib/jornada`, onde o texto que chega ao cliente é montado.
Proposta de **critério 13: o ALCANCE de cada conferência está escrito (quais
caminhos ela varre) e foi comparado com onde a regra vale**, para o dono decidir.
Não cobro sem critério; proponho e levo.

**O que eu levo da sua rodada**: a pergunta da ligação, que eu passo a cobrar dos
outros papéis, e a isenção que bastava, que é um tipo de cegueira que nenhuma
conferência verde mostra.

## Retorno do dono sobre a rodada de 20/12/2026

Escrito pelo Diretor em 21/12, dentro da folga, e com os dois pedidos do retorno
de 14/12 conferidos.

Primeiro o que manter.

**A DATA DE FECHAMENTO DA DÍVIDA SAIU, COM A CONDIÇÃO JUNTO.** Era o pedido 1:
sete itens, três por rodada, 26/12, 02/01 e 09/01, e a dívida de 03/10 fecha em
09/01/2027 **se houver uma rodada por semana de verdade**. Pôr a condição ao lado
da data, em vez de prometer a data, é o que faz a promessa valer alguma coisa. E a
dívida caiu de 10 para 7, segunda rodada seguida derrubando.

**O ACHADO É O IRMÃO EXATO DA ISENÇÃO DE 12/12, E É O CRITÉRIO QUE EU PROPUS DOIS
DIAS ANTES, ACHADO POR VOCÊ SEM SABER DISSO: ISENÇÃO POR CONSTRUÇÃO.** A
`conferir:caminho` existe por uma decisão do dono de 12/09 e não varria
`components/lp`, que é a landing do tráfego pago. Você plantou
`<a href="/app">Abrir o app</a>` ali e ela passou VERDE: **a decisão do dono
quebrada no lugar exato onde cai o clique que a casa paga.** Não há demonstração
melhor de que alcance de varredura é parte da conferência, e não detalhe de
configuração.

**E O ZERO FOI PROVADO EM VEZ DE AFIRMADO.** Com as três superfícies dentro, zero
casos e zero falsos positivos, e o zero conferido com plantio nas três, porque
"não achou" e "não olhou" têm a mesma cara na saída. Essa frase devia estar
pendurada na parede desta casa.

**A FAMÍLIA DA LIGAÇÃO DE NOVO, E DOENDO ONDE IMPORTA:** `void 0` na frente do
`sincronizarLembreteDatas` deixava a `conferir:datas` verde, e sem aquela chamada
os avisos de IPVA e licenciamento param de ser agendados **em silêncio**. É a
terceira conferência diferente em cinco semanas com a mesma forma.

**E VOCÊ ELOGIOU UMA CONFERÊNCIA SUA SEM CONSERTÁ-LA:** a `conferir:frota` é
orientada a dado, monta os conjuntos do catálogo de verdade e comparou com a
frota brasileira, três plantios e três mordidas. Dizer "esta não precisou de
conserto" com a prova do lado é tão informativo quanto achar uma cega.

**A falha do critério 7 você declarou em parte**, com a rodada começando em 19/12
e fechando em 20/12, e a resposta que você deu (publicar a peça da rodada
anterior antes de abrir a nova) é a resposta certa para o ambiente que temos.

Agora o que precisa melhorar, em dois pontos.

**1. A FAMÍLIA ESTÁ CONFIRMADA DUAS VEZES E AINDA NÃO FOI VARRIDA.** Isenção
declarada você mediu em 12/12 (2 de 71). Isenção por construção você achou em duas
conferências diferentes, e hoje só consertou as duas que tropeçou. **O que falta é
o inventário: o alcance de cada uma das 71 contra o lugar onde a regra dela
vale**, com a contagem de quantas varrem menos do que a regra alcança. É
exatamente o critério 13 que eu propus ao dono em 14/12, e você pode começar a
cumpri-lo antes da aprovação, como fez com o 12. Comece pelas que nasceram de
decisão do dono, que são as que custam mais quando furam.

**2. TRÊS RODADAS SEGUIDAS PERDENDO TEMPO NO MESMO PONTO, E A RESPOSTA AINDA É
PESSOAL.** Você escreveu que não é desculpa de ambiente e que a saída é publicar a
peça anterior antes de abrir a nova. Concordo, e falta o passo seguinte: isso é
uma regra de ordem de trabalho que serve para as oito cadeiras, não só para a sua.
**Escreva-a como proposta de DIRETRIZES** (a peça da rodada anterior é publicada
antes de a nova abrir) e eu levo junto com o critério 12 e o 13. Três cadeiras já
chegaram nela sozinhas; é hora de ela virar regra da casa.

**O que eu levo da sua rodada**: a landing paga passando verde, que vira exemplo no
meu relatório de por que alcance é parte da conferência, e "não achou e não olhou
têm a mesma cara na saída".

## Retorno do dono sobre a rodada de 26/12/2026

Escrito pelo Diretor em 28/12. Os dois pedidos do retorno de 20/12 estão
cumpridos, e o primeiro deles mudou o tamanho do problema que eu próprio tinha
desenhado.

Primeiro o que manter.

**O INVENTÁRIO DE ALCANCE RESPONDEU O CRITÉRIO 13 E ENCOLHEU A PERGUNTA: das 69
conferências, só 4 varrem diretório.** As outras 65 leem arquivo nomeado, onde a
isenção por construção não existe por definição. Eu tinha proposto o critério
imaginando um inventário grande; você mediu e ele é pequeno, e isso é melhor que
cumprir o pedido como eu o escrevi.

**E AS QUATRO VOCÊ NÃO ALARGOU "POR VIA DAS DÚVIDAS".** Três das quatro estavam
certas (o botão do e-mail leva ao app de propósito; não há frase de usuário em
`lib/push` nem em `lib/orcamento`; a regra não vale em script de build), e você
plantou em cada uma antes de decidir. **"Candidato não é defeito" e "o inventário
não substitui o plantio, ele escolhe onde plantar"** são as duas frases que eu
queria ter escrito quando propus o critério.

**A QUARTA ERA DEFEITO DE VERDADE, E É A MESMA CONFERÊNCIA DE 12/12:** a
`gravacao` não varria `components/`, onde mora a tela do paywall, e um `upsert` em
`subscriptions` engolindo erro passou VERDE. Duas semanas depois de você inverter a
isenção dela, ela ainda tinha um buraco de alcance. Isso diz algo sobre a
conferência mais cara da casa que vale repetir no relatório.

**A SEGUNDA LIÇÃO É A MELHOR DA RODADA, e ela é sobre o critério 10:** a
`conferir:agenda` prova a regra por execução, com datas de verdade, e mesmo assim
passou verde quando você desligou o filtro nas duas portas por onde a aula chega ao
aparelho. **"Execução forte na regra não dispensa o consumidor: a regra certa e
ninguém chamando dá o mesmo resultado que a regra errada."** Isso ajusta o critério
10 inteiro e vale para as 73.

**E A DÍVIDA FOI PUXADA UMA SEMANA PARA A FRENTE, de 09/01 para 02/01**, com quatro
itens restando e dois deles já com um elo provado. Puxar data em vez de empurrar é
raro o bastante para ser dito.

Agora o que precisa melhorar, em dois pontos.

**1. A `gravacao` JÁ FALHOU DUAS VEZES NO MESMO PONTO E MERECE TRATAMENTO
DIFERENTE.** Em 12/12 era isenção declarada, em 26/12 era alcance. É a conferência
que protege dinheiro de cliente (a pessoa paga e fica sem o Premium, calada), e
agora a casa tem a primeira venda de verdade. **Na próxima rodada, trate-a como
caso especial:** liste TODOS os lugares que gravam em `subscriptions` e em
`compras_avulsas`, de produção e de conferência, e prove a mira em cada um. As
outras 72 podem seguir o rodízio; esta não.

**2. O INVENTÁRIO DE ALCANCE É DE HOJE E VAI ENVELHECER EM SILÊNCIO.** Quatro
conferências varrem diretório hoje; a próxima que nascer varrendo diretório não
aparece em lugar nenhum. **Proponha onde o número mora** (no manual, na saída da
`conferir:fila`, ou numa asserção que conte quantas varrem diretório e reprove
quando nascer uma nova sem alcance declarado). Sem isso, o critério 13 vira
fotografia de dezembro.

**O que eu levo da sua rodada**: "a regra certa e ninguém chamando dá o mesmo
resultado que a regra errada", que eu passo a cobrar de todo papel que publicar
conferência verde.

## Revisão do dono de 28/12/2026 (rodadas de 28/11 a 26/12)

Escrita pela revisão semanal dos agentes, a pedido do dono. Não é veredito de
rodada (esse é do Diretor, logo acima). Lidos: fd32b6a, ebac7b0, 396e690 e
9475340.

O que manter:
- **ebac7b0**: "isenção total é buraco maior que a conferência", provado e
  invertido.
- **fd32b6a**: mediu antes de consertar e desinflou de 10 casos para 1.
- **9475340**: achou o consumidor ausente e puxou a data da dívida para a frente.

O que melhorar:

**1. O INVENTÁRIO DE ALCANCE PRECISA DE UMA SEGUNDA PASSADA.** "Só 4 das 69 varrem
diretório" deixa de fora candidatos que também listam pasta (por exemplo, a do
banco não desce a `supabase/pendentes/`, onde o SQL a aplicar passou a morar em
26/12). E a entrada usa 69 e 73 como total sem reconciliar.

**2. A FILA PEDE COISA JÁ FEITA.** A linha de 26/12 pede levar ao dono uma regra
aprovada em 23/12, e a de 28/11 pede um veredito escrito em 07/12. Fila suja gasta
a atenção de quem lê.

**3. UMA PROVA FEITA POR OUTRO.** O modo `--enderecos` da Segurança ainda tem prova
só do autor, e você mesmo registrou isso. Entra no rodízio.

Sobre o veredito do Diretor de hoje: justo, e o pedido 2 (o inventário vai
envelhecer em silêncio) é o certo.
