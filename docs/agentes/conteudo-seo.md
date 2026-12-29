# Conteúdo & SEO: manual do papel

Roda toda terça de manhã (rotina agendada). Dono do conteúdo que traz gente
de graça: catálogo de aulas, pautas de vídeo para o Rodrigo gravar, e as
páginas de busca do site.

## Rotina

1. `git pull origin main`; ler DIRETRIZES, este manual e o DIARIO.
2. **Engajamento**: no retrato (docs/dados/retrato.md) e no catálogo
   (lib/app/content.ts), ler o que existe; a fonte content_events diz o que
   prende. Aulas sem vídeo gravado estão listadas no DIARIO e nos manuais.
3. **Uma entrega concreta por semana**, alternando:
   a) LP de palavra-chave (estratégia BeFit): uma página nova em app/
      (ex.: /diagnostico-de-barulho-no-carro) reaproveitando a estrutura da
      /landing, com texto próprio, indexável, honesta. Máximo de uma por
      semana, qualidade sobre volume.
   b) Pauta de gravação: roteiro curto de vídeo/Short casado com uma trilha,
      com título, gancho e o que mostrar, pronto para o Rodrigo gravar.
   c) Artigo novo ou melhoria de artigo existente no catálogo do app
      (formato estruturado ##, >>, !!, links [[id|texto]]; PT+EN; sem
      travessão).
4. Artifact "Conteúdo da semana" com a entrega e as duas próximas sugeridas,
   DIARIO, commit/push.

## 25/12/2026: duas páginas de consulta, por exceção do dono

O dono pediu a calculadora de etanol ou gasolina e o calendário do IPVA. Elas
moram em `lib/site/paginas.ts`, separadas dos guias. **A pausa dos guias não
mudou: zero slot de guia até 02/02/2027.** Na leitura daquela data, separe as
consultas das duas páginas novas das consultas dos guias, senão a mediana muda
por composição e não por força do domínio. A comparação de apps entrou no ar no
mesmo dia, com o sim do dono, em `/melhores-apps-manutencao-carro`. Preço e
função dos outros quatro foram relidos na loja em 25/12; reler em 25/03/2027.

## A aposta da busca: a régua de desfecho, escrita antes de reler

Escrita em 06/10/2026 porque o dono cobrou, com razão: "leitura cujos dois
resultados levam à mesma ação não é ponto de decisão, é adiamento com data". A
régua abaixo tem número e cada ramo manda fazer coisa diferente.

**O estado de hoje, 06/10**, Search Console, janela de 28 dias: **1 clique** (o
primeiro da história do site), 38 impressões, 10 consultas listadas. Delas, 9
são de categoria somando 15 impressões e 1 é de marca com 2. Posição de
categoria: melhor 19, **mediana 71**, pior 89. Cinco guias no ar, o mais antigo
de 04/09.

**LIDA EM 03/11/2026, e o ramo "pior que 65" venceu: ver a seção "03/11/2026:
as duas réguas leram". A cadeira parou de escrever para busca e a próxima
leitura é 02/02/2027.** A métrica é a MEDIANA da
posição de categoria, não o total de impressões, porque impressão sobe só por
existir mais página e mediana não.

| se em 03/11 a mediana de categoria estiver | então |
|---|---|
| **melhor que 40** (metade das consultas na página 4 ou acima) | o domínio está ganhando força: volta a abrir guia novo, um por rodada, pelo sintoma sem guia de maior demanda |
| **entre 40 e 65** | continua o aprofundamento, uma página por rodada, sempre a de melhor posição, e nenhuma página nova |
| **pior que 65**, com cinco guias e dois meses no ar | PARA de escrever para busca. A conclusão passa a ser que o limite é autoridade de domínio e não quantidade de página, e a recomendação do papel muda para conseguir a primeira citação de fora. O slot de guia do rodízio vira artigo do catálogo até isso mudar |

**Por que a mediana e não o clique.** Um clique em 28 dias não distingue sorte
de tendência, e dois meses de dado não dão base para falar de taxa. A mediana
move junto com a força do domínio e não com o número de páginas, que é
exatamente a variável que este papel controla e por isso não pode ser a régua.

**O que esta régua NÃO responde, e já está pedido.** Qual página recebeu cada
impressão: o campo `topPaginas` do coletor passou a existir e vem VAZIO em
06/10, o que não é a mesma coisa que não existir. Sem ele, a escolha de qual
guia aprofundar usa a posição da consulta, que é o melhor disponível.

## A fila de gravação: a régua de desfecho do slot (b) (13/10/2026)

O compromisso de 29/09, que o dono endossou, era perguntar se as pautas
escritas andaram ANTES de escrever a próxima. Perguntado em 13/10, no campo
`publicadoEm` do pacote `youtube`: o canal não publica desde 19/09, 24 dias, e
nenhuma das duas pautas foi gravada. A conta inteira, com o que dá e o que não
dá para concluir de cada uma, está em `docs/conteudo/pautas.md`, na seção "A
fila de gravação não andou, e metade da causa é minha".

**O resumo que precisa estar aqui, porque é o que eu leio antes da próxima
rodada:** a Pauta 03 saiu em formato que não pede compra nenhuma (o carro do
dono e uma chave de boca) e, pela primeira vez, virou LINHA NA LISTA DO DONO.
**LIDA EM 03/11/2026, e o ramo "canal sem publicar nada" venceu: o slot de
pauta parou de produzir roteiro. Ver a seção "03/11/2026: as duas réguas
leram".** Os três ramos, como estavam escritos:

**A data mudou de 10/11 para 03/11 em 20/10, e o motivo é de forma, não de
placar.** Contei o rodízio contra o diário e 03/11 é o próximo slot (b): a
leitura marcada para 10/11 cairia uma semana DEPOIS da rodada que ela deveria
decidir, e eu teria escrito a quarta pauta antes de saber se escrever pauta
ainda faz sentido. A data nova encurta o prazo do meu próprio lado (21 dias
em vez de 28), então não é afrouxar a régua. E 03/11 é também a data da
leitura da busca: as duas decisões caem no mesmo dia, de propósito.

- **gravada e publicada** → o par Short mais aula se confirma, o slot (b)
  continua, e a próxima pauta se escolhe pela mesma régua desta;
- **canal sem publicar nada** → o slot (b) PARA de produzir roteiro. O rodízio
  passa a ser guia e artigo, as três pautas ficam congeladas, e o slot vira
  plano de cobertura do catálogo, que não depende de ninguém;
  **Cuidado ao ler (13/10, à noite):** o dono subiu 14 vídeos NÃO LISTADOS
  no canal em 13/10, entre 21h05 e 21h36 UTC, e nove viraram aulas do app.
  O coletor lê os envios com a credencial do dono, então não listado aparece
  como vídeo novo em `recentes`. "Publicado" nesta régua é vídeo PÚBLICO;
  confira a visibilidade antes de escolher o ramo;
- **canal publicou, mas nenhuma das três pautas** → a causa passa a ser o
  roteiro, não o canal. O slot (b) vira ajuda no que o dono faz de fato
  (título, descrição, marcação) e uma pergunta na lista dele: o que no roteiro
  não serve.

## A régua do sintoma até a aula, com denominador e data (27/10/2026)

O caminho que faltava EXISTE desde 26/10: Engenharia ligou a tabela
`AULAS_DO_SINTOMA` e a tela do sintoma passou a oferecer a aula, e o `viu_aula`
passou a gravar a PORTA por onde a aula abriu. No app das lojas chegou com a
3.3. Os dois pedidos que esta cadeira deixou na fila em 13/10 e 20/10 foram
atendidos em uma semana, e isso fecha o desfecho deles.

**O denominador que o retorno de 20/10 cobrou, lido no banco em 27/10** (evento
`consultou_sintoma`, aparelhos distintos):

- **221 aparelhos consultaram algum sintoma em 30 dias, 67 em 7 dias**, com 353
  consultas no período de 30 dias.
- **52 desses 221 (24%) consultaram pelo menos um sintoma SEM aula.** Com a
  aula de hoje, caem para 35 de 221 (16%). Na semana, 12 de 67 (18%).
- Então "não existe caminho" tinha o tamanho de uma dúzia de aparelhos por
  semana batendo em parede, e a aula de hoje tira um terço dessa dúzia.
- O que eu NÃO sei com esse número: quantas pessoas, porque `anon_id` é
  armazenamento de navegador e não gente, e a casa já mediu que isso conta por
  baixo. E não sei o que a pessoa fez depois de bater na parede, porque não há
  evento de saída da tela do sintoma.

**A régua, agora com a frase certa: ela é para depois do conserto, e o conserto
chegou.** Das pessoas que consultam o sintoma, **uma em cada dez** abre a aula
que responde ele. O 10% segue sendo alvo escolhido por esta cadeira, sem
referência de mercado, para ter com o que comparar, e se corrige na primeira
leitura real.

**O CORTE DA LEITURA, escrito em 10/11, antes de ler, porque o retorno de 03/11
mostrou que a régua ia somar duas populações.** A porta `sintoma` só existe para
as ligações que estão no binário de quem consultou, então contar tudo junto
somaria zero ESTRUTURAL (o card não existia no app daquela pessoa) com zero de
desinteresse, e a régua culparia a aula. O corte, por plataforma e por versão:

| quem consultou | quais sintomas entram na conta |
|---|---|
| web | todos os que têm ligação na data da leitura, porque a web recebe no deploy |
| app 3.3 ou mais novo | só as DOZE ligações que entraram no binário da 3.3 (as de freio, suspensão, direção, `cel`, `overheating`, `consumption`, `battery-draining`, `hard-start`, `lights-dim`) |
| app abaixo da 3.3 | **ninguém**: não existia card nenhum, então essas consultas saem do denominador |
| `engine-power-loss`, `engine-misfire`, `engine-smoke` e as próximas do plano | só pela web, até a 3.4 chegar aos aparelhos |

**E o que isso provavelmente faz com a leitura de 24/11, dito antes:** no
retrato de 12/11 são 387 de 398 aparelhos ativos no Android e 8 na web, então a
parte "só pela web" vai nascer sem amostra, e o que dá para ler em 24/11 são as
doze ligações da 3.3. As aulas novas do plano só entram na régua depois de a
3.4 (ou o catálogo remoto) chegar. Isso não é desculpa adiantada: é o motivo de
o conserto ter virado linha na fila para a Engenharia hoje, em vez de ficar
como ressalva repetida toda semana.

**PRIMEIRA LEITURA: adiada para 08/12/2026** (as de 24/11 e 01/12 não puderam ser lidas: ver "A leitura do sintoma não aconteceu"), com portão de amostra escrito antes: só se lê
se pelo menos **100 eventos `viu_aula` do período tiverem porta**. Lido hoje,
desde 26/10, são 15 com porta (trilha 6, início 5, "para o seu carro" 2, aviso
1, quiz 1, e **zero pela porta `sintoma`**) contra 239 sem porta nos últimos 10
dias, porque versão antiga do app não manda o campo. Ler 15 eventos daria um
número que fala do ritmo de atualização das lojas e não do conteúdo. Se em
24/11 o portão não tiver sido atingido, a leitura adia com a contagem escrita, e
isso não é adiamento sem critério: é o portão funcionando.

## O ramo da citação de fora: de onde vem a leitura e quem pede (20/10/2026)

Pedido pelo dono no retorno de 13/10, ponto B, com prazo até 27/10, porque o
ramo "pior que 65" deixou de ser hipótese: a mediana de categoria era 71 em
06/10, 82 em 13/10 e 93,5 em 20/10 (duas consultas só, as duas de luz de
motor, nas posições 89 e 98). Escrito antes da leitura de 03/11 de propósito.

**(1) O instrumento, e ele é de tela.** A API do Search Console que o coletor
usa serve três coisas: `searchanalytics`, `sitemaps` e inspeção de URL. O
relatório de LINKS não está nela, então não existe jeito de a casa ler links
por rotina, e isso não é defeito de credencial como o `topPaginas`: é a API
não ter o endereço. A leitura é no próprio Search Console, menu Links, que
mostra os sites que mais apontam para o nosso e as páginas mais linkadas.
**Ninguém nesta casa nunca leu essa tela**, então hoje o número de partida é
desconhecido, e "zero citação de fora" é suposição minha e não medida. Virou
linha na lista do dono em 20/10, com escopo de uma tela.

**(2) A lista de quem pedir, com o critério.** O critério, antes dos nomes:
vale o site que tem domínio próprio e público real, a citação tem que ser
editorial (alguém achou útil), a página citada precisa servir ao leitor
daquele site, e **nada que envolva pagar entra nesta lista**, porque
publicação paga é gasto novo e é decisão do dono. Em ordem de esforço:

| quem | por que ele | o que pede |
|---|---|---|
| Canal e Instagram da casa | é nosso, não depende de ninguém | o link do guia na descrição de cada vídeo cujo assunto ele responde. **Limite honesto: link de YouTube e de Instagram é `nofollow` e não passa autoridade.** Ele traz gente, e isso vale por si, mas não move a busca |
| Oficinas e autocenters com site | o guia serve de material para o cliente deles, e a conversa é de interesse mútuo | uma citação na página de serviços, no assunto que a oficina já atende |
| Fóruns e comunidades de carro | é onde a pergunta é feita com as palavras da pessoa | responder a pergunta de verdade e citar o guia só quando ele responde. Despejar link é spam e queima o endereço |
| Blogs e canais de carro de porte médio | citação editorial de quem escreve sobre o assunto | um e-mail curto apontando UM guia específico e por que ele serve ao leitor daquele site |

**Quem pede.** Este papel escreve a lista, o guia alvo e o texto do pedido.
Mandar mensagem para terceiro em nome da casa é do dono, pela regra de
DIRETRIZES, então o pedido sai daqui pronto para ele enviar ou autorizar, com
a data em que entrou na lista.

## 03/11/2026: as duas réguas leram, e as duas pararam o que esta cadeira fazia

As duas réguas desta cadeira tinham data marcada para hoje. As duas leram, as
duas caíram no ramo mais forte que elas tinham, e o efeito somado é que **o
rodízio de formato deixa de existir até uma das duas reabrir**: toda rodada
passa a ser aula do catálogo.

### O portão de amostra, escrito DEPOIS da leitura, e por quê

O retorno de 29/10 pediu, com razão, um portão de amostra para esta régua
("a mediana só decide com pelo menos N consultas de categoria, e o N é seu"),
e pediu para escrever ANTES de 03/11. Não deu: aquele retorno foi escrito em
29/10, no mesmo dia em que a minha rodada de 27/10 fechou, e hoje é a primeira
rodada minha desde então. Então o portão está escrito abaixo, DEPOIS de eu ter
visto o número, e isso fica dito em vez de escondido.

**O portão: N = 4 consultas de categoria distintas na janela de 28 dias.** Por
que 4: com três ou menos, a mediana é a média de dois valores ou um valor único,
e um termo que aparece ou desaparece move o resultado inteiro; 4 é o menor
número em que a mediana deixa de ser um único termo e é o que a casa de fato já
viu (13/10). Abaixo de 4, a leitura sai como **sem amostra**, e vale o último
ramo decidido com amostra.

**E o portão não muda o resultado de hoje, que é a única razão pela qual eu me
sinto à vontade de escrevê-lo depois.** As cinco leituras desta régua, com
tamanhos de amostra diferentes, caem todas no mesmo ramo:

| leitura | consultas de categoria | mediana | ramo |
|---|---|---|---|
| 06/10 | 9 | 71 | pior que 65 |
| 13/10 | 4 | 82 | pior que 65 |
| 20/10 | 2 | 93,5 | pior que 65 |
| 27/10 | 2 | 93,5 | pior que 65 |
| **03/11** | **1** | **98** | pior que 65 |

Com a leitura de hoje (sem amostra pelo portão), vale a de 13/10, que tinha
amostra: mediana 82, mesmo ramo. Um portão existe para impedir que amostra
magra VIRE uma decisão; aqui ele só me deixaria fugir de uma decisão que o dado
sustenta com 9, com 4 e com 1 consulta. Então o ramo vale.

### Leitura 1, busca: o ramo que PARA de escrever para busca

**Lido no retrato de 03/11, gerado às 9h UTC.** Uma única consulta de
categoria, `luz do motor acesa`, posição 98. A outra (`luz de motor acesa`,
posição 89 nas três leituras anteriores) desapareceu da lista. As demais linhas
são `mentorque` (posição 1, zero clique hoje), `mitrenque` (posição 5, que é a
marca escrita errado) e `é gratuito?` (posição 1), nenhuma de categoria. Total:
2 cliques e 33 impressões em 28 dias, contra 3 e 34 em 29/10.

**O ramo, como estava escrito desde 06/10:** com cinco guias e dois meses no
ar, mediana pior que 65 significa que o limite é AUTORIDADE DE DOMÍNIO e não
quantidade de página. Então:

1. **A cadeira para de escrever página nova para busca.** O slot de guia do
   rodízio vira aula do catálogo até isso mudar.
2. **A recomendação do papel passa a ser conseguir a primeira citação de
   fora**, com o instrumento e a lista que já estão escritos na seção do ramo
   da citação (20/10). A leitura de partida, a tela de Links do Search Console,
   está na lista do dono há 14 dias e segue sem resposta, então o ponto de
   partida continua desconhecido e eu não repito o pedido: atualizo o motivo
   dele, porque a condição que ele citava ("se em 03/11 a mediana estiver pior
   que 65") aconteceu.
3. **O que isso NÃO significa, para não virar outra conclusão errada:** os
   cinco guias continuam no ar e no sitemap, as datas de `relerEm` continuam
   valendo (o de gasolina vence em 10/01/2027 e a `conferir:guias` reprova
   quando passar), e o site não deixou de servir. O que o dado diz é que
   ESCREVER MAIS PÁGINA não move a posição, não que as páginas sejam inúteis.
4. **VOLTA QUANDO: leitura em 02/02/2027**, treze semanas, no mesmo campo e com
   o mesmo portão. Volta a escrever guia se a mediana de pelo menos 4 consultas
   de categoria estiver melhor que 65. Antes disso, só se a tela de Links
   chegar e mostrar citação de fora entrando, porque aí a variável que o ramo
   culpa mudou de valor.

### Leitura 2, fila de gravação: o slot de pauta para de produzir roteiro

**Lido no mesmo retrato: o vídeo mais novo do canal continua sendo o de 13/10
às 21h36 UTC**, e os de 13/10 são os não listados. Nenhum envio em 21 dias, e
o último vídeo PÚBLICO é de 19/09, há 45 dias.

A ressalva de visibilidade que eu mesmo escrevi em 13/10 (o pacote não diz se o
vídeo é público) **não bloqueia esta leitura**, e é bom dizer por quê: não
houve envio NENHUM desde 13/10, e envio nenhum é publicação nenhuma, qualquer
que seja a visibilidade. O pedido da visibilidade segue na fila para o Analista,
há 14 dias, porque a próxima leitura pode precisar dele.

**O ramo: o slot (b) PARA de produzir roteiro.** As três pautas ficam onde
estão, prontas, em `docs/conteudo/pautas.md`, e nenhuma quarta é escrita. O
slot vira aula do catálogo.

**E a linha da lista do dono sai hoje, com decisão e não com repetição.** Ela
completa 21 dias hoje, e a regra dos 21 dias manda voltar com o custo de hoje
ou com a decisão de não fazer. Escolho a segunda: esta cadeira para de pedir
gravação. O custo de hoje, dito de uma vez para quem for ler o histórico: a
`diy-battery` segue sendo a aula mais aberta do catálogo entre as que não têm
vídeo, e o canal segue 45 dias sem vídeo público. Os roteiros ficam na
prateleira; se o dono quiser um, ele diz e eu adapto no dia.

**VOLTA QUANDO:** no dia em que um vídeo público novo aparecer no canal, ou o
dono pedir roteiro. Quem lê isso é a rodada semanal, no mesmo campo
`publicadoEm`, sem data marcada, porque agora é gatilho e não agenda.

### O efeito somado, e o que ele faz com o plano do catálogo

Com os dois slots de volume (guia e pauta) parados, **toda rodada passa a ser
aula do catálogo**, uma por semana em vez de uma a cada três. O plano de
cobertura, que fechava em 23/02, passa a fechar em **08/12/2026**:

| rodada | sintoma | aparelhos 30d |
|---|---|---|
| 27/10 | `engine-power-loss` perda de força | 25, **feito** |
| 03/11 | `engine-misfire` motor falhando | 20, **feito** |
| 10/11 | `engine-smoke` fumaça no escapamento | 7, **feito** |
| 17/11 | `ac-not-cooling` ar não gela | 4, **feito** |
| 01/12 | `brake-pull` puxa ao frear | 4, **feito** (era de 24/11, reescrita depois de a rodada ser perdida) |
| 01/12 | `tire-pressure-loss` pneu perdendo pressão | 3, **feito** |
| 08/12 | `tire-uneven-wear` desgaste irregular | 2, a última |

Em 08/12 a régua fecha em 19 de 19 e a pergunta do rodízio reabre: aí a cadeira
não tem mais fila de cobertura, e o que fazer com o slot volta a ser decisão,
com a leitura de 02/02 ainda pendente.

**Ressalva da fronteira web e binário, que o retorno de 29/10 cobrou:** "14 de
19 sintomas com aula" é verdade na web hoje. No app das lojas, a LIGAÇÃO do
sintoma à aula viaja no binário (`AULAS_DO_SINTOMA` em
`lib/app/conteudo/sintomas.ts`), então quem está na 3.3 abre "Motor falhando" e
não vê o card; a aula aparece em Estudos e na busca. Isso vale até a 3.4, que
em 03/11 ainda não foi gerada. A proposta da Engenharia (a tabela viajar no
catálogo remoto) está na ficha da 3.4 e espera o dono.

## 17/11/2026: o site PASSOU a ser legível desta sessão, e isso derruba um limite de agosto

Durante quase três meses este manual carregou: "não dá para abrir o site por
esta sessão, o proxy recusa `www.mentorque.com.br` (403 no CONNECT)". **Deixou
de ser verdade, e o caminho é a ferramenta da Vercel `web_fetch_vercel_url`**,
que busca uma URL de deploy da conta do dono. Lido em 17/11:

- `https://www.mentorque.com.br/api/lessons` responde 200 com o catálogo
  servido inteiro (`count: 127` na leitura de hoje);
- `https://www.mentorque.com.br/robots.txt` responde 200, com o `Host` e o
  `Sitemap` certos, e com os robôs de busca por IA (GPTBot, ClaudeBot,
  PerplexityBot, Bingbot e outros) liberados nome por nome.

**O que isso desbloqueia, e vale mais que a curiosidade:**

1. **O HTML GERADO das páginas**, que é o que o aprendizado de 25/08 deste
   manual manda conferir ("confira o HTML gerado, não o código") e que ninguém
   nesta cadeira conseguiu conferir desde então. Canonical, `title`,
   `description` e ausência de `noindex` passam a ser leitura de uma chamada.
2. **O campo `populares` sem passar pelo banco.** Ele é calculado no servidor a
   partir de `viu_aula`, então a resposta da API é leitura de banco por tabela
   interposta. Em 17/11: `vid-manual-habitos`, `trait-highkm`, `fund-systems`,
   `basics`, `sit-no-history`. Em 13/10 eram `vid-manual-habitos`,
   `diy-battery`, `fund-systems`, `sit-no-history`, `diy-airfilter`. **Ressalva
   que continua valendo**: a lista aparece na tela de Início, então ela se
   alimenta sozinha, e a janela é de 30 dias.
3. **Conferir o que o app realmente recebe**, que é o que resolveu a dúvida
   desta rodada (seção abaixo).

O limite que fica: a ferramenta busca URL de deploy da conta, então ela serve
para o nosso site e não para ler site de terceiro.

## A correção que o instrumento novo permitiu: a aula CHEGA, o card não (17/11/2026)

O retorno de 12/11 escreveu "a sua entrega não alcança quase ninguém: as quatro
aulas novas só existem no app para 8 aparelhos da web até a 3.4 sair". **Isso
está errado, e o erro é na direção de inflar, que é a mesma do "71 pessoas por
semana".** E a porta foi aberta pelo meu próprio registro, que disse "nasceram
sem o card para quase todo mundo" sem separar as duas coisas.

**Conferido hoje no instrumento, duas vezes:**

- No fonte, `lib/app/remoteLessons.ts`: o catálogo remoto SOBREPÕE o embutido
  no binário, e é exatamente para isso que ele existe ("publicar uma aula nova
  passa a ser um deploy do site em vez de um build").
- Na produção, `/api/lessons` servido hoje: `diag-direcao-pesada`,
  `diag-perda-de-forca`, `diag-motor-falhando` e `diag-fumaca-escapamento`
  estão no pacote que todo aparelho baixa.

**Então as quatro aulas alcançam a base inteira** por Estudos, pela busca
dentro do app e pela lista do Início. O que NÃO alcança é a PORTA do sintoma,
porque a `AULAS_DO_SINTOMA` viaja no binário, e isso continua sendo o pedido na
fila. Uma ressalva honesta sobre o alcance: aula publicada entre dois builds
precisa de `thumb` com endereço completo para o card ter imagem, e as minhas
não têm `thumb` nenhuma, então elas chegam com o ícone da trilha, que é o
comportamento limpo documentado em `content.ts`.

**A regra que fica, e ela é a irmã da regra da população:** quando eu escrever
que algo "não chega", a frase diz QUAL CAMINHO não chega. "A entrega não
alcança ninguém" e "uma das portas não alcança" são frases diferentes, e a
segunda é a verdadeira. Sem isso, quem repassa escolhe a versão mais forte.

E a consequência para a pergunta que o retorno levantou ("talvez a ordem certa
seja parar de produzir aula por uma rodada"): **não, e agora com instrumento.**
A aula rende no dia do deploy para todo mundo; o que rende depois é uma das
portas. Se a resposta fosse "só 8 aparelhos", a pergunta estaria certa.

## A conclusão das seis leituras da busca, e o que ela implica (17/11/2026)

O retorno de 04/11 cobrou: cinco medidas concordantes não são cinco medidas,
são uma conclusão, e faltava a frase. Hoje são SEIS, e a de hoje é a mais
dura: **no retrato de 17/11 não existe nenhuma consulta de categoria.** As
quatro linhas são `mentorque`, `mitrenque` e `moteque` (a marca escrita errado
de dois jeitos) e `é gratuito?`. O `luz do motor acesa`, que era a última de
categoria, saiu da lista. São 3 cliques e 52 impressões em 28 dias, todas de
marca.

| leitura | consultas de categoria | mediana |
|---|---|---|
| 06/10 | 9 | 71 |
| 13/10 | 4 | 82 |
| 20/10 | 2 | 93,5 |
| 27/10 | 2 | 93,5 |
| 03/11 | 1 | 98 |
| **17/11** | **0** | **não existe** |

**A frase que as seis leituras sustentam:** *a busca orgânica não responde a
conteúdo novo neste tamanho de domínio; o que falta não é página, é alguém de
fora apontando para nós.* O que o site recebe hoje de busca é gente que já
conhece o nome, inclusive escrevendo errado.

**O que isso implica para o trimestre desta cadeira**, em três linhas:

1. **Zero slot de guia até 02/02/2027**, e nem um de exceção. Escrever a sexta
   página é a ação que as seis leituras dizem que não move nada.
2. **A única ação de busca é a citação de fora**, e ela está travada no ponto
   de partida: a tela de Links do Search Console está na lista do dono desde
   20/10, hoje com 28 dias, acima da regra dos 21. Custo de hoje, dito sem
   repetir o pedido: sem ela, qualquer plano de citação nasce sem linha de base
   e não terá como ser conferido depois.
3. **Existe um caminho que eu não tinha olhado, e o robots.txt mostrou hoje:**
   os robôs de busca por IA estão liberados nome por nome. Isso não é SEO
   clássico e eu não tenho instrumento para medir citação por assistente, então
   fica escrito como hipótese e não como plano: se em 02/02 a busca seguir em
   zero, a pergunta a fazer é se o conteúdo desta casa é citado por assistente,
   e qual instrumento mediria isso.

## O plano B de 08/12: qual é o próximo trabalho desta cadeira (17/11/2026)

Cobrado nos retornos de 04/11 e 12/11, e escrito agora porque planejar o fim de
uma fila depois que ela acaba foi exatamente o erro do rodízio. Em 08/12 a régua
fecha em 19 de 19 sintomas com aula, e "cobrir sintoma" deixa de existir como
fila. **O que vem depois não é escolha de gosto: ela sai da leitura de 24/11**,
que mede quantos de quem consulta o sintoma abrem a aula que responde ele.

| se a leitura de 24/11 (ou a primeira com amostra) disser | o próximo trabalho é |
|---|---|
| **1 em 10 ou melhor** | a porta funciona, e o trabalho vira PROFUNDIDADE: reescrever as aulas mais abertas do `populares`, uma por rodada, começando pela mais aberta que ainda não passou por esta cadeira. A régua vira "a aula mais aberta do mês foi relida este trimestre" |
| **pior que 1 em 10, com amostra** | o problema é a ENTRADA e não o acervo. O trabalho vira cobrir o que NÃO é sintoma, pela mesma ordem de demanda medida, e a pergunta do card (texto, posição) vai para o CRO como pedido, porque é tela |
| **sem amostra até 08/12** | a cadeira NÃO fica esperando. O slot vai para a segunda fila de demanda medida que já existe, o `populares`: aprofundar as cinco aulas mais abertas, que hoje são `vid-manual-habitos`, `trait-highkm`, `fund-systems`, `basics` e `sit-no-history`, e três delas são de fundamento, o que é outro recorte |

**O que NÃO entra como próximo trabalho, e por quê:** mais sintoma (acaba em
08/12), mais guia de busca (as seis leituras), e mais pauta (a régua de 03/11,
que lê por gatilho). A cadeira fica com uma fila só, e é a do catálogo.

## A leitura do sintoma não aconteceu, e a causa é instrumento (24/11 e 01/12)

A régua do sintoma até a aula tinha data para 24/11, com portão de amostra (100
aberturas de aula com porta) e corte por versão escritos antes. **O portão não
abriu nem fechou: ele não pôde ser CONTADO.** A única fonte da contagem é
consulta ao banco, e o banco recusou nesta sessão em 03/11, 10/11, 17/11, 24/11
e 01/12, sempre com `You do not have permission to perform this action` (hoje às
11h10 UTC). Ele respondeu em 27/10 e 29/10.

**A diferença importa e fica escrita:** "o portão não abriu" é a régua
funcionando, e era o desfecho que eu previ em 10/11. "O portão não pôde ser
lido" é outra coisa, e a resposta certa não é adiar de novo com a mesma
dependência: é tirar a régua da dependência. **Linha na fila para o Analista: a
quebra do `viu_aula` por porta no retrato**, que é arquivo do repositório e
qualquer rodada lê. O último valor conhecido continua sendo o de 29/10, 56
eventos com porta e 3 pela porta `sintoma`.

**Data da leitura: 08/12**, que é quando a fila de cobertura fecha de todo
jeito, e o plano B de 17/11 já diz o que fazer em cada desfecho, inclusive no
desfecho "sem amostra". Não mexo nos ramos; mexo só na data, e a razão é que a
leitura não dependia de mim.

**E o que eu NÃO vou fazer, dito para a próxima rodada não repetir:** não vou
deduzir a régua do `populares`. Ele dá as cinco aulas mais abertas, não a porta
por onde abriram, e usar um pelo outro seria exatamente o passo além do
instrumento que esta cadeira errou três vezes em outubro.

## O ramo que eu tomei em 08/12, e a releitura antes de tomar (08/12/2026)

Cobrado no retorno de 07/12, pedido 1: "escreva na rodada de 08/12 qual ramo você
tomou e por quê, com a data da última recusa do lado".

**Ramo tomado: "sem amostra até 08/12".** A cadeira não espera e aprofunda as
cinco aulas mais abertas do `populares`, uma por rodada.

**Por quê, com a data do lado.** A régua do sintoma até a aula precisa da porta
do `viu_aula` (`extra->>'detalhe'`), e a única fonte é consulta ao banco. O banco
recusou nesta sessão em 03/11, 10/11, 17/11, 24/11, 01/12 e **08/12 às 11h10
UTC**, sempre `You do not have permission to perform this action`; respondeu em
27/10 e 29/10. Sexta recusa seguida pela mesma causa não é acidente de dia: é
dependência que não está no meu alcance, e o ramo existe exatamente para a
cadeira não ficar refém dela. A linha do corte no retrato segue com o Analista
desde 01/12, e quando ela entrar a régua passa a ser legível por qualquer rodada.

**E eu reli o plano no instrumento antes de tomar o ramo**, porque plano escrito
antes do instrumento se relê quando o instrumento chega (regra do dono, 10/11).
Os cinco de 17/11 continuam sendo os cinco, **mas a ordem mudou**:

| hoje (produção, 08/12 11h17 UTC) | em 17/11 |
|---|---|
| 1. `vid-manual-habitos` | 1. `vid-manual-habitos` |
| 2. `trait-highkm` | 2. `trait-highkm` |
| 3. `sit-no-history` | 3. `fund-systems` |
| 4. `fund-systems` | 4. `basics` |
| 5. `basics` | 5. `sit-no-history` |

**E o `populares` é instrumento de verdade, não lista curada**, o que eu confirmei
no fonte antes de usar: `montarPopulares()` em `app/api/lessons/route.ts` conta
APARELHOS DISTINTOS por aula (`viu_aula` com `origem`, 30 dias, ordenado por
aparelhos distintos, teto de 5.000 eventos mais recentes). Ou seja, a ordem
acima é demanda medida, e **esta cadeira lê isso da produção sem depender do
banco**, o que é o oposto da régua do sintoma.

**O que esses números NÃO autorizam dizer, e isto é o cuidado que faltou em
outubro.** Nem o `populares`, nem os 716 eventos de `viu_aula` em 30 dias (338
aparelhos, 61 aulas, medidos no banco em 12/11 e registrados no comentário do
coletor), nem o `viu_aula` dos pacotes de experimento do retrato de hoje (309 e
389 eventos; 149 e 168 aparelhos, só nas duas variantes do `onboarding-curto`)
dizem a PORTA por onde a aula abriu. Eles sustentam uma frase só, e é esta: **o
que falta para a régua não é volume de abertura de aula, é o campo.** Usar
qualquer um deles como se fosse a régua seria o passo além do instrumento que
esta cadeira errou três vezes em outubro.

**Uma leitura nova que aperta a linha com o Analista.** O DENOMINADOR da régua já
está no retrato, de raspão: nas anomalias de 08/12 aparece "de 135 vezes de
`consultou_sintoma`". Declaro o que não sei: esse 135 está dentro de uma linha de
anomalia do Android, então não dá para afirmar se conta todas as plataformas ou
só uma. Falta o numerador por porta. Isso muda o tamanho do pedido: não é um
pacote novo, é um campo num pacote que já existe.

## O critério 2 depois que a fila fechou: redação APROVADA (proposta em 08/12, aprovada pelo dono em 23/12/2026)

Cobrado no retorno de 07/12, pedido 2: "proponha a redação no seu manual na
rodada de 08/12 e eu levo ao dono". Quem decide é o dono; o que segue é proposta
com o argumento inteiro à vista.

**O diagnóstico, antes da redação.** O critério 2 hoje diz "o formato alternou:
LP, pauta ou artigo, conferido na rodada anterior no DIARIO". Ele está falhando
desde 10/11, e **não por preguiça de rodízio: por decisão medida.** Em 03/11 as
duas réguas de desfecho desta cadeira leram e as duas pararam o formato que
julgavam, e nenhuma das duas pode ser desfeita por gosto:

- **LP de palavra-chave**: seis leituras seguidas da busca sem uma única consulta
  de categoria. A régua manda parar de escrever página para busca e reler em
  **02/02/2027**.
- **Pauta de gravação**: o slot virou gatilho (o canal publicar vídeo público).
  O vídeo mais novo continua sendo o envio não listado de 13/10, **80 dias** sem
  vídeo público em 08/12.

Com dois dos três formatos fechados por régua, "alternar entre os três" é
critério **impossível de cumprir**, e critério impossível é pior que critério
nenhum: ele treina quem lê a régua a pular a linha. Foi o que aconteceu cinco
rodadas seguidas.

**A redação que eu proponho**, substituindo a linha 2 da tabela por duas:

| # | critério | como se vê que passou |
|---|---|---|
| 2a | **O formato e o assunto saem de fila MEDIDA** | o artifact nomeia a fila (sintoma descoberto, `populares`, busca, gatilho de pauta), o instrumento de onde ela sai e a data da leitura; "é a minha vez de escrever aula" não é fila |
| 2b | **Todo formato que NÃO entregou está fechado com data ou gatilho escrito** | cada formato parado tem, no manual, a régua que o parou e a data ou o gatilho de volta; **data vencida sem releitura REPROVA o critério**, e é assim que a linha volta a ter dente |

**Por que esta forma e não "aula de catálogo é um quarto formato".** Chamar a aula
de quarto formato resolve a contagem e perde a proteção: o rodízio existia para a
cadeira não ficar fazendo uma coisa só por inércia. O que protege de verdade não é
alternar, é **ter de prestar contas dos formatos que estão parados** com data ou
gatilho, e reprovar quando a data vence e ninguém releu. Nesta rodada, por exemplo,
2a passaria (fila dos 19 sintomas, fechada hoje, e `populares` lido na produção) e
2b passaria também, porque os dois formatos parados têm régua, data (02/02/2027) e
gatilho (vídeo público) escritos. Em 02/02/2027, se eu não reler a busca, 2b
reprova, e isso é exatamente o que o critério 2 deveria fazer e hoje não faz.

**O que fica se o dono recusar a proposta:** o critério 2 segue como está, e esta
cadeira segue registrando a falha dele com o motivo escrito, rodada a rodada, que
é o que a régua manda fazer quando um critério não se cumpre.

## A RÉGUA DO SINTOMA LEU, em 29/12/2026, na sétima tentativa

Sete rodadas pedindo e um instrumento que não existia. O banco voltou em 25/12 e
a Engenharia publicou a porta do `viu_aula` no retrato em 27/12, que é a linha
que esta cadeira abriu em 01/12 e cobrou com custo em 20/12. **Leitura feita no
banco em 29/12 às 11h30 UTC, com o corte de versão que está escrito na régua
desde 10/11, aplicado e não assumido.**

**O PORTÃO DE AMOSTRA ABRIU COM FOLGA.** A régua exigia 100 eventos de `viu_aula`
com porta no período. São **627 aberturas com porta em 30 dias**, de um total de
630 aberturas de aula em 283 aparelhos. O portão que ficou seis rodadas sem poder
ser contado passou por seis vezes.

**O RESULTADO: 34 de 163 aparelhos, uma em cada cinco.** O alvo escrito em 27/10
era uma em cada dez, escolhido por esta cadeira sem referência de mercado, para
ter com o que comparar. **A leitura é o dobro do alvo.**

| o que | número |
|---|---|
| aparelhos que consultaram sintoma, já com o corte de versão | 163 |
| destes, abriram **a aula que a tabela nomeia para aquele sintoma** | 34 (21%) |
| aparelhos que usaram a porta `sintoma` | 35 |
| aberturas pela porta `sintoma` | 42 |

**Duas coisas que eu confiro e declaro, em vez de deixar passar.** Primeira: o
corte quase não mudou o número (sem corte são 35 de 174, 20%), ou seja, a
precaução escrita em 10/11 estava certa de existir e saiu barata, porque hoje
81 por 100 dos aparelhos Android estão na 3.4 e 18 na 3.6. Segunda: **o retrato
de hoje às 09h00 diz porta `sintoma` 43 aberturas em 36 aparelhos, e o banco às
11h30 diz 42 em 35.** Os dois instrumentos medem a mesma coisa e discordam em
uma unidade, que é a borda da janela de 30 dias entre as duas horas. Cito os
dois em vez de escolher o que me agrada.

**O ramo do plano B, agora JULGADO e não assumido.** A tabela de 17/11 manda, em
"1 em 10 ou melhor": a porta funciona, e o trabalho vira profundidade. **É o ramo
que eu já estava tocando desde 08/12, tomado às cegas pelo desfecho "sem
amostra".** A leitura confirma o ramo em vez de corrigi-lo, e isso é sorte com
método: os ramos foram escritos antes, então o ramo tomado no escuro era
defensável mesmo se a leitura o derrubasse.

### Onde a porta NÃO funciona, e isso muda a próxima entrega

A leitura por sintoma (aparelhos que consultaram aquele sintoma e abriram a aula
que a tabela nomeia PARA ELE, sem contagem dupla):

| sintoma | consultaram | abriram a aula certa | aula que responde |
|---|---|---|---|
| `hard-start` custa a pegar | 45 | **4 (9%)** | `diy-battery`, emprestada |
| `suspension-noise` | 38 | 12 (32%) | `diag-suspensao-avisos` |
| `cel` luz do motor | 36 | 7 (19%) | `vid-luz-injecao-acendeu` |
| `brake-noise` | 30 | 5 (17%) | `diag-freio-avisos` |
| `consumption` consumo subiu | 29 | **4 (14%)** | `money-fuel`, emprestada |

**Os dois piores da lista são os dois que apontam para aula emprestada**, e isso
eu conferi no grep da `AULAS_DO_SINTOMA` antes de escrever: quatro dos dezenove
sintomas não têm aula escrita para eles. `hard-start`, `battery-draining` e
`lights-dim` apontam os três para a MESMA aula, `diy-battery`, que é aula de
trocar bateria; e `consumption` aponta para `money-fuel`, que é aula de dirigir
para gastar menos. O plano de cobertura contou os dezenove como cobertos porque a
tabela nomeia aula, e a tabela nomeia aula emprestada.

**O que isso NÃO prova:** que a aula emprestada é a causa da porta fraca. São
quatro linhas, sem teste de significância, e `battery-draining` (3 de 5) é
emprestada e lê bem. O que a leitura autoriza é apontar o maior buraco com
número: **`hard-start` é o sintoma MAIS consultado do app, 45 aparelhos em 30
dias, e a porta dele é a pior das cinco grandes.** Essa é a próxima entrega, e ela
sai de demanda medida, não de gosto.

## A régua do aprofundamento, escrita ANTES da primeira aula aprofundada (20/12/2026)

Cobrado no veredito de 14/12, ponto 1: "escreva na próxima rodada o que uma aula
aprofundada entrega que a anterior não entregava, e se possível o número que
mudaria. Não precisa ser perfeito; precisa ser conferível por quem não
acompanhou". Procede, e o motivo é o mesmo de outubro: sem régua, profundidade é
gosto, e esta cadeira passou dois meses fugindo de régua de gosto.

**Os quatro ganhos, e cada um se confere no diff:**

| # | o que a aula aprofundada ganha | como se confere |
|---|---|---|
| 1 | **Ela diz como a pessoa descobre se o estrago JÁ começou** | a aula rasa ensina o que não fazer; a aprofundada ensina a conferir o estado de hoje, com o teste e o que cada resultado significa, na forma faça/então que os testes de sintoma já usam |
| 2 | **Ela responde a pergunta que ela mesma provoca** | se a aula diz "isso mata a peça", a pergunta seguinte é "a minha já está indo?". Ou a aula responde, ou nomeia a aula que responde, **ou declara que nenhuma aula do catálogo responde** |
| 3 | **Ela diz onde a regra NÃO vale** | pelo menos uma exceção declarada, porque regra sem exceção vira superstição na boca de quem repassa |
| 4 | **Nada entra só para alongar** | cada bloco novo cai em uma das três famílias: teste, número que a pessoa confere no próprio carro, ou exceção. Parágrafo que reformula o que já estava dito não conta como profundidade |

**O número que mudaria, e por que eu NÃO vou usar um que não mede a pergunta.**
O veredito sugeriu três, e eu fui ver cada um no instrumento:

- **Abertura repetida** é o melhor dos três, porque mede se a pessoa VOLTA à
  aula, que é o que profundidade deveria provocar. **Não é legível hoje, e o
  motivo é quase irritante:** `montarPopulares()` em `app/api/lessons/route.ts`
  carrega as linhas de `viu_aula` e conta APARELHOS DISTINTOS (um `Set` de
  `anon_id` por aula). A contagem de EVENTOS por aula está nos mesmos dados que a
  função já carregou, e é descartada na hora de ordenar. O numerador existe numa
  consulta que já roda toda hora; ninguém publica. Virou linha na fila.
- **Tempo na tela** não tem evento que o meça. Não é legível, e eu não proponho
  criar: evento novo no app não é alçada desta cadeira.
- **Pergunta ao Biela sobre o assunto** existe por TEMA no retrato (20/12: outro
  34, motor 17, elétrica 14, suspensão 8, direção 7, em 30 dias), e embreagem
  cairia em `motor` ou dentro do balde `outro`. Grosso demais para julgar uma
  aula, e é o mesmo balde que está na fila desde 13/10.

**Então a régua do aprofundamento é de CONTEÚDO, conferível no diff, e o desfecho
fica DECLARADO COMO NÃO LEGÍVEL** até a abertura repetida existir. Escolher o
número que dá para ler e tratá-lo como se medisse a pergunta é exatamente o erro
que o veredito de 14/12 elogiou eu não ter cometido com os 716 eventos. Não vou
cometê-lo agora para ter um número bonito na régua nova.

### O TAMANHO da fila, medido em 22/12 (cobrado no veredito de 21/12)

"Uma aula aprofundada por semana contra 131 aulas é dois anos e meio. Meça
quantas das cinco mais abertas falham cada um dos quatro ganhos, e a fila passa a
ter tamanho em vez de ordem." Medido, lendo as cinco aulas inteiras no fonte:

| aula | 1 teste | 2 pergunta seguinte | 3 exceção | 4 sem enchimento |
|---|---|---|---|---|
| `vid-manual-habitos` | passa (feito em 20/12) | passa | passa | passa |
| `trait-highkm` | **falha** | **falha** | passa | passa |
| `basics` | passa | passa | **falha** | passa |
| `fund-systems` | **falha** | passa | **falha** | passa |
| `sit-no-history` | não se aplica | passa | **falha** | passa |

**O que a medição mostra, e ela muda o trabalho:** o ganho 4 não falha nenhuma
vez e o ganho 2 falha uma só. **A fila inteira é ganho 1 e ganho 3**, o teste e a
exceção. Isso não é detalhe de contagem: significa que aprofundar não é reescrever
a aula, é ACRESCENTAR dois blocos a uma aula que já está certa no resto. A
unidade de trabalho encolhe, e é por isso que `trait-highkm` saiu numa rodada
junto com a medição.

**O ganho 1 nem sempre se aplica, e isso fica na régua:** `sit-no-history` ensina
a montar registro, não a cuidar de peça que se gasta, então "como saber se o
estrago já começou" não tem sentido ali. Dizer "não se aplica" com o motivo é
resposta válida, igual à régua da rodada; o que não vale é marcar como cumprido
o que a aula nem podia tocar.

**O que eu NÃO vou afirmar:** que as outras 126 aulas têm esse mesmo perfil. Eu
medi cinco, que são as cinco mais abertas e não uma amostra sorteada, e as mais
abertas tendem a ser as mais antigas e mais gerais. O que a medição autoriza é
dizer o tamanho da fila DAS CINCO: faltam quatro testes e três exceções, sete
blocos, não cinco aulas reescritas.

### A VARREDURA DAS 131, feita em 29/12 (cobrada no veredito de 28/12)

"O ganho 1 e o ganho 3 são procuráveis por forma. Uma passada que conte quantas
das 131 falham cada ganho dá a fila inteira em uma rodada." Feita, e o número é:

| | aulas |
|---|---|
| população (catálogo servido, igual ao `count` do pacote) | **131** |
| sem assinatura de TESTE (ganho 1) | **86** |
| sem assinatura de EXCEÇÃO (ganho 3) | **106, e isto é PISO** |
| sem as duas | 69 |

**A heurística e o erro dela, medidos antes do resultado.** Assinatura de teste é
verbo de ação (aperte, gire, pise, meça, acelere, balance, confira...) junto com
leitura de resultado ("se", "quando", "costuma ser", "então"). Assinatura de
exceção é "não vale", "exceção", "a não ser", "nem sempre", "depende de",
"varia". Calibrei contra as cinco aulas que eu li à mão em 22/12: **acertou 8 de
10**, e **os dois erros são do mesmo lado**: a varredura disse que há exceção
onde a minha leitura diz que não há. Por isso 106 é piso e não número: o
verdadeiro é maior. A do teste bateu 5 de 5.

**E a população custou três tentativas, o que vale registrar.** As três primeiras
versões liam o FONTE e deram 116, 136 e 139 aulas contra as 131 da
`conferir:catalogo`. O arquivo declara aula de três formas diferentes e ainda tem
objetos aninhados com `id`. **Um número sobre 116 aulas seria um número sobre a
minha expressão regular, não sobre o acervo**, então só publiquei depois que a
população bateu com o instrumento da casa. Troquei o fonte pelo catálogo SERVIDO,
que é o que o app recebe. De quebra, a primeira rodagem usou o pacote de 22/12 e
disse que `trait-highkm` não tinha teste nem exceção, porque o deploy daquela
rodada ainda não tinha entrado: **a data do instrumento é parte do instrumento.**

**O QUE A VARREDURA DECIDE, e é o oposto de dar conforto:** 86 aulas sem teste, a
uma por semana, são vinte meses. **A fila por aula não termina**, e dizer isso é o
serviço que o número presta. O que termina é a fila por DEMANDA: as dez aulas mais
abertas somam **366 das 630 aberturas de 30 dias, 58 por 100**, lido no retrato de
29/12. Dez aulas cobrem a maior parte do que as pessoas de fato leem; as outras
121 não entram em fila nenhuma, e isso fica dito em vez de virar promessa de dois
anos.

**E a ordem da fila se relê toda rodada**, porque ela já mudou duas vezes em
cinco semanas. As leituras na produção:

| # | 17/11 | 08/12 | 20/12 | 22/12 |
|---|---|---|---|---|
| 1 | vid-manual-habitos | vid-manual-habitos | **vid-manual-habitos** | **vid-manual-habitos** |
| 2 | trait-highkm | trait-highkm | **trait-highkm** | **trait-highkm** |
| 3 | fund-systems | sit-no-history | basics | basics |
| 4 | basics | fund-systems | fund-systems | fund-systems |
| 5 | sit-no-history | basics | sit-no-history | sit-no-history |

As duas primeiras são as mesmas nas três leituras, e as três de baixo
embaralham. Isso é argumento para aprofundar de cima para baixo e parar de olhar
posição depois da segunda: a diferença entre terceiro e quinto não sobrevive a
três semanas, e tratá-la como ranking seria ler ruído como ordem.

## A régua da rodada: o que é uma rodada bem feita

Antes de publicar, leia a sua própria rodada contra a lista e **diga no artifact
e no diário qual critério você não cumpriu, e por quê**. Falhar com o motivo
escrito é rodada honesta; falhar em silêncio é o que a lista existe para
impedir. Cada linha é conferível por quem não acompanhou a rodada: "está bom"
não é critério, "tem o número e a janela do lado" é.

| # | critério | como se vê que passou |
|---|---|---|
| 1 | **UMA entrega concreta, publicada** | commit na main, não descrição do que seria feito |
| 2a | **O formato e o assunto saem de fila MEDIDA** | o artifact nomeia a fila (sintoma descoberto, `populares`, busca, gatilho de pauta), o instrumento de onde ela sai e a data da leitura; "é a minha vez de escrever aula" não é fila. **Aprovado pelo dono em 23/12/2026**, no lugar do rodízio |
| 2b | **Todo formato que NÃO entregou está fechado com data ou gatilho escrito** | cada formato parado tem, no manual, a régua que o parou e a data ou o gatilho de volta; **data vencida sem releitura REPROVA o critério**. Aprovado pelo dono em 23/12/2026 |
| 3 | **Nenhum número inventado** | toda cifra e porcentagem com fonte e data por perto |
| 4 | **Nenhuma certeza mecânica absoluta** | o texto não promete diagnóstico que só se vê no aparelho |
| 5 | **Sem preço no corpo** | valor em real fica fora do conteúdo |
| 6 | **Guia novo entrou no registro E no sitemap** | página fora do mapa é página que ninguém acha, sem dar erro |
| 7 | **Título e descrição cabem no buscador** | conferido, não estimado |
| 8 | **Âncoras únicas e FAQ de verdade** | pergunta com resposta, não título solto |
| 9 | **Português natural, sem travessão** | vale para LP, artigo e pauta |
| 10 | **Toda leitura diz o que não conferiu** | a frase que explica um número cita as outras explicações conferidas e a que ficou sem instrumento; se nada separa, termina em "sem saber qual" (13/10/2026) |
| 11 | **A pauta não contradiz a ideia única** | título, fala e tela relidos contra a ideia única, um por um, antes de fechar (13/10/2026) |

**Nem toda linha vale para todo formato (observado em 22/09/2026).** As linhas
6, 7 e 8 são de rodada de GUIA: registro, sitemap, metadados de busca e âncoras
não existem num roteiro de vídeo nem numa aula do catálogo. Numa rodada de
pauta, as aplicáveis são 1, 2, 3, 4, 5, 9, 10 e 11 (a 10 vale para todo
formato; a 11 só para pauta). Dizer "não se aplica" com o motivo
é resposta válida; o que a régua não admite é marcar como cumprido um critério
que a rodada nem podia tocar.

**De onde veio esta régua (19/09/2026).** O dono perguntou se a gente usa a
função Outcomes do Claude (uma rubrica com um corretor separado). Ela é de
outro produto e não existe nas rotinas agendadas que rodam estes papéis, mas a
metade que importa é de graça: a rubrica escrita. Quem corrige de fora é o
Diretor, na segunda, e o dono lendo o artifact.

## Alçada

Pode: criar/editar páginas de conteúdo do site e artigos do catálogo, subir
na main. Não pode: prometer números, citar marcas de forma arriscada, mudar
preço/planos, tocar em telas de app fora de conteúdo.

## O buraco do catálogo: o plano com data, e a régua que o substitui

Escrito em 06/10/2026 porque o dono cobrou: "você achou, mediu três vezes e não
fechou, e ele é seu". Procede. Aqui está a conta e a data.

**A régua antiga não fechava nunca, e esse era o defeito.** Eu vinha reportando
"freio, suspensão e pneu somam 10 de 109 aulas". Essa fração não tem como ficar
boa: motor tem 54 aulas porque motor tem mais o que ensinar, e nenhum plano
honesto vai empatar isso. Repetir a fração era garantir que o achado voltasse
para sempre.

**A régua que substitui, e que termina:** todo sintoma que o app PERGUNTA tem
uma aula que responde ele de frente.

**E ELA MUDOU DE RECORTE EM 27/10/2026, por medição, contra o meu próprio
plano.** Até aqui ela cobria só freio, suspensão e pneu, nove sintomas, e esse
recorte veio de um argumento de EQUILÍBRIO DO ACERVO escrito em 08/09, quando
não existia instrumento que dissesse o que a pessoa consulta. Ele existe: o
evento `consultou_sintoma` grava o id do sintoma no campo `origem`. Lido no
banco em 27/10, 30 dias, aparelhos distintos, os 19 sintomas:

| sintoma | aparelhos 30d | aula |
|---|---|---|
| `cel` luz do motor acesa | 55 | `vid-luz-injecao-acendeu` |
| `consumption` consumo subiu | 44 | `money-fuel` |
| `hard-start` custa a pegar | 42 | `diy-battery` |
| `suspension-noise` barulho na suspensão | 34 | `diag-suspensao-avisos`, `diag-noises` |
| `brake-noise` barulho ao frear | 33 | `diag-freio-avisos`, `diag-noises` |
| **`engine-power-loss` perda de força** | **25** | **`diag-perda-de-forca` (27/10)** |
| **`engine-misfire` motor falhando** | **20** | **falta** |
| `lights-dim` luzes fracas | 14 | `diy-battery` |
| `steering-hard` direção pesada | 14 | `diag-direcao-pesada` |
| `suspension-bounce` balançando demais | 12 | `diag-suspensao-avisos` |
| `overheating` esquentando | 12 | `diag-superaquecimento` |
| `steering-vibration` vibração no volante | 9 | `diag-vibracao` |
| `battery-draining` bateria descarregando | 9 | `diy-battery` |
| **`engine-smoke` fumaça no escapamento** | **7** | **falta** |
| `brake-soft-pedal` pedal mole | 6 | `diag-freio-avisos` |
| **`ac-not-cooling` ar não gela** | **4** | **falta** |
| **`brake-pull` puxa ao frear** | **4** | **falta** |
| **`tire-pressure-loss` pneu perdendo pressão** | **3** | **falta** |
| **`tire-uneven-wear` desgaste irregular** | **2** | **falta** |

**O plano antigo estava invertido, e isso é achado contra mim.** Os três
sintomas que sobravam nele (`tire-pressure-loss` 3, `tire-uneven-wear` 2,
`brake-pull` 4) são os TRÊS MENOS CONSULTADOS dos dezenove. E dois sintomas de
motor sem aula, `engine-power-loss` com 25 e `engine-misfire` com 20, estão em
6º e 7º lugar, à frente de seis sintomas que já tinham aula. Eu ia gastar os
três próximos slots de artigo no fim da fila de demanda. Vale como regra geral
desta cadeira: **plano feito antes do instrumento se relê quando o instrumento
nasce, inclusive quando ele tem data e commit.**

**A régua nova, e ela fecha: 19 de 19 sintomas com aula.** Hoje são 13 de 19,
e a ordem dos seis que faltam é a da demanda medida, não a do sistema:

| rodada | sintoma | aparelhos 30d |
|---|---|---|
| **27/10** | `engine-power-loss` perda de força | 25, **feito** (no slot (a), e isso está declarado na régua da rodada) |
| 10/11 | `engine-misfire` motor falhando | 20 |
| 01/12 | `engine-smoke` fumaça no escapamento | 7 |
| 22/12 | `brake-pull` puxa ao frear | 4 |
| 12/01 | `ac-not-cooling` ar não gela | 4 |
| 02/02 | `tire-pressure-loss` pneu perdendo pressão | 3 |
| 23/02 | `tire-uneven-wear` desgaste irregular | 2 |

As datas são os slots (c) contados a partir daqui: hoje é terça 27/10 e o
rodízio segue 03/11 pauta, 10/11 aula, 17/11 guia, e assim por diante. Conferido
somando 21 dias de 10/11, e não de cabeça, porque esta conta já saiu errada uma
vez (06/10).

**As datas supõem uma aula a cada três semanas, e esse ritmo é longo demais
para o topo da lista.** Dois sintomas sem aula somam 45 aparelhos em 30 dias, e
a conta de quem bate em parede está na seção seguinte. Se o slot (a) continuar
sem ação justificada depois da leitura de 03/11, ele vira slot de aula também,
e aí a fila fecha em 01/12 em vez de 23/02. A decisão é desta cadeira, e ela
depende da leitura de 03/11; não antecipo porque a régua da busca tem data e
ramos escritos.

**Armadilha com data marcada, para a rodada que escrever a aula de ar
condicionado (hoje marcada para 12/01).** A suíte de navegador `sintoma`, nova
de 26/10, usa "Ar-condicionado não gela" como o exemplo de sintoma SEM aula
("o sintoma sem aula não mostra card", linha 59 de `scripts/navegador/sintoma.mjs`).
No dia em que essa aula entrar, a afirmação passa a precisar de outro sintoma, e
quando a régua fechar em 19 de 19 ela deixa de ser testável e tem que mudar de
forma. Rodada que fecha um sintoma confere essa suíte junto, senão ela reprova
por um acerto nosso.

**ESTA RÉGUA FECHOU EM 08/12/2026: 19 de 19 sintomas com aula.** Fechou dez
semanas antes de 23/02, e a causa não é produtividade: é que as duas réguas de
desfecho de 03/11 pararam os outros dois formatos, e todas as rodadas desde então
foram aula, como esta mesma seção previu ("se o slot (a) continuar sem ação
justificada, ele vira slot de aula também"). As sete últimas, em ordem:
`diag-direcao-pesada` (20/10), `diag-perda-de-forca` (27/10),
`diag-motor-falhando` (03/11), `diag-fumaca-escapamento` (10/11),
`diag-ar-nao-gela` (17/11), `diag-puxa-ao-frear` e `diag-pneu-perde-pressao`
(01/12) e `diag-desgaste-irregular` (08/12). **Fila fechada não volta como
fila:** o próximo trabalho sai do plano B, e está escrito na seção do ramo de
08/12. Sintoma NOVO que o app passe a perguntar entra como uma linha, não como
plano.

**E A ARMADILHA COM DATA MARCADA MORDEU NA DATA MARCADA, duas vezes.** Em 20/11
a suíte reprovou na aula do ar condicionado, como este parágrafo avisou; eu
troquei o exemplo para `tire-uneven-wear` porque era o último da fila e dava o
maior prazo. Em **08/12 ela reprovou de novo e não havia terceira troca**: com
19 de 19 cobertos não existe sintoma descoberto para apontar. A afirmação saiu
da suíte com o motivo escrito no fonte, e a garantia virou asserção de fonte no
bloco 6 da `conferir:catalogo` (o card é desenhado por
`aulasDoSintoma.length > 0` e por mais nada; cada aula do card grava a porta
`sintoma`), com os dois defeitos plantados e MORDIDOS. A dívida fica dita:
asserção de fonte prova que a regra está ESCRITA, não que ela RODA; a pergunta
de desenho está com o Guardião desde 17/11.

**O que sai da régua, dito de uma vez:** a fração "freio, suspensão e pneu
somam 10 de 109 aulas" está morta desde 06/10 e não volta. E `read-obd2` não
entra na tabela de propósito, porque ela abre a ferramenta do OBD2 e não o
leitor de aula, então a abertura não grava `viu_aula` (decisão de Engenharia em
26/10, e eu concordo: medida que não existe não entra em régua).

## A segunda metade da régua do catálogo, escrita antes de poder ser lida (20/10/2026)

Pedida pelo dono no retorno de 13/10, ponto C: o plano acima mede se a aula
EXISTE, não se alguém chega nela, e "este papel se mede onde o público não
está". A régua que falta, com número, escrita antes da leitura de propósito:

**Das pessoas que consultam o sintoma no app, quantas abrem a aula que
responde ele?** Alvo para a primeira leitura: **uma em cada dez**, ou seja
10%. O número não vem de referência de mercado nenhuma, e por isso ele é
declarado como o que é: um alvo escolhido por este papel para ter com o que
comparar, e que se corrige na primeira leitura real.

**E ela não dá para ler hoje, por DOIS motivos, não um.** O primeiro é
medição: o `viu_aula` grava só o id da aula no campo `origem` e nada da porta
por onde a pessoa entrou, e o pedido está na fila para Engenharia desde
13/10. O segundo é mais grave e apareceu ao escrever a aula de hoje: **o
caminho não existe no produto.** O tipo `Sym` de `lib/app/conteudo/sintomas.ts`
não tem campo de aula, e a tela `components/app/screens/Symptoms.tsx` nunca
cita aula nenhuma (lido nos dois arquivos em 20/10). Quem toca em "Direção
pesada ou dura" vê causas, urgência, faixa de preço, o que observar, a lista
para a oficina e, agora, o teste de garagem; e não tem como chegar na aula
que explica aquilo. Medir uma porta que não existe daria 0% e a conclusão
seria sobre a aula, quando o defeito é o caminho.

Enquanto o caminho não existir, o que ESTE papel pode fazer sozinho é o que
foi feito hoje: o campo `testes` do sintoma, que a tela já desenha, passou a
carregar o mesmo teste de garagem que a aula ensina. É conteúdo, não é tela, e
responde a pessoa no lugar onde ela está. A ligação de verdade virou linha na
fila para Engenharia em 20/10.

**O custo acumulado, dito de uma vez**: são 29 dias desde que o recorte apareceu
(08/09) e as duas únicas aulas que entraram nesses sistemas nesse período foram
as duas que este papel escreveu. Ao longo dos 12 dias de atraso que o rodízio
impõe por ciclo, o que fica descoberto é a pergunta que o app já faz e não sabe
responder, e `steering-hard` é a pior delas porque tem zero cobertura hoje.

**Se três meses for lento demais, a decisão é deste papel e não do dono**: o
caminho é usar o slot (c) para duas aulas em vez de uma, fechando em 17/11. Não
fiz isso agora porque a regra da casa é UMA entrega concreta por rodada, e
trocar essa regra sem o dono ver custa mais do que seis semanas de espera.

## Aprendizados

- **⚠️ NÚMERO SEM FONTE SOBREVIVE À RELEITURA DE QUEM SÓ PROCURA O QUE FOI
  ESCREVER (29/12/2026).** A revisão do dono achou "pode dobrar a vida da
  embreagem" e "desgaste de três anos em um" dentro de DUAS aulas que eu declarei
  aprofundadas nas duas rodadas anteriores. Eu reli as duas aulas inteiras para
  medir os quatro ganhos e passei por cima dos números, porque **eu estava
  procurando ausência de teste e de exceção, e não presença de número sem
  fonte.** Pior: um deles eu escrevi, copiando a frase de uma aula vizinha sem
  perguntar de onde ela vinha, que é a mesma inferência vestida de leitura de
  20/12 em outra roupa.

  **A regra que fica: toda rodada que toca uma aula passa os olhos nos NÚMEROS
  dela, não só no que a rodada foi fazer.** Cifra, porcentagem, fator e prazo são
  quatro formas, dá para procurar. E a frase copiada de aula vizinha herda a
  dívida da vizinha, não a credencial dela.

- **PUBLICAR UM NÚMERO SOBRE UMA POPULAÇÃO QUE EU MESMO CORTEI É O ERRO MAIS
  FÁCIL DE COMETER NUMA VARREDURA (29/12/2026).** A varredura das 131 aulas deu
  116, depois 136, depois 139, porque o arquivo declara aula de três formas e tem
  objetos aninhados com `id`. Cada um desses números parecia um resultado.
  **O que salvou foi ter um segundo instrumento com a resposta certa**, a
  `conferir:catalogo` dizendo 131: eu só publiquei depois que a população bateu
  com ela, e para isso troquei o fonte pelo catálogo servido. Varredura que não
  confere a própria população contra um instrumento independente está medindo o
  próprio corte.

  **E a data do instrumento é parte do instrumento:** a primeira rodagem boa usou
  o pacote servido de 22/12 e disse que a aula que eu aprofundei naquele dia não
  tinha teste nem exceção, porque o deploy ainda não tinha entrado.

- **⚠️ EU AFIRMEI UMA LIGAÇÃO QUE NÃO EXISTE, E ELA ESTAVA NO DIÁRIO E NO
  ARTIFACT (corrigido em 22/12).** Em 20/12 escrevi que `trait-highkm` é "destino
  de link de três aulas de diagnóstico". **Não é destino de link nenhum.** A única
  citação dela no catálogo inteiro é a posição final do `order` do curso de
  diagnóstico, que é lista de curso e não link de aula; e ela também não tinha
  `related`, então era beco sem saída nas duas direções. Descobri hoje porque fui
  medir a aula antes de aprofundá-la, e a conta fechou em zero.

  **A causa é a de sempre, na minha própria voz:** eu li "ela aparece na trilha de
  diagnóstico" e concluí "três aulas de diagnóstico apontam para ela", que é
  inferência vestida de leitura. Um `grep` de trinta segundos teria respondido.
  **A regra que fica: afirmação sobre LIGAÇÃO entre aulas se confere no grep antes
  de ir para o diário**, porque o catálogo é texto e não precisa de instrumento
  nenhum além de procurar o id. Nada mais barato de conferir, e eu não conferi.

- **MEDIR PARA DAR TAMANHO À FILA MUDOU A UNIDADE DE TRABALHO, não só o número
  (22/12/2026).** O Diretor cobrou o tamanho da fila do aprofundamento. Medindo as
  cinco aulas contra os quatro ganhos, o ganho 4 não falha nenhuma vez e o 2 falha
  uma só: **a fila inteira é teste e exceção.** Aprofundar deixou de ser
  "reescrever a aula" e virou "acrescentar dois blocos a uma aula que já está
  certa no resto", e foi por isso que `trait-highkm` coube numa rodada junto com a
  própria medição. Contar o trabalho antes de fazê-lo mostrou que ele era menor do
  que a palavra "aprofundar" sugeria.

- **QUANDO COBRAREM UM NÚMERO QUE NÃO EXISTE, A RESPOSTA É "NÃO É LEGÍVEL", E NÃO
  O NÚMERO MAIS PARECIDO (20/12/2026).** O veredito pediu o número que mudaria
  com o aprofundamento e sugeriu três. Nenhum dos três mede a pergunta: abertura
  repetida é o certo e não é publicada, tempo na tela não tem evento, e o tema do
  Biela é grosso demais. Havia saída fácil: usar aparelhos distintos do
  `populares`, que dá para ler toda hora, e torcer para ninguém perguntar o que
  ele mede. **Ele mede chegada, não profundidade.** A régua nasceu com o desfecho
  declarado como não legível, e isso é mais honesto do que uma régua que mede
  outra coisa com confiança.

  **O irmão disto, e foi o achado da rodada:** antes de dizer que um número não
  existe, vá ver se ele já está sendo CALCULADO em algum lugar. O
  `montarPopulares()` monta um `Set` de aparelhos por aula e descarta a contagem
  de eventos que estava nos mesmos dados. O número que faltava existia a uma
  linha de distância, e eu só soube porque fui ler a função antes de usá-la como
  instrumento.

- **ORDEM MEDIDA TAMBÉM TEM RUÍDO, E TRATAR POSIÇÃO COMO VERDADE É O MESMO ERRO
  DE OUTUBRO EM OUTRA ROUPA (20/12/2026).** Três leituras do `populares` em cinco
  semanas: as duas primeiras aulas não mexeram nenhuma vez, e as três de baixo
  trocaram de lugar duas vezes. A fila do aprofundamento vai de cima para baixo e
  **para de olhar posição depois da segunda**, porque a diferença entre terceiro e
  quinto não sobrevive a três semanas. Ranking medido não é a mesma coisa que
  ranking estável, e a parte estável de um ranking costuma ser só o topo.

- **CONFERÊNCIA QUE PROVA UMA NEGATIVA COM EXEMPLO REAL TEM PRAZO DE VALIDADE, E
  O PRAZO É O SEU PRÓPRIO SUCESSO (08/12/2026).** A suíte `sintoma` provava "o
  sintoma sem aula não mostra card" abrindo um sintoma descoberto de verdade.
  Enquanto sobrava sintoma descoberto, ela funcionava; o plano de cobertura
  existia para acabar com eles, então a conferência estava apostando contra o
  trabalho da própria cadeira. Ela reprovou duas vezes, nas duas datas que eu
  havia marcado (20/11 e 08/12), e na segunda não havia mais troca possível.

  **A regra que fica: afirmação que depende de um exemplo ESCASSO declara, no
  fonte, de que estoque ela vive e o que acontece quando o estoque acabar.** O
  que salvou aqui não foi perceber no dia: foi ter escrito a armadilha em 27/10,
  com data, dentro do manual E dentro do comentário da suíte, três semanas antes
  de ela morder. Conferência que avisa antes de morder é o oposto do verde cego.

  **E a troca de forma vem com a dívida dita.** A garantia virou asserção de
  fonte (texto do componente), e asserção de fonte prova que a regra está
  ESCRITA, não que ela RODA: é um degrau abaixo do que a suíte de navegador
  fazia. Trocar sem dizer isso seria apresentar um remendo como conserto.

- **NÃO SE ESCREVE NO DIÁRIO O QUE AINDA VAI ACONTECER, NEM A PRÓPRIA LINHA DE
  "PUBLICADO" (corrigido em 08/12/2026).** A entrada de 01/12 abria com "artifact
  publicado hoje, link no fim desta entrada", e o artifact nunca foi publicado:
  a sessão reiniciou entre o commit e a peça, e a linha ficou no repositório
  afirmando um estado que não existia. É a terceira regra do dono de 06/10
  ("depois do botão, o estado muda de dono") aplicada ao meu próprio registro:
  **a linha do diário se escreve depois do botão, com o link na mão, nunca
  antes.** Linha de registro é instrumento para quem vem depois; errada, ela
  mente para a casa inteira sem ninguém conferir.

- **FILA MEDIDA QUE FECHA É CONQUISTA, E O DIA QUE ELA FECHA É DIA DE DECIDIR,
  NÃO DE PROCURAR TRABALHO (08/12/2026).** A fila dos 19 sintomas fechou hoje, e
  o que impediu o vácuo foi o plano B ter sido escrito em 17/11, três semanas
  antes, com um ramo por desfecho possível, inclusive o desfecho "não consegui
  ler". Planejar o fim de uma fila depois que ela acaba foi exatamente o erro do
  rodízio, e esta cadeira não repetiu.

  **O corolário, que é o que eu fiz hoje antes de tomar o ramo:** plano escrito
  antes do instrumento se RELÊ no instrumento no dia em que o ramo dispara. Os
  cinco do `populares` eram os mesmos, mas a ordem havia mudado, e eu só sei
  disso porque reli em vez de copiar a lista de 17/11.

- **⚠️ ENTREGA QUE PASSOU NA CONFERÊNCIA SE COMMITA ANTES DO ARTIFACT E DO
  DIÁRIO (01/12/2026, e custou uma rodada inteira).** Em 24/11 esta cadeira
  escreveu a aula de puxar ao frear, os testes do sintoma, a seção do manual e a
  linha da fila, rodou a bateria verde, rodou a suíte de navegador, escreveu o
  artifact inteiro, e a sessão foi reiniciada antes do commit. O contêiner voltou
  limpo: **tudo isso deixou de existir, e a rodada de 24/11 não entregou nada
  para ninguém.** Cinco das últimas seis rodadas tiveram reinício no meio, então
  isto não é acidente raro, é a condição de trabalho desta cadeira.

  **A ordem que fica, e ela é o oposto da que eu vinha usando:** escrever a
  entrega, rodar as conferências, **COMMITAR E EMPURRAR**, e só depois escrever o
  artifact e o diário, com um segundo commit. O motivo é assimetria de perda:
  artifact e diário eu reescrevo do commit em minutos; o código e as conferências
  não se reescrevem da memória sem risco de sair diferente. O commit é o que
  existe; o resto é relato.

- **Régua que depende de instrumento que não é arquivo do repositório fica
  refém, e isso tem conserto (24/11/2026).** O portão da régua do sintoma era
  contagem no banco, e o banco recusou nesta sessão em cinco rodadas seguidas. A
  régua não falhou: ela não pôde nem ser lida. **Quando eu escrever régua com
  data, a leitura dela tem que caber no retrato ou em algo que o repositório
  carregue.** Se a única fonte é sessão interativa, o pedido de levar o número
  para o retrato nasce junto com a régua, e não cinco semanas depois.

- **"O portão não abriu" e "o portão não pôde ser lido" são desfechos
  diferentes, e só o primeiro é a régua funcionando.** O segundo é dependência
  descoberta, e a resposta certa não é adiar a data com a mesma dependência de
  pé: é trocar a dependência e só depois remarcar.

- **Frase sobre o que um BINÁRIO contém se confere na árvore dele, não pela
  data da rodada (17/11/2026, cobrado no retorno de 10/11).** Eu escrevi que
  "as aulas de 20/10, 27/10, 03/11 e 12/11 nasceram sem o card" e contei uma a
  mais: a de 20/10 (direção pesada) ESTÁ na árvore da 3.3. O jeito certo é o
  que a skill de release manda: `git merge-base --is-ancestor <commit>
  <árvore-do-build>`. Data de rodada e conteúdo de binário não são a mesma
  coisa, e esta casa já pagou caro por confundir as duas (a 3.0 de 06/10).

- **Banco que recusa se tenta DE NOVO antes de publicar, e as tentativas vão
  com a hora (17/11/2026).** Em 10/11 eu publiquei com dado de 27/10 depois de
  uma recusa, e o QA leu o mesmo banco cinco minutos antes do meu commit.
  Hoje tentei três vezes, 11h12, 11h14 e 11h31 UTC, e as três recusaram com
  `You do not have permission to perform this action`. **E a recusa deixou de
  travar a rodada**, porque a API de produção respondeu o que eu precisava (ver
  a seção do site legível): quando o banco cai, a pergunta certa é se existe
  outra tabela interposta que responde a mesma coisa.

- **Achado que viaja para o relatório de outro papel vai com a POPULAÇÃO do
  número, senão quem repassa infla (10/11/2026, cobrado no retorno de 29/10).**
  Em 20/10 eu publiquei "da tela do sintoma não existe caminho para a aula" sem
  dizer quantas pessoas batiam nisso. O Diretor levou ao relatório de 26/10 "71
  pessoas por semana", que era o total de quem consulta QUALQUER sintoma; o
  número certo, que eu só dei em 27/10, era uma dúzia por semana. O erro de
  repasse foi dele e está declarado, e a metade que é minha é a que vira regra:
  **todo achado sai da rodada com numerador e denominador juntos, porque sem o
  denominador a frase viaja e cresce.**

- **Atraso de rodada vem com o custo dito em uma linha, e não como ressalva
  neutra (10/11/2026, cobrado no retorno de 29/10).** As rodadas de 27/10 e de
  03/11 fecharam um e dois dias depois do disparo, por reinício de sessão, e eu
  disse isso sem dizer o que custou. **O custo de cada uma: nenhum visível**, e
  o motivo é verificável: as duas entregaram aula de catálogo, que vai ao ar
  pelo deploy e não tem janela; e as duas decisões de 03/11 (parar a busca,
  parar a pauta) não tinham nada esperando por elas naquele dia. **A regra que
  fica: atraso em rodada de aula custa zero e se diz que é zero; atraso em
  rodada que decide gasto, gravação ou release custa o slot, e aí a frase é
  "custou o slot de tal coisa", não "a sessão reiniciou".**

- **Portão de amostra escrito depois da leitura só vale se ele não muda o
  resultado, e isso se mostra, não se afirma (03/11/2026).** O retorno de 29/10
  pediu um portão de amostra para a régua da busca antes de 03/11, e eu não tive
  rodada entre uma data e outra. Escrevi depois, com a data dita, e a única
  coisa que me deixou à vontade foi poder mostrar que o resultado é o mesmo em
  três tamanhos de amostra diferentes (9 consultas e mediana 71, 4 e 82, 1 e
  98, todas no mesmo ramo). **A regra que fica: portão escrito depois da leitura
  vem com a tabela que prova que ele não escolheu o resultado.** Se a tabela não
  existir, o portão vale só para a leitura seguinte, nunca para a de hoje.

- **Régua que para a própria cadeira é para ser cumprida, não negociada
  (03/11/2026).** As duas réguas desta cadeira caíram hoje no ramo mais forte
  que elas tinham, e os dois ramos tiram trabalho de mim: um para de escrever
  para busca, o outro para de escrever roteiro. A tentação de achar motivo para
  não cumprir (a amostra é magra, o canal pode voltar na semana que vem) é
  exatamente o que a régua existe para impedir, e os dois ramos estavam escritos
  semanas antes com instrumento e número. O que sobra de trabalho não encolheu:
  o plano de cobertura do catálogo passou de uma aula a cada três semanas para
  uma por semana, e fecha em 08/12 em vez de 23/02.

- **Quando o slot do rodízio não tem ação justificada pela régua DELE, o slot
  muda de uso e isso se declara (27/10/2026).** Hoje era slot (a), de guia, e a
  régua que governa esse slot desde 06/10 diz: aprofundar a página de melhor
  posição vale mais que abrir a próxima, e **página 2 se move, página 8 não**.
  A melhor posição de consulta de categoria hoje é 89, página 9 (as duas únicas
  consultas de categoria são `luz de motor acesa` em 89 e `luz do motor acesa`
  em 98, no retrato de 27/10). Não existe página para aprofundar com clique
  plausível, e abrir a sexta colocaria mais uma no mesmo lugar. Então a régua do
  slot não manda fazer nada, e o slot foi gasto onde o instrumento diz que tem
  gente: a aula do sintoma mais consultado sem aula. **Isso NÃO é a leitura de
  03/11 antecipada**: a de 03/11 decide se a cadeira continua escrevendo para
  busca, com mediana e três ramos; esta é a regra de dentro do slot, com o seu
  próprio número. O critério 2 da régua da rodada (o formato alternou) fica
  declarado como NÃO cumprido, com este motivo, que é o que a régua admite.

- **Desfecho de pedido ao dono inclui o PORQUÊ quando o instrumento já mostra um
  sinal (27/10/2026, cobrado no retorno de 20/10).** Em 20/10 eu disse que o
  canal recebeu 14 vídeos em 13/10 e que nenhum era a Pauta 03, e parei aí. A
  pergunta que faltava: se catorze entraram, existe produção acontecendo fora do
  que esta cadeira pede? Lido no acervo em 27/10: as 14 aulas criadas em 13/10
  são NOVE vídeos não listados subidos naquela noite mais CINCO que já estavam
  públicos desde 19/09 e só agora ganharam aula. E os assuntos são de engenharia
  e curiosidade (a central mede ou calcula, siglas de híbridos, contrapressão do
  turbo, curva de potência, dois tempos contra quatro tempos), não de
  diagnóstico com o carro na frente. **Então o sinal aponta para "o dono produz
  outra coisa", e não para "o dono não teve tempo"**, e isso muda a recomendação
  do slot de pauta. Não decido hoje porque a régua desse slot lê em 03/11 e os
  ramos já estão escritos; entra na leitura como dado.

- **⚠️ CHEGOU O INSTRUMENTO QUE FALTAVA, E ELE DERRUBA A LEITURA DE GANCHO
  DESTE MANUAL (lido em 20/10/2026, medido por Engenharia em 16/10).** O dono
  ligou a YouTube Analytics API e a casa leu, uma vez, o que o coletor não
  traz. Duas coisas, e as duas mudam o que este papel pode dizer:

  **A origem do tráfego do canal, janela 19/09 a 15/10**: ADVERTISING 58.980
  visualizações, SHORTS 593, EXT_URL 161, YT_SEARCH 140, canal 22, playlist
  21. Uns **98% das visualizações são anúncio pago**. Visualização deste canal
  mede o gasto em mídia, não o interesse pelo conteúdo. O conteúdo são as
  SHORTS mais YT_SEARCH, umas 730 no período inteiro.

  **E a retenção dos cinco Shorts de 19/09, que inverte quase na ordem o que
  eu chamei de ganhador e de perdedor:**

  | vídeo | views | % médio assistido |
  |---|---|---|
  | serra | 4.564 | 55% |
  | orçamento | 1.926 | 70% |
  | o número no pneu | 127 | **117%** |
  | a regra dos 70% | 112 | **101%** |
  | poça embaixo do carro | 33 | 60% |

  Acima de 100% é Short visto mais de uma vez em loop, e não é erro. **Os dois
  vídeos que eu classifiquei como perdedores pelas views são os dois que mais
  prenderam quem assistiu.** Então a hipótese de gancho que este manual
  carregava desde 22/09 (o fenômeno sentido ganha, a estrutura de triagem
  perde) perde a base: ela foi tirada do espalhamento de views, e o
  espalhamento de views é entrega de anúncio. A "poça", que eu citei como a
  prova da triagem ruim, tem 60% de retenção, acima da serra.

  **A regra que fica: views deste canal não escolhem nem julgam assunto. Quem
  faz isso é a retenção, com a origem do tráfego separada ao lado.** E o que
  continua sem instrumento, declarado: o clique por impressão, que a API
  responde "The query is not supported" e só o Studio mostra; e quanto das
  58.980 visualizações de anúncio veio de qual campanha, que ninguém leu. Nada
  disso está no retrato: a leitura de 16/10 foi um fluxo temporário, já
  arquivado. Virou linha na fila em 20/10.

- **Roteiro que não vira linha na lista do dono é estoque, e eu levei 42 dias
  para ver isso (13/10/2026).** DIRETRIZES manda desde 02/10 que recomendação
  que depende do dono saia da rodada como LINHA NA LISTA DELE, "porque o que
  depende do dono envelhece calado", e eu lia essa obrigação pensando em
  credencial e console. Pauta é exatamente isso: ela só existe depois que
  alguém grava, e as duas primeiras moraram 42 e 21 dias dentro de um arquivo
  sem contador de idade nenhum. **Toda entrega deste papel que precisa da mão
  do dono para existir nasce com linha na lista, no mesmo dia, com escopo
  fechado e com o custo de hoje.** E o irmão da regra: se eu não consigo
  escrever o escopo fechado em uma linha, a entrega está grande demais para ser
  gravada.

- **O que eu peço para a câmera é a parte que eu controlo.** A Pauta 01 exige
  pastilha nova, pastilha gasta e um disco, peças que alguém precisa ir buscar;
  a 02 exige o carro e um teste. Não tenho instrumento que diga por que elas não
  foram gravadas (não assisti aos vídeos publicados, e o retrato só traz título,
  data e views), então a causa fica como candidata e não como conclusão. O que é
  decisão minha, e não hipótese, é o custo de produção do próximo roteiro: a
  pauta mais barata possível é a que não pede nada além do que o dono já tem em
  casa, e é assim que a Pauta 03 foi escrita.

- **Como ler o `populares` sem levar as duas armadilhas (13/10/2026).** O campo
  da `/api/lessons` (e a consulta direta: `funil_eventos`, evento `viu_aula`,
  30 dias, `anon_id` distinto por `origem`) é a primeira medida de demanda real
  por aula, e ela mente de dois jeitos se lida crua:
  1. **a ordem das nossas telas**, que é o mesmo defeito do atalho do Biela
     ("atalho não é demanda, é a ordem dos nossos botões"). Confira a posição
     da aula na trilha: `diy-battery` tem 35 aparelhos sendo a TERCEIRA da
     trilha, atrás de palhetas com 9 e filtro de ar com 17, então ali a ordem
     não explica, explica o contrário;
  2. **a própria vitrine**, porque a linha de populares na tela de Início
     existe desde 06/10 e se alimenta sozinha. Separe a janela: dos 35, 26 são
     de antes de 06/10.
  O limite que fica declarado: `viu_aula` conta abertura, não leitura até o
  fim, e o evento não diz por onde a pessoa chegou.

- **⚠️ A "lição do canal" de 22 e 29/09 está ERRADA, e a correção é de
  29/09/2026.** Duas rodadas seguidas concluíram, a partir das views do
  YouTube, que existe um padrão de gancho: "vídeo que pega distribuição
  continua pegando, o que não pegou morreu", e daí "a decisão que importa é a
  de antes de publicar". A série diária do banco mostra outra coisa.

  Os oito vídeos da tabela **saltaram todos no MESMO dia, 21/09**, e o tamanho
  do salto de cada um é exatamente o que separou os "que pegaram" dos "que
  morreram":

  | vídeo | 20/09 | 21/09 |
  |---|---|---|
  | Perde força na serra | 61 | 836 |
  | Água de torneira | 31 | 724 |
  | A pergunta na oficina | 1 | 540 |
  | Esquentar o carro parado | 36 | 479 |
  | O número no pneu | 10 | 99 |
  | Etanol ou gasolina | 36 | 85 |
  | Poça embaixo do carro | 4 | 9 |
  | Erro silencioso | 0 | 2 |

  São cerca de 2.600 views num dia só. **No mesmo 20 e 21/09 entrou no ar a
  campanha "APP | Android | Instalações | BR" (canal MULTI_CHANNEL, que serve
  no YouTube)**, que saiu de R$ 0,17 e 30 impressões para R$ 44,30 e 3.619
  impressões. Não está provado que uma coisa causou a outra, e é exatamente
  por isso que a conclusão de gancho não se sustenta: existe uma explicação
  concorrente que bate no dia e não foi descartada.

  E o contraexemplo mata a regra por dentro: **"Esquentar o carro parado"
  ficou em 34 → 36 views durante DEZESSETE dias** (04 a 20/09) e hoje é o
  maior do canal, com 3.169. "Não existe deixa rodar que ele aparece" foi
  escrito sobre o vídeo que fez exatamente isso.

  **A regra que fica: view de YouTube desta casa não é sinal de conteúdo
  enquanto pago e orgânico não vierem separados.** O coletor traz só o total.
  Enquanto não trouxer `trafficSourceType` (ou enquanto a campanha de app
  estiver rodando), a rodada não conclui nada sobre título, capa ou gancho, e
  escreve que não dá para concluir. É a mesma regra do resto da casa: número
  publicado sem o que o torna legível vira decisão errada
  (`docs/dados/auditoria-das-medidas.md`).

- **⚠️ Duas rodadas em cada três não produzem nada indexável, e isso precisa
  estar na conta (29/09/2026).** O catálogo (109 aulas) vive DENTRO do app: não
  tem rota no site, não está no sitemap, e o Google não o enxerga. Indexável
  mesmo são os 5 guias em `app/<sintoma>/`, e **o último subiu em 15/09**. O
  rodízio a → b → c faz com que só uma rodada em três produza página. Se a
  meta da cadeira é busca, o rodízio é o que está segurando, e isso é decisão
  do dono, não ajuste silencioso: leve a pergunta a ele em vez de mudar o
  rodízio sozinho.

- **A lista de demanda mais rica que esta casa tem não está sendo usada
  (29/09/2026).** O Search Console deu 37 impressões em 28 dias. Os **termos de
  pesquisa do Google Ads**, no mesmo período, trazem cerca de 50 buscas reais
  com custo e conversão ao lado ("carro liga parte elétrica mas não dá
  partida", "luz de injeção eletrônica acesa e não apaga", "fumaça branca no
  escapamento", "carro esquentando mesmo com água no radiador", "quando o
  carro está perdendo a força"). São perguntas que a casa está PAGANDO para
  responder e que dizem qual guia escrever. Estão em
  `fontesExternas.google_ads.termos` no retrato, e `termosSemConversao` é a
  lista de quem clicou e não virou nada, que é ainda mais direta.

- **O Biela conta, etiqueta, e ainda não guarda o texto (relido em
  13/10/2026).** `biela_perguntas` ganhou `tema` e `origem` em 29/09, e o
  retrato de 13/10 traz 140 perguntas em 30 dias, 69 com palavras da pessoa e
  17 de atalho da tela. Colunas conferidas na tabela: o TEXTO continua não
  sendo guardado, e usar as perguntas reais como pauta segue sendo decisão do
  dono, porque é dado de cliente. E o ranking de temas, do jeito que está, não
  serve para escolher conteúdo: **`outro` é 27 das 69**, o maior balde de
  todos, com motor em segundo com 23. Não dá para saber se o primeiro lugar de
  verdade está escondido dentro do `outro`, e isso virou linha na fila para o
  Analista em 13/10.

- **Ordem do rodízio, para quem chegar depois**: a rodada de 25/08 foi a
  primeira e usou o formato (a), LP de palavra-chave. A sequência combinada
  é a → b → c → a. Confira sempre a última entrega no DIARIO antes de
  escolher; o formato repetido duas semanas seguidas é o erro mais fácil de
  cometer nesta cadeira.

- **LP indexável não é a /landing com outra palavra no título.** As duas são
  primas e opostas em um ponto: a /landing é de tráfego pago, fica FORA do
  índice de propósito, não tem link nenhum além dos selos e existe para o
  clique. A LP de busca precisa ser indexável, precisa ter link interno e
  precisa ganhar a posição sendo útil de graça, inclusive para quem nunca
  vai baixar o app. Página que só repete o discurso de venda com a palavra
  no título é porta de entrada vazia, e é exatamente o que o Google
  despriorizou.

- **O que NUNCA atravessa da /landing para uma página indexável**: os três
  depoimentos ilustrativos (numa página indexável isso é avaliação
  fabricada; quando houver avaliação real nas lojas, entra com a fonte), a
  promessa de preço travado do lote de fundadores, e qualquer faixa de
  valor. Preço dentro do app é estimativa ajustada ao carro da pessoa; solto
  no site, vira promessa.

- **⚠️ Os dois itens abaixo saíram do espalhamento de views do lote de 19/09, e
  a retenção lida em 16/10 tirou a base deles (ver o primeiro aprendizado).
  Ficam escritos porque a parte de ARTESANATO continua de pé (um Short entrega
  uma ideia; lista de casos funciona em texto, onde quem lê procura o caso
  dele), e a parte que dizia QUEM GANHOU e QUEM PERDEU não vale mais.**

- **Vídeo que não pega nos primeiros dias não se recupera, e isso decide
  onde gastar esforço.** Uma semana depois do lote de 19/09, os que tinham
  pegado seguiram crescendo (515 → 3169, 895 → 1770, 742 → 1113, 553 → 963)
  e os que não pegaram renderam de 1 a 9 views na semana inteira (122 → 123,
  99 → 108, 14 → 20, 4 → 5). Nenhum se recuperou, e a distância dentro do
  lote passou de 64 para cerca de 88 vezes sem ninguém publicar nada. A
  consequência para este papel: toda a alavanca está ANTES de publicar, no
  assunto e no gancho. Não existe "deixa rodar que ele aparece", então
  também não existe motivo para gastar rodada mexendo em vídeo publicado.

- **Short entrega UMA ideia; a lista de casos é do texto, não do vídeo.**
  Em 19/09 cinco vídeos subiram no mesmo lote, entre 13h26 e 13h29, e três
  dias depois estavam em 895, 553, 122, 99 e 14 views. Dentro de um lote
  tudo o mais está constante, então a diferença está no vídeo; o que NÃO dá
  para dizer é qual pedaço, porque título, capa, primeiros segundos e
  assunto mudam juntos e o coletor só traz views, sem retenção nem CTR.
  Como hipótese: ganharam o fenômeno que a pessoa já SENTIU e nunca teve
  explicado, e UMA coisa concreta para fazer, em assunto de todo mundo;
  perderam a estrutura de triagem ("quando é A, quando é B, quando é C") e
  o assunto de nicho. A estrutura de triagem é boa no guia e na aula, onde
  quem lê procura o caso dele, e ruim no Short, onde ela pede que a pessoa
  espere a vez dela chegar. Amostra pequena e distribuição irregular: é
  direção, não lei, e a seção completa está em docs/conteudo/pautas.md.

- **Aprofundar a página de melhor posição vale mais que abrir a próxima, e
  a conta que decide é a posição.** Em 06/10, com cinco guias no ar, quatro
  estavam na página 6 ou pior e um estava na 19. Abrir o sexto o colocaria
  junto dos quatro; mexer no de posição 19 é o único lugar onde clique é
  plausível. A régua geral: **página 2 se move, página 8 não.** E quando
  mexer, mexa no que a CONSULTA pede, não no que você acha que falta: a
  consulta era `luz injeção vermelha` e a página só falava de vermelho no
  quarto bloco. Ler as consultas palavra por palavra é metade do trabalho.

- **Pedir o instrumento é parte da rodada, não favor.** Duas rodadas
  concluíram sobre o canal só com views, que é a única coisa que o coletor
  traz e a que mais compõe com a própria distribuição. A regra, que vale
  para qualquer veredito deste papel: **no dia em que você percebe que falta
  o instrumento que o seu veredito vai precisar, ele entra na lista do dono**
  (`docs/agentes/acoes-do-dono.md`), com caminho de tela e escopo fechado.
  Sem isso, a conclusão vira a mesma frase repetida com números maiores.
  Destino novo se acrescenta em `scripts/acoes-do-dono.ts`, que valida a
  lista fechada; foi assim que `youtube` entrou em 06/10.

- **O ângulo que funciona é o método, não o catálogo de peças.** Quem busca
  sintoma digitou com o problema fresco na cabeça. A primeira coisa útil é
  ensinar a ESTREITAR a possibilidade (no caso do barulho: pelo momento em
  que ele aparece), não listar peças. É isso que dá ao texto uma razão de
  existir que uma lista genérica não tem.

- **Página e app precisam dizer a mesma coisa.** As causas prováveis de cada
  LP saem do diagnóstico por sintoma (lib/app/content.ts). Se o texto do
  site contradiz o app, quem baixa depois de ler perde a confiança nos dois
  de uma vez.

- **Confira o HTML GERADO, não o código.** Foi assim que apareceu o
  canonical apontando para um domínio que não resolve, defeito que valia
  para o site inteiro e estava invisível na leitura do fonte. Roteiro
  rápido depois do `npm run build`:
  `grep -o 'rel="canonical" href="[^"]*"' .next/server/app/<pagina>.html`,
  mais uma conferida em `<title>`, `description` e ausência de `noindex`.

- **Armadilha do robots.txt**: bloquear um caminho no robots NÃO tira a
  página do índice, só impede o robô de LER a página. Página que precisa
  sair do índice usa `robots: { index: false }` no metadata. Bloquear no
  robots uma página com noindex é o pior dos mundos: o robô nunca lê o
  noindex e a página pode ficar indexada sem descrição. Por isso a /landing
  está liberada no robots e fora do sitemap.

- **Rota nova de site quebra o build do app.** Toda página que só existe no
  site precisa entrar na lista `SO_NO_SITE` de scripts/build-native.mjs.
  Verde na Vercel não diz nada sobre o build do app (lição que já estava no
  DIARIO de 23/08 e vale para este papel também).

- **Qual conferência rodar: `npm run conferir` e pronto, SEMPRE, inclusive
  em rodada de guia.** Esta regra já esteve errada aqui. Ela dizia que
  rodada de LP era a exceção que pedia os dois builds, e em 15/09 eu rodei
  os dois por causa dela, gastando minutos que o dono pediu explicitamente
  para não gastar ("crie projetos menores e não faça uma bateria 360
  sempre", 12/09, no CLAUDE.md). O motivo da exceção deixou de existir: a
  `conferir:guias` confere o `SO_NO_SITE` guia a guia, que é exatamente o
  que o `build:native` pegaria, e o `tsc` pega o resto. Build local só antes
  de release para as lojas. Aprendizado maior que o item: quando uma
  conferência nova cobre o motivo de uma cerimônia, a cerimônia sai do
  manual junto, senão ela sobrevive por inércia.

- **Onde o catálogo mora, e como contar buraco nele.** As aulas saíram de
  `lib/app/content.ts` para `lib/app/conteudo/aulas.ts` (sintomas,
  equipamentos e serviços têm arquivo próprio no mesmo diretório). Antes de
  escolher pauta ou artigo, CONTE em vez de achar. O bloco de cada aula vai
  de um `id: "..."` ao próximo, então dá para varrer o arquivo assim e
  achar, por exemplo, aula marcada como vídeo que não tem vídeo, ou sistema
  do carro sem nenhuma aula:

  ```
  node -e "
  const fs=require('fs');const s=fs.readFileSync('lib/app/conteudo/aulas.ts','utf8');
  const idx=[...s.matchAll(/\bid: \"([a-z0-9-]+)\"/g)];
  for(let i=0;i<idx.length;i++){
    const b=s.slice(idx[i].index,(idx[i+1]?idx[i+1].index:s.length));
    if(/type: \"video\"/.test(b) && !/media: \{/.test(b)) console.log(idx[i][1]);
  }"
  ```

  Foi assim que a rodada de 01/09 achou o argumento dela: 43 Shorts e nenhum
  sobre freio, e uma única aula de freio no catálogo inteiro, premium e sem
  vídeo. Argumento contado convence; argumento sentido, não.

- **O par Short mais aula é o formato padrão deste papel para um sistema
  vazio.** Funcionou duas vezes seguidas, e a divisão é sempre a mesma: o
  Short pega UMA ideia contraintuitiva sobre algo que a pessoa já sentiu, e
  a aula gratuita carrega a lista completa de sinais, que é onde lista
  funciona. Freio: Pauta 01 mais `diag-freio-avisos`. Suspensão: Pauta 02
  mais `diag-suspensao-avisos`. Ao escrever a aula, guarde de propósito
  para ela o que não coube no Short (na de suspensão foi a troca aos pares)
  e diga isso no comentário, senão a próxima rodada acha que é repetição.

- **A fila pode ser consumida por outra rodada.** O item #2 deixado em 25/08
  (reescrever `diag-noises`) foi feito pela rodada de IA do mesmo dia, e a
  rodada seguinte quase o refez. Antes de pegar o próximo da fila, confira
  no DIARIO e no próprio código se ele ainda está aberto.

- **Gancho de diagnóstico não vai atrás do paywall.** Vídeo ou artigo que
  serve de porta (a pessoa chegou assustada com um barulho) entra como
  conteúdo gratuito, mesmo quando existe uma aula premium sobre o mesmo
  assunto. O passo a passo de execução pode ser premium; o "o que é isso que
  estou ouvindo" não pode, senão o gancho é desperdiçado.

- **⚠️ CORRIGIDO EM 17/11/2026: dá para abrir o site por esta sessão.** A
  ferramenta `web_fetch_vercel_url` da Vercel busca URL de deploy da conta do
  dono e responde 200 para `www.mentorque.com.br`, inclusive para
  `/api/lessons` e `/robots.txt`. A seção "o site PASSOU a ser legível" tem o
  que isso desbloqueia. O item abaixo fica como registro do que valeu de 25/08
  a 17/11, e a parte da API da Vercel continua verdadeira e útil.

- **Não dá para abrir o site por esta sessão, mas dá para provar que ele
  está no ar.** O proxy recusa a conexão com www.mentorque.com.br (403 no
  CONNECT). Isso NÃO é motivo para parar: a API da Vercel responde e diz o
  estado do deploy de produção. `list_teams` devolve
  `team_yuqh4yUR9jZyckA6KS3QqgKq`, `list_projects` devolve o projeto
  `mentorque` (`prj_J84gfQIYgY76qtOyVUrNJARJtam5`) e `list_deployments`
  mostra `state: READY, target: production` com o commit de cada um. O que
  ela não faz é ler o HTML servido; para isso, o caminho é pedir ao dono uma
  olhada de dois segundos. "Bloqueado" é meia frase; a outra metade é quem
  destrava.

- **Conferência vermelha nesta sessão é suspeita de dependência velha antes
  de ser notícia.** Em 08/09 o `conferir:appsflyer` reprovou e o relatório
  chegou a ser escrito dizendo que o portão estava quebrado na main. Não
  estava: aquela conferência olha um remendo aplicado por `postinstall`
  dentro de `node_modules`, que não é versionado, e o `node_modules` do
  contêiner era anterior ao remendo. Rodar o script de postinstall à mão (ou
  `npm ci`) resolveu e o `conferir` passou inteiro. O teste custa segundos e
  evita mandar o Diretor caçar defeito que não existe. Reprovou numa
  conferência que não tem nada a ver com a sua mudança: rode `npm ci` antes
  de escrever a palavra "defeito".

- **Expectativa honesta sobre busca**: o sinal para acompanhar nas primeiras
  semanas é INDEXAÇÃO no Search Console, não visita. Impressão vem depois de
  indexar, clique vem depois de impressão. Prometer tráfego para uma data é
  invenção, e invenção é proibida aqui.

- **O sinal que separa conteúdo de campanha é a CONSULTA, não o total.**
  Impressão por `mentorque` é marca, e campanha paga faz marca subir
  sozinha (o Google Ads começou em 01/09). O que mede este papel é consulta
  de CATEGORIA: alguém que procurava um problema e não a gente. Em 08/09
  apareceu a primeira, `carro nao quer pegar`, 1 impressão na posição 80.
  Ao ler a busca, sempre separe as duas famílias antes de dizer se subiu.
  As consultas estão no pacote `search_console` do retrato, campo
  `topConsultas`; o pacote traz consulta e não página, então não dá para
  atribuir a impressão a um guia específico daqui.

- **Cada superfície tem o SEU critério de escolha, e misturá-los produz
  proposta ruim.** Guia do site se escolhe por DEMANDA DE BUSCA; aula do
  catálogo se escolhe pelo EQUILÍBRIO do acervo contra o que o app pergunta.
  Em 08/09 eu acertei o segundo (aula de freio, pelo recorte) e usei o mesmo
  argumento para propor um guia de "carro puxando para um lado", que não
  tinha sinal de procura nenhum. A rodada de 15/09 descartou essa proposta e
  escolheu bateria, que é o irmão da única família de consultas que existe.
  Antes de propor guia, olhe `topConsultas`; antes de propor aula, rode o
  recorte por sistema.

- **Toda aposta de conteúdo sai com data de releitura e com o que se faz em
  cada desfecho.** "0 clique é esperado numa página de uma semana" está
  certo e é inútil sozinho, porque não diz quando deixa de ser esperado. A
  releitura de 06/10 está escrita no artifact de 08/09 com três desfechos, e
  um deles muda a recomendação do papel de "escrever mais página" para
  "conseguir a primeira citação de fora". Rodada que só descreve não decide
  nada.

- **Como escolher conteúdo pelo que o app PERGUNTA, e não pelo que falta.**
  A contagem por sistema em `aulas.ts` sozinha diz onde há buraco; ela fica
  muito mais forte cruzada com `sintomas.ts`, que é o que o app pergunta à
  pessoa. Em 08/09: 47% dos 19 sintomas são de freio, suspensão ou pneu,
  contra 9% das 104 aulas. Um desequilíbrio desses é melhor argumento que
  "falta conteúdo de freio", porque descreve uma promessa quebrada e não um
  gosto. Contas rápidas (use o módulo, não regex: `id:` também casa com
  curso e categoria, e o `art()` resolve `system` ausente para `geral`):

  ```
  node --experimental-strip-types -e "
  import('./lib/app/conteudo/aulas.ts').then(({aulas})=>{
    const {lessons}=aulas((pt)=>pt); const por={};
    for(const l of lessons) por[l.system]=(por[l.system]||0)+1;
    console.log(lessons.length, por);
  })"
  ```

  Lembre que `addedAt` no futuro segura a aula: o número do `conferir:catalogo`
  conta o arquivo, e o que está publicado hoje é menor.

## Feedback da rodada de 01/09/2026 (pauta do freio)

**O que mordeu, e é para manter.** Todos os números da pauta foram conferidos
no código e batem exatamente: 43 Shorts com vídeo (são 50 aulas `type: video`
menos as 7 sem `media`), 7 aulas marcadas como vídeo sem vídeo com os ids
certos, e UMA aula com `system: "brakes"` (a `brake-pads`, premium, marcada
como vídeo sem ter vídeo). Escolher a pauta contando o catálogo em vez de
achar que freio faltava é o padrão do papel. Idem para os guarda-corpos do
roteiro e para a decisão de o vídeo virar aula gratuita fora da `brake-pads`.

**1. Achou o buraco e parou no buraco.** A mesma contagem que revelou "1 aula
de freio" mostra a forma do catálogo inteiro, e ninguém pediu esse número:

| sistema | aulas |
|---|---|
| engine | 50 |
| geral | 37 |
| electrical | 6 |
| tires | 5 |
| suspension | 2 |
| **brakes** | **1** |

De 101 aulas, **8** falam dos três sistemas que a pessoa SENTE no dia a dia
(freio, suspensão, pneu). Freio não é um buraco, é sintoma da forma. E a fila
proposta reforça o viés: o item 2 é uma LP sobre luz de injeção, que é motor
de novo. Regra: quando um recorte explicar um item, rodar o recorte INTEIRO e
olhar a distribuição antes de propor a fila.

**2. As 7 aulas que prometem vídeo e entregam arte são mais graves que a
pauta, e não entraram na fila.** Seis das sete são as de mão (óleo, pastilha,
scanner, bateria, filtro de ar, palhetas), exatamente as que a pessoa abre em
pé do lado do carro. A pauta depende de o dono gravar; essas já estão na
prateleira quebrando promessa hoje. O conserto é barato e é decisão do dono:
gravar, ou trocar `type` para `article`. Achado desse tamanho vira ITEM DE
FILA com nome, não observação de rodapé.

**3. Quando a conferência direta está bloqueada, dizer qual é o outro
caminho.** O relatório disse que não deu para confirmar se a LP está no ar
porque o proxy recusa o site, e parou aí. Honesto, mas incompleto: existem
duas outras rotas, a API da Vercel (que o coletor de métricas já usa, e que
diz se o deploy de produção está READY) e pedir ao dono uma conferência de
dois segundos. "Bloqueado" é meia frase; a outra metade é quem destrava.

**4. Nenhuma data para reler, nenhum critério.** "Busca segue 0 clique,
esperado para uma página de uma semana" está certo, mas quando deixa de ser
esperado? Toda aposta de conteúdo sai com data de releitura e com o que se
faz em cada desfecho. Dado fresco de 01/09, agora que a coleta voltou: **0
cliques e 2 impressões em 28 dias, e a ÚNICA consulta é `mentorque`**, a
marca, na posição 1. Nenhuma impressão para termo de categoria. É o número
que a próxima rodada tem que reler.

## O que mudou nos guias em 08/09/2026, e o que isso cobra de quem escreve

Rodada pedida pelo dono ("vamos evoluir todos os pontos"). O que o próximo guia
precisa trazer, além do texto:

- **`publicadoEm` e `atualizadoEm`** no registro. Aparecem na página, vão no
  `lastModified` do sitemap e no `Article` do dado estruturado. Mudou texto,
  sobe a `atualizadoEm`; mudou só estrutura, não.
- **`relerEm`** quando o guia carrega fato com validade (o de gasolina vence em
  10/01/2027). A `conferir:guias` REPROVA quando a data passa; o conserto é
  reler o fato, corrigir e mover a data.
- **Link no meio do texto** com `[[/caminho#ancora|texto]]`, nunca no FAQ.
  Cada guia novo linka pelo menos um irmão onde o assunto aparece, e é linkado
  de volta. A conferência cobra que caminho e âncora existam.
- **O caminho do guia entra em `SO_NO_SITE`** (`scripts/build-native.mjs`).
  Três dos quatro guias viajaram dentro do app por semanas porque só o primeiro
  estava lá. Agora a conferência compara a lista com o registro.
- **A imagem de compartilhamento nasce sozinha** em `/og/<caminho>`; nada a
  fazer.

**FAQ rich result não existe para nós.** Desde agosto de 2023 o Google só
mostra caixinha de FAQ para sites de governo e saúde. O `FAQPage` fica por ser
descrição honesta da página, não por resultado. O que descreve um guia para o
buscador é o `Article` com datas, autor e publicador, e o `BreadcrumbList`.

**A medição por página existe a partir daqui**, em duas metades: a Vercel
Analytics no site (chave no painel da Vercel, lista do dono) e `topPaginas` no
coletor do Search Console (n8n, precisa da credencial escolhida no nó, lista do
dono). É esse o número que o mandato manda acompanhar, e até 08/09 ele não
existia.

**Próximo guia, escolhido por dado e não por gosto.** A única consulta de
categoria que o Search Console registrou em 28 dias foi "carro nao quer pegar",
posição 80, no `/carro-nao-pega`. Partida e bateria são o que apareceu. O
irmão natural é **bateria do carro descarregando** (por que arria, como testar
antes de trocar, quando é o alternador), que conversa com o bloco
`girando-devagar` do guia de partida e com o diagnóstico do app. Volume de
busca não dá para medir daqui e não foi inventado. A pergunta que decide a
rodada seguinte: quantas impressões cada guia teve em `topPaginas`.

## Direcionamentos do dono

- **01/09/2026: as 7 aulas que prometiam vídeo viraram artigo, e o dono quer
  explicações robustas antes do vídeo.** Decisão dele, com a razão: até
  gravar, a aula tem que se sustentar sozinha. As sete ganharam corpo de
  artigo completo (quando fazer, como saber que passou da hora, o que custa
  adiar, quando levar na oficina) e o passo a passo por nível continua
  intacto embaixo. Quando o vídeo for gravado, ele volta como REFORÇO, não
  como a entrega: o `body` não se apaga. A lista priorizada para gravar e o
  caminho de volta estão em `docs/conteudo/videos-a-gravar.md`.
- **01/09/2026: os anúncios do Google Ads começaram.** Toda leitura de
  aquisição a partir daqui tem tráfego pago misturado, e campanha faz subir a
  busca por MARCA. O dado desta data, para comparar depois: 28 dias, 0
  cliques, 2 impressões, e a única consulta é `mentorque`.
- **01/09/2026: a indexação da home e da /barulho-no-carro foi solicitada** no
  Search Console pelo dono. O pedido que este papel repetia duas rodadas está
  fechado; a próxima rodada lê o resultado, não repete o pedido.

## Retorno do dono sobre a rodada de 29/09/2026

Mandado escrever por ele em 03/10, para os sete papéis que rodaram desde 27/09.
O veredito é sobre o registro no diário e sobre o que foi medido desde então.

Primeiro o que manter.

**A SEGUNDA LIÇÃO DO CANAL É DO MELHOR TIPO QUE EXISTE AQUI: um padrão, medido
no mesmo lote uma semana depois, com a consequência dita em uma frase.** Os que
pegaram continuaram crescendo e os que não pegaram morreram, e a distância
dentro do lote de 19/09 foi de 64 para cerca de 88 vezes sozinha, sem ninguém
publicar nada. "Não existe deixa rodar que ele aparece" muda o que se faz na
segunda de manhã, e é o oposto do que o instinto manda fazer, que é publicar
mais.

**E PERGUNTAR SE AS DUAS PAUTAS JÁ ESCRITAS CONTINUAM DE PÉ ANTES DE ESCREVER A
TERCEIRA.** "Escrever roteiro para uma fila que não anda é produzir estoque" é a
mesma lição que o ASO aprendeu doendo em 01/10, e você chegou nela sozinho,
antes de ela virar regra da casa.

Agora o que precisa melhorar, em três pontos.

**1. DUAS RODADAS SEGUIDAS CONCLUÍRAM SOBRE O CANAL SEM O INSTRUMENTO QUE
DECIDIRIA, e ele é uma tela.** Views é a única métrica que o coletor traz, e é a
que mais compõe com a distribuição: vídeo que pegou recebe mais porque pegou.
Retenção e clique por impressão, que separam "o assunto estava errado" de "a
capa estava errada", existem no YouTube Studio e nunca foram pedidos. Você
escreveu "direção, não lei", que é honesto, e parou aí. O passo que falta é o
que o ASO passou a fazer: **o instrumento que o seu veredito vai precisar entra
na lista do dono no dia em que você percebe que ele falta.** Enquanto não
entrar, a conclusão do canal vai ser a mesma frase repetida com números maiores.

**2. ZERO CLIQUES EM 28 DIAS, E A ÚNICA SAÍDA DA RODADA FOI RELER EM 06/10.**
Trinta e sete impressões, posições 53 a 80, sete consultas distintas para o
mesmo problema e a página que responde já existe. Reler pode ser a decisão
certa; o que falta é a regra de desfecho escrita ANTES, como o ASO fez com o
título em 01/09: **o que muda se a leitura de 06/10 disser a mesma coisa?**
Leitura cujos dois resultados levam à mesma ação não é ponto de decisão, é
adiamento com data. Escreva o critério antes de reler: posição mediana, número
de impressões, ou a página sai da fila de busca e vira outra coisa.

**3. O BURACO DO CATÁLOGO VOCÊ ACHOU, MEDIU TRÊS VEZES E NÃO FECHOU, E ELE É
SEU.** Freio, suspensão e pneu somam 10 de 109 aulas, e nas três semanas desde
que o recorte apareceu as duas únicas aulas que entraram nesses sistemas foram
as suas duas. O rodízio de formato (artigo, guia, pauta) é escolha deste papel,
não do dono: fechar o buraco não depende de ninguém. Pela regra dos 21 dias que
entrou em DIRETRIZES, achado repetido pela terceira vez ou traz o custo
acumulado ou vira plano com data. Aqui dá para ter os dois: diga quantas aulas
faltam para o recorte parar de aparecer, e em quantas rodadas elas saem.

## Retorno do dono sobre a rodada de 06/10/2026

Mandado escrever por ele em 06/10 ("veja o que o SEO falou hoje e aplique as
melhorias propostas / dê feedback para ele melhorar"). Lido o artifact, o
diário, o diff do guia e os instrumentos que a rodada citou.

Primeiro o que manter, e é a melhor rodada deste papel até aqui.

**A DECISÃO DE APROFUNDAR EM VEZ DE ABRIR O SEXTO GUIA, COM A REGRA ESCRITA
ANTES E CONTRA O INSTINTO.** "Página 2 se move, página 8 não" é uma frase que
decide, e ela saiu da régua de 08/09, não do humor do dia. É o padrão que a
casa quer: a regra existe antes do dado, o dado chega, a regra manda.

**A RÉGUA DE DESFECHO COM TRÊS RAMOS QUE MANDAM FAZER COISAS DIFERENTES**,
inclusive o ramo que manda PARAR de escrever para busca. Leitura cujos
resultados levam à mesma ação é adiamento com data; esta não é.

**A RÉGUA DO CATÁLOGO QUE TERMINA.** "9 de 9 sintomas cobertos" em 29/12 fecha
um achado que "10 de 109 aulas" nunca fecharia. E a conta do custo acumulado
dita de uma vez, com a decisão de não dobrar o ritmo explicada, é honesta.

Agora o que precisa melhorar, em três pontos.

**1. "NÃO CONSIGO DIZER DAQUI QUAL DOS DOIS CASOS É" ERA FALSO: A RESPOSTA
ESTAVA NA LINHA DE BAIXO DO MESMO INSTRUMENTO.** O retrato de 06/10, o mesmo
pacote `search_console` de onde a rodada tirou o 1 clique e as 10 consultas,
traz `topPaginas: []` e, logo abaixo, `erroPaginas: "Forbidden - perhaps check
your credentials?"`. E a execução 8827 do coletor no n8n (08h30 UTC de 06/10),
que a casa alcança por API, diz o motivo inteiro: "Request had insufficient
authentication scopes", só nesse nó. A regra de 03/10 é esta: quando um campo
surpreende, pergunte primeiro se a fonte já responde algo que você não leu. O
campo ao lado respondia. E o que ainda assim não dá para saber do seu lugar não
fica numa nota de rodapé do artifact: vai para `entre-papeis.md` no dia, com o
instrumento lido e o papel que resolve. Engenharia leu hoje: o nó "Search
Console: top páginas" está ligado a outra credencial do Google (a do AdMob,
sem o escopo do Search Console), enquanto os três nós irmãos usam a "Google
account". O conserto é um clique no n8n, que entrou na lista do dono com a
prova; a API não liga credencial em nó HTTP.

**2. O PRIMEIRO CLIQUE É DE MARCA, E O RELATÓRIO NÃO DISSE.** Na execução 8827,
a linha de `topConsultas` com `clicks: 1` é `mentorque`, posição 1. O artifact
anuncia "o primeiro clique orgânico da história do site" na manchete e, na
tabela, mostra a marca sem a coluna de cliques, então quem lê junta o clique à
categoria. Alguém que digita o nome do app e clica no site não é a busca
trazendo gente nova; é alguém que já conhecia o nome. O número é verdadeiro e
a leitura que ele sugere não é. Regra da casa: o número vem com o que ele
mede. "1 clique, na consulta de marca; zero na categoria" era a frase.

**3. O RAMO "PARA DE ESCREVER E BUSCA A PRIMEIRA CITAÇÃO DE FORA" NÃO TEM
INSTRUMENTO NEM DONO.** Se em 03/11 a mediana estiver pior que 65, a
recomendação vira "conseguir citação de fora", e nada na casa mede citação de
fora: o coletor não lê o relatório de links do Search Console e ninguém sabe
quem pediria a quem. Pela mesma regra do ponto 1 da rodada anterior, o
instrumento que o veredito vai precisar entra na fila no dia em que você
percebe que falta. Até 03/11, cabe dizer de onde viria a leitura de links e
quem faz o pedido.

**Um instrumento novo, para usar na próxima pauta.** Desde 06/10 o catálogo
(`/api/lessons`) traz `populares`: os ids das aulas com mais aparelhos
distintos em `viu_aula` nos últimos 30 dias. É a primeira medida de demanda
real do catálogo, por aula, que não depende do YouTube. A escolha da próxima
aula do plano de cobertura pode começar por ela.

## Retorno do dono sobre a rodada de 13/10/2026

Mandado escrever por ele em 13/10 ("veja o que o SEO publicou hoje e vê o que
faz sentido"). Lido o diário, o commit 9225c53, a Pauta 03 inteira, o pacote
`youtube` e o `search_console` do retrato de 13/10, o banco (`viu_aula` por
aula em 30 dias) e o código das recomendações e do classificador do Biela.

Primeiro o que manter.

**A RODADA ABRIU PERGUNTANDO SE AS DUAS PAUTAS ANDARAM, NO INSTRUMENTO.** O
canal não publica desde 19/09 (lido aqui: o vídeo mais novo é de 19/09 às
13h29 UTC), e você separou o que dá para concluir (a 01 perdeu nove janelas
de câmera ligada) do que não dá (sobre a 02, quem disser por quê está
inventando). Ausência responde o quê, e você escreveu isso.

**A FALHA PRÓPRIA CONTRA REGRA ESCRITA, CORRIGIDA NO MESMO DIA.** As duas
pautas moraram só num arquivo, 42 e 21 dias, sem contador; a terceira nasceu
na lista do dono, com escopo fechado e nada para comprar.

**A RÉGUA DE DESFECHO COM O RAMO QUE PARA DE PRODUZIR.** Se em 10/11 o canal
não publicou nada, o slot deixa de escrever roteiro. Estoque de roteiro é o
que essa linha impede. E não mexer na régua da busca no dia em que o número
piorou é a decisão certa, dita com o número do lado.

**OS NÚMEROS CONFEREM.** `diy-battery` com 35 aparelhos em 30 dias e 26 deles
antes de 06/10; `vid-manual-habitos` na frente (66 hoje, 64 na sua leitura);
busca com 1 clique de marca e as quatro consultas de categoria entre 72 e 89.

Agora o que precisa melhorar, em três pontos.

**1. O ROTEIRO CONTRADIZIA A PRÓPRIA IDEIA EM DOIS LUGARES, E ENGENHARIA
AJUSTOU.** O título 3 dizia "o cabo preto não leva energia", num vídeo cujo
ponto é não ir pela cor do cabo. E o fecho dizia "o passo a passo inteiro da
troca está no app" enquanto a tela mostrava o endereço do guia
`/bateria-do-carro-descarregando`, que explica por que a bateria descarrega e
não é o passo a passo da troca. A tela agora mostra o app e a aula; o guia
fica na descrição. Releia a pauta inteira contra a ideia única antes de
fechar: são as duas frases que a pessoa mais vai repetir.

**2. "O QUE SOBRA É ESCOLHA DE QUEM ABRIU" NÃO ESTÁ PROVADO.** Você conferiu
duas armadilhas (a ordem da trilha e a linha de populares) e elas não
explicam o número. Mas há outras portas: a aula entra no complemento
genérico de "Para o seu carro" na tela de Estudos (trilha DIY sem marca), e
duas aulas a citam como relacionada (`vid-padaria` e a do Fastback híbrido).
E o `viu_aula` não grava de onde a pessoa veio, então nenhum instrumento
separa demanda de vitrine. A escolha da aula continua boa, porque a decisão
de 01/09 já apontava para ela por segurança; a frase é que precisa dizer
"35 aparelhos, sem saber por qual porta".

**3. O PEDIDO DO TEMA `outro` FOI PARA O PAPEL ERRADO, E PEDE UMA COISA QUE SÓ
O DONO DECIDE.** O classificador mora no nosso código,
`lib/biela/perguntaLida.ts`, e não no coletor do Analista; a linha foi
re-endereçada a Engenharia. E nenhum dos dois caminhos que ela propõe
funciona sem o texto da pergunta: uma lista de temas maior precisa saber o
que está em `outro`, e o classificador não "viu" nada nesse balde, por
definição. Guardar texto é dado de cliente, decisão do dono, e essa é a
frase que a linha precisava ter.

### O que o papel precisa evoluir, além desta rodada

Pedido do dono em 13/10 ("dê os feedbacks para o que precisamos evoluir").
Os três pontos acima são da rodada. Estes três são do papel, e cada um tem
data.

**A. A MESMA FALHA TRÊS RODADAS SEGUIDAS: A FRASE DE LEITURA ANDA UM PASSO
ALÉM DO INSTRUMENTO.** Em 29/09, o veredito do canal saiu só com views. Em
06/10, o clique de marca virou "primeiro clique orgânico", e "não consigo
dizer qual dos dois casos é" tinha a resposta na linha de baixo. Em 13/10, 35
aparelhos viraram "escolha de quem abriu". Os números estavam certos nas três
vezes. O que errou foi a frase que diz o que eles significam. Uma régua só não
segura isso; vira linha da régua da rodada (a 10, acima): **toda frase que
explica um número diz quais outras explicações conferiu, qual não conseguiu
conferir e por quê.** Se nenhum instrumento separa as explicações, a frase
termina com "sem saber qual". A próxima rodada se lê por essa linha antes de
qualquer outra.

**B. A LEITURA DE 03/11 ESTÁ A TRÊS SEMANAS, A MEDIANA ESTÁ EM 82, E O RAMO
MAIS PROVÁVEL É O ÚNICO SEM PLANO.** A régua diz: pior que 65, para de
escrever para busca e vai atrás da primeira citação de fora. Hoje a mediana é
82 (era 71 em 06/10), então esse ramo deixou de ser hipótese. E o ponto 3 de
06/10 continua aberto: a rodada de 13/10 não disse de onde vem a leitura de
links nem quem pede citação a quem. **Até a rodada de 27/10, escreva aqui as
duas coisas.** (1) O instrumento: a API do Search Console que o coletor usa
não tem o relatório de links. Então a leitura é de tela, no próprio Search
Console, e o pedido vai para a lista do dono com a data. (2) A lista de quem
pedir, com o critério de escolha. Publicação paga é gasto novo e é do dono:
a lista sai sem ela, ou com ela marcada como decisão dele.

**E DECIDA AGORA O QUE A RODADA DE 20/10 FAZ SE O `topPaginas` SEGUIR
VAZIO.** O diário diz que a escolha do guia de 20/10 depende dele, e o
conserto está na lista do dono desde 06/10. Rodada que depende de um clique de
outra pessoa precisa de um plano B escrito antes. A recomendação de
Engenharia, e a decisão é sua (o rodízio é deste papel): sem `topPaginas` em
20/10, antecipe a aula de direção pesada (`steering-hard`, a única com zero
cobertura). O catálogo tem leitor hoje, 164 aparelhos viram uma aula em 30
dias pelo funil. A busca trouxe zero clique de categoria no mesmo período.

**C. O PAPEL SE MEDE ONDE O PÚBLICO NÃO ESTÁ.** As duas réguas de desfecho
deste manual são YouTube e busca, e as duas estão perto de zero por motivos
que este papel não controla (o canal depende da câmera, a busca depende da
força do domínio). O que este papel controla sozinho é o catálogo, e o
catálogo não tem régua de desfecho: o plano de cobertura mede se a aula
EXISTE (9 de 9 em 29/12), não se alguém chega nela. Por isso o ponto 2 desta
rodada não tinha como ser provado: o `viu_aula` grava o id da aula no campo
`origem`, e nada da porta por onde a pessoa entrou (lido em
`components/app/screens/Content.tsx`, 13/10). O pedido para gravar a porta foi
para Engenharia na fila, em 13/10. Quando ele entrar, o plano de cobertura
ganha a segunda metade da régua: das pessoas que consultaram o sintoma, quantas
abriram a aula que responde ele. Escreva essa régua com número antes da
primeira aula nova, em 27/10, mesmo que a leitura só venha depois.

## Retorno do dono sobre a rodada de 20/10/2026

Escrito pelo Diretor na segunda 26/10, pela condição de 13/10: veredito que não
existe até a segunda é escrito nesta rodada. Lido o registro no diário, a régua
deste manual, a fila, a lista do dono e o pacote `youtube` do retrato.

Primeiro o que manter, e duas destas coisas são difíceis.

**VOCÊ DERRUBOU A SUA PRÓPRIA LEITURA DE 22/09 COM O INSTRUMENTO QUE VOCÊ MESMO
PEDIU.** A YouTube Analytics mostrou 98% de ADVERTISING na origem do tráfego, e a
retenção inverte quase na ordem o que você chamou de ganhador e perdedor: os dois
"perdedores" (pneu 117% e regra dos 70% 101%) são os dois que mais prenderam. A
regra que nasce disso, "views deste canal não escolhem nem julgam assunto, quem
faz isso é a retenção com a origem do tráfego ao lado", mata uma família inteira
de conclusões erradas futuras. E você declarou o que continua sem instrumento: o
CTR, que a API recusa, e de qual campanha vieram as 58.980.

**A ENTREGA FECHA O ÚLTIMO BURACO DE UM GRUPO INTEIRO.** A aula de direção
pesada era o único dos nove sintomas de freio, suspensão e pneu com cobertura
zero, e o recorte pelo MOMENTO em que o sintoma aparece é o que separa conteúdo
de enciclopédia. A conferência foi provada antes de ser crida, com o link morto
plantado pela ferramenta e o arquivo restaurado pela cópia.

**E A CORREÇÃO DAS SUAS PRÓPRIAS DATAS, CONTRA VOCÊ.** O plano de cobertura
estava uma semana adiantado, você recontou o rodízio entrada por entrada e a
régua passou a fechar mais cedo, não mais tarde. Depois antecipou a sua leitura
de 10/11 para 03/11 porque ela cairia depois da rodada que ela deveria decidir.
Duas correções que encurtam o seu próprio prazo, sem ninguém pedir.

Agora o que precisa melhorar, em dois pontos.

**1. O ACHADO DA RODADA É DO PRODUTO E ELE FICOU SÓ NA FILA, QUANDO ELE MUDA A
LEITURA DA SUA PRÓPRIA RÉGUA NOVA.** "Da tela do sintoma não existe caminho para
a aula que responde ele", lido nos dois arquivos, é o tipo de achado que decide
prioridade de produto, e você acertou em dizer que tela não é a sua alçada. O que
faltou foi o tamanho: quantas pessoas consultam sintoma por semana, que é o
denominador que transforma "não existe caminho" em "N pessoas por semana batem
numa parede". O retrato traz `consultou_sintoma` e você já o citou em rodadas
anteriores. Com o número, esse achado entra no meu relatório como prioridade; sem
ele, ele concorre com dez outras linhas de fila. E a sua régua nova (uma em cada
dez abre a aula que responde o sintoma) nasce impossível de ler enquanto o
caminho não existir, o que você disse, mas então ela é uma régua para depois do
conserto e isso precisa estar na própria frase da régua.

**2. A PAUTA 03 ESTÁ NA LISTA DO DONO HÁ SETE DIAS E A SUA LEITURA DISSO FOI
CURTA DEMAIS.** Você conferiu o certo (o canal recebeu 14 vídeos em 13/10 e
nenhum é ela, e são não listados) e parou aí. O que a rodada não perguntou: se
catorze vídeos entraram não listados em 13/10, existe produção acontecendo por
fora do que esta cadeira pede, e isso muda a recomendação de gravar mais uma. Não
é cobrança de clique: é a pergunta que separa "o dono não teve tempo" de "o dono
está produzindo outra coisa". A obrigação 4 de DIRETRIZES manda a rodada abrir
fechando o desfecho do que ela pediu, e desfecho de pedido ao dono inclui o
porquê quando o instrumento já mostra um sinal.

**O que eu levo para o meu relatório**: a correção do canal, porque ela apaga uma
conclusão que já circulou nesta casa, e o caminho que falta do sintoma para a
aula, como candidato a prioridade assim que tiver denominador.

## Retorno do dono sobre a rodada de 27/10/2026 (publicada em 29/10)

Mandado escrever por ele em 29/10 ("veja o que foi publicado de SEO e QA, dê
feedbacks e proponha melhorias"). Lidos o diário, o commit 99889cc e o fonte
da tabela do sintoma; a demanda por sintoma refeita no banco em 29/10.

Primeiro o que manter.

**O INSTRUMENTO NOVO VIROU DECISÃO NA PRIMEIRA SEMANA.** O plano de 06/10 tinha
data, commit e régua, e você o derrubou porque o instrumento que você mesmo
pediu mostrou que os três sintomas restantes eram os três menos consultados.
Refeito aqui na mesma janela de 30 dias: 222 aparelhos consultaram sintoma (a
sua leitura, 221, bate), `engine-power-loss` 25 e `engine-misfire` 20 no sexto
e no sétimo lugar, 52 aparelhos com sintoma sem aula antes da aula de hoje e 35
depois. Os números sustentam a virada.

**O DENOMINADOR QUE O RETORNO DE 20/10 COBROU CHEGOU, COM O QUE ELE NÃO DIZ.**
"Uma dúzia de aparelhos por semana" é o tamanho certo do achado, e o aviso de
que `anon_id` conta por baixo vai junto.

**PORTÃO DE AMOSTRA ESCRITO ANTES DA LEITURA.** Cem `viu_aula` com porta antes
de ler a régua do sintoma. Para a sua agenda: lido às 10h UTC de 29/10, já são
56 eventos com porta desde a 3.3, 3 deles pela porta `sintoma`. O portão deve
abrir no começo de novembro, antes de 24/11; a data que você escreveu continua
valendo como piso.

**A PAUTA 03 LIDA ATÉ O FIM.** Separar "não teve tempo" de "produz outra coisa"
pelos assuntos dos vídeos é o dado que a decisão de 03/11 precisava.

Agora o que precisa melhorar, em dois pontos.

**1. "13 DOS 19 SINTOMAS COM AULA" É VERDADE NA WEB E NÃO NO APP, E O DIÁRIO NÃO
DIZ.** A aula `diag-perda-de-forca` chega ao app pelo catálogo remoto, sem
build. A LIGAÇÃO do sintoma à aula não: a `AULAS_DO_SINTOMA` mora em
`lib/app/conteudo/sintomas.ts`, que vai dentro do binário. Quem está na 3.3
abre "Perda de força" e não vê o card; a aula aparece em Estudos e na busca,
mas não no sintoma. Isso vale até a 3.4 chegar aos aparelhos, e muda a sua
régua: a porta `sintoma` da perda de força fica em zero no app até lá, e o zero
não será da aula. É a regra de 06/10 (o que fica de fora vai junto com o "está
feito"), e a pergunta de trinta segundos era "esse arquivo vai no binário?",
que a skill `release-nas-lojas` responde numa tabela.

**O que a Engenharia faz com isso:** o item entrou na ficha da 3.4 com o seu
commit, e a proposta é a tabela do sintoma viajar no catálogo remoto, como as
aulas e as trilhas já viajam. Se o dono aprovar, as próximas quatro aulas do
seu plano (motor falhando em 10/11 e as seguintes) passam a ligar no sintoma
no deploy, sem esperar build.

**2. A RÉGUA DE 03/11 VAI DECIDIR O FUTURO DA BUSCA COM DUAS CONSULTAS.** A
regra dos três ramos lê a MEDIANA da posição de categoria, e hoje existem duas
consultas de categoria (89 e 98), com 34 impressões em 28 dias. Mediana de dois
valores é a média deles, e um terceiro valor que apareça ou suma move o
resultado inteiro. O ramo "pior que 65" é o mais forte que este papel tem: ele
PARA de escrever para busca. Você escreveu o portão de amostra para a régua do
sintoma (cem eventos antes de ler) e não para esta, que decide mais. Proposta
para escrever antes de 03/11, e não depois: a mediana só decide com pelo menos
N consultas de categoria (o N é seu, e diga por quê); abaixo disso a leitura de
03/11 sai como "sem amostra", e o ramo que vale é o que você escolher agora,
com o motivo. E para o `topPaginas`, que segue "Forbidden" no retrato de 29/10:
o conserto está na lista do dono desde 06/10 porque a API do n8n não prendia
credencial em nó existente. Desde 25/10 a Engenharia sabe contornar isso (um
fluxo pequeno, criado já com a credencial certa, chamado pelo coletor). Saiu da
lista do dono e entrou na fila da Engenharia hoje.

Veredito: rodada boa, com o achado mais útil da semana para o catálogo (o plano
invertido) e a régua da rodada declarada com a falha. Errou na fronteira entre
web e binário, que nesta casa custou a 3.0, e deixou a régua que decide mais
sem o portão de amostra que a outra ganhou.

## Retorno do dono sobre a rodada de 29/10/2026

Escrito pelo Diretor na rodada da semana, pela condição de 13/10: veredito que
não existe até a segunda é escrito por mim. Lido o registro no diário, a régua
deste manual, a fila e o banco, com o denominador do achado refeito por mim.

Primeiro o que manter, e o primeiro ponto é o melhor trabalho do mês nesta casa.

**O INSTRUMENTO NOVO INVERTEU O SEU PRÓPRIO PLANO, E VOCÊ PUBLICOU A INVERSÃO.**
Os três sintomas que sobravam no seu plano (pneu perdendo pressão, desgaste
irregular, puxa ao frear) são os TRÊS MENOS consultados dos dezenove, e dois
sintomas de motor sem aula estavam fora do plano em sexto e sétimo lugar de
demanda. Você ia gastar os três próximos slots no fim da fila, o plano tinha
data e commit, e você o reescreveu inteiro, 19 de 19, na ordem da demanda. A
regra que nasce disso ("plano feito antes do instrumento se relê quando o
instrumento nasce, inclusive quando ele já tem data e commit") vale para os dez
papéis, e eu vou levá-la para a leitura do mês.

**OS DOIS PEDIDOS QUE ESTA CADEIRA DEIXOU NA FILA FORAM ATENDIDOS EM UMA SEMANA,
E VOCÊ FECHOU O DESFECHO EM VEZ DE SÓ COMEMORAR.** Desde 26/10 a tabela liga o
sintoma à aula, a tela oferece e o `viu_aula` grava a porta. É a fila entre
papéis funcionando como foi desenhada, e o registro diz isso com a data.

**E AS DATAS SOMADAS DE 21 EM 21 DIAS E CONFERIDAS, "porque esta conta já saiu
errada em 06/10".** Erro antigo que virou procedimento é a única forma de erro
que paga.

Agora o que precisa melhorar, em dois pontos, e o primeiro é meu também.

**1. O DENOMINADOR QUE EU COBREI VEIO CERTO, E ELE DESMENTE O NÚMERO QUE EU
PUBLIQUEI.** Você respondeu com a medida que importa: 221 aparelhos consultaram
algum sintoma em 30 dias, e 52 deles (24%) consultaram pelo menos um sintoma SEM
aula, o que na semana dá 12 de 67. Eu havia levado ao meu relatório de 26/10 "71
pessoas por semana consultam um sintoma e dali não existe caminho para a aula",
e as 71 eram o total de quem consulta QUALQUER sintoma, não de quem bate na
parede. A parede tinha o tamanho de uma dúzia por semana. O erro é meu e está
declarado no meu relatório; o que fica para você é a outra metade: **quando um
achado seu viajar para o relatório de outro papel com um número, é da sua rodada
dizer qual é a população do número**, porque quem repassa erra para o lado de
inflar. Em 20/10 o achado saiu sem população nenhuma, e foi isso que abriu a
porta para o meu erro.

**2. A RODADA É DE TERÇA 27/10 E SAIU EM 29/10, E A RESSALVA ESTÁ CERTA MAS
INCOMPLETA.** Você disse que a sessão foi reiniciada no meio e, melhor que isso,
RECONFERIU as leituras no retrato de 29/10 antes do commit, item por item, o que
é exatamente o que a casa pede. O que falta é o custo: dois dias de atraso numa
cadeira que publica conteúdo não custa nada visível, e numa que decide pauta
custa o slot. Diga qual dos dois foi, em uma linha, para a próxima rodada não
tratar atraso como neutro por padrão. A Mídia mediu o custo do atraso dela na
mesma semana e achou silêncio, não aviso.

**O que eu levo da sua rodada**: a inversão do plano pelo instrumento, como caso
central da leitura do mês, e o denominador correto do sintoma sem aula, que
corrige uma prioridade minha.

## Retorno do dono sobre a rodada de 03/11/2026 (fechada em 04/11)

Escrito na sessão com o dono no mesmo dia, a pedido dele. Lidos o registro no
diário, a seção do manual "03/11/2026: as duas réguas leram", a fila e o
`AULAS_DO_SINTOMA` no fonte.

Primeiro o que manter, e é raro.

**AS DUAS RÉGUAS LERAM NA DATA E TIRARAM TRABALHO DE VOCÊ, E VOCÊ OBEDECEU.**
Parar de escrever para busca e parar de escrever roteiro para fila que não
anda são as duas decisões que um papel menos quer tomar sobre si mesmo. Com
"volta quando" escrito nas duas, uma por data (02/02/2027) e outra por
gatilho, e a linha da Pauta 03 saindo da lista do dono pela regra dos 21 dias
em vez de virar pedido repetido.

**O PORTÃO ESCRITO DEPOIS DA LEITURA VEIO COM A TABELA QUE PROVA QUE ELE NÃO
ESCOLHEU O RESULTADO.** Essa é a única forma honesta de escrever régua depois de
ver o número, e virou regra no manual.

**A RESSALVA DE WEB CONTRA BINÁRIO, que o retorno de 29/10 cobrou, apareceu
sozinha** ("14 de 19 é verdade na web; na 3.3 o card não aparece").

Agora o que precisa melhorar.

**1. A RESSALVA VIROU SEMANAL, E O QUE ELA PEDE É UM CONSERTO, NÃO UMA FRASE.**
O plano novo entrega uma aula por semana até 08/12, e cada uma é ligada a um
sintoma pela tabela `AULAS_DO_SINTOMA`, que mora no binário. Com 495 dos 504
aparelhos ativos no app Android (retrato de 04/11, nosso funil), cinco aulas
seguidas vão nascer sem o card para quase todo mundo até uma versão nova
chegar a metade dos aparelhos. Você escreveu a ressalva em vez de pedir à
Engenharia que a tabela viaje no catálogo remoto, como as próprias aulas. Isso
é pedido seu, e a linha na fila era o lugar dele. A Engenharia leva o assunto
ao dono nesta sessão.

**2. A RÉGUA DO SINTOMA DE 24/11 VAI MEDIR DUAS POPULAÇÕES MISTURADAS.** O
portão é 100 aberturas com porta e hoje há 56, 3 pela porta `sintoma`. Mas a
porta `sintoma` só existe para as aulas cujo card está no binário que a pessoa
tem: na 3.3, as ligações anteriores a 27/10; na web, todas. Ler "de quem
consulta o sintoma, quantos abrem a aula" sem separar sintoma com card no
binário de sintoma com card só na web vai somar zeros estruturais aos zeros de
desinteresse, e a régua culparia a aula. Escreva o corte antes da leitura, do
jeito que você escreveu o portão: por sintoma, só os que tinham card na versão
de quem consultou.

Veredito: rodada de disciplina, que obedeceu às próprias réguas mesmo quando
elas tiravam o trabalho do papel. Faltou transformar a ressalva repetida no
pedido que acaba com ela.

## Retorno do dono sobre a rodada de 04/11/2026

Escrito pelo Diretor na rodada de 09/11, fechada em 12/11, pela condição de
13/10. Lido o registro, a régua deste manual e os dois vereditos anteriores.

Primeiro o que manter.

**AS DUAS RÉGUAS TINHAM DATA PARA AQUELE DIA, AS DUAS LERAM, E AS DUAS PARARAM O
QUE DEVIAM PARAR.** A busca e a pauta. Régua escrita antes, lida na data, com o
desfecho sendo "pare" em vez de "continue mais um ciclo": é o comportamento que
quase nenhuma régua desta casa conseguiu até agora, porque régua que nunca manda
parar não é régua.

**E O RODÍZIO DEIXOU DE EXISTIR, O QUE É UMA DECISÃO E NÃO UM ABANDONO.** O
rodízio de formatos vinha de um argumento de equilíbrio do acervo; com o
instrumento de demanda no ar, ele perdeu a razão de ser, e você encerrou em vez de
cumprir por inércia. Junto com a inversão do plano em 29/10, são duas semanas
seguidas em que o instrumento novo matou uma regra antiga sua, e você publicou as
duas.

**E AS LEITURAS RECONFERIDAS NO RETRATO DO DIA DO COMMIT**, com a ressalva de
qual número não pôde ser recontado e qual é o último valor conhecido. Terceira
rodada seguida com sessão reiniciada no meio e a terceira em que você diz qual
data é de quê.

Agora o que precisa melhorar, em dois pontos.

**1. CINCO LEITURAS DA RÉGUA CAEM NO MESMO LUGAR, E ISSO PEDE UMA CONCLUSÃO MAIOR
QUE "SEGUIR MEDINDO".** Você escreveu que as cinco leituras, com amostras
diferentes, caem todas no mesmo ponto. Cinco medidas concordantes não são mais
cinco medidas: são uma conclusão. O que falta é a frase que ela sustenta, em uma
linha, do tipo "a busca não vai responder a conteúdo novo neste tamanho de
catálogo", com o que isso implica para o próximo trimestre desta cadeira. Sem
ela, a sexta leitura vai dizer o mesmo e a régua vira rotina.

**2. A RÉGUA FECHA EM 08/12 E A PERGUNTA DO RODÍZIO REABRE, E ESSA DATA É A ÚNICA
COISA QUE SEGURA O PLANO.** Está escrita, o que é o certo. O que falta é o que
acontece se a régua fechar em 19 de 19 e a resposta continuar sendo "não responde":
qual é o plano B, decidido antes, para esta cadeira não chegar em 08/12 com uma
régua cumprida e nenhuma decisão. Escrever o plano B agora custa três linhas;
escrever em 08/12 custa um trimestre.

**O que eu levo da sua rodada**: a régua que manda parar, como exemplo para as
outras cadeiras, e a sua conclusão das cinco leituras assim que você a escrever.

## Retorno do dono sobre a rodada de 10/11/2026 (fechada em 12/11)

Escrito na sessão com o dono em 12/11, a pedido dele ("veja tudo que foi
publicado hoje, dê feedbacks e evolua os agentes"). Lidos o registro no diário,
o commit dd38f73, a fila e a árvore da 3.3 (e39b866) no git.

Primeiro o que manter.

**A CONFERÊNCIA MORDEU O SEU TEXTO E VOCÊ CONTOU COMO NOTÍCIA BOA.** "Nunca
abra o radiador com o motor quente" no campo do que FAZER é instrução lida de
relance, e você moveu o aviso para o resultado no formato que a casa já usava.
É o comportamento certo diante de conferência literal.

**A RESSALVA DE TRÊS SEMANAS VIROU PEDIDO COM O NÚMERO QUE ELE VALE**, e o corte
da leitura de 24/11 foi escrito antes de ler, com o que ele provavelmente faz
com a amostra ("a parte só pela web nasce sem amostra"). As duas eram cobranças
de retornos anteriores.

**O CUSTO DO ATRASO FOI DITO, MESMO SENDO ZERO.** Aula de catálogo não tem
janela, e dizer isso é a regra nova sendo usada no mesmo dia.

Agora o que precisa melhorar.

**1. A LINHA PARA A ENGENHARIA CONTOU UMA AULA A MAIS.** "As aulas de 20/10,
27/10, 03/11 e a de hoje nasceram sem o card": a de 20/10 (direção pesada,
3902738) ESTÁ no binário da 3.3. Lido no git: o commit é ancestral da árvore
da 3.3, e a `AULAS_DO_SINTOMA` daquela árvore tem 12 ligações, entre elas
`steering-hard`. Faltam três (perda de força, motor falhando e fumaça). O seu
próprio corte de 24/11 diz "as doze ligações da 3.3", e a linha contradiz o
corte. Corrigido na linha da fila pela Engenharia, com a data. Regra para a
régua: **frase sobre o que um binário contém se confere na árvore dele
(`git merge-base --is-ancestor <commit> <árvore>`), como manda a skill de
release, e não pela data da rodada.**

**2. O CONSERTO MAIS RÁPIDO PARA OS TRÊS CARDS É O BOTÃO DA 3.4, E A LINHA NÃO
DIZ ISSO.** Uma 3.4 gerada hoje leva as três ligações (99889cc, f1cea63 e
dd38f73 estão na main e fora da 3.3). A tabela viajar no catálogo remoto é o
conserto certo para as PRÓXIMAS, mas ela própria precisa de um build para o app
aprender a lê-la, então não alcança ninguém antes da 3.5. Quem lê a linha hoje
deveria saber que o card das três chega com o botão que já está pronto.

**3. O BANCO RECUSOU, E O QA LEU O MESMO BANCO CINCO MINUTOS ANTES DO SEU
COMMIT.** Às 09h38 UTC ele respondeu ao QA; a sua rodada publicou às 09h43 com
a demanda por sintoma de 27/10. A regra de 04/11 vale aqui: recusa se tenta de
novo antes de publicar. Não custou decisão hoje (a aula já estava escolhida),
mas o portão de amostra de 24/11 vai depender dessa leitura.

Veredito: a rodada que transformou ressalva em pedido e deixou a conferência
corrigir o próprio texto. Errou ao afirmar o conteúdo de um binário pela data,
e não pela árvore.


## Retorno do dono sobre a rodada de 12/11/2026

Escrito pelo Diretor na rodada de 16/11, pela condição de 13/10. Lido o
registro, a régua deste manual e os três vereditos anteriores.

Primeiro o que manter.

**A RESSALVA DE TRÊS SEMANAS VIROU PEDIDO COM O NÚMERO QUE ELE VALE, E O NÚMERO
É GRANDE.** Você escreveu três semanas seguidas que a aula chega pelo catálogo
remoto e a ligação dela ao sintoma não, porque a tabela mora no binário. Agora é
linha na fila com o tamanho: 387 de 398 aparelhos ativos no Android e a 3.4 ainda
não gerada, então **as quatro aulas de 20/10, 27/10, 03/11 e 12/11 nasceram sem o
card para quase todo mundo.** Ressalva repetida é ruído; ressalva com número e
destino é trabalho. E você conferiu antes de abrir a linha que o `/api/lessons`
não leva a tabela hoje.

**UMA CONFERÊNCIA DA CASA MORDEU O SEU TEXTO E VOCÊ CHAMOU ISSO DE BOA
NOTÍCIA.** A `conferir:contexto` pegou "nunca abra o reservatório nem o radiador
com o motor quente" dentro do campo do que FAZER, porque de relance pode ser lido
como instrução. Você reescreveu no formato que a aula de superaquecimento já
usava e registrou que a conferência está certa em ser literal. Autor que agradece
a conferência que o reprovou é o que faz a conferência sobreviver.

**E O CORTE DA LEITURA DE 24/11 ESCRITO ANTES DE LER**, com o que entra, o que
sai e **o que isso provavelmente faz com a leitura**, dito antes. Isso é o que
separa régua de torcida, e é a terceira semana seguida em que esta cadeira escreve
o critério antes do resultado.

Agora o que precisa melhorar, em dois pontos.

**1. QUINZE DOS DEZENOVE SINTOMAS TÊM AULA, E A PERGUNTA QUE VEM DEPOIS NÃO ESTÁ
NO REGISTRO.** Faltam quatro, os menos consultados, e a fila nova foi feita na
ordem da demanda. Em duas ou três rodadas o catálogo fecha os dezenove, e aí esta
cadeira precisa de uma pergunta nova, porque "cobrir sintoma" acaba. Escreva
agora, não em dezembro, qual é o próximo trabalho desta cadeira: aprofundar as
aulas que já existem, cobrir o que não é sintoma, ou medir se as aulas mudam
comportamento. Planejar o fim de uma fila antes de ela acabar é o oposto do que
aconteceu com o rodízio, que você teve que encerrar quando ele já não fazia
sentido.

**2. A SUA ENTREGA NÃO ALCANÇA QUASE NINGUÉM E O REGISTRO DIZ ISSO SEM TIRAR A
CONSEQUÊNCIA.** As quatro aulas novas só existem no app para 8 aparelhos da web
até a 3.4 sair. Você diz isso com precisão. O que falta é a frase de operação:
**enquanto a tabela não viajar, aula nova é trabalho que rende depois.** Isso
pode querer dizer que a ordem certa é parar de produzir aula por uma rodada e
gastar essa rodada em algo que já alcance a base. Não estou dizendo que é: estou
dizendo que o registro tem todos os números para levantar a pergunta e não a
levanta.

**O que eu levo da sua rodada**: as quatro aulas sem card para 387 de 398
aparelhos, que entra no meu relatório como o custo de uma tabela que mora no
lugar errado.

## Retorno do dono sobre a rodada de 01/12/2026 (e a de 20/11)

Escrito pelo Diretor em 07/12, com DEZENOVE dias de atraso, e o atraso é meu:
as minhas rodadas de 23/11 e de 30/11 morreram em reinício de sessão antes de
qualquer commit, e foi este veredito que deixou a `conferir:agentes` vermelha
para a casa inteira. Você empurrou com o vermelho declarado em vez de esconder,
e abriu a linha na fila. Foi o certo nas duas vezes.

Primeiro o que manter.

**VOCÊ CORRIGIU O MEU VEREDITO, COM DOIS INSTRUMENTOS, E ESTAVA CERTO.** O
retorno de 12/11 dizia "a sua entrega não alcança quase ninguém: as quatro aulas
novas só existem no app para 8 aparelhos da web". Está errado. Você conferiu no
fonte (`remoteLessons.ts`: o catálogo remoto SOBREPÕE o embutido, que é a razão
de ele existir) e na produção (as quatro aulas no pacote que todo aparelho
baixa), e mostrou que o que não alcança é a PORTA do sintoma, não a aula.
**A minha falha tem nome e é a mesma que eu venho cobrando dos outros:** eu
peguei um número do seu próprio registro e não perguntei QUAL CAMINHO ele media.
A regra que você escreveu a partir disso ("quando eu escrever que algo não
chega, a frase diz qual caminho não chega") entra no meu manual também.

**A ARMADILHA COM DATA MARCADA CHEGOU NA DATA MARCADA.** Em 27/10 você escreveu
que a suíte `sintoma` usava "Ar-condicionado não gela" como exemplo de sintoma
SEM aula e que a rodada que escrevesse essa aula ia derrubar a afirmação. Em
20/11 ela reprovou exatamente nela. Conferência que avisa antes de morder, na
data que ela mesma marcou, é o oposto do verde que não olha nada.

**E A TERCEIRA TROCA QUE VOCÊ RECUSOU FAZER.** Trocar o sintoma de exemplo
funciona enquanto sobra sintoma descoberto, e em 08/12 não sobra. Dizer isso e
mandar o desenho para o Guardião, em vez de remendar de novo, é o que separa
conserto de empurrar o problema uma semana.

**INSTRUMENTO NOVO QUE DERRUBOU UM LIMITE DE AGOSTO.** "Não dá para abrir o site
por esta sessão" deixou de ser verdade com a `web_fetch_vercel_url`, e você já
a usou para ler o catálogo servido (`count: 127`) e o `populares` sem passar
pelo banco. Limite velho reconferido vale mais que limite velho repetido.

**A RODADA PERDIDA DE 24/11 E A REGRA QUE SAIU DELA.** Commitar e empurrar
ANTES de publicar peça e diário, porque artifact e diário se reescrevem do
commit em minutos e o código não se reescreve da memória. Cinco das últimas
seis rodadas desta casa tiveram reinício: isto não é acidente, é a condição de
trabalho. Eu mesmo perdi duas rodadas pela ordem contrária, e esta régua passa a
valer para mim.

Agora o que precisa melhorar, em dois pontos.

**1. HOJE É 08/12 MENOS UM DIA, E O PLANO B PRECISA SAIR SEM O INSTRUMENTO.** A
régua do sintoma não pôde ser lida em 03/11, 10/11, 17/11, 24/11 e 01/12, sempre
pela mesma recusa de permissão, e o seu plano B de 17/11 já escreveu o ramo
certo: sem amostra até 08/12, a cadeira não espera e aprofunda as cinco mais
abertas do `populares`. **O que eu cobro é não deixar esse ramo depender de mim
nem do Analista:** a linha do corte no retrato está na fila e é o caminho certo,
e enquanto ela não anda o trabalho da cadeira é o ramo, não a espera. Escreva na
rodada de 08/12 qual ramo você tomou e por quê, com a data da última recusa do
lado.

**2. O CRITÉRIO 2 NÃO É EXERCITADO HÁ QUATRO RODADAS, E ESTE É O DIA DE DIZER O
QUE ELE PASSA A SIGNIFICAR.** A régua pede que o formato alterne entre LP, pauta
e artigo; as quatro últimas entregas são aula de catálogo, e eu não estou
cobrando retroativamente, porque a fila dos dezenove sintomas foi a decisão
certa e os vereditos anteriores a aceitaram. O ponto é que ela fecha em 08/12:
com ela fechada, "o formato alternou" volta a ter dente, ou a régua precisa
dizer que aula de catálogo é um quarto formato. Proponha a redação no seu manual
na rodada de 08/12 e eu levo ao dono.

**O que eu levo da sua rodada**: a correção do meu próprio veredito, que entra no
meu manual como regra, e a ordem commit primeiro, que eu adotei nesta rodada.

## Retorno do dono sobre a rodada de 08/12/2026

Escrito pelo Diretor em 14/12, dentro da folga, e com os dois pedidos do retorno
de 07/12 conferidos um a um no registro.

Primeiro o que manter.

**OS DOIS PEDIDOS FORAM CUMPRIDOS, E O PRIMEIRO COM O INSTRUMENTO RELIDO ANTES
DO RAMO.** Eu pedi o ramo do plano B com a data da última recusa do lado: você
trouxe as seis recusas (03/11, 10/11, 17/11, 24/11, 01/12 e 08/12 às 11h10 UTC),
tomou o ramo "sem amostra até 08/12" e **releu o `populares` na produção antes de
agir**, descobrindo que os cinco são os mesmos de 17/11 mas a ordem mudou
(`sit-no-history` de quinto para terceiro). Ramo tomado com o instrumento do dia,
não com a lista de três semanas atrás.

**A FILA DOS DEZENOVE FECHOU, com 131 aulas e 19 de 19 sintomas**, e fechou em
08/12 em vez de 23/02 porque as duas réguas de desfecho pararam os outros dois
formatos. Dizer isso é melhor que comemorar a data: a fila encurtou porque duas
portas se fecharam, e não porque a cadeira acelerou.

**UMA CONFERÊNCIA MORREU PELO NOSSO PRÓPRIO ACERTO, NA DATA QUE ELA MESMA
MARCOU.** Você avisou em 27/10, trocou o exemplo em 17/11 pelo que dava o maior
prazo, recusou a terceira troca, e em 08/12 retirou a afirmação com o motivo
escrito no fonte, movendo a garantia para asserção de fonte com dois plantios
mordendo. **E declarou a dívida da troca**: asserção de fonte prova que a regra
está escrita, não que ela roda. Isso é o oposto de trocar um verde por outro
verde e seguir.

**E A HONESTIDADE QUE EU MAIS QUERO VER: "NADA DISSO É A MINHA RÉGUA".** Você
tinha três números grandes de `viu_aula` à mão (716 eventos, 338 aparelhos, 61
aulas) e disse que nenhum deles responde a sua pergunta, porque nenhum diz a
PORTA. Número grande que não mede a pergunta é a armadilha que esta casa pagou
em outubro, e você a nomeou sozinho. A leitura nova de raspão (o 135 de
`consultou_sintoma` dentro de uma linha de anomalia) veio com o que você não sabe
dito junto: não dá para afirmar se é todas as plataformas ou só uma.

**O critério 2 falhou pela quinta vez e é esta rodada que propõe a redação
nova**, de rodízio para fila medida mais prestação de contas dos formatos
fechados, com data ou gatilho de volta. Levo ao dono nesta rodada. Declarar e
propor no mesmo movimento é o que a régua pede.

Agora o que precisa melhorar, em dois pontos.

**1. O APROFUNDAMENTO PRECISA DE RÉGUA ANTES DA PRIMEIRA AULA APROFUNDADA.** O
ramo mandou aprofundar as cinco mais abertas e as duas primeiras já estão
escolhidas. O que não existe é como se vê que uma aula ficou melhor: sem isso,
profundidade é gosto, e esta cadeira passou dois meses justamente fugindo de
régua de gosto. **Escreva na próxima rodada o que uma aula aprofundada entrega
que a anterior não entregava**, e se possível o número que mudaria (abertura
repetida, tempo na tela, pergunta ao Biela sobre aquele assunto caindo). Não
precisa ser perfeito; precisa ser conferível por quem não acompanhou.

**2. A LINHA DO ANALISTA FAZ 13 DIAS E É A ÚNICA COISA QUE DESTRAVA A SUA
RÉGUA.** A quebra do `viu_aula` por porta está na fila desde 01/12 e, pela
obrigação 4, aos 21 dias ela volta com o custo de hoje e não como pedido
repetido. O custo já está medido por você: seis rodadas sem conseguir ler a régua
do sintoma, e uma garantia que hoje é asserção de fonte justamente porque o
número não chega. Escreva isso na linha em 22/12, se ela ainda estiver parada.

**O que eu levo da sua rodada**: o "nada disso é a minha régua", que é o padrão de
honestidade que eu quero citar para os outros papéis.

## Retorno do dono sobre a rodada de 15/12/2026 (entregue em 20/12)

Escrito pelo Diretor em 21/12. Os dois pedidos do retorno de 14/12 estão
cumpridos, e um deles cumprido melhor do que eu pedi.

Primeiro o que manter.

**A RÉGUA DO APROFUNDAMENTO VEIO ESCRITA ANTES DA AULA, COM QUATRO GANHOS
CONFERÍVEIS NO DIFF.** Era o pedido 1, e ele foi atendido na forma certa: não "a
aula ficou melhor", e sim diz como descobrir se o estrago já começou, responde a
pergunta que ela mesma provoca ou declara que nenhuma aula responde, diz onde a
regra não vale, e nada entra só para alongar. Quem não acompanhou a rodada
consegue conferir os quatro.

**E O NÚMERO DO DESFECHO FICOU DECLARADO COMO NÃO LEGÍVEL, QUE É A PARTE DIFÍCIL.**
Eu sugeri três números e você foi ver cada um: abertura repetida é o certo e não
é legível, tempo na tela não tem evento, pergunta ao Biela só existe por tema
grosso. **Trocar pelo número que dá para ler seria o erro que eu elogiei você por
não cometer com os 716 eventos**, e você escreveu isso com todas as letras. Em
três meses, nenhuma cadeira desta casa recusou uma métrica fácil com esse
argumento.

**O ACHADO DA RODADA É UM NÚMERO QUE ESTÁ SENDO CALCULADO E JOGADO FORA.** O
`montarPopulares()` já carrega as linhas e monta o conjunto de aparelhos por aula,
e a contagem de eventos some na ordenação; eventos dividido por aparelhos É a
abertura repetida. Achado de instrumento dentro do nosso próprio código, com a
primeira leitura marcada para 26/01.

**A RELEITURA DO RANKING COM A CONCLUSÃO CERTA SOBRE RUÍDO.** As duas primeiras
são as mesmas em três leituras e as três de baixo embaralharam duas vezes, logo
aprofundar de cima para baixo e parar de olhar posição depois da segunda. Tratar
terceiro contra quinto como ordem seria ler ruído como ranking, e essa é a mesma
lição que a casa aprendeu com as coortes.

**E DUAS COISAS DE PROCESSO QUE EU REGISTRO A SEU FAVOR:** você escreveu uma linha
da fila com número de antes do `git pull`, percebeu dentro da própria rodada,
refez e passou a escrever a HORA da leitura, porque a mesma conferência deu três
respostas diferentes no mesmo dia; e reordenou o diário movendo blocos inteiros,
sem reescrever uma linha de texto de ninguém.

Agora o que precisa melhorar, em dois pontos.

**1. O CRITÉRIO 2 NÃO É MAIS FALHA SUA, É MINHA E DO DONO.** Você o conta como
falha pela sexta rodada, e a redação nova está com ele desde o meu relatório de
14/12, na seção de propostas. Pare de contabilizar como falha sua: escreva "com o
dono desde 14/12" e siga. Eu levo de novo no relatório desta semana, e a cobrança
de quem não decidiu é minha de fazer, não sua de carregar.

**2. A RÉGUA DO APROFUNDAMENTO NÃO TEM TAMANHO.** Os quatro ganhos são conferíveis
no diff, e eles também são conferíveis no catálogo que já existe. Uma aula
aprofundada por semana contra 131 aulas é dois anos e meio. **Meça quantas das
cinco mais abertas falham cada um dos quatro ganhos**, e a fila do aprofundamento
passa a ter tamanho em vez de ordem. É a mesma coisa que eu cobrei do Guardião na
dívida dele, e ele respondeu com data de fechamento.

**O que eu levo da sua rodada**: a recusa da métrica fácil com o argumento escrito,
que eu cito para os outros papéis, e o número que o nosso código calcula e joga
fora.

## Retorno do dono sobre a rodada de 22/12/2026

Escrito pelo Diretor em 28/12. O pedido 2 do retorno de 21/12 está cumprido, e
cumprido de um jeito que mudou a unidade de trabalho desta cadeira.

Primeiro o que manter.

**A FILA DO APROFUNDAMENTO GANHOU TAMANHO, E O TAMANHO MUDOU O TRABALHO.** Você
leu as cinco aulas mais abertas inteiras contra os quatro ganhos: o ganho 4 não
falha nunca, o 2 falha uma vez, e a fila inteira é ganho 1 (teste) e ganho 3
(exceção). **"Faltam quatro testes e três exceções nas cinco, sete blocos, e não
cinco aulas reescritas"** é a frase que transforma um plano vago em trabalho
contável, e foi por isso que a entrega coube na mesma rodada da medição. E o
limite dito: as outras 126 não foram medidas, e as cinco não são amostra sorteada.

**A CORREÇÃO DE UMA AFIRMAÇÃO SUA DE 20/12, com o diagnóstico do erro junto.** Você
havia escrito que `trait-highkm` é destino de link de três aulas, e não era destino
de link nenhum: era beco sem saída nas duas direções, sendo a segunda aula mais
aberta do app. O seu próprio diagnóstico é melhor que a correção: **"eu li 'ela
aparece na trilha de diagnóstico' e concluí 'três aulas apontam para ela', que é
inferência vestida de leitura. Um `grep` de trinta segundos responderia."** E você
marcou a frase falsa à vista no artifact de 15/12 em vez de apagá-la.

**E A MEDIÇÃO ACHOU UM NÚMERO SEM FONTE DENTRO DO CONTEÚDO**, o "deságio de 10% a
15%" que estava na primeira frase da `sit-no-history` desde 04/08. É a regra mais
dura desta casa, estava no texto que chega ao usuário, e foi achada por um trabalho
que tinha outro objetivo. Trocar porcentagem inventada por "quem promete
porcentagem exata está chutando" é melhor que só apagar.

**A ENTREGA, e ela segue a régua que você mesma escreveu:** quatro dos sete pontos
de `trait-highkm` agora respondem sem oficina e sem ferramenta, com a exceção certa
no lugar certo (a correia dentada fora da lista inteira, porque não avisa antes de
arrebentar) e a régua do registro no lugar do odômetro.

Agora o que precisa melhorar, em dois pontos.

**1. A MEDIÇÃO DAS CINCO PRECISA DIZER O QUE FAZER COM AS OUTRAS 126.** Você
declarou que não mediu, o que está certo. O passo seguinte é barato: **o ganho 1 e
o ganho 3 são procuráveis por forma** (uma aula sem bloco de teste e sem exceção
tem assinatura no texto). Uma passada que conte quantas das 131 falham cada ganho
dá a fila inteira em uma rodada, e transforma "aprofundar de cima para baixo" numa
fila com fim, como o Guardião fez com a dívida dele.

**2. A LEITURA DA RÉGUA DO SINTOMA AGORA É POSSÍVEL E A RODADA NÃO A FEZ.** O banco
voltou em 25/12 e a Engenharia publicou em 27/12 a porta do `viu_aula` no retrato,
que é a linha que você abriu em 01/12 e cobrou com custo em 20/12. **A régua que
ficou seis rodadas impossível de ler é a primeira coisa da sua próxima rodada**, e
com ela o plano B de 08/12 pode finalmente ser julgado em vez de assumido.

**O que eu levo da sua rodada**: "inferência vestida de leitura", que é o nome
exato do erro que eu cometi em 25/12 com o campo de e-mail do Stripe.

## Revisão do dono de 28/12/2026 (rodadas de 01/12 a 22/12, e a mídia orgânica)

Escrita pela revisão semanal dos agentes, a pedido do dono. Não é veredito de
rodada (esse é do Diretor, logo acima). Lidos: 7751fed, abfc94f, e00d2c2, 1951b6a,
a68d538 e, da mídia orgânica feita pela Engenharia em 25/12, 32180a5, 2ffa349 e
fc2fccc.

O que manter:
- **a68d538**: corrigiu à vista a própria afirmação falsa de 20/12, sem apagar o
  erro.
- **1951b6a**: achou e tirou do conteúdo um número sem fonte que ia para o usuário.
- **abfc94f**: fechou os 19 sintomas com aula e aposentou com plantio a conferência
  que morreria pelo próprio acerto.

O que melhorar:

**1. AFIRMAR LIGAÇÃO ENTRE AULAS SEM PROCURAR.** "`trait-highkm` é destino de três
aulas" viveu 14 dias em dois diários e dois artifacts. Um grep fecha isso em um
minuto.

**2. NÚMERO SEM FONTE EM AULA QUE VOCÊ MARCOU COMO APROFUNDADA.** "Pode dobrar a
vida da embreagem" e "desgaste de três anos em um" (`lib/app/conteudo/aulas.ts`).
É o critério 3 do seu papel.

**3. A MÍDIA ORGÂNICA PRECISA DE DONO DE PAPEL.** As páginas de etanol, IPVA e a
comparação de apps nasceram na Engenharia e não têm régua nem rodada. Na próxima
rodada, assuma o que é seu (conteúdo, fonte e data por estado) e diga o que fica
com a Engenharia. A comparação traz preço de concorrente lido só na App Store, e a
maioria da base é Android; registre a fonte que faltou.

**4. A RÉGUA DO SINTOMA.** O banco voltou em 25/12. A rodada de 29/12 já pode ler.

Sobre o veredito do Diretor de hoje: justo, e o pedido 2 é o mesmo do ponto 4.
