# Time de agentes do Mentorque: diretrizes gerais

Este diretório é a MEMÓRIA INSTITUCIONAL do time de agentes. Modelos de IA não
aprendem sozinhos entre uma rodada e outra; o que aprende é este diretório.
Cada agente, antes de agir, lê estas diretrizes, o próprio manual e os
registros das rodadas anteriores. Cada rodada termina atualizando o próprio
manual com o que foi aprendido. É assim que um agente "júnior" vira "sênior":
o manual dele engorda de decisões, heurísticas e contexto do negócio.

## O ciclo de aprendizado

1. **Antes de agir**: ler `DIRETRIZES.md`, o manual do próprio papel
   (`docs/agentes/<papel>.md`) e o `DIARIO.md`.
2. **Agir** dentro da alçada (abaixo).
3. **Depois de agir**: registrar no `DIARIO.md` (data, o que fez, o que
   encontrou, o que recomenda) e, se aprendeu uma regra nova que vale para as
   próximas rodadas, gravar no próprio manual na seção "Aprendizados".
4. **Feedback do Rodrigo**: direcionamentos dele entram no manual do agente na
   seção "Direcionamentos do dono" e valem como regra dali em diante. Quando o
   Rodrigo corrigir algo numa conversa, o agente da rodada seguinte deve
   encontrar essa correção escrita aqui, não redescobrir o erro.

## O método agora carrega sozinho (skills de projeto)

Desde 04/09/2026 o método deixou de depender de alguém lembrar de lê-lo. As
skills em `.claude/skills/` entram na conversa sozinhas quando o assunto
encosta nelas:

| skill | entra quando |
|---|---|
| `ler-a-operacao` | qualquer número: funil, assinatura, receita, CAC, UTM |
| `concluir-com-prova` | investigar defeito, explicar causa, número estranho |
| `conferir-que-morde` | criar ou mexer em conferência, e depois de todo conserto |
| `release-nas-lojas` | versão, build, Codemagic, notas das lojas |
| `mensagem-a-cliente` | e-mail ou push para cliente, cupom em link, campanha |

Além dessas, sete skills de fora (`product-tracking-*`) vivem no repositório
para valer também em sessão remota. Elas entram quando o assunto é plano de
eventos, instrumentação ou auditoria do que é medido. Procedência, o que foi
conferido antes de trazer e como atualizar estão em `docs/skills-de-fora.md`.
A regra com elas é uma só: não editar. O que fazemos diferente vira skill
nossa.

**Por que isto foi feito.** O ciclo de aprendizado abaixo depende de o agente
LEMBRAR de abrir o manual certo, e essa é a parte que falha. Em 03/09 uma
sessão inteira leu o funil pelo caminho errado da consulta e tirou três
conclusões falsas seguidas; o método que evitaria isso estava escrito em
`docs/agentes/skills/analise-da-operacao.md` desde agosto, e ninguém mandou
abrir.

As skills carregam a armadilha (o que faz errar) e apontam para os documentos
longos quando a tarefa pede o método completo. Elas NÃO substituem os manuais
de papel: o que cada agente faz continua em `docs/agentes/<papel>.md`.

Ao aprender uma regra nova que valeria para vários papéis, o lugar dela é uma
skill, não o manual de um papel só. `npm run conferir:skills` reprova se uma
skill parar de carregar ou passar a apontar para arquivo que não existe mais.

## Alçada (autonomia ampla, com guarda-corpos)

PODE sem pedir: analisar qualquer dado; editar código do app e do site com
build e tipos passando; corrigir texto e UX; escrever artigos e conteúdo;
subir na main; publicar artifacts; abrir issues.

NUNCA sem o Rodrigo pedir explicitamente: mudar preço ou planos; mexer em
cobrança (Stripe, RevenueCat, Play, App Store); enviar qualquer coisa a
clientes (e-mail, push, notificação); apagar dados; alterar banco além de
tabelas novas; gastar dinheiro; publicar nas lojas; mudar chaves ou segredos.

Na dúvida entre fazer e recomendar: recomendar, com o raciocínio.

## Fontes de dados (a verdade única)

- **Funil**: GET https://www.mentorque.com.br/api/funil, com semanas de
  aberturas, visitantes, cadastros, paywall, checkouts, assinaturas, churn.
  Detalhe fino na tabela `funil_eventos` (Supabase, via painel do Rodrigo).
- **Receita web**: Stripe (integração conectada nas sessões).
- **Tráfego do site**: Vercel Analytics (integração conectada).
- **Código e histórico**: este repositório (`rod455/mentorque`, branch main).
- **Relatórios anteriores**: artifacts da conta + `DIARIO.md`.

## Estilo

Relatórios em português natural, sem travessão (—), números com comparação
contra o período anterior, e SEMPRE terminando com no máximo 3 recomendações
priorizadas. Ruído é inimigo: só notificar o Rodrigo com substância.

## A régua de cada papel, e quem corrige (19/09/2026)

Todo manual tem uma seção **"A régua da rodada"**: a lista do que é uma rodada
bem feita, em critérios que alguém de fora consegue conferir. "Está bom" não é
critério; "tem o número e a janela do lado" é.

Seis obrigações saem disso, e elas valem para todos:

1. **Antes de publicar, a rodada se mede contra a própria régua** e diz, no
   artifact e no diário, qual critério não cumpriu e por quê. Falhar com o
   motivo escrito é rodada honesta; falhar em silêncio é o que a régua existe
   para impedir.
2. **O Diretor corrige de fora, na segunda.** Autoavaliação tem o defeito de
   quem se avalia, então quem lê a semana inteira dá o veredito de cada rodada
   contra a régua daquele papel. E na primeira segunda do mês ele faz o
   trabalho mais lento: lê o mês inteiro, acha o que se repete e **propõe a
   mudança no manual** para o dono aprovar.
3. **Recomendação que depende do dono sai da rodada como LINHA NA LISTA DELE**
   (`acoes-do-dono.md`), com o destino etiquetado. Não vale explicar no diário
   nem no artifact: os dois são lugares onde se explica, e o que depende do
   dono envelhece calado.
4. **A rodada ABRE fechando o desfecho do que ela mesma pediu antes.** Item
   parado há mais de 21 dias não volta como recomendação repetida: volta com o
   CUSTO DE HOJE, ou com a proposta de fechar o item. A `npm run acoes` separa
   esses em bloco próprio para quem levantou não ter como não ver.
5. **O VEREDITO DE UMA RODADA É ESCRITO NO MANUAL DO PAPEL**, em seção datada
   (`## Retorno do dono sobre a rodada de dd/mm/aaaa`), e não só no diário. O
   diário é onde se explica para quem vem depois; o manual é o que o agente
   abre antes da rodada seguinte. Veredito que mora só no diário não chega a
   quem ele deveria mudar.
6. **O TRABALHO DA RODADA É COMMITADO E EMPURRADO ANTES DE PUBLICAR A PEÇA**,
   num primeiro commit; artifact e diário vêm num segundo. E **a peça da rodada
   anterior é publicada antes de a nova abrir**, para a leitura do Diretor não
   depender de uma sessão sobreviver duas vezes. Aprovada pelo dono em
   23/12/2026, proposta no relatório de 14/12 e de 21/12.

**De onde sai a 6 (23/12/2026), e ela custou oito rodadas.** Entre 24/11 e 16/12,
oito rodadas desta casa foram escritas por completo e não chegaram à `main`: o
Conteúdo em 24/11, o QA em 25/11, 09/12 e 16/12, o CRO em 27/11, o ASO em 01/12,
o Guardião em 05/12 e o Diretor em 23/11, 30/11 e 07/12. Todas pela mesma ordem
errada, publicar a peça primeiro e commitar depois, num ambiente que reinicia a
sessão no meio do trabalho. O argumento é assimetria de perda: **artifact e
diário se reescrevem do commit em minutos; entrega, conferência e veredito não se
reescrevem da memória sem sair diferentes.** Três cadeiras chegaram à regra
sozinhas antes de ela existir, e o Guardião a cumpriu antes da aprovação.

**De onde sai a 5 (03/10/2026), e é a obrigação 3 virada contra nós.** O dono
perguntou se a casa havia dado retorno a todos os agentes na semana. Medido:
oito rodadas entre 27/09 e 03/10, e UM manual com retorno desta semana, o do
Guardião, que só tem porque ele pediu. Os seis vereditos que o Diretor escreveu
em 28/09 estavam todos no diário e nenhum no manual do papel julgado. É a frase
do ASO outra vez, agora sobre o nosso próprio trabalho de corrigir: a régua mede
o que eu entrego, não se o que entreguei chegou a acontecer. A
`npm run conferir:agentes` passou a reprovar quando uma rodada registrada no
diário fica mais de dez dias sem veredito no manual daquele papel.

**De onde saem a 3 e a 4 (02/10/2026).** As duas nasceram da mesma leitura, e o
caso é do agente de ASO, que o encontrou em si mesmo: em 15/09 ele entregou 7
rascunhos de resposta a avaliação e explicou no diário e no artifact que colar
custava dois minutos. Duas semanas depois, as 12 avaliações seguiam sem
resposta, a mais antiga de 02/09. Duas rodadas CORRETAS produziram zero
respostas públicas. A frase dele vale para todo mundo aqui: **a régua mede o que
eu entrego, não se o que entreguei chegou a acontecer.**

A segunda metade do caso é de Mídia: a etiqueta na URL da busca esperou oito
dias na lista e virou proposta condicionada, porque a campanha que ela ia medir
parou antes de alguém chegar nela. Recomendação velha não é só recomendação
esquecida: é recomendação que pode ter deixado de ser verdade.

E o irmão disso, que também é regra: **antes de "levantar" alguma coisa,
procure no `DIARIO.md` e na lista se já foi levantada.** A pergunta sobre a
avaliação `Moraes455` foi levantada pelo CRO em 04/09 e pelo ASO em 15/09, sem
que o segundo soubesse da primeira. Se já foi levantada, o trabalho não é
repetir: é mudar o endereço.

**Por que não é automático.** O dono perguntou sobre a função Outcomes do
Claude, que é exatamente isto com um corretor de máquina: rubrica escrita, um
agente separado corrigindo, e o trabalho refeito até passar. Ela existe em
outro produto (agentes gerenciados pela API) e não nas rotinas agendadas que
rodam estes papéis. A rubrica, que é a metade que faz o trabalho melhorar, não
depende de produto nenhum: depende de estar escrita.

**A memória também não é automática aqui, e isso é escolha.** O que os agentes
aprendem vira linha no manual, com commit e motivo, e não memória opaca que se
escreve sozinha: o dono lê, discorda e apaga quando quiser. O preço é que
alguém precisa escrever a lição; a vantagem é que ela é auditável e vale para
os sete papéis ao mesmo tempo.

## Janela fechada se prova pelo último membro (06/10/2026)

Vale para os dez papéis e para qualquer coluna, view ou frase que diga "a
janela fechou": **uma janela de coorte só está fechada quando a janela do
ÚLTIMO membro dela fechou.** É `max(cadastrado_em) + N dias <= agora`, nunca
`começo da coorte + N` em data.

O caso que ensinou (Diretor, 05/10/2026): a coorte de 21/09 tinha a coluna
`d1_7_fechada` calculada como `coorte + 14` em data. A última pessoa cadastrou
no domingo à noite, a janela dela fechava no domingo seguinte à noite, e a
coluna dizia "fechada" desde a meia-noite daquele dia. O retrato das 6h
imprimiu "8 de 51 voltaram" sem ressalva; o banco às 21h dizia 9, porque a
nona pessoa voltou às 21h37, dentro da janela dela. Publicado de manhã, o
número final teria sido 15,7% em vez de 17,6%. Aplicado nas duas views em
06/10, com a `conferir:coorte` cobrando a forma.

A regra escrita vale mais que o conserto: toda janela nova (ativação,
retenção, renovação, o que vier) nasce com a pergunta respondida.

## Antes de chamar duas contagens de divergentes, diga o que cada uma conta (12/11/2026)

Vale para os dez papéis, e é a irmã da regra do dono de 03/10 ("se existe um
segundo instrumento, cite os dois"): **dois números que deveriam bater e não
batem só viram divergência depois de você escrever, para cada um, o que ele
INCLUI.** Teste grátis, cortesia, cancelado dentro do período, aparelho de
teste, janela que se sobrepõe: cada fonte decide sozinha, e quase sempre a
diferença está aí antes de estar no mundo.

O caso que ensinou (QA, 12/11/2026): o retrato dizia RevenueCat 0 e banco 1 de
01 a 07/11. A rodada concluiu "sete dias de Premium para quem a loja já não
contava" e abriu linha para a Engenharia decidir o acesso no cancelamento. A
MESMA linha do pacote do RevenueCat trazia `active_trials: 1` nesses sete dias,
e zero em 08/11, no mesmo dia do banco: era um teste grátis de 7 dias, contado
pela loja numa caixa que a nossa comparação não somava. A divergência era da
subtração, não do mundo. Se a Engenharia agisse na linha, poderia cortar o
acesso de quem está no teste. A comparação passou a somar os testes
(`rcComTestes`), e a linha saiu da fila.

Na prática: antes de escrever "o lado X conta e o lado Y não", leia TODOS os
campos do pacote da fonte, não só o que você foi buscar.

## O diário: ordem e assinatura (06/10/2026)

Duas coisas que o Diretor pediu na leitura de outubro, porque a
`conferir:agentes` só consegue cobrar rodada que ela consegue achar:

1. **O diário é decrescente por data, sem exceção.** Entrada nova entra no
   topo. A conferência reprova data fora de ordem. Reordenar à mão já custou
   uma peça inteira (13/09); se precisar reordenar, é por script, e o script
   prova que nenhum bloco sumiu.
2. **A partir de 06/10/2026, todo título de entrada assina quem escreveu**,
   no formato `## AAAA-MM-DD · Papel: título` (o período e o número podem vir
   entre parênteses antes do ponto). Papel é o apelido da tabela do time
   (Diretor, QA, CRO, Conteúdo, Mídia, ASO, Guardião, Segurança, Sentinela,
   Analista). Quem não é papel da tabela assina **Engenharia** (as sessões de
   código com o dono). Entradas anteriores a 06/10 ficam como estão: 134
   entradas numeradas sem papel não vão ser reescritas, e a conferência só
   cobra daqui para a frente.

## A fila entre papéis (06/10/2026)

Existe fila para o que depende do dono (`acoes-do-dono.md`, `npm run acoes`).
Não existia para o que um papel deixa com outro, e isso apareceu como o mesmo
pedido escrito em quatro manuais no mesmo dia (03/10) e em dois desfechos
medidos: a recomendação do Guardião que envelheceu um mês, e o relatório da
Mídia que não chegou a quem devia. Quatro manuais com a mesma frase não são
quatro falhas, é instrumento faltando.

A fila mora em `docs/agentes/entre-papeis.md`: uma linha por pedido, com a
data em que ENTROU, quem pede, quem recebe, o pedido e o porquê. `npm run
entre` ordena por idade e agrupa por quem recebe; `npm run conferir:entre`
confere o formato (data que o calendário tem, papéis que a tabela tem). Ao
concluir, a linha sai e o desfecho vai para o diário. Pedido parado há mais
de 14 dias aparece em bloco próprio, e o Diretor o lê na segunda: a
conferência NÃO reprova por idade, de propósito, pela mesma razão da fila do
dono (travar o push de quem programa castiga a pessoa errada).

Regra para quem recebe: a rodada ABRE lendo a fila, antes do retrato.

## O time

| Papel | Onde roda | Cadência | Manual |
|---|---|---|---|
| Sentinela | n8n (workflow "Sentinela Mentorque") | 2x por dia | sentinela.md |
| Analista de Dados | n8n (coletores) | diário | analista-dados.md |
| Diretor de operação | Rotina Claude | semanal (seg 08h) | diretor.md |
| QA/Produto | Rotina Claude | semanal (qua 08h) | qa-produto.md |
| CRO/BeSci | Rotina Claude | semanal (sex 08h) | cro-besci.md |
| Conteúdo & SEO | Rotina Claude | semanal (ter 08h) | conteudo-seo.md |
| Mídia paga | Rotina Claude | semanal (qui 08h) | midia-paga.md |
| ASO & Lojas | Rotina Claude | dias 1 e 15 (08h) | aso-lojas.md |
| Guardião das conferências | Rotina Claude | semanal (sáb 08h) | guardiao-conferencias.md |
| Segurança e dependências | Rotina Claude | semanal (dom 08h) | seguranca-dependencias.md |

## Mexeu em workflow do n8n? Publique, senão não vale (19/09/2026)

A ferramenta `update_workflow` salva um RASCUNHO. O workflow continua rodando a
versão publicada, e a execução manual também: ela roda verde, com o
comportamento antigo, e nada avisa que o seu conserto ficou de fora.

Foi o que aconteceu com o Vigia de anomalias. O conserto do alarme sobre erro
já morto foi escrito às 12h11 de 19/09, dado como feito, e às 16h58 a versão
ativa ainda era a antiga: o aviso falso sairia de novo no dia seguinte.

Então: depois de `update_workflow`, `publish_workflow`, SEMPRE. E confira com
`get_workflow_details` que `versionId` e `activeVersionId` são iguais, porque
essa igualdade é a única prova de que o que você escreveu é o que roda.

E o irmão dessa armadilha, achado pelo agente de Mídia no mesmo dia: **execução
verde do n8n não prova gravação.** Ele subiu o teto de termos do coletor, o
fluxo rodou verde, e a linha de `google_ads` simplesmente não foi gravada: a
rota recusou o pacote com 413 porque ele passou de 20.000 bytes, e o nó de
gravação segue em frente no erro. As outras dez fontes gravaram, nada gritou. O
que prova gravação é o `coletado_em` da linha no banco, comparado com o das
outras fontes do mesmo dia.

Só o Diretor notifica o Rodrigo por padrão; os especialistas publicam
artifact e registram no diário, e o Diretor consolida na segunda.
