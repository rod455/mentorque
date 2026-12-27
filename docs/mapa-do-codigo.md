# Mapa do código

Onde mexer para cada tipo de mudança. Uma página, para a próxima alteração
começar lendo em vez de garimpando.

## Onde mexer

| Quero mudar… | Vá em |
| --- | --- |
| um texto que aparece na tela | `lib/app/content.ts`, na seção com o nome da tela (`quiz`, `profile`, `subscribe`…) |
| como os apps das lojas são gerados e publicados (Codemagic, Capacitor, versão, ritual) | `docs/lojas/como-criamos-os-apps-no-codemagic.md`, o guia inteiro para repetir noutra empresa |
| configurar o Codemagic ligado à Apple e à Play num app novo (integração, assinaturas, variáveis, yaml modelo) | `docs/lojas/codemagic-apple-e-play-para-um-app-novo.md`, roteiro para outro agente copiar |
| como o app é medido (eventos, identidade, funil, coortes, retrato, regras de leitura) | `docs/dados/como-medimos-o-app.md`, o desenho inteiro; o inventário do que entra hoje em `docs/dados/o-que-medimos.md` |
| uma aula, trilha ou categoria | `lib/app/conteudo/aulas.ts` |
| um sintoma ("barulho ao frear") | `lib/app/conteudo/sintomas.ts` |
| o kit do motorista | `lib/app/conteudo/equipamentos.ts` |
| marcas e modelos de carro E DE MOTO | `lib/app/conteudo/veiculos.ts` (e confira com `npm run conferir:frota`); a tela é `components/app/screens/Cars.tsx` e a suíte, `conferir:navegador moto` |
| a lista de VERSÃO / MOTOR (vem da FIPE, não do nosso catálogo) | `app/api/versions/route.ts`, com as regras e os tetos em `lib/app/versoesDoCarro.ts` (e confira com `npm run conferir:versoes-do-carro`) |
| quais manuais a Biela tem, e quais faltam | `docs/manuais-a-subir.md` |
| uma tela inteira | `components/app/screens/<NomeDaView>.tsx` |
| criar uma tela nova | veja o passo a passo abaixo |
| o que é guardado na sessão | `lib/app/store.tsx` |
| a regra da sequência do quiz | `lib/app/quiz/sequencia.ts` (e confira com `npm run conferir:regras`) |
| um aviso do sininho | `lib/app/avisos.ts` |
| onde o toque num aviso do celular abre o app | `lib/app/rotaPendente.ts` (e confira com `npm run conferir:aviso`) |
| quando o interruptor de avisos segue o aparelho e quando não | `lib/app/espelhoDoAviso.ts` (e confira com `npm run conferir:aviso`) |
| a conta do recorte de foto (carro e perfil) | `lib/app/recorte.ts` (e confira com `npm run conferir:recorte`); a tela é `components/app/AjusteDeFoto.tsx` e a ligação, `npm run conferir:navegador foto` |
| quem pode pedir a permissão de aviso, e quantas vezes | `lib/app/pedidoDeAviso.ts` |
| o que acontece na abertura do app | `lib/app/aberturaDoApp.ts` |
| quem decide entre folha nativa e navegador no login social | `lib/app/auth.tsx` e `lib/app/socialLogin.ts` (e confira com `npm run conferir:login`) |
| o que aparece por cima de tudo | `components/app/Sobreposicoes.tsx` |
| as barras de cima e de baixo | `components/app/Shell.tsx` |
| o que a Biela sabe sobre o carro | `lib/app/contextoDoCarro.ts` (e a rota revalida) |
| um teste de garagem de um sintoma | `lib/app/conteudo/sintomas.ts`, campo `testes` |
| o texto de um guia do site (`/barulho-no-carro`) | `lib/site/guias/<caminho>.ts` |
| criar um guia novo do site | veja abaixo |
| qual e-mail da jornada sai para quem, e quando | `lib/jornada/decisao.ts` (e confira com `npm run conferir:jornada`); os textos em `lib/jornada/emails.ts`; o manual em `docs/jornada.md` |
| a análise de orçamento por foto (o pedido ao modelo, a leitura, o limite do gratuito) | `lib/orcamento/analise.ts` (e confira com `npm run conferir:orcamento`); a rota é `app/api/orcamento`, a tela `components/app/screens/Orcamento.tsx`, a suíte `conferir:navegador orcamento` |
| o registro de serviço e abastecimento por foto (o que se lê, o limite de custo, a confirmação do km) | `lib/foto/leitura.ts` (e confira com `npm run conferir:leitura`); a rota é `app/api/leitura`, o cartão `components/app/LerFoto.tsx`, a contagem `supabase/leituras_de_foto.sql`, a suíte `conferir:navegador leitura` |
| o contador e o teto diário das rotas de IA (Biela, orçamento, revisões, passo a passo) | `lib/ia/freio.ts` e, para o tamanho do que entra, `lib/ia/entrada.ts` (e confira com `npm run conferir:leitura`); a tabela está em `supabase/pendentes/2026-12-27-freio-das-rotas-de-ia.sql` |
| as aulas, o funil por semana, o convite de conta e as versões no retrato | `lib/leiturasDoRetrato.ts` (e confira com `npm run conferir:legivel`); as contas em `supabase/pendentes/2026-12-27-leituras-do-retrato.sql` |
| a repetição do registro de push recusado | `lib/app/repetePush.ts` (e confira com `npm run conferir:push`) |
| as contas do abastecimento (custo por km, consumo, semana e mês) | `lib/app/combustivel.ts` (e confira com `npm run conferir:combustivel`); a tela é `components/app/screens/Abastecimento.tsx`, o card do Início mora em `Home.tsx`, a suíte é `conferir:navegador combustivel` |
| as datas do carro (IPVA, licenciamento, seguro, CNH) e os avisos delas | `lib/app/datasDoCarro.ts` (puro, `npm run conferir:datas`); os avisos em `lib/app/lembreteDatas.ts`; a tela em `components/app/DatasDoCarro.tsx`; a suíte `conferir:navegador datas` |
| o calendário do IPVA e do licenciamento pelo final da placa (a tabela por estado e ano, com fonte) | `lib/app/calendarioDaPlaca.ts` (puro; conferido em `npm run conferir:datas`); a folha em `components/app/DatasDoCarro.tsx`. Para incluir um estado: uma entrada em `CALENDARIOS` com os dez finais, o ano e a URL da fonte. O IPVA tem os 27 desde 25/12/2026; quando AM, AP, MT, PE, RO, RR ou TO publicar 2027, a sigla também sai de `NOME_SEM_CALENDARIO` em `lib/site/ipvaDoAno.ts` |
| o mês fechado do carro (card do Início e e-mail `mes` da jornada) | `lib/app/resumoDoMes.ts` (puro); o card em `Home.tsx`; a chave em `lib/jornada/decisao.ts`, o texto em `lib/jornada/emails.ts`, conferidos por `npm run conferir:jornada` |
| o modo motorista de aplicativo (ganhou, custou, sobrou; lucro por km) | `lib/app/motorista.ts` (puro, `npm run conferir:motorista`); a tela `components/app/screens/Ganhos.tsx`; o interruptor em `Profile.tsx`; o card em `Home.tsx`; a suíte `conferir:navegador motorista` |
| o transporte de push (FCM e APNs) | `lib/push/transporte.ts`; a rota manual é `app/api/push/enviar`, o chamador automático é `app/api/cron/jornada` |
| o e-mail de quem cancelou e a pergunta do motivo | `lib/email/saida.ts` (texto e links assinados) e `lib/email/motivoDaSaida.ts` (a assinatura e, no mesmo arquivo, como LER o que chegar). O disparo é `app/api/email/saida` (armado, nunca automático: disparar é do dono), o clique cai em `app/api/jornada/motivo`, a resposta aparece em `vendas.porQueCancelaram` do `/api/dados`, e tudo isso se confere com `npm run conferir:saida` |

### Um guia de sintoma novo no site

São as páginas de tráfego orgânico, a ponte entre quem pesquisa "meu carro está
fazendo barulho" e o app. Três arquivos e nada mais:

1. `lib/site/guias/<caminho>.ts` com o conteúdo, seguindo o tipo de `tipos.ts`.
   Com `publicadoEm` e `atualizadoEm` (e `relerEm` se houver fato com validade),
   e pelo menos um link `[[/irmao#ancora|texto]]` no meio do texto.
2. uma linha em `lib/site/guias/index.ts`, que é o que coloca o guia no sitemap
   e nos links dos irmãos; e uma em `lib/site/guias/links.ts`, que é o rodapé
   da home e da `/sobre`.
3. `app/<caminho>/page.tsx` com as seis linhas de sempre (copie de um existente).
4. o caminho em `SO_NO_SITE` de `scripts/build-native.mjs`, senão a página
   viaja dentro do app das lojas.

A `npm run conferir:guias` cobra os quatro e mais as regras de texto. O cartão
de compartilhamento (`/og/<caminho>`) nasce sozinho.

A estrutura toda mora em `components/site/GuiaDeSintoma.tsx`, e as regras de
conteúdo estão no comentário de lá: sem número inventado, sem preço, sem certeza
mecânica absoluta, sem depoimento. O `npm run conferir:guias` cobra as que dá
para cobrar sozinho, e a suíte `site` passa a conferir o guia novo no dia em que
ele nasce, porque também lê do registro.

### Uma página de consulta no site (calculadora, calendário)

1. o registro em `lib/site/paginas.ts` (título, datas, perguntas) e o link em
   `lib/site/linksDasPaginas.ts`;
2. `app/<caminho>/page.tsx`, com a moldura `components/site/PaginaDeConsulta.tsx`;
3. o caminho em `SO_NO_SITE` de `scripts/build-native.mjs`.

Sitemap, cartão de compartilhamento, resumo das IAs (`lib/site/llms.ts`, servido
em `/llms.txt` e `/llms-full.txt`) e aviso ao Bing (`scripts/indexnow.mjs`, no
fim do build de produção) leem do registro. A `npm run conferir:paginas` cobra
tudo, inclusive fato com validade vencida. As datas do IPVA vêm de
`lib/app/calendarioDaPlaca.ts`, a mesma tabela que o app usa para lembrar.

## A regra que faz o mapa funcionar

**O nome da view no roteador é o nome do arquivo da tela.**

A união `View` em `lib/app/nav.tsx` lista tudo o que o app sabe desenhar. Para
cada nome ali existe `components/app/screens/<Nome>.tsx`: `subscribe` vira
`Subscribe.tsx`, `biela` vira `Biela.tsx`. Não é preciso procurar.

Isso não era verdade até 27/08/2026, e custava caro: o paywall (600 linhas de
argumento de venda) morava dentro de `Profile.tsx`, e a conversa com a Biela
dentro de `Learn.tsx`. Ninguém abre "Perfil" atrás da tela que vende
assinatura.

`components/app/telas.tsx` é o único lugar que faz a ligação de view para tela. O
`switch` dele é exaustivo por construção: `View` é uma união fechada, e
esquecer um caso não compila. É por isso que ele não tem `default`.

## Criar uma tela nova

São quatro passos, e o compilador cobra três deles:

1. some o nome à união `View` em `lib/app/nav.tsx`;
2. crie `components/app/screens/<Nome>.tsx`;
3. some o `case` em `components/app/telas.tsx` (**o tsc cobra**);
4. some a aba dela em `TAB_OF`, em `Shell.tsx` (**o tsc cobra**: é um
   `Record<View["name"], Tab>`).

Os textos vão para uma seção nova em `lib/app/content.ts`, com o mesmo nome.

## Quando um arquivo está grande demais

Tamanho não é o critério. **O critério é o nome mentir.**

`conteudo/aulas.ts` tem mil linhas e está certo: é uma tabela com 35 aulas,
ninguém lê de cima a baixo, procura pelo id. `screens/Symptoms.tsx` tem quatro
telas num arquivo e está certo: são passos do mesmo caminho e o nome diz a
verdade.

O que estava errado era `Profile.tsx` conter o paywall. Separe quando alguém
que procura X não teria motivo para abrir o arquivo Y onde X está.

E quando duas telas compartilham alguma coisa, ela **não** fica dentro de uma
delas: ou vira módulo em `lib/app/` (se for lógica) ou componente próprio (se
for JSX). Foi o caso de `lib/app/cursos.ts` e
`components/app/estudos/ItemDeAula.tsx`.

## Conferir antes de commitar

```
npm run conferir             tipos + estilo + regras       (~15s)
npm run conferir:navegador   as 19 suítes num Chromium     (~11min)
npm run conferir:tudo        os dois mais o build
```

As suítes de navegador precisam do Playwright, que fica fora das dependências
de propósito (entraria no build da Vercel e puxaria download de navegador):
`npm i --no-save playwright`. Detalhes em `scripts/navegador/README.md`.

**A suíte `telas` é a que permite mexer na organização sem medo**: abre todas
as telas principais e confere que cada uma desenha, com o console limpo. Erro
de renderização em React não derruba o app: a tela some e o resto continua.
Sem essa suíte, um arquivo movido para o lugar errado passa em tudo o mais.

**A `conferir:frota` cobra o catálogo contra a rua.** Em 04/09 a
lista de "Adicionar carro" tinha sido montada olhando só para o que se vende
zero km, e dois dos dez carros mais comuns do Brasil (Fiesta e Celta) não
podiam ser cadastrados. Quem tem um deles digita o nome, não acha, e desiste:
sem erro, sem relato, sem métrica. A conferência lista a frota com fonte e data
e reprova se um deles sumir do `veiculos.ts`.

**E em 27/09 a mesma história se repetiu inteira com MOTO, ao lado da
conferência que existia para evitá-la.** A `conferir:frota` só olhava
`modelsByMake` e `makes.car`, então o catálogo de moto seguiu com 6 marcas e 37
modelos contra 24 e 235 de carro, sem nenhum nome de tanque: a moto mais comum
do país estava lá como "CG 160", e quem digitava "Titan" ou "Fan" não achava
nada. O banco concordava, 68 veículos cadastrados e NENHUM do tipo moto, e o
relato veio pelo suporte ("Quero cadastrar minha moto"). **A lição que fica: uma
conferência cobre o caso que alguém escreveu nela, não o assunto dela.** Quando
um recurso tem dois lados (carro e moto, iPhone e Android, logado e convidado),
pergunte de qual deles a conferência está falando.

**E em 28/09, o MESMO desfecho por um terceiro caminho, que não era catálogo.**
Uma pessoa cadastrando um Creta Ultimate 2.0 22/23 mandou foto da lista de
versões e escreveu "não tem ele aqui". A gente tinha: a FIPE tem, e o nosso
`/api/versions` devolvia `Creta Ultimate 2.0 16V Flex Aut.` na posição **29 de
29**. A tela cortava em 12, e o décimo segundo item era exatamente a última
linha da foto. Havia três cortes, e nenhum sabia dos outros: a tela em 12, a
rota em 30 (o Gol voltava com exatos 30, cortado), e o filtro por ano só rodava
para modelos com até 20 versões, ou seja, **se desligava justamente nos carros
populares**, que são os que mais precisam dele.

> **A regra que ficou, e ela vale para qualquer lista de escolha do app: na
> dúvida, MOSTRA.** O custo de exibir uma opção a mais é a pessoa rolar mais um
> pouco. O custo de esconder a dela é ela ir embora achando que o carro não cabe
> aqui, sem erro, sem relato e sem aparecer em métrica nenhuma. Hoje versão cuja
> conferência de ano falhou ou estourou o prazo é MANTIDA, e os tetos moram num
> arquivo só (`lib/app/versoesDoCarro.ts`), porque dois tetos para a mesma lista
> com o de baixo menor que o de cima é exatamente como este defeito nasceu.

Três relatos, três lugares diferentes, o mesmo desfecho: **a pessoa procura o
carro dela, não acha, e some sem deixar rastro.** É o defeito mais caro que
este app tem, e o mais silencioso.

**A suíte `moto` dirige o cadastro que nenhuma outra dirigia.** A suíte `carro`
semeia uma moto pronta no localStorage, o que prova que o app DESENHA uma moto,
não que alguém consegue cadastrar uma. A `moto` escolhe o tipo, busca pelo nome
do tanque, salva e confere o `type` GRAVADO. É a única que pega um `save()` que
grava tudo como carro, coisa que o `tsc` aceita e todo script de texto ignora.

**A suíte `erros` confere quem está olhando quando o app quebra.** Ela planta
um erro de verdade na tela e exige que ele vire relato em `app_erros`, uma vez
no ONBOARDING e uma vez depois dele. Existe porque o `vigiarErros()` morava
dentro do Shell, que só nasce depois do onboarding: as cinco primeiras telas da
vida de um usuário novo, que é onde o dinheiro do anúncio cai, rodavam sem
coletor. Em 04/09 a tabela vazia foi lida como "nenhum defeito na web" quando
significava "ninguém estava olhando". O coletor agora liga no `AppBoundary`,
que é o ponto mais alto do app.

### Quanto conferir por mudança (o regime das duas velocidades)

A regra vale de `CLAUDE.md`, e desde 12/09/2026 é esta: para qualquer
mudança, `npm run conferir` mais a suíte de navegador da área tocada, e
push. Bateria completa e build local só antes de release para as lojas ou
quando uma suíte reprova sem fazer sentido. O dono cortou a bateria 360 por
padrão depois de duas mudanças pequenas levarem 40 minutos.

## A disciplina que vale para qualquer conferência daqui

**Prove que ela morde antes de confiar no verde.** Plante o defeito que ela
deveria pegar e veja se ela grita.

E lembre do limite dela: **nenhuma conferência daqui enxerga o lado nativo.**
Elas rodam num Chromium, e o Chromium não tem plugin do Capacitor. Em 02/09 um
usuário relatou o app FECHANDO ao responder o quiz no Android, e a suíte
`quiz` passava inteira, limpa, no mesmo caminho. Quando um defeito só aparece
no aparelho, a testemunha não é a suíte: é a migalha do último passo
(`lib/app/ultimoPasso.ts`) virando linha em `app_erros`. Ver
`docs/qa/app-fecha-no-quiz.md`.

**E a testemunha precisa TER O QUE DIZER, que é outra coisa (27/09/2026).** Ela
passou 25 dias relatando "app fechou sozinho em: **abriu o app**", sempre a
mesma frase, porque o app tinha cinco chamadas de `passo()` e nenhuma no
onboarding, no cadastro do carro ou no paywall. O dono chegou a perguntar se
não era melhor desligar o relato. Não era: os cinco relatos de 22 a 26/09
estavam todos nos dois primeiros minutos de vida no app, e três dos quatro
aparelhos morreram na tela de cadastro do carro. A migalha agora sai do
roteador (`useMigalhaDaTela`, em `aberturaDoApp.ts`), um lugar só, e toda tela
nova entra sozinha. **Instrumento que sempre responde a mesma coisa não está
mentindo: está cego, e o sintoma dos dois é igual.**

> **⚠️ NUNCA importe `@capacitor/core` para perguntar se está no app nativo.**
> `isNativeApp()` (`lib/app/capacitorPresente.ts`) decide pela PRESENÇA de
> `window.Capacitor`, e carregar o pacote na web publica esse objeto: importar
> para perguntar faz a resposta virar sim. Em 27/09 isso ligou o **modo leitor
> no site inteiro** por um `await import("@capacitor/core")` dentro da migalha.
> Nenhum convite de assinatura em lugar nenhum, na web, que é uma das duas
> plataformas que conseguem vender. `tsc` verde, todas as conferências de linha
> de comando verdes: o código estava certo e a consequência era de outro
> arquivo. Quem pegou foi a suíte `telas`, em "o paywall desenha". Hoje o
> `conferir:migalha` pega em dois segundos.

Não é zelo. Aconteceu duas vezes num dia só:

- o detector de corte lateral ficou **cego** por causa de uma exceção que eu
  mesmo escrevi para os roladores horizontais. `overflow-y: auto` faz o
  `overflow-x` computar como `auto` no CSS, então a exceção engolia a folha de
  avisos inteira e a suíte passava sem conferir nada;
- o comparador do `content.ts` fatiado dizia "zero diferenças", e só valeu
  alguma coisa depois que plantei uma palavra trocada e ele acusou.

E aconteceu de novo em 03/09, de um jeito que vale para toda conferência que
procure código dentro de arquivo: a `conferir:aviso` buscava `rota: "quiz"` no
`lembreteQuiz.ts`. Tirei a linha de propósito e ela **aprovou**, porque o
comentário logo acima explica o conserto citando aquele mesmo trecho. Ela
estava conferindo a documentação do conserto, não o conserto. Aqui, onde todo
comentário explica o porquê citando código, isso ia pegar qualquer conferência
de texto: por isso a `conferir:aviso` limpa comentários antes de procurar, e a
próxima que ler arquivo tem de fazer o mesmo.

E em 07/09, na `conferir:login` recém-escrita, saiu uma variante nova disso: eu
listei no script os dois motivos que fazem o login cair para o navegador e
conferi cada um contra o código. Plantei um motivo INVENTADO na lista do
`auth.tsx`, dos que só nascem depois de a folha do provedor abrir, e ela
**aprovou**: ela conferia a minha lista contra o código, então tudo que
estivesse a mais no código passava por fora dela inteira. A regra que sobrou:
quando a conferência tem uma lista, ela lê a lista DO CÓDIGO e a lista escrita
no script vira só o mínimo exigido. Conferência que enumera de cabeça só pega
falta, nunca sobra.

## Conserto que não muda o consumidor não é conserto (28 e 29/09/2026)

Esta é a lição mais cara de setembro, e ela apareceu cinco vezes em uma semana,
sempre com o mesmo formato: **alguém arrumou o dado na fonte, a fonte ficou
certa, e quem lê continuou lendo errado porque ninguém avisou o leitor.**

- 23/09 o QA pôs `d1_7_fechada`, `d8_30_fechada` e `janela_fechada` nas views
  de coorte. As colunas existem desde então. **O retrato nunca passou a
  imprimi-las.** Em 25/09 o CRO publicou "coorte de 14/09 FECHADA, zero
  voltando" (a `d1_7` era `false`), e em 28/09 o Diretor abriu o relatório da
  semana com "a última coorte fechada voltou ZERO". A retenção virou a métrica
  da operação em cima de um número que não existia;
- 28/09 a casa provou que **alarme é sempre uma razão, nunca uma contagem**, e
  escreveu isso no SQL do denominador, no `/api/dados` e na linha do retrato. O
  **Vigia**, que é o único que manda e-mail para o dono, continuou disparando em
  `erros7d.total >= 20`. Ia sair de novo na manhã seguinte.

A regra que ficou, e vale para toda rodada daqui: **toda vez que você arrumar um
dado, diga quem lê aquele dado e prove que o leitor mudou.** Se o leitor não
mudou, o achado continua ABERTO, por mais certo que esteja o conserto.

O jeito de não depender de ninguém lembrar: **a fonte manda a frase pronta, e o
leitor só imprime.** É o que fazem `lib/retratoLegivel.ts` (coortes) e
`lib/alarmeDeErros.ts` (erros): a ressalva, o denominador e até a DECISÃO de
avisar saem de `/api/dados` prontos, e o nó do n8n não recalcula nada.

> **⚠️ No n8n, salvar NÃO é publicar (28/09/2026).** O fluxo tem duas versões: a
> que você salvou (`versionId`) e a que roda no agendamento (`activeVersionId`).
> `update_workflow` mexe só na primeira. Eu reescrevi o nó do retrato, a
> chamada voltou `appliedOperations: 1` sem aviso nenhum, e **o fluxo das 6h
> continuou rodando o código velho.** Depois de qualquer `update_workflow`:
> chame `publish_workflow` e confira que os dois ids bateram. O sintoma é
> cruel, porque o painel mostra o código novo.
>
> **Mas publicar leva junto qualquer rascunho pendente.** Antes de
> `publish_workflow`, confira que o `versionId` era igual ao `activeVersionId`
> antes da sua mudança. Se não era, alguém deixou rascunho ali, e publicar põe
> no ar o que essa pessoa não terminou. Em 25/10 o fluxo "Peças: rede social"
> estava assim. Trocar só o NOME do fluxo não precisa de publicar.

> **O nome de todo fluxo começa pelo app (25/10/2026, pedido do dono).** O
> mesmo n8n roda o Mentorque, o Vocaboost, o Dermato, o Meu Livrinho e fluxos
> pessoais. O padrão é `App | Área: o que faz`, por exemplo
> `Mentorque | Analista: retrato diário` ou `Mentorque | E-mail: jornada agora`;
> fluxo descartável é `App | TEMP: ...` e é arquivado depois do uso. Sem
> travessão, e com o app escrito sempre igual (`Mentorque`, `Vocaboost`,
> `Dermato`, `Meu Livrinho`, `Pessoal`), porque é por ele que a lista do n8n se
> separa.

> **A `DADOS_CHAVE` não se escreve em nó (25/10/2026).** Até esta data ela
> estava digitada no cabeçalho `x-mq-chave` de 16 nós HTTP. Agora mora na
> credencial "Mentorque: chave dos dados" e só um fluxo a usa:
> `Mentorque | Chave: chamar a operação` (`8rfDZfAhzOjnORgu`). Quem precisa de
> uma rota `/api/` do mentorque.com.br põe um nó "Execute Workflow" apontando
> para ele, com `metodo` (GET/POST), `caminho` (`/api/...`), `corpo` (texto
> JSON ou vazio), `prazo` (ms) e `inteira`: `true` devolve
> `{statusCode, headers, body}`, como um nó HTTP com resposta completa;
> `false` devolve só o corpo e FALHA em status 400 ou mais, como um nó HTTP
> comum. O fluxo recusa endereço fora de `https://mentorque.com.br/api/`.
> Por que assim, e não a credencial direto no nó HTTP: o MCP do n8n não
> consegue prender credencial "Header Auth" em nó HTTP por `update_workflow`,
> só criando o fluxo do zero. Girar a chave virou trocar dois lugares: a
> credencial e a env na Vercel.

E o que a conferência não alcança continua não alcançando: **nenhum
`npm run conferir` enxerga dentro do n8n.** O que dá para provar daqui é que a
frase certa SAI por `/api/dados` (`conferir:legivel`, `conferir:alarme`); que o
nó IMPRIME é passo de painel, e a prova dele é rodar o fluxo e ler o que ele
gravou.

## Medir a página de verdade: o Chrome DevTools (19/09/2026)

O `.mcp.json` na raiz liga o **`chrome-devtools-mcp`**, que é oficial do time do
Chrome DevTools. Ele abre o nosso Chromium e entrega o que as nossas suítes NÃO
entregam: rastro de desempenho (LCP, CLS, TTFB), cascata de rede e console.

**Para que serve aqui, e não é engenharia, é conversão.** Página que pula ou
demora derruba anúncio pago antes de qualquer texto. A velocidade do site é o
buraco de medição número 9 em `docs/dados/o-que-medimos.md`, e a skill
`react-best-practices` que trouxemos no mesmo dia vira palpite sem isso.

**As opções do `.mcp.json` foram provadas, não copiadas de README:**

| opção | por quê |
|---|---|
| `--executablePath /opt/pw-browsers/chromium` | não existe Chrome de verdade aqui, só o Chromium do Playwright. Ele suporta oficialmente só Chrome, e com o nosso funcionou |
| `--headless --isolated` | sessão remota não tem tela, e perfil temporário evita estado grudado entre medições |
| `--no-pageIdRouting` | sem isso, toda chamada exige um `pageId` e a primeira prova falhou por isso |
| `--usageStatistics false` | **desligado de propósito**: por padrão ele manda estatística de uso para o Google |
| `--chromeArg=--no-sandbox` | contêiner. E tem que ser com `=`, senão o `--no-` vira negação de opção |

**O que ele NÃO resolve.** Rastro com `reload: true` contra
`www.mentorque.com.br` morre com `net::ERR_ABORTED`, provavelmente no proxy de
saída deste ambiente. Medição séria se faz contra o build local
(`npm run build && npm start`), e aí funciona.

**E a armadilha que já mordeu:** o rastro sem `--viewport` mede em largura de
COMPUTADOR. Na primeira medição isso quase produziu uma conclusão errada, porque
o defeito investigado era só de celular. Sempre diga em que largura mediu.

### O localhost MENTE sobre CLS, e isso custou uma caçada inteira

Medido em 19/09/2026, mesma página, mesmo minuto, mesma largura de 1440px:

| onde | CLS |
|---|---|
| `www.mentorque.com.br` | **0,000**, zero pulos |
| `npm start` no localhost | **0,186** |

O pulo local é um só, aos ~190ms, e nele TODAS as alturas saltam de quase zero
para o valor real de uma vez (um `svg` de 0 para 288px, o celular falso de 27
para 493px, uma seção de 0 para 65px). É a assinatura de primeira pintura antes
do estilo assentar, e na Vercel, com CDN servindo o CSS, isso não acontece.

**A regra que sai disso: CLS só vale medido em PRODUÇÃO.** LCP e TTFB locais
servem para comparar antes e depois de uma mudança, porque o erro é o mesmo dos
dois lados. CLS local, não: ele inventa um problema que o usuário não tem, e
perseguir aquilo é trabalho jogado fora.

**Como medir produção daqui:** o Playwright não atravessa o proxy de saída deste
ambiente (`ERR_TUNNEL_CONNECTION_FAILED`, mesmo passando `proxy:`). O servidor
MCP atravessa. O caminho que funciona é `navigate_page` com o parâmetro
`initScript` instalando um `PerformanceObserver` de `layout-shift`, e depois
`evaluate_script` para ler o que ele juntou. Rastro com `reload: true` contra
produção falha com `net::ERR_ABORTED`, então não use reload lá.

## O que sabidamente ainda incomoda

- **`lib/app/store.tsx`, 841 linhas**, com o `PrototypeProvider` de 495 num
  corpo só. É o terceiro arquivo mais mexido. Não foi tocado porque mexer no
  estado da sessão é a mudança mais arriscada que existe aqui (é o que
  sincroniza com a nuvem) e merece um passo dedicado.
- **`content.ts` ainda tem 1.566 linhas** de cópia. Está navegável porque cada
  seção tem o nome da tela, mas não está pequeno.
- **Um registro de serviço malformado derruba o app inteiro.** O `migrate()`
  defende as listas de primeiro nível, mas não os itens dentro delas: um
  `ServiceRecord` sem `parts` cai na tela de erro em vez de sumir sozinho. Hoje
  não acontece porque só o próprio app escreve esses registros; fica a uma
  mudança de schema de acontecer.
