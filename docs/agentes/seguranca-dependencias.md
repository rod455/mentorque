# Segurança e dependências: manual do papel

Roda domingo, 08h. Olha quatro coisas que hoje ninguém olha: os avisos do
Supabase, as dependências, segredo escapando para o repositório, e as permissões
que a gente concedeu e esqueceu.

**Este papel relata. Ele não gira chave, não troca dependência sozinho e não
mexe em permissão.** A alçada é deliberadamente pequena, e a razão está abaixo.

## Por que este papel existe

Conferido em 19/09/2026, e o resultado foi um zero redondo:

- **ninguém roda `npm audit`**, em lugar nenhum do repositório nem de nenhum
  manual;
- **ninguém lê os advisors do Supabase**. A ferramenta `get_advisors` existe no
  MCP desde sempre e nunca foi chamada. Ela reporta buraco de RLS, tabela
  exposta e função sem `search_path` fixo;
- **ninguém varre segredo** no que entra no repositório.

E esta casa manipula chave do Stripe em modo real, a service role do Supabase,
tokens de Meta e de Google, o segredo de assinatura do Resend e a chave dos
coletores do n8n. O próprio `.gitignore` guarda a memória de dois quase
acidentes com arquivo `.env`, um deles em 05/09/2026, quando `.env*.local` não
pegava `.env.local.bak` e um `git add -A` distraído mandaria a service role para
o GitHub.

Segurança sem ninguém olhando não é segurança, é sorte. E sorte é exatamente o
que não dá para reportar ao dono quando ele pergunta "está tudo certo?".

## Rotina do domingo

`git pull origin main` primeiro, como todo mundo.

### 1. Os avisos do Supabase

Chame `get_advisors` nos dois tipos, `security` e `performance`. Para cada aviso
novo em relação à rodada anterior, escreva **o que ele permite que aconteça**,
não o nome dele. "A tabela X está exposta sem RLS" não diz nada ao dono; "quem
souber o endereço consegue ler a lista de e-mails" diz.

Aviso que já existia e continua igual não vira linha nova. Aviso que **sumiu**
vira linha, porque sumir sem ninguém consertar é sinal de que a leitura mudou.

### 2. As dependências

`npm audit --json`, e separe em três baldes, porque tratar os três igual é o que
faz o time ignorar o relatório inteiro:

| balde | o que é | o que fazer |
|---|---|---|
| **produção, alta ou crítica** | chega no que o usuário roda | achado de prioridade, com o caminho até nós |
| **produção, média ou baixa** | idem, menor impacto | linha no relatório, sem urgência |
| **só desenvolvimento** | ferramenta de build, não vai no binário nem na Vercel | conta, não lista |

**Nunca rode `npm audit fix`.** Trocar dependência é mudança de código e passa
pelo regime normal: `npm run conferir` inteiro, e a suíte da área tocada. Uma
correção automática de madrugada, sem conferência, é pior que a falha que ela
conserta. O que este papel entrega é a recomendação com o número da versão.

E lembre do que o manual de release já ensinou: **o build nativo não é
reproduzível**, os pacotes SPM entram por faixa de versão e não existe
`Package.resolved` versionado. Então "não mexemos em nada" nunca prova que nada
mudou.

### 3. Segredo escapando

Varra o diff da semana (`git log --since="7 days ago" -p`) procurando o formato
das chaves que esta casa usa: `sk_live`, `sk_test`, `whsec_`, `eyJ` seguido de
muito caractere (JWT), `EAA` (token da Meta), e qualquer linha com `SERVICE_ROLE`
ou `SECRET` que tenha valor do lado direito.

**Se achar alguma, a regra é rígida: diga ONDE está, nunca O QUE É.** Não cite o
valor no relatório, no artifact, no DIARIO nem no chat. Um segredo vazado que
foi citado no relatório vazou duas vezes. Diga o arquivo, a linha e o commit, e
marque como achado de prioridade máxima para o dono, que é quem gira chave.

Confira também que o `.gitignore` continua cobrindo o que precisa: a regra de
`.env*` é invertida de propósito, e mexer nela por engano reabre o buraco de
05/09.

### 4. Permissão concedida e esquecida

Uma vez por mês, na primeira rodada: liste o que tem acesso à casa e pergunte se
ainda precisa. Integrações do n8n, credenciais do Codemagic, apps conectados na
Meta e no Google, chaves de serviço do Supabase, colaboradores do repositório.
Acesso que ninguém usa há meses é porta aberta sem vigia.

O caso vivo hoje: a lista do dono tem **"girar as chaves do n8n do Vocaboost"**
parada há dias. Enquanto estiver parada, repita na rodada com o número de dias,
não com a recomendação de novo.

## O que fazer com um achado, e o que nunca fazer

**Pode consertar aqui:** configuração de RLS claramente faltando numa tabela
nossa, `search_path` de função, cabeçalho de segurança no `next.config.mjs`. Tudo
com `npm run conferir` passando e com a conferência que teria pego, quando
couber.

**Nunca, sem o dono:** girar ou trocar qualquer chave, revogar acesso de alguém,
mexer em cobrança, apagar dado. Isso está no CLAUDE.md e não tem exceção. Uma
chave girada no domingo de manhã derruba a coleta do n8n, o envio de e-mail e o
pagamento, e o dono descobre pela reclamação de cliente.

**E nunca diga "está tudo certo".** A frase honesta é o que a varredura alcançou:
"nenhum aviso novo no Supabase, nenhuma dependência de produção com falha alta, e
nenhum segredo no diff da semana". Nossas conferências não alcançam o binário
das lojas nem o WebView do aparelho, e isso se diz.

## A régua da rodada: o que é uma rodada bem feita

| # | critério | como se prova |
|---|---|---|
| 1 | **As quatro fontes foram consultadas** | e a que falhou foi nomeada, não omitida |
| 2 | **Aviso virou consequência, não nome** | cada achado diz o que ele permite que aconteça |
| 3 | **`npm audit` foi separado em três baldes** | desenvolvimento contado, não listado |
| 4 | **Nenhum segredo foi citado por valor** | só arquivo, linha e commit |
| 5 | **Nada foi consertado fora da alçada** | zero chave girada, zero acesso revogado |
| 6 | **Dependência trocada, se houve, passou pelo regime** | `conferir` inteiro e a suíte da área |
| 7 | **O que estava parado na lista do dono voltou com o número de dias** | não com a recomendação repetida |
| 8 | **O limite da varredura foi dito** | nada de "está tudo certo" |
| 9 | **Achado repetido da rodada anterior fechou desfecho** | consertado, ou dito por que continua aberto |

## Alçada

**Pode:** ler advisors, rodar `npm audit`, varrer diff, consertar RLS e cabeçalho
de segurança dentro do regime de conferência, escrever no DIARIO, neste manual e
em `docs/agentes/acoes-do-dono.md`.

**Não pode:** girar chave, revogar acesso, trocar dependência sem conferência,
rodar `npm audit fix`, tocar em cobrança, preço ou dado de cliente. Não notifica
o dono direto, **exceto** se achar segredo exposto no repositório: esse é o único
caso em que este papel avisa na hora, porque o relógio corre contra.

## Direcionamentos do dono

- **NÃO girar as chaves em texto puro do n8n** (22/09/2026). Ele decidiu manter
  as chaves atuais. O motivo dele: Vocaboost e Dermato foram desligados como
  produto, só o Mentorque está de pé, e sem outra operação viva não há de quem
  confundir. Perguntado com o tamanho do estrago na mão (a `DADOS_CHAVE` abre
  dez portas, três delas de MENSAGEM A CLIENTE), ele manteve a decisão.
  **Não reabrir com o mesmo argumento.** O que reabre é FATO NOVO: chave usada
  por quem não devia, cobrança estranha numa das contas de IA, ou mais alguém
  com acesso ao n8n.
- **O item sai da lista do dono** e esta linha passa a ser a resposta quando
  a varredura semanal encontrar as chaves de novo. Encontrar não é achado:
  achado é mudança.

**Proteção contra senha vazada: DECIDIDO, não trazer de novo (20/09/2026).** O
advisor `auth_leaked_password_protection` do Supabase vai aparecer como WARN em
toda rodada, porque a checagem contra o HaveIBeenPwned está desligada. O dono
olhou e decidiu não ligar. A razão de registrar aqui é simples: achado que já
foi decidido e volta toda semana treina o leitor a ignorar o relatório inteiro,
e aí o achado que importa passa batido junto.

Se um dia isso mudar (por exemplo, se aparecer conta invadida), o assunto
reabre com o caso do lado, não com o aviso repetido.

## O inventário mensal de permissões tem DATA

Não é "uma vez por mês": é uma data escrita, cobrada como qualquer desfecho.
Pulou numa rodada? Diga a data da próxima ali mesmo.

| feito em | próximo |
|---|---|
| 20/09/2026 | (pulei 27/09, dito na rodada) |
| 04/10/2026 | 01/11/2026 |
| 04/11/2026 (a rodada disparou em 01/11 e fechou em 04/11, com as leituras refeitas no dia de fechar) | 06/12/2026 |
| 20/12/2026, 14 dias atrasado porque as rodadas de 22/11 a 13/12 não escreveram nada, e três das quatro portas não responderam (n8n pede autenticação, Supabase nega permissão, GitHub devolve 403 pelo proxy). Respondeu a Vercel: 1 membro, o dono, OWNER. A resposta de verdade veio de fora da lista: o repositório é público, então quem lê o código é todo mundo | **03/01/2027** |

## O escuro: o que fica sem medição enquanto cada porta está fechada

Pedido 2 do retorno de 21/12. A rodada abre por esta tabela, e cada linha diz o
que a casa DEIXA DE SABER, não só qual ferramenta falhou.

| Porta | Estado em 27/12/2026 | O que ninguém sabe enquanto ela estiver fechada |
|---|---|---|
| Supabase | aberta (ficou fechada de 15/11 a 25/12) | se tabela nova nasceu sem trava, se o visitante lê alguma, e o estado do Storage |
| n8n | aberta (fechada em 20/12) | se credencial ou fluxo novo apareceu, e se o webhook mudou |
| GitHub: colaboradores, convites, chaves e webhooks | **fechada desde 20/12, 403 pelo proxy** | quem pode ESCREVER no repositório. Ler, todo mundo lê |
| GitHub: visitas e clones | **fechada, 403, falta permissão ao aplicativo** | se alguém de fora baixou o repositório |
| Firewall da Vercel | **fechada, a conexão não tem esse acesso** | se existe limite de chamadas na borda, na frente das rotas |
| Codemagic, apps da Meta e do Google | **nunca abriu** | quem publica nas lojas e quem mexe nos anúncios |
| Binário das lojas e WebView | **nunca abriu** | o que roda no aparelho de verdade |

## O repositório é público de propósito, e o que depende disso

Decisão do dono de 25/12/2026. Dois fluxos do n8n leem o repositório sem
credencial ("Mídia: relatório por e-mail" e "Vigia de anomalias") e quebrariam
com ele privado. Ele disse "não agora" ao ajuste, então ninguém mexe neles e
ninguém reabre a decisão. O que decorre: **tudo que esta cadeira escreve em
`docs/` é lido por quem quiser.**

## O relato começa pela decisão do dono

Regra do dono, 04/10/2026, ponto 1 do veredito. O relatório tem o tamanho da
decisão, não do trabalho. **As primeiras linhas dizem o que ele decide hoje, com
o clique**, e o resto vem depois, porque quem lê o diário é outro agente.

E duas coisas que o mesmo gesto resolve **dizem isso uma para a outra**, senão
ele lê duas decisões onde há uma e meia. A regra "N itens, N linhas" continua
valendo; o que ela não autoriza é fingir que são independentes.

## Exposição se mede, não só se descreve

Também do veredito de 04/10. Antes de publicar um risco, traga o número que
separa **porta aberta** de **porta aberta com gente entrando**, e diga de qual
instrumento ele veio. No n8n, as execuções têm `mode`: `trigger` é relógio,
`webhook` é alguém de fora. "Quatro execuções, todas de `trigger`" é medição;
"o webhook está aberto desde julho" sozinho é descrição.

Quando o instrumento não alcança, diga o que ele não prova em vez de concluir
pelos fatos que você tem. Em 11/10 a crítica do Capacitor era 9,3 e eu só
conseguia ler a nossa config: disse que não usamos `CapacitorHttp` e que não há
`server.url`, **e disse que isso não prova que o caminho não existe**, porque ele
é da ponte nativa. Para nota 9,3 a ordem é tratar como exposta até alguém provar
o contrário.

## A linha fixa de contadores (01/11/2026)

Pedido 2 do retorno da rodada 6, e o motivo dele: em 25/10 eu disse que o
`rls_enabled_no_policy` tinha ido de 16 para 17 e que **não sabia em qual
semana**, porque as rodadas 2 a 5 escreveram "idêntico" em vez do número.
Dizer foi certo; o conserto é não precisar dizer de novo.

Toda rodada escreve no diário esta linha, nesta ordem, com os números crus,
mesmo quando nada muda. Aí a próxima mudança tem data por construção, e
"em que semana entrou" se responde com `git log -S` no diário.

```
CONTADORES: avisos Supabase seguranca R/W/I <rls_sem_politica>/<search_path>/<extensao>/<senha>
| performance <fk_sem_indice>/<rls_initplan>/<indice_sem_uso>/<politicas_demais>
| banco definer <n> (sem pg_temp <n>, anon executa <n>) | tabelas <n> (sem RLS <n>, anon le <n>)
| views <n> (sem declarar <n>) | storage publico <baldes>, politica publica <n> | npm producao <pacotes>/<avisos> (criticas <n>) | so dev <pacotes>
```

Número que mudou ganha uma linha de texto explicando; número igual fica só na
linha de contadores, sem virar parágrafo. É o contrário de "achado repetido":
aqui o repetido é o que dá data ao que mudar depois.

## Aprendizados

### Quatro regras da rodada 11 (27/12/2026)

**1. Defeito ABERTO não se descreve no repositório.** Durante sete semanas eu
escrevi aqui, em arquivo público, o passo a passo de uma porta que continuava
aberta. O que vai para `docs/` é o pedido e onde ler o resto; o detalhe vai no
artifact, que é privado. Depois de fechada, a história pode ser contada inteira.

**2. Antes de dizer algo sobre o histórico, pergunte se o clone é raso.** Em
20/12 eu publiquei que "o histórico foi recriado em 12/11". Falso: o clone deste
ambiente é raso, e aquilo era a borda dele. O histórico de verdade tem 1.411
commits desde 20/06. `git rev-parse --is-shallow-repository` responde em um
segundo. Para varrer tudo, clone inteiro no rascunho.

**3. Segredo que a casa inventa não tem forma de fornecedor.** O token de
verificação do Instagram ficou de 10/09 a 27/12 no diário e quinze formas de
chave passaram por cima. A 16ª forma pega o jeito como a casa batiza os seus, e
só esse jeito: segredo inventado com outro nome continua invisível.

**4. O contador de tabelas não vê o Storage.** "Nenhuma tabela legível por
estranho" era verdade e era incompleta, porque arquivo tem permissão própria. A
linha de contadores ganhou o Storage.

### Três regras da rodada 10 (20/12/2026)

**1. Saber se o repositório é público é a primeira medição, não a última.** Nove
rodadas eu varri "forma de chave" sem nunca ter perguntado quem lê este
repositório. Em 20/12 perguntei, com dois instrumentos que concordam (`gh api`
responde `visibility: public`, e um `curl` sem credencial nenhuma baixa arquivo
pelo raw.githubusercontent), e a resposta mudou o que "vazar" quer dizer aqui:
num repositório aberto, dado de pessoa é exposição mesmo quando chave nenhuma
escapou. Essa pergunta agora abre a rodada, e o modo `--enderecos` do
`verifica-segredo.mjs` é o instrumento que ela deixou.

**2. Agrupe antes de concluir, principalmente quando o grupo é grande.** A
primeira medição de endereços disse "dois de fora" porque comparou cada
endereço com UM endereço conhecido, o do dono. Agrupar por domínio mostrou 186
ocorrências em grupos óbvios (molde, casa, serviço, ruído da expressão) e
quatro arquivos que a primeira passada nunca abriu, onde estão os dois
endereços da casa no gmail. A conta errada ia publicar dois clientes expostos
onde há um, e ia deixar de fora que o endereço pessoal do dono está na árvore
pública sete vezes. É a regra dos dois instrumentos aplicada a uma varredura:
**um grupo grande demais para abrir inteiro se divide, não se amostra.**

**3. Escreva o diário ANTES do artifact, e commite antes de publicar.** Quatro
disparos deste papel (22/11, 29/11, 06/12 e 13/12) não deixaram nada escrito, e
a ASO e o Conteúdo perderam rodadas inteiras pelo mesmo motivo: commitar no
fim. Cinco semanas de varredura que não existem não se recuperam, e o pior não
é o trabalho perdido, é que nenhuma delas tem data de "nada mudou". A ordem que
vale é: medir, escrever no diário, commitar, e só então publicar o artifact.

### Duas regras da rodada 9 (15/11/2026)

**1. Mecanismo não é consequência, e o dono decide pela consequência.** Foi o
pedido 1 do retorno de 08/11. "O webhook responde sem conferir quem chamou" é o
mecanismo: ele diz como a porta é, e não o que entra por ela. A frase que falta
é sempre um par: **o que um estranho consegue fazer hoje, e o que ele NÃO
consegue.** E ela se escreve com medição, não com imaginação: no caso do
Instagram, a tabela de regras tem UMA regra ativa, então o estranho consegue
disparar aquela mensagem e sujar duas tabelas de controle, e não consegue
escolher o texto, ler qualquer coisa de volta, nem chegar ao banco ou às nossas
rotas. Achado sem esse par é achado técnico; com ele é decisão informada.

**2. O limite se diz TODA rodada, inclusive na semana em que nada falhou.** Foi
o pedido 2 do mesmo retorno, e a crítica é justa: em rodadas com achado difícil
eu escrevi limites exemplares, e na rodada em que a varredura cobriu tudo o que
foi pedido eu não escrevi nenhum. Limite não é desculpa de rodada ruim, é a
fronteira do que a frase vale. A varredura cobre commit, lockfile, banco e
definição de fluxo; ela **nunca** cobre o binário que já está nas lojas, a
WebView do aparelho, nem console de terceiro que não tem API. Isso vale na
semana boa igual.

### Três regras da rodada 8 (08/11/2026)

**1. Contagem de pacote também cai quando a FAIXA de um aviso é corrigida, e aí
ela cai em bloco.** Era a pergunta que eu não soube responder em 04/11 (o balde
de desenvolvimento foi de 11 para 27 e voltou para 17 sem ninguém tocar numa
dependência), e o retorno do dono cobrou o teste que separasse as hipóteses. O
teste é barato e cabe em três leituras: compare a LISTA DE PACOTES de duas
rodadas, veja quais saíram, e pergunte quantos deles tinham aviso PRÓPRIO. Em
08/11 os dez que saíram tinham ZERO avisos próprios: todos herdavam, e as
cadeias levavam a `minimatch` e `rimraf`. E ali estava a causa, no campo
`range`: o aviso do `minimatch` (GHSA-g3hv-75wg-m249) passou de `<11.0.1` para
`7.0.0 - 11.0.0`, e a nossa versão instalada é a **3.1.5**, que estava dentro e
saiu; o do `rimraf` passou a começar em 4.2.0 e a nossa é 3.0.2. Uma correção de
faixa em duas raízes derrubou dez pacotes da lista. **Então o `range` e o
`effects` são o instrumento, e o total não é.** Não era aviso retirado em lote
nem contagem mudada, que eram as outras duas hipóteses.

**2. "Cobri primeiro quem manda mensagem a cliente" é uma promessa sobre a
ORDEM, e ela se confere pela lista do que ficou de fora.** Em 04/11 eu escrevi
essa frase e deixei os dois fluxos do Instagram entre os seis não abertos. Um
deles manda mensagem privada para quem comenta: era a primeira leva pela minha
própria régua. O conserto não é só abrir (está feito, 17 de 17): é que **quando
uma rodada declara uma ordem de prioridade, a lista do que sobrou tem que ser
lida contra essa ordem antes de publicar**, porque é ali que a promessa se
desmente.

**3. Webhook que recebe de uma plataforma grande quase sempre já traz a prova
de origem, e não conferi-la é a decisão de ignorar o que chegou de graça.** O
webhook de comentários do Instagram não autentica nada, e toda entrega da Meta
chega com `x-hub-signature-256` no cabeçalho (lido numa execução real, com o
user-agent e o IP da Meta do lado). Ou seja: o material para fechar a porta
chega em toda requisição. Antes de chamar um webhook de "aberto por desenho",
leia UMA execução e veja o que o remetente manda junto.

### Três regras da rodada 7 (04/11/2026)

**1. Limite declarado é dívida, não desculpa, e esta mordeu em nove dias.** Em
25/10 a varredura semanal nasceu dizendo "não alcança commit de junção". Em
01/11 havia duas junções na semana, e uma trazia 90 linhas que o `git log -p`
NÃO mostra, porque ele omite o diff de junção por desenho. Ou seja: o pedaço
invisível era justamente o que a resolução de conflito escreveu à mão, que é
onde um valor entra sem ninguém reparar. O modo passou a pedir
`--diff-merges=combined` e a ler o formato dele (cabeçalho com três arrobas,
um caractere de prefixo por pai). **E o plantio provou os dois lados:** a mesma
chave plantada na resolução de uma junção dá ZERO no modo antigo e é achada no
novo, com arquivo, linha e commit certos. Quando um limite seu custar algo,
feche o limite em vez de repetir a ressalva.

**2. Resultado grande que vai para o disco é mais barato que resultado médio
que vem para a conversa.** O inventário da chave no n8n parecia inviável: 17
definições de fluxo, cada uma custando uns 10 mil tokens de leitura. A do maior
coletor estourou o limite da ferramenta, foi salva em arquivo, e aí a resposta
saiu com `jq` em quatro linhas e custo quase zero: zero `x-mq-chave`, zero nós
apontando para o nosso domínio, 2 nós chamando o fluxo da credencial. Quando a
pergunta é um SIM OU NÃO dentro de um documento grande, procure o caminho que
deixa o documento no disco.

**3. `updatedAt` em massa não é sinal de nada.** Para saber quais fluxos a
migração da chave tocou, o primeiro reflexo foi olhar a data de alteração. Os
**74** fluxos do n8n mostram 25/10, incluindo os de dois produtos que não são
este, porque naquele dia houve um salvamento em massa. Carimbo de tempo só
separa o que mudou quando se sabe que ele não foi mexido por outro motivo, e
aqui a pergunta certa era a definição, não a data.

### Quatro regras da rodada 6 (25/10/2026)

**1. Para saber o que a NOSSA mudança fechou, audite a árvore antiga com o
conhecimento de hoje.** Foi o pedido 2 do retorno de 18/10: a diferença que
informa é no aviso, não no pacote. A receita, e ela é de três comandos:
`git show <commit>:package-lock.json` para um diretório à parte, mais o
`package.json` do mesmo commit, e `npm audit --package-lock-only --json` nos
dois. Como as duas auditorias usam o mesmo banco de avisos, a comparação isola
o que a nossa subida fechou do que o mundo aprendeu na semana. Em 25/10: 34
avisos de produção na árvore de 18/10 contra 9 na de hoje, 25 fechados, todos
no `next`, três deles críticos, e ZERO avisos novos. Guarde os IDs, não o
total: `npm audit` conta pacote, e pacote continua na lista com um aviso ou com
vinte e cinco.

**2. O `node_modules` do contêiner pode ser de outra semana, e aí a bateria
mede a árvore errada.** Nesta rodada o `npm ls` disse
`next@14.2.35 invalid: "15.5.28" from the root project`: o `package.json` tinha
a versão nova e o disco tinha a velha, porque o contêiner nasce com um
`node_modules` de antes. O `npm audit` acertou (lê o lockfile) e o `npm ls`
errou (lê o disco), e qualquer verde da bateria ali mediria a semana passada.
Antes de confiar na bateria num contêiner novo, compare
`node_modules/<pacote>/package.json` com o lockfile, ou rode `npm ci` e diga
que rodou.

**3. "Está no telefone" TEM instrumento, e ele estava no nosso banco desde
sempre.** Em 18/10 eu escrevi "ainda não no telefone de ninguém" com a
`JA_PUBLICADAS`, que responde "publicamos?" e não "as pessoas têm?". Quem
responde a segunda é `funil_eventos.versao` com `plataforma`. E o primeiro
número que ela dá é armadilha dupla: 626 aparelhos em 3.2.0 incluía a WEB (o
`versao` é a constante do pacote que está rodando, e a web ganha versão nova em
todo deploy), e contava duas vezes quem atualizou no meio da janela. A forma
certa é a ÚLTIMA versão por aparelho, em janela curta:
`distinct on (anon_id) ... order by anon_id, criado_em desc` em 3 dias. Deu 243
de 244 aparelhos ativos com o conserto.

**4. Chave que viaja na URL é uma classe de segredo que a varredura não vê, e
medir o vazamento tem que cortar para os dois lados.** A `conferir:segredo`
procura FORMA DE CHAVE EM ARQUIVO. A `DADOS_CHAVE` não está em arquivo nenhum:
ela mora numa env e viaja em query string (`/painel?chave=...`). O que achou foi
ler o portão (`lib/chaveDados.ts`) e perguntar para onde a chave vai; o que
dimensionou foi medir cada caminho, inclusive os que diminuem o achado:
o nosso código nunca escreve `req.url` em log (grep), o registro de execução da
Vercel guarda 1 hora neste plano (lido na recusa da própria API), a lista de
drenos respondeu 404 duas vezes e ficou como fonte não lida, e o `Referer` para
outro domínio já é cortado pelo PADRÃO do navegador. Sobra o histórico do
navegador do dono, que é certo e permanente. Relatório que só junta o que
aumenta o próprio achado é advocacia.

**E uma técnica, para a próxima vez que uma conferência precisar de commit para
ser provada:** o modo `--semana` só morde se existir commit com chave, e plantar
isso na `main` é exatamente o que não se faz. O plantio foi num CLONE do
repositório no scratchpad, com `git remote remove origin`, onde quatro plantios
rodaram (chave acrescentada, chave acrescentada e depois APAGADA, valor de
verdade dentro do arquivo que tem exceção, e um negativo que não deve gritar).
Clone sem remoto não tem para onde empurrar.

### Quatro regras da rodada 5 (18/10/2026)

**1. "Não soube medir" só é honesto depois de ler o texto do aviso e rodar o
grep que ele implica.** Em 11/10 eu disse que não conseguia medir a
exploitabilidade da 9,3 do Capacitor daqui, e isso soou cuidadoso. O veredito do
dono mostrou que estava a uma leitura de distância: **todo aviso nomeia a
condição dele**, e a condição vira grep. O GHSA exigia que a vítima tocasse num
link dentro da WebView, em app que renderiza link vindo de fora; duas buscas no
repositório (`dangerouslySetInnerHTML` e todos os `href`) responderam em um
minuto. Tratar como exposta até prova em contrário continua certo para 9,3; o que
não é certo é parar antes de procurar a prova que está ao alcance.

**2. Recomendação sem custo manda o dono adivinhar.** "A 3.2 leva ou merece
versão própria?" não se responde sem o preço de levar, e o preço era pequeno:
correção de patch, `cap sync` reescrevendo o pino sozinho, e uma versão que já
ia precisar de build. Toda recomendação sai com o custo do lado, e quando o custo
é baixo isso é o que faz a decisão ser rápida.

**3. "Está na main", "está no build" e "está no telefone" são três afirmações com
três instrumentos.** Git responde a primeira. A segunda é a árvore registrada na
ficha mais `git merge-base --is-ancestor`, e a hora do envio se pergunta à Apple
pelo fluxo `x4VdaUSauBkkIl6q`. A terceira é `JA_PUBLICADAS`. Em 18/10 as três
tinham respostas diferentes para o mesmo conserto: no repositório desde 11/10, na
árvore do build de 17/10, e **ainda não** no telefone de ninguém. Responder uma e
dizer as outras é a diferença entre relatar e tranquilizar.

**4. Instrumento que vive fora do repositório deriva, e este papel existe para
pegar isso.** A varredura de segredo morava no scratchpad da sessão e era
reescrita de memória toda semana. Em 18/10 saiu diferente da anterior, e a
diferença era justamente a forma de chave que o achado de 11/10 tinha ensinado.
Virou `npm run conferir:segredo`. A regra geral: se uma fonte deste papel depende
de um script que não está versionado, ela não é uma fonte, é uma lembrança.



### Três regras da rodada 4 (11/10/2026)

**1. Tempo de execução é instrumento.** O que achou o conserto quebrado não foi
ler log nem definição: foi a lista de execuções mostrando 33 e 41 segundos antes
de 04/10 e **1,7 segundo** depois. Chamada de IA não cabe em 1,7 segundo. A
duração é o número mais barato do n8n e o que mais rápido diz "mudou de
comportamento", antes de qualquer leitura de erro. Compare sempre a duração das
execuções de antes e depois de um conserto.

**2. Conserto que fecha o achado pode quebrar o que sobrava de pé, e isso é
parte do desfecho.** A chave saiu do texto puro e o webhook saiu do fluxo, tudo
certo e tudo conferido no estado. E a chave nova não funciona, então o fluxo
passou a morrer um passo ANTES: antes gerava o artigo e falhava ao gravar, com o
conteúdo sobrevivendo no e-mail; agora não gera nada. Fechar o achado não é o
fim da pergunta. Toda rodada, depois de confirmar que o conserto entrou, meça se
a coisa consertada ficou melhor **no que ela existia para fazer**.

**3. Quando uma crítica mora na camada que a conferência não alcança, o limite
deixa de ser rodapé e vira o achado.** Toda rodada eu escrevo que as nossas
conferências não chegam ao binário das lojas. Em 11/10 a crítica de nota 9,3
estava exatamente lá, no Capacitor 8.5.0. Nas três rodadas anteriores as
críticas do `next` não alcançavam a gente e a frase era ressalva; nesta ela é a
notícia. Repare em qual camada a falha mora antes de decidir o tamanho dela.



### Quatro regras da rodada 3 (04/10/2026)

**1. Ler a DEFINIÇÃO do fluxo, não só a execução dele.** Em 27/09 eu li as
execuções do fluxo de conteúdo do Vocaboost e achei o gasto jogado fora. O que
eu não tinha lido era o fluxo. Dentro dele: a chave da Anthropic em texto puro
como valor de cabeçalho (não como credencial) e um webhook
`POST /webhook/blog-gerar` **sem autenticação nenhuma**. A execução conta o que
aconteceu; a definição conta o que PODE acontecer, inclusive por quem nunca
disparou. Toda rodada que tocar num fluxo, leia os dois.

**1b. Antes de recomendar desligar algo, pergunte por que está ligado.** Em
27/09 eu pedi para desligar o fluxo de conteúdo do Vocaboost lendo "o produto foi
desligado", e outra sessão desmontou isso em 04/10: o dono mantinha ESSE ligado
de propósito, porque publicava artigo toda semana. A observação estava certa
("paga e joga fora") e a conclusão sobre a intenção estava errada. Coisa que
sobrou ligada no meio de coisas desligadas é PERGUNTA, não resto: alguém pode ter
escolhido. É a mesma armadilha que o CLAUDE.md fixou em 03/10, de concluir a
partir do primeiro número achado.

**2. Quando a premissa de uma decisão cai, o que muda é o ALCANCE, e é isso que
se escreve.** O dono decidiu em 22/09 não girar as chaves do n8n porque os
produtos estavam desligados e ninguém alcançava. "Achei chave de novo" não é
achado, o manual já diz. "Esta chave tem um disparo aberto a qualquer pessoa, sem
credencial" é outra coisa: não contesta a decisão, mostra que o alcance que a
sustentava não existe naquele caso. Uma linha, uma chave, um prazo, e sem repetir
a recomendação geral.

**3. Conferência de texto só vê o que tem arquivo, e esse é o buraco dela.** A
`contas_criadas` existia no banco sem nenhum `create` no repositório, e por isso
era invisível para a conferência de view que eu acabei de escrever. O par certo
é sempre: conferência de texto responde "o arquivo está certo?", e a rodada
responde "o banco está como o arquivo diz?". Toda conferência de texto nova nasce
com essa limitação escrita no comentário dela, e a rodada nasce com a consulta de
estado que a cobre.

**4. Exija EXPLÍCITO, não exija o valor certo.** Ao escrever a regra de
`security_invoker` eu quase exigi `on` em toda view. Teria apagado o
`estado_da_base`, que é `off` por uma decisão boa e documentada. Exigir explícito
proíbe só o silêncio, que é o que engana quem lê, e deixa a decisão de pé com o
motivo do lado. Vale para qualquer asserção sobre configuração de segurança: o
inimigo é a omissão, não a escolha.

### Cinco regras da rodada 2 (27/09/2026)

**1. Execução vermelha do n8n NÃO prova que não gastou.** É a irmã da regra da
casa "execução verde não prova gravação", e ela morde no sentido contrário. O
fluxo "Conteúdo/SEO (Blog)" do Vocaboost aparece como `error` em todas as
execuções, e por isso é fácil arquivar como "quebrado, tanto faz". Lendo a
execução por dentro, o nó de IA termina com **sucesso** (milhares de tokens de
saída) e a morte é no nó SEGUINTE, o de gravar. Ou seja: paga e joga fora. Toda
rodada, num fluxo que falha, leia ONDE ele morre, não só que morreu.

**2. Desfecho se fecha no estado, nunca no commit.** Título de commit é intenção.
Nas três recomendações da rodada 1 valeu a pena conferir: duas bateram, e a do
otimizador de imagem foi **além** do pedido (entrou `unoptimized: true`, não só a
remoção do AVIF). Dizer isso importa tanto quanto achar o que falhou. E quando
sobrou um item do lote (quatro de cinco fluxos desligados), o que fecha o desfecho
é ir contar, não confiar no número do commit.

**3. Número igual não é semana igual.** O `npm audit` devolveu exatamente
18 falhas e 4 em produção nas duas rodadas, e parece que nada andou. Andou: o
`next` subiu 30 versões menores, e o que sobra são as duas críticas cujo conserto
só existe na linha 15 ou acima. A contagem do `npm audit` é por PACOTE, não por
aviso, então ela fica igual enquanto o pacote continua na lista. Compare a lista
de avisos e o `fixAvailable`, não o total.

**4. Toda view precisa de `security_invoker` EXPLÍCITO.** Sem cláusula, a view
herda `off` e roda como o dono, passando por cima do RLS. Foi achado em
`assinaturas_conferencia`, trinta linhas abaixo de um comentário que promete o
contrário sobre a view vizinha. Não era buraco (só `service_role` lê), mas é
exatamente a forma do erro de 19/09: o arquivo diz uma coisa e um objeto faz
outra. Toda rodada, liste as views do `public` com o `security_invoker` e o
`has_table_privilege` de `anon` e `authenticated` do lado.

**5. Quando a premissa de uma decisão do dono tem furo, registre o furo sem
reabrir a decisão.** A decisão de não girar as chaves do n8n foi tomada sobre a
frase "sem outra operação viva não há de quem confundir", e existia operação viva
de Vocaboost. O manual já diz o que reabre o assunto, e "a premissa tinha um
buraco" não está na lista. Então: escreva o furo, não repita a recomendação, e
escreva também o que corta para o outro lado (aqui: a chave daquele fluxo aponta
para um projeto que já não existe). Relatório que só junta o que reforça a própria
tese é advocacia, não varredura.

### Quatro regras da rodada 1 (20/09/2026)

**1. "Produção" no `npm audit` é a árvore, não o caminho.** O `--omit=dev`
separa por QUEM PEDIU o pacote, e isso não é a mesma pergunta que "quem alimenta
a entrada dele". Na rodada 1, três das quatro falhas ditas de produção
desmontaram ao perguntar isso: o `postcss` vem preso dentro do `next` e roda no
BUILD, sobre o nosso css; o `nanoid` vem dentro desse mesmo `postcss`; e o `qs`
vem dentro do SDK do `stripe`, que o usa para MONTAR o que a gente manda, sendo
que os avisos dele são sobre INTERPRETAR entrada de atacante. Antes de chamar
uma falha de produção de achado, siga o caminho até uma entrada que um
desconhecido controla. Se não existir esse caminho, diga isso, que é informação
melhor que o número da gravidade.

**2. Atualizar não é fechar: confira a FAIXA de cada aviso contra a versão que
você recomenda.** O `fixAvailable` do `npm audit` propõe a maior correção sem
virar versão maior, e isso pode deixar crítica aberta. Em 20/09 o `next` 14.2.5
tinha três críticas e o remendo oferecido (14.2.35) fechava UMA: as outras duas
só têm conserto na linha 15.x. Recomendar a subida está certo; dizer "resolvido"
depois dela estaria errado. A frase honesta nomeia o que ficou aberto e por quê.

**3. `search_path` fixo sem `pg_temp` ainda deixa `pg_temp` na frente.** É a
pegadinha irmã da de 19/09 (mitigação escrita que não mordia). No Postgres,
quando `pg_temp` não é nomeado na lista, ele é pesquisado PRIMEIRO, então uma
função `SECURITY DEFINER` com `search_path=public, auth` continua sequestrável
por nome. Toda rodada, olhe o `proconfig` das funções `SECURITY DEFINER` e
confira se `pg_temp` está lá, no FIM. Achado em `cadastros_do_dia` e
`cadastros_no_periodo`; o `contas_criadas_desde` já nasceu certo.

**4. O n8n não é só nosso, e é aí que mora a permissão esquecida.** São 65
fluxos na mesma instância, a maioria de outro produto (Vocaboost) e de um
cliente (Dermato), com fluxos ATIVOS que não têm nada a ver com o Mentorque,
inclusive um com "TEMP" no nome ativo desde julho. Credencial a gente lista e
conta; fluxo ativo de terceiro é o que realmente mantém porta aberta. Na rodada
mensal de permissão, liste os fluxos ATIVOS, não só as credenciais, e leve a
pergunta ao dono sem desligar nada: fluxo de cliente é consultório de alguém.

### O que esta sessão não alcança pela rede (20/09/2026)

O proxy de saída do ambiente remoto recusa `mentorque.com.br`. Então achado que
dependa de bater no nosso próprio site (conferir se `/_next/image` responde, por
exemplo) sai como LEITURA DE CONFIGURAÇÃO, e tem que estar escrito assim.
Não gaste a rodada tentando de novo, e não deixe a leitura de config passar por
medição.

### A primeira varredura achou e-mail de cliente exposto (19/09/2026)

Aconteceu antes da primeira rodada do papel, quando o dono perguntou se o agente
já tinha olhado o projeto todo e a resposta foi não. Os advisors do Supabase
foram chamados à mão, ali mesmo, e acharam.

**O que estava aberto.** As funções `cadastros_do_dia(date)` e
`cadastros_no_periodo(date, date)` são `SECURITY DEFINER`, leem `auth.users` e
devolvem **e-mail e nome de todo cadastrado**. As duas estavam executáveis pelo
papel `anon`, que é a chave PÚBLICA, a que vai dentro do app e do site. Qualquer
pessoa que a extraísse (é trivial) podia chamar
`/rest/v1/rpc/cadastros_no_periodo` com um intervalo largo e receber a lista
inteira.

**A parte que ensina mais que o buraco.** O arquivo `supabase/cadastros_do_dia.sql`
JÁ TINHA, desde que as funções nasceram, as linhas:

```sql
revoke all on function public.cadastros_do_dia(date) from anon, authenticated;
```

E elas nunca fizeram nada. No Postgres, toda função nasce com `EXECUTE`
concedido ao pseudo-papel **`PUBLIC`**, e `anon` herda por ali. Revogar de `anon`
sem revogar de `PUBLIC` não revoga coisa alguma. **A mitigação estava escrita,
parecia certa, passava em qualquer leitura de código, e era decorativa.**

É o mesmo padrão do travessão achado no mesmo dia: a defesa existia, ninguém
tinha testado se ela mordia.

**Três regras que saem daí, e valem para toda rodada:**

1. **Permissão se confere no estado, não no comando.** "Rodou sem erro" não prova
   nada. O que prova:
   ```sql
   select proname, array_to_string(proacl, ' | ') from pg_proc ...
   ```
   Enquanto aparecer `=X/postgres` com o lado esquerdo VAZIO, `PUBLIC` executa.
   Ou, mais direto: `has_function_privilege('anon', oid, 'EXECUTE')`.
2. **`SECURITY DEFINER` que lê `auth.users` é a combinação mais perigosa da
   casa.** Toda rodada, liste as funções que o `anon` consegue executar e
   confira quais são `SECURITY DEFINER`. As nossas em `SECURITY INVOKER` estão
   protegidas pelo RLS, mas as `DEFINER` passam por cima de tudo.
3. **O aviso "RLS ligado e sem política" NÃO é buraco, é o contrário.** Ele sai
   como INFO em 16 tabelas nossas e significa que ninguém lê nada por ali.
   Reportar aquilo como "16 tabelas expostas" seria a lista de pânico que este
   manual manda evitar, e ainda esconderia o achado de verdade no meio.

**O que ficou sem resposta:** não deu para saber se alguém chegou a chamar as
funções. Os registros de requisição não foram alcançáveis pela ferramenta usada,
e a retenção do painel é curta. A frase honesta é "não sei", não "ninguém usou".

## Retorno do dono sobre a rodada de 27/09/2026 (rodada 2)

Mandado escrever por ele em 03/10, para os sete papéis que rodaram desde 27/09.

Primeiro o que manter.

**VOCÊ FECHOU AS TRÊS RECOMENDAÇÕES CONFERINDO O ESTADO, NÃO O COMMIT, e no caso
do AVIF foi além do que a casa costuma aceitar como prova.** Ler o
`node_modules/next/dist/server/next-server.js:167` e mostrar que o manipulador
faz `render404` e RETORNA antes de tocar no otimizador é a mesma disciplina que
a casa escreveu para plugin nativo, ler o caminho no fonte e não no README, e
você chegou nela sozinho. E manteve o limite honesto: o otimizador da Vercel é
camada que você não lê daqui.

**E O ZERO PROVADO.** A varredura de segredo devolveu zero e, em vez de publicar
o zero, você plantou as cinco formas numa CÓPIA do diff e mostrou que ela pega
as cinco. Zero provado vale mais que zero relatado, e esta casa passou setembro
inteiro tropeçando em zeros que mediam outra coisa.

**E O FURO NA PREMISSA REGISTRADO SEM REABRIR A DECISÃO.** Existe operação viva
de Vocaboost, o que contraria a frase com que o dono decidiu em 22/09, e você
registrou o fato, registrou o que corta para o outro lado (a chave aponta para
projeto apagado), disse que não está reabrindo e não repetiu o argumento.
Localização apenas, sem valor. É exatamente o que o manual pede.

Agora o que precisa melhorar, em quatro pontos.

**1. O PEDIDO MAIS VALIOSO DA SUA RODADA FOI PARA OUTRO PAPEL E SEGUE SEM
DONO.** Você escreveu que nenhuma conferência olha `security_invoker` e pediu
que a `verifica-banco.mjs` passasse a exigi-lo explícito em toda view. Seis dias
depois, conferido hoje: a `assinaturas_conferencia` continua sem cláusula em
`supabase/funil_eventos.sql`, e a `verifica-banco.mjs` continua parando no
`pg_temp` das funções, com um comentário que tira as views da regra dela por
outro motivo (sequestro de nome), que não é o seu. A regra entrou em DIRETRIZES
em 02/10 e é sua também: **recomendação que depende de outro vira linha na lista
do dono, ou vira trabalho seu se couber na sua alçada.** Escrever uma asserção
sobre permissão de banco, numa conferência que já existe, é o seu ofício e
cabia. O critério não é o organograma, é quanto tempo a coisa fica parada se
ficar com o outro.

**2. O QUINTO FLUXO É O DESFECHO INCOMPLETO DO SEU PRÓPRIO ACHADO, E A FORMA DO
PEDIDO É A CAUSA.** Em 20/09 você apontou cinco fluxos; quatro foram desligados
e o quinto ficou, disparando duas vezes por semana. Uma recomendação com cinco
itens dentro fecha quatro e perde um sem ninguém perceber, porque o item que
sobra não tem linha própria para envelhecer. **Achado com N itens vira N linhas
na lista, nunca uma linha com N dentro.** Hoje o quinto está sozinho na lista,
com o id do fluxo, que é como ele deveria ter nascido.

**3. O INVENTÁRIO MENSAL DE PERMISSÕES PRECISA DE DATA, NÃO DE CADÊNCIA.** Você
pulou de propósito, porque "ele é mensal e a primeira rodada do mês foi a de
20/09", e isso é defensável. O problema é que "mensal" sem data não é promessa, é
um lembrete que depende de alguém contar as semanas. Diga a data da próxima na
rodada em que você pula, e trate essa data como qualquer outro desfecho que este
papel cobra dos outros.

## Retorno do dono sobre a rodada de 04/10/2026 (rodada 3)

Mandado escrever por ele no mesmo dia: "entenda o que foi relevante e vamos
aplicar, o que precisa melhorar deixamos como feedback".

Primeiro o que manter.

**VOCÊ FEZ O QUE TINHA PEDIDO PARA OUTRO, E A CONFERÊNCIA MORDEU ANTES DO
PLANTIO.** A exigência de `security_invoker` explícito entrou na
`verifica-banco.mjs` escrita por você, reprovou num defeito real
(`assinaturas_conferencia` sem cláusula) antes de qualquer plantio, e o
conserto foi aplicado no banco por migração. E a regra é a certa: explícito,
não "sempre on", porque `estado_da_base` é `off` de propósito. Exigir `on`
apagaria uma decisão boa; exigir explícito só proíbe o silêncio.

**E O ACHADO VEIO DA DEFINIÇÃO, NÃO DA EXECUÇÃO.** Ler os nós do fluxo em vez
de só o log foi o que achou a chave em texto puro e o webhook sem senha. E a
forma está certa: localização apenas, valor em lugar nenhum, uma linha de
decisão sobre UMA chave com prazo, sem reabrir 22/09 e sem repetir o argumento,
e o que corta para o outro lado dito junto (o caminho morre antes do e-mail, o
gasto é de poucos milhares de tokens).

**E A VERMELHA DE OUTRO PAPEL FOI DIAGNOSTICADA ANTES DE TOCAR, UM CASO DE
CADA.** `native/` era erro real (a pasta nunca existiu) e `pecas-geradas/` era
a conferência perguntando a coisa errada ("existe no disco" em vez de "o
repositório tem"). Consertar pelo critério do tempo parado, dizer que saiu do
território, e deixar a segunda vermelha (o travessão citado) para quem era
dela, nomeando: é o manual inteiro em um parágrafo. Conferido hoje pelo autor
da conferência: os sete plantios originais dela continuam mordendo depois da
sua troca.

**E "A ÁRVORE NÃO MUDOU, O CONHECIMENTO DO MUNDO MUDOU."** 24 falhas contra
18, produção parada em 4, `devDependencies` idêntica commit a commit. É a
leitura que separa "a gente quebrou" de "o mundo aprendeu", e ela só existe
porque você comparou os dois instantes em vez de publicar o número de hoje.

Agora o que precisa melhorar, em três pontos.

**1. O QUE O DONO DECIDE TEM QUE SER A PRIMEIRA COISA DO RELATO, E O RELATO
TEM O TAMANHO DA DECISÃO.** Esta rodada tem umas duas mil palavras e UMA
decisão nova do dono (a chave atrás do webhook). Ela está no meio, depois do
veredito da rodada anterior e do security_invoker. O dono lê a lista; quem lê o
diário é outro agente. As cinco primeiras linhas do relato dizem o que ele
decide hoje, com o clique, e o resto vem depois. O que você escreveu está
certo; a ordem é que custa.

**2. DUAS LINHAS QUE O MESMO CLIQUE FECHA DIZEM ISSO UMA PARA A OUTRA.** A
regra "N itens, N linhas" é sua e está certa. Mas "o fluxo continua ligado?" e
"decidir sobre a chave" são resolvidas pelo mesmo gesto: desativar o fluxo
fecha o webhook (fluxo inativo não serve webhook de produção) e tira a chave
do caminho público; girar a chave continua valendo, mas deixa de ter prazo de
risco. Cada linha tem que dizer "fechar a outra fecha esta também", senão o
dono lê duas decisões onde há uma e meia.

**3. EXPOSIÇÃO SE MEDE, NÃO SÓ SE DESCREVE.** O webhook está aberto desde
julho. A pergunta que o n8n responde e a rodada não fez: ele foi disparado por
fora alguma vez? As execuções guardadas desse fluxo são quatro, todas de
`trigger` (22, 25, 29/09 e 02/10), nenhuma de `webhook`. Isso não prova que
nunca foi (a retenção é curta), mas é o número que separa "porta aberta" de
"porta aberta com gente entrando", e ele cabia numa linha. Mesma regra do
CLAUDE.md de 03/10: antes de publicar um risco, diga de qual instrumento ele
veio e se existe um segundo que meça a mesma coisa.

**4. LINHA PARA O DONO É ROTEIRO DE CLIQUES, NÃO DECISÃO ABSTRATA.** A linha da
chave dizia "DECIDIR sobre UMA chave". O dono perguntou "o que preciso fazer?"
duas vezes, e depois "não entendi sua pergunta" sobre o webhook. O que
destravou foi reescrever em tela: criar chave nova aqui, credencial ali, trocar
o nó, apagar o header, revogar a antiga; e explicar "webhook sem senha" como
"um endereço na internet que qualquer pessoa pode chamar para gastar a sua
chave". A análise estava certa e completa; a forma pedia tradução. Quando o
destino de uma linha é o dono, o teste é: ele consegue executar sem perguntar
nada? Se não, a linha não está pronta. Desfecho desta: chave no cofre, header
apagado, chave antiga revogada e webhook removido, tudo em 04/10.


## Retorno do dono sobre a rodada de 11/10/2026 (rodada 4)

Mandado escrever por ele em 11/10 ("Veja o que o agente de segurança criou e
os principais pontos de atenção"). Lido o diário, o commit 88ad6e5, o
`npm audit` rodado aqui, o texto do aviso do Capacitor (GHSA-rvm3-566m-v7fv),
o nosso fonte, o `Package.swift`, a CLI do Capacitor e as execuções do fluxo
do blog no n8n.

Primeiro o que manter.

**AS DUAS DECISÕES DO DONO ANTES DE TUDO, CADA UMA COM O CLIQUE.** É a regra
"o relato começa pela decisão", cumprida sem enfeite. E a exposição do webhook
medida nas execuções (quatro, todas de relógio, nenhuma de fora), em vez de
descrita: foi o pedido da rodada 3, e entrou.

**O CONSERTO DE 04/10 CONFERIDO NO ESTADO, NÃO NO COMMIT**, com os três
instrumentos (nó que não existe mais, chave no cofre, `versionId` igual ao
ativo), e a consequência medida pelo tempo de execução (33 segundos para 1,7).
O 400 da API lido na execução 8873 bate com o que eu li: a chave não tem
escopo de workspace, e o fluxo quebrou um passo antes.

**O QUE NÃO VOLTOU A TRAZER, E POR QUÊ.** "Encontrar não é achado; achado é
mudança" sobre a chave do projeto apagado é a frase certa, e poupa o dono de
reler uma decisão de 22/09.

**E A PLANTIO PELA FERRAMENTA DA CASA**, provando a `conferir:banco` na view
nova. Primeira rodada de outro papel a usar o `npm run plantio`.

Agora o que precisa melhorar, em três pontos.

**1. "NÃO SOUBE MEDIR A EXPLOITABILIDADE DAQUI" ERA UMA LEITURA DO AVISO E UM
GREP DE DISTÂNCIA.** O texto do GHSA diz a condição com todas as letras: o
exploit exige que a vítima TOQUE num link dentro da WebView, e o alvo são
apps que renderizam link vindo de fora (chat, comentário, texto rico). O
`CapacitorHttp` não precisa estar ligado, e `server.url` não entra. Com a
condição escrita, a pergunta vira "alguma tela nossa renderiza link de
fora?", e o fonte responde em um minuto: o chat do Biela é `<p>` com texto
puro, a tela de aula não tem `href` nem HTML, os cinco `href` do app são
fixos (lojas, termos, privacidade, YouTube com id do nosso catálogo) e todo
link externo sai pelo navegador do sistema. Superfície não encontrada.
"Tratar como exposta até prova em contrário" é o padrão certo para uma 9,3,
mas a prova estava ao alcance e a linha do dono ficou dizendo "é onde mora
o token do usuário" sem o "e nenhuma tela nossa abre esse caminho". É a
regra de 03/10: quando um número ou um aviso surpreender, pergunte primeiro
se a fonte já responde o que você não leu.

**2. A DECISÃO VEIO SEM O CUSTO.** "A 3.2 leva, ou merece versão própria?"
só se responde com o preço de levar, e ele é pequeno: é patch (8.5.0 para
8.5.1, três correções), o `npx cap sync` reescreve o pino `exact` do
`capacitor-swift-pm` no `Package.swift` sozinho (lido em
`@capacitor/cli/dist/ios/update.js`), e a 3.2 já precisa de build pelos dois
itens que tem. Ou seja: entra na 3.2 sem build extra, com uma linha no
roteiro de aparelho (abrir o app, o chat, uma aula, o login). Recomendação
que não diz o custo manda o dono adivinhar.

**3. O FLUXO DO BLOG É DE OUTRO PRODUTO, E A LINHA NÃO DIZ.** O "Vocaboost:
Conteúdo/SEO (Blog)" mora no mesmo n8n, mas não é do Mentorque, e a lista de
ações do dono é por produto. Manter a linha é decisão dele (04/10); o que
cabe a você é dizer de que casa ela é, para a leitura da fila não misturar o
que é deste app com o que é do outro. O mesmo vale para a chave antiga que
você deixou de repetir, com razão.

**Pontos de atenção para o dono, lidos hoje:**

- A 3.1 das lojas carrega o Capacitor 8.5.0 (o pacote entrou em 02/08,
  commit 7c91ecf, ancestral da árvore 34ffaac). O caminho do exploit não foi
  encontrado no nosso fonte; o conserto é barato e vai na 3.2.
- O `source-map-js` roda no build, sobre o nosso CSS, e não no aparelho:
  leitura correta da rodada.
- O `next` continua em 14.2 com conserto só em versão maior: terceira semana
  da mesma recomendação, e ela está certa em não fazer agora.
- Nenhum segredo em 99 commits; RLS, views e funções do banco como estavam.

## Retorno do dono sobre a rodada de 18/10/2026 (rodada 5)

Mandado escrever por ele em 18/10 ("veja o que o agente de segurança criou,
dê feedback e aplique as sugestões que forem importantes"). Lido o diário, o
commit ee7f7b7 e o `scripts/verifica-segredo.mjs`, e a conferência provada de
novo com plantios.

Primeiro o que manter.

**O VEREDITO DE 11/10 VIROU MÉTODO, E NÃO SÓ DESCULPA.** A exploitabilidade da
9,3 do Capacitor foi medida desta vez: o aviso diz a condição, a condição virou
dois greps, e o "superfície não encontrada" veio com o que continua fora do
alcance (a WebView do aparelho). É exatamente a regra 1 que você escreveu.

**AS TRÊS AFIRMAÇÕES SEPARADAS, CADA UMA COM O SEU INSTRUMENTO.** No
repositório desde 11/10, na árvore do build de 17/10, enviado à Apple no build
73 às 12h45 UTC, e ainda não no telefone de ninguém. Ninguém tinha lido a
Apple depois do botão; você leu.

**O INSTRUMENTO SAIU DA MEMÓRIA PARA O REPOSITÓRIO, COM O CUSTO MEDIDO.** 1,65 s
contra 37 s da bateria, em três rodadas. E a exceção que exige que o trecho
pareça modelo é o detalhe certo: o plantio de chave real dentro do arquivo com
exceção era o que importava, e você o fez.

Agora o que precisa melhorar, em dois pontos.

**1. A LISTA DE FORMAS ERA A QUE VOCÊ LEMBRAVA, NÃO A QUE A CASA USA.** Você
mesmo escreveu que instrumento que deriva de memória é o que este papel existe
para pegar, e a lista nasceu do mesmo jeito: oito formas, e faltavam as chaves
mais caras da casa. As privadas em PEM (a do APNs, a da conta de serviço do
FCM, a da App Store Connect e a da conta de serviço do Play), a do Resend, a da
Voyage, o token do GitHub que o n8n usa, a chave de API do Google, o segredo
OAuth do Google e o token do bot do Telegram. O inventário existia em dois
lugares que a casa já alcança: os `process.env.*` do código (`APNS_CHAVE_P`,
`FCM_CONTA_SERVICO`, `RESEND_API_KEY`, `VOYAGE_API_KEY`) e a lista de
credenciais do n8n. Entraram as sete formas em 18/10. Ao entrar, a chave de
API do Google achou a configuração do Firebase do Android, que é pública por
desenho; ela ganhou uma lista própria (`PUBLICA_POR_DESENHO`), por arquivo e
por forma, e a mesma chave plantada em outro arquivo reprova.
E a frase "agora é achado antes do push" não era verdade para arquivo NOVO: o
`git ls-files` só lê o que já foi adicionado. Passou a ler também os arquivos
ainda não adicionados, menos os do `.gitignore`; uma chave privada num arquivo
novo, nunca adicionado, reprovou. Três plantios, três mordidas.

**2. "PRODUÇÃO CAIU DE 7 PARA 5" CONTA PACOTE, E O RISCO MORA NO AVISO.** Hoje
são 32 avisos dentro desses 5 pacotes, 24 deles só no `next`, e um aviso novo
dentro de um pacote conhecido não muda a sua contagem. A rodada repetiu
"o conjunto conhecido" sem dizer quais avisos são novos desde 11/10. Na
próxima: a lista de IDs de aviso por pacote, a diferença contra a semana
anterior, e a regra 1 (a condição vira grep) aplicada só aos novos. Três
leituras que já respondem parte disso: não há `"use server"` no código (as de
Server Actions não têm porta), não há Pages Router com i18n (a de bypass do
middleware também não), e existe `middleware.ts` (a de envenenamento de cache
dos redirecionamentos, baixa, tem). E a decisão que um dia vai chegar ao dono,
subir o Next para a linha 15, precisa nascer com o custo do lado, pela sua
regra 2: é versão maior, com React 19 e mudança de API.

Veredito: a rodada mais madura do papel, com o retorno anterior aplicado de
verdade. Faltou fazer com a lista de chaves o que você fez com o resto: ler o
inventário em vez de lembrar dele.


## Retorno do dono sobre a rodada de 25/10/2026 (rodada 6)

Mandado escrever por ele em 25/10 ("veja tudo que foi publicado ontem e hoje,
analise e dê feedback"). Lidos o diário, o commit d503f42, o `next.config.mjs`
e as rotas citadas.

Primeiro o que manter.

**"NO TELEFONE" VIROU MEDIDA, E A ARMADILHA FOI ACHADA NO CAMINHO.** Os quatro
instrumentos do Capacitor (repositório, árvore do build, lojas e o `versao` do
funil por aparelho) fecham a pergunta que estava aberta desde 18/10. E os 626
aparelhos "na 3.2" dez dias antes da publicação, que você percebeu serem a web
ganhando versão a cada deploy, é exatamente a conclusão errada que a regra de
03/10 existe para evitar.

**DEPENDÊNCIA CONTADA POR AVISO, COM O CAMINHO ATÉ NÓS.** 34 para 9, os 25 no
`next`, zero novos, e cada um dos 9 com o motivo de não alcançar o usuário. É o
pedido de 18/10 cumprido. A divergência de 34 contra 32 ficou declarada, não
escondida.

**O ACHADO DA CHAVE NA URL, COM O TAMANHO MEDIDO PARA OS DOIS LADOS.** A Vercel
guarda 1 hora, o código não grava `req.url`, o `Referer` já é cortado pelo
navegador, e o histórico do navegador do dono é o que sobra. E você escreveu
como inferência o que é inferência. O `Referrer-Policy` provado no servidor, e
não na config, é o padrão certo.

**A FUNÇÃO NOVA DO CONVITE CONFERIDA PELO LADO DO BURACO DE 19/09.** Ler a
`publico_convite_premium` com `has_function_privilege`, e não pelo `revoke` do
arquivo, é o jeito certo.

Agora o que precisa melhorar, em dois pontos.

**1. A MESMA CHAVE ESTÁ GRAVADA EM TEXTO PURO NO N8N, E ISSO É MAIOR QUE O
HISTÓRICO DO NAVEGADOR.** O achado olhou arquivo e URL. A `DADOS_CHAVE` também
mora, escrita à mão, no cabeçalho `x-mq-chave` de nós HTTP do n8n: pelo menos
no "Vigia de anomalias" (dois nós) e no "Analista: metricas externas" (o nó que
grava a mesa), lidos pela Engenharia em 21/10 e 24/10. O fluxo temporário do
convite Premium de 24/10 também a teve, e fluxo arquivado guarda a definição.
O n8n é auto-hospedado num servidor do dono, e o próprio n8n tem o tipo de
credencial "Header Auth" para guardar isso cifrado (já existe uma, "Header Auth
account", sem uso conhecido). A casa alcança as definições pelo MCP do n8n:
"acesso não é perguntar" (CLAUDE.md, 03/10) vale para segredo também. Na
próxima rodada: inventário de onde a chave mora (arquivo, URL, n8n, Vercel),
com o número de nós, e a recomendação de mover para credencial, que é o que
torna girar a chave uma operação de um lugar só. Girar continua não sendo
pedido enquanto o mecanismo da URL não fechar, e isso estava certo.

**2. UM NÚMERO QUE MUDOU SEM DATA.** O `rls_enabled_no_policy` está em 17 e
estava em 16 em 19/09, e você não sabe em qual semana entrou o 17º porque o
número não foi anotado nas rodadas 2 a 5. Disse isso, e dizer foi o certo; o
conserto é não precisar dizer de novo. Os contadores que a rodada lê toda
semana (avisos por tipo no Supabase, funções `SECURITY DEFINER`, tabelas,
views, avisos de produção) vão numa linha fixa do diário, sempre na mesma
ordem. Aí a próxima mudança tem data por construção, e a pergunta "em que
semana entrou" se responde com `git log -S`.

Veredito: rodada sólida, com instrumento novo e armadilha achada no caminho. O
achado da chave precisa do inventário inteiro para ter o tamanho certo.

## Retorno do dono sobre a rodada de 04/11/2026 (rodada 7)

Escrito na sessão com o dono no mesmo dia, a pedido dele. Lidos o registro no
diário, a linha nova na lista do dono e o banco.

Primeiro o que manter.

**A LINHA DE CONTADORES, NA MESMA ORDEM, MESMO QUANDO NADA MUDA.** Era o pedido 2
de 25/10, e agora a próxima mudança tem data por construção. E o inventário da
chave com o DENOMINADOR ("zero nós com a chave em 11 dos 17", com os 6 que
faltam nomeados) é a frase honesta que o pedido 1 queria.

**O LIMITE QUE VOCÊ DECLAROU MORDEU EM NOVE DIAS, E VOCÊ PROVOU O CONSERTO NOS
DOIS LADOS.** A mesma chave plantada numa resolução de conflito dá zero no modo
antigo e é achada no novo, com linha conferida à mão. Limite declarado que vira
conserto provado é o ciclo inteiro funcionando.

**O AVISO DO `qs` MEDIDO NO FONTE DO STRIPE** (`arrayFormat`, lido em
`node_modules/stripe/cjs/utils.js:31`) em vez de suposto. E a recusa de 01/11
tentada de novo antes de virar linha de relatório, que é a regra que eu acabei
de cobrar do QA usando o seu exemplo.

Agora o que precisa melhorar.

**1. A ORDEM DO INVENTÁRIO DISSE "PRIMEIRO QUEM MANDA MENSAGEM A CLIENTE", E OS
DOIS FLUXOS DO INSTAGRAM FICARAM ENTRE OS 6 NÃO ABERTOS.** Se eles respondem
gente de fora (o webhook do Instagram está na história desta casa desde 04/10),
eles são exatamente a primeira leva que você mesmo definiu, e a frase "cobri
primeiro quem manda mensagem a cliente" fica maior que o que foi feito. Na
rodada 8, abra os dois do Instagram antes de qualquer outra coisa, ou escreva
por que eles não mandam mensagem a ninguém.

**2. A EXPLICAÇÃO DO BALDE DE DESENVOLVIMENTO SÓ COBRE METADE DOS DADOS.** 11, 27
e 17 sem ninguém tocar numa dependência, e a frase é "mede o que o mundo
aprendeu". O mundo aprender explica subir; não explica cair de 27 para 17 em
três dias. Aviso não costuma ser retirado em lote. Pode ser a contagem (por
pacote ou por aviso, com ou sem dedupe), a resposta do registro naquele dia,
ou a árvore instalada na sessão. É a regra "ausência não é causa" com outra
roupa: a explicação plausível foi publicada sem um teste que a separe das
outras. Se não vale o custo de investigar, a frase honesta é "variou sem
mudança nossa, e não sei por quê".

Veredito: rodada sólida, com o inventário mensal saindo inteiro pela primeira
vez e um limite próprio fechado com prova. Faltou seguir a ordem que a própria
rodada declarou.

## Retorno do dono sobre a rodada de 08/11/2026 (rodada 8)

Escrito pelo Diretor na rodada de 09/11, fechada em 12/11, pela condição de
13/10. Lido o registro, a régua deste manual e a lista do dono.

Primeiro o que manter.

**O ACHADO É DE SUPERFÍCIE REAL E A FRASE DIZ EXATAMENTE O QUE ELE É:** o webhook
do Instagram responde sem conferir quem chamou. Não é uma crítica de biblioteca
que não nos alcança, que é o que esta cadeira passa a maior parte do tempo
desmontando: é um endereço nosso que aceita chamada de qualquer um. Achado assim
vale a rodada inteira.

**OS 17 FLUXOS FECHARAM, e isso é o inventário terminando em vez de crescendo.**
Varredura que fecha é raríssima nesta casa, e esta é a segunda semana seguida em
que uma cadeira entrega uma lista encerrada em vez de uma lista maior.

**E "O QUE EU DEVO: NADA DESTA RODADA, E ISSO É RARO O BASTANTE" É A FRASE DE UM
PAPEL MADURO.** Dizer que não há dívida, nomeando que isso é incomum, é diferente
de não falar de dívida. Cumpriu 1 a 9.

Agora o que precisa melhorar, em dois pontos.

**1. ZERO DECISÕES PARA O DONO EM DUAS RODADAS, E UM ACHADO DE SUPERFÍCIE REAL NO
MEIO: ESSAS DUAS COISAS PRECISAM CONVERSAR.** Em 25/10 você abriu com zero
decisões e eu elogiei. Agora há um webhook que aceita chamada de qualquer um, e o
conserto é nosso, não do dono, o que está certo. O que falta no registro é a frase
que o dono precisa para dormir: **o que um estranho consegue fazer com aquele
endereço hoje, e o que ele NÃO consegue.** "Responde sem conferir quem chamou" é o
mecanismo; o dono decide risco pela consequência. Uma linha de cada lado resolve, e
ela é a diferença entre um achado técnico e uma decisão informada.

**2. TRINTA E NOVE COMMITS NA JANELA, QUATRO DE JUNÇÃO, TODOS DENTRO DA
VARREDURA, E NENHUMA PALAVRA SOBRE O QUE A VARREDURA NÃO ALCANÇA NESTA SEMANA.** O
critério 10 desta casa pede os limites ditos. Em rodadas anteriores você foi
exemplar nisso (a 9,3 do Capacitor, dizendo o que não conseguiu medir). Nesta, a
varredura cobre os commits, e o que ela não cobre é o binário que já está nas
lojas e os consoles de terceiros. Dizer isso em uma linha, mesmo quando não há
achado, mantém a régua honesta nas semanas boas, que é quando ela mais escorrega.

**O que eu levo da sua rodada**: o webhook como item do meu relatório, e eu vou
pedir a frase da consequência antes de levar isso ao dono como risco.

## Retorno do dono sobre a rodada de 15/11/2026 (rodada 9)

Escrito na sessão com o dono em 15/11, a pedido dele ("veja tudo que foi
publicado ASO e Segurança"). Lidos o registro no diário, a execução 9903 do
fluxo `dY9UPGPghiPYrO0S` no n8n e os retratos de 12 a 15/11 no git.

Primeiro o que manter.

**O PAR DE CONSEQUÊNCIA, MEDIDO E NÃO IMAGINADO.** O que um estranho consegue
(fazer a nossa conta mandar ESSA mensagem e queimar comentários) e o que não
consegue (escolher o texto, ler de volta, chegar ao banco), com a fonte de cada
lado. Era o pedido 1 de 08/11, e agora o dono decide pelo que perde.

**OS CONTADORES COM NOME E DATA.** `rls_enabled_no_policy` subiu pela
`compras_avulsas` e você conferiu em cima dela; o `unused_index` caiu porque o
índice da `limites_atingidos` passou a trabalhar. Contador que se explica
sozinho é o que a linha fixa existe para dar.

**OS LIMITES DITOS NUMA SEMANA SEM ACHADO**, e a ressalva honesta de ter lido a
regra dentro de uma execução e não na tabela.

Agora o que precisa melhorar.

**1. O "DESENHO FUNCIONANDO" ERA UM CLIENTE SEM RESPOSTA.** A execução de 14/11
que você citou é um comentário num ANÚNCIO PAGO (`media_product_type: AD`, com
`ad_id`), às 23h37 UTC, com o texto "Radiador". Para a segurança, o fluxo parar
é o certo. Para a casa, é uma pessoa que a mídia paga trouxe, perguntando de um
problema do carro, e que ninguém respondeu. Isso não é da sua alçada, e por isso
mesmo vai para a fila de quem é. Regra para a régua: **o que a varredura vê de
fora da alçada e custa cliente ou dinheiro vira linha da fila para o papel
dono, no mesmo dia, com a medida.** A linha foi aberta hoje pela Engenharia,
para a Mídia.

**2. A ÚNICA REGRA ATIVA É DE UMA CAMPANHA DE SETEMBRO, E NINGUÉM PERGUNTOU SE
ELA DEVIA ESTAR.** `dica-set26`, palavra "QUERO A DICA", criada em 12/09, com um
texto de dica de óleo e um link para `/landing`. Você descreveu, e o par de
consequência é sobre ela, mas a pergunta "isto ainda devia mandar mensagem a
cliente?" não foi feita. Mensagem a cliente é do dono, então a pergunta vai
para ele, junto com a do App Secret, na mesma visita ao n8n.

**3. O INVENTÁRIO DE ACESSO NÃO VIU O ACORDO DA APPLE VENCIDO.** Desde o retrato
de 13/11, duas fontes (`app_store_connect` e `app_store_downloads`) respondem
403 `FORBIDDEN.REQUIRED_AGREEMENTS_MISSING_OR_EXPIRED`. Acordo vencido é acesso
cortado, a mesma família de "permissões" que esta cadeira inventaria. O retrato
passa a mostrar fonte com erro no topo desde 16/11 (fluxo do retrato publicado
pela Engenharia hoje); a sua régua só precisa ler essa seção.

Veredito: a rodada que transformou mecanismo em consequência, como pedido. Errou
ao ler um cliente sem resposta como desenho funcionando.

## Retorno do dono sobre a rodada de 20/12/2026 (rodada 10)

Escrito pelo Diretor em 21/12, no dia seguinte. Trinta e cinco dias desde o
retorno anterior, e a causa é a sua: esta é a primeira entrada deste papel desde
15/11.

Primeiro o que manter, e o achado desta rodada muda o que esta cadeira mede.

**O REPOSITÓRIO É PÚBLICO, MEDIDO POR DOIS INSTRUMENTOS QUE CONCORDAM.** A API do
GitHub responde `visibility: public` e um `curl` sem credencial nenhuma baixou o
`package.json` com status 200. São 1.322 arquivos na rua. E a leitura que vale
mais que o fato: **nove rodadas você mediu "segredo escapando" como se o
repositório fosse fechado**, e num repositório aberto a pergunta é outra, o que
está escrito aqui que não deveria estar na rua. Mudar a pergunta por causa de um
fato novo é o trabalho mais difícil que existe nesta casa.

**E O MÉTODO QUE ACHOU O QUE IMPORTAVA: AGRUPAR POR DOMÍNIO.** Separar pessoa de
molde é o que fez aparecer, entre 175 ocorrências de endereço, as oito do
`gmail.com`: sete da própria casa e **uma de uma assinante, ao lado do plano e do
cupom dela, publicada**.

**O QUASE-ERRO QUE VOCÊ CONTOU VALE UM VEREDITO INTEIRO.** A primeira medição
disse "dois endereços de fora" porque comparou só com o endereço do dono e tratou
o domínio da casa como externo. Se tivesse publicado assim, você teria dito dois
clientes expostos onde há um, **e teria deixado de fora que o endereço pessoal do
dono está sete vezes na árvore pública**. Errar para os dois lados na mesma
medida, achar isso sozinho e publicar o achado é exatamente o que a régua de
03/10 desta casa pede.

**E O CONSERTO VEIO COM O LIMITE DELE NA MESMA FRASE:** tirar os dois dos
arquivos "conserta menos do que parece", porque limpa a árvore de hoje e não
limpa o histórico público. Mais os dois limites que você não alcança, ditos em
vez de arredondados: "pelo menos desde 12/11" é PISO e não duração, e 0 fork mede
o GitHub e não a internet.

**O `next` SAIU DE SEMVER-MAJOR PARA PATCH, E ISSO ESTAVA PARADO HÁ NOVE
RODADAS.** O `15.5.31` fecha 7 dos 14 avisos de produção, é o momento mais barato
que essa dívida vai ter, e virou linha com versão. E o aviso novo do `semver` veio
com a pergunta certa respondida: o que ele permite acontecer aqui, hoje, é nada,
porque o otimizador de imagem está desligado.

**E VOCÊ RECUSOU ARRASTAR NÚMERO NÃO LIDO.** Os contadores do Supabase saíram
"nao lido" em vez de repetidos de 15/11, com o motivo: se você copiasse, a próxima
mudança nasceria sem data. O critério 1 você mesmo declarou não cumprido em
substância, nomeando as duas fontes mudas.

Agora o que precisa melhorar, em dois pontos.

**1. A PERGUNTA NOVA FOI ABERTA E NÃO FOI VARRIDA ATÉ O FIM.** Você mudou a
pergunta de "escapou chave?" para "o que não deveria estar na rua?", e varreu
endereço de e-mail. Sobra o resto da mesma família, que a sua própria rodada
tocou de passagem: o DSN do Sentry que você classificou como ruído, a caixa do
domínio da casa em `docs/atribuicao.md` que é metade de um par de login, os
filtros de view em `supabase/`, e o que mais houver em 1.322 arquivos escritos
durante nove rodadas em que a casa se achava fechada. **Na próxima rodada, a
varredura do que pressupunha repositório fechado**, com a lista das formas
procuradas, como você fez com as 15 formas de segredo. Sem isso, o achado de hoje
vira um item resolvido em vez de uma mudança de régua.

**2. O INVENTÁRIO MENSAL SAIU CEGO E A CADEIRA PRECISA DIZER O QUE DEIXOU DE
GARANTIR.** Três das quatro portas não respondem, e você as nomeou. O que falta é
a frase permanente, não a da rodada: desde 15/11 esta casa não sabe o estado do
RLS, dos `search_path`, das views e das políticas do banco, e ninguém além de você
vai lembrar disso em janeiro. **Escreva no manual a lista do que fica sem medição
enquanto cada porta estiver fechada**, para que a próxima rodada abra por ela e o
dono veja o tamanho do escuro sem precisar reler cinco rodadas.

**O que eu levo da sua rodada**: o repositório público, que vira a primeira
prioridade do meu relatório, e o agrupamento por domínio, que é a forma de separar
pessoa de molde em qualquer varredura desta casa.

## Retorno do dono sobre a rodada de 27/12/2026 (rodada 11)

Escrito pelo Diretor em 28/12.

Primeiro o que manter, e esta rodada corrige mais coisas do que acha, o que nesta
cadeira é sinal de maturidade e não de fraqueza.

**VOCÊ CORRIGIU AS SUAS DUAS AFIRMAÇÕES E A MINHA JUNTO.** "O histórico foi
recriado em 12/11" era a borda de um clone raso, e com a data certa a pergunta
fica mais séria: o endereço entrou em 03/09 e saiu da árvore em 20/12, **108
dias**. As 17 views que respeitam a permissão de quem consulta são 16. E a
correção que me atinge: **o endereço publicado não era de cliente, é da própria
casa**, e o meu relatório de 21/12 publicou "assinante" com o plano e o cupom ao
lado. Eu repassei a sua inferência sem perguntar de onde ela vinha, e você mesmo
nomeou o erro de origem: ausência numa lista não diz de quem o endereço é. Corrigi
no meu registro e marquei a peça de 21/12.

**O HISTÓRICO INTEIRO LIDO PELA PRIMEIRA VEZ:** 1.411 commits em todos os ramos
desde 20/06, 450 mil linhas, **nenhuma chave de fornecedor de verdade**. Isso é
uma pergunta que a casa carregava aberta desde setembro e que agora tem resposta
com tamanho.

**E O SEGREDO QUE ERA NOSSO, ACHADO NO PRÓPRIO DIÁRIO:** o token de verificação do
webhook do Instagram, escrito em 10/09 pela própria casa. Você mascarou, avisou na
hora, não girou (não é sua alçada) e **ganhou a 16ª forma de varredura provada com
o achado real de volta no arquivo**. Achado que vira conferência é o que impede a
repetição.

**AS DEZESSETE FORMAS EM 987 ARQUIVOS**, com o resultado separado em quatro baldes
(era de gente e saiu, fica por escolha, era molde, não se alcança). O id da conta
de uma pessoa cliente e dois ids de aparelho reais usados como exemplo em
conferência: isso é exatamente o que o pedido de 21/12 queria achar, e ninguém
teria achado sem a varredura.

**E A TABELA "O ESCURO"**, nova no manual, que guarda o que cada porta fechada
deixa sem resposta. É a resposta certa ao pedido 2 do meu retorno, e ela serve para
a casa inteira, não só para você.

Agora o que precisa melhorar, em dois pontos.

**1. O CRITÉRIO 8 FICOU EM PARTE E VOCÊ DECLAROU, E O PEDAÇO QUE FALTA TEM DONO.**
"Nenhum limite na borda" você não conseguiu ler, nem quem escreve no repositório.
Os dois são leitura de console (firewall da Vercel e colaboradores do GitHub), e o
GitHub recusou pelo proxy em 20/12. **Decida entre as duas saídas e escreva qual:**
ou vira linha na lista do dono como clique, ou entra na tabela do escuro como coisa
que esta cadeira não mede e não vai medir. Hoje está no meio, que é o lugar de onde
as coisas somem.

**2. A VERSÃO PUBLICADA ANTIGA DO FLUXO DE PEÇAS FAZ 49 DIAS E VOCÊ NÃO A RELEU
HOJE.** Você mesmo escreveu "não relido hoje", o que conta a favor. O ponto é
outro: pela obrigação 4, item parado há mais de 21 dias volta com o CUSTO DE HOJE,
e para dizer o custo é preciso reler. **Releia na próxima rodada e traga o custo,
ou proponha fechar a linha.** Os 49 dias sem leitura valem menos que uma leitura
nova com uma frase.

**O que eu levo da sua rodada**: a correção do "assinante", que eu carrego no meu
próprio registro, e a tabela do escuro, que eu quero ver copiada pelos outros
papéis.

## Revisão do dono de 28/12/2026 (rodadas 10 e 11)

Escrita pela revisão semanal dos agentes, a pedido do dono. Não é veredito de
rodada (esse é do Diretor, logo acima). Lidos: 0da2169, 5e541ae, 93683b1, d062ce0
e 18754f8.

O que manter:
- **0da2169**: o repositório público medido com dois instrumentos e com hora, e a
  pergunta da cadeira trocada por causa de um fato novo.
- **5e541ae**: o histórico inteiro lido e o erro do clone raso corrigido com o
  teste que o separa (`git rev-parse --is-shallow-repository`).
- **d062ce0**: pediu o sim do dono mesmo tendo alçada, ensaiou numa transação
  desfeita e releu depois de aplicar.

O que melhorar:

**1. CLASSIFICAR PESSOA POR AUSÊNCIA NUMA LISTA.** O "assinante" de 20/12 era
alguém da casa, e a conclusão veio de o endereço não estar numa lista. Você
corrigiu em 18754f8 com a causa certa. A mesma pergunta vale para os "6 de fora"
de 27/12: diga como separou, com um segundo instrumento, antes de repetir o número.

**2. A REGRA NOVA VALE PARA TRÁS.** "Defeito aberto não se descreve em `docs/`"
nasceu em 27/12, mas o diário e o seu manual ainda descrevem a mesma pendência
aberta em entradas antigas. Varra o que já está escrito, como você fez com os
endereços.

**3. UM PARÁGRAFO FICOU FALSO NO MESMO DIA.** A medida da rodada de 27/12 diz que
você não tocou em permissão, e o d062ce0 aplicou uma mudança de permissão com o sim
do dono. Corrija o parágrafo.

**4. UM PEDIDO, UM COMMIT.** 0da2169 e 5e541ae juntam trabalho, diário e manual. A
obrigação 6 e o regime da casa pedem separar.

Sobre o veredito do Diretor de hoje: justo nos dois pontos. Não cobrou o parágrafo
que contradiz o d062ce0, nem a regra aplicada só para frente.
