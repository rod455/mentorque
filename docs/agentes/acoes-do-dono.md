# Ações que só o dono faz

Lista curta do que está parado esperando alguém que não é agente. Chave,
console de terceiro, decisão de dinheiro, publicação em loja.

**Por que ela existe (07/09/2026).** O diagnóstico da operação está bom e a
execução do que depende do dono é que envelhece calada. O caso que ensinou: as
palavras negativas do Google Ads estavam escritas desde 03/09, e quatro dias
depois seguiam sem aplicar enquanto a campanha gastava uns R$ 35 por dia num
público que o próprio relatório mediu como errado. Ninguém errou: o relatório é
semanal e cobra as prioridades da semana anterior, então uma coisa parada há
quatro dias ainda não tinha chegado a nenhuma cobrança.

O relatório semanal continua sendo o lugar da análise. Esta lista é outra coisa:
ela só conta há quantos dias cada item está parado, todo dia, sem opinar.

**Como mexer.** Uma linha por ação, com a data em que ela ENTROU (não a data em
que foi feita). Ao concluir, apague a linha e escreva o desfecho no
`DIARIO.md`, senão a lista vira um cemitério e ninguém lê mais.

A `npm run acoes` ordena por idade. A `npm run conferir:acoes` confere o
formato: data que não existe, data no futuro ou coluna faltando reprovam, porque
uma lista de idade com data errada mente com cara de dado.

**A coluna `Onde`, e por que ela existe (02/10/2026).** Em 02/10 a lista tinha
13 itens e parecia 13 tarefas. Agrupados por painel, eram SEIS destinos, e
cinco dos treze estavam no mesmo console do Google Ads, o mais antigo há 29
dias. Uma sessão de vinte minutos fechava cinco. A fila não era grande, era
mal apresentada.

O destino é ETIQUETA, não adivinhação: a `npm run acoes` agrupa pelo que está
escrito nesta coluna e a conferência reprova destino fora da lista, pelo mesmo
motivo que as perguntas da Biela são etiquetadas na gravação em vez de
adivinhadas na leitura. Palavra do texto muda, classificação por palavra
apodrece, e ninguém percebe.

Os destinos válidos: `google-ads`, `play-console`, `app-store`, `lojas` (as
avaliações, que ficam nos dois consoles), `meta`, `n8n`, `revenuecat`,
`stripe`, `appsflyer`, `vercel`, `search-console` (acrescentado em
20/10/2026: o relatório de LINKS não existe na API, só na tela), `youtube` (o
Studio, onde mora o clique por
impressão: a YouTube Analytics API, ligada em 16/10, entrega a retenção e
responde "The query is not supported" para o clique), `supabase` (o SQL
Editor, para o comando destrutivo que a ferramenta do agente segura para
confirmação e que não chega numa sessão sem gente), `registro-br` (o DNS do
domínio mentorque.com.br, entrou em 15/10/2026: os servidores de nome são do
Registro.br e nenhuma ferramenta da casa escreve neles) e `github`
(acrescentado em 20/12/2026: quem é público, quem colabora e o que o histórico
carrega se decide nas Settings do repositório, e o `gh api` desta casa é de
leitura).

**Prazo, quando existir (03/10/2026).** Escreva `PRAZO AAAA-MM-DD` no começo do
texto da ação. A `npm run acoes` imprime esses itens num bloco ANTES de tudo,
ordenados pelo que vence primeiro, e a conferência reprova quem escrever a
palavra PRAZO sem uma data que o calendário tenha ("PRAZO: fim do mês" não
passa).

Por que ele existe: no dia em que a lista virou sessão, entrou um item com 28
dias de prazo, cujo vencimento tira os nove apps do Google Play. Ordenado por
idade, ele aparecia por último, atrás de uma negativa de Google Ads que espera
há 29 dias e custa uns R$ 65 por mês. **Idade não é urgência**: a lista media
quanto tempo uma coisa esperou, e não o que acontece se ela não for feita.

A data aqui é lida do TEXTO, e isso contradiz de propósito a regra do destino
logo acima. A diferença é real: destino é classificação, que é palpite e
apodrece quando o texto muda; prazo é um dado literal em formato fixo, que a
conferência obriga a existir.

**A regra dos 21 dias (02/10/2026).** Item parado há mais de três semanas não
volta ao relatório como recomendação repetida: volta com o CUSTO DE HOJE, ou
com a decisão de não fazer. A `npm run acoes` separa esses em bloco próprio
para o agente que levantou não ter como não ver. A conferência continua NÃO
reprovando por idade, de propósito: travar o push de quem programa porque
alguém não entrou num console de terceiro castiga a pessoa errada.

| Desde | Onde | Ação | Por que ela importa | Quem levantou |
| --- | --- | --- | --- | --- |
| 2026-12-20 | github | **UM CLIQUE, e a decisão já é sua e está tomada (24/12): tornar o repositório `rod455/mentorque` PRIVADO.** No GitHub: Settings do repositório > General > Danger Zone > Change repository visibility > Make private. **O que eu NÃO conferi, e digo em vez de garantir:** a publicação na Vercel é autorizada pelo aplicativo do GitHub, que trabalha com repositório privado, mas eu não testei a troca; se o primeiro deploy depois do clique falhar, é ali que se olha primeiro. Nenhuma rotina da casa lê o repositório pela rua. **Me avise quando clicar** e a Segurança reconfere o instrumento no mesmo dia | Medido em 20/12 por dois instrumentos: a API do GitHub responde `visibility: public` e um `curl` sem credencial nenhuma baixou o `package.json` com 200, em 1.322 arquivos. Nenhuma chave vazou, e a varredura de 15 formas confirma. O que está na rua é dado de pessoa: o endereço de uma assinante ao lado do plano e do cupom dela, e o seu endereço pessoal sete vezes. A Segurança tirou os dois da árvore de hoje, o que NÃO limpa o histórico; **virar privado limpa o histórico junto, sem reescrever nada**, e é por isso que esta é a saída mais barata. Duas coisas que seguem sem resposta e não são este clique: avisar ou não a assinante, e se algum buscador já guardou cópia, que não temos instrumento para medir | Segurança, 20/12 |
| 2026-11-20 | google-ads | **UM PASSO de orçamento: baixar o diário da "APP, Android, Instalações, BR" de R$ 20 para R$ 5 no Google Ads, e subir o da "Lançamento Mentorque" em R$ 15 por dia no Gerenciador do Meta.** Um passo, não desligar: R$ 5 por dia mantém a campanha viva e medida | Primeira semana cheia com custo por conta medida das DUAS campanhas, e quatro réguas apontando para o mesmo lado: por instalação R$ 4,13 contra R$ 1,02 (4,1 vezes), por CONTA R$ 18,43 contra R$ 3,57 (5,2 vezes), por usuário que volta R$ 17,11 contra R$ 2,41 (7,1 vezes) e pelo contador de cada plataforma R$ 0,96 contra R$ 0,56. O passo de R$ 15 por dia são R$ 105 por semana, que no vídeo compram 5,7 contas e no Meta 29,4: diferença de umas 24 contas por semana com o mesmo dinheiro. Três ressalvas que são parte da decisão: (1) é a primeira semana do vídeo depois de catorze dias parado, e campanha que volta de zero não está no estado normal, por isso é um passo e não um desligamento; (2) eficiência não sobrevive inteira a aumento de verba, e em 30/10 o Meta subiu 12% de verba e ficou 3 a 4% mais caro, então as 29,4 são teto; (3) o vídeo está gastando o dobro do orçamento agora (teto de entrega dobrada), então R$ 5 pode virar até R$ 10 por dia enquanto a verba do mês sobrar  LEITURA DE 20/12, aos 30 dias desta linha: o gasto diário está em uns R$ 5,40 no vídeo e uns R$ 44,90 no Meta, que é EXATAMENTE o formato deste passo nos dois lados. Eu NÃO afirmo que ele foi dado: gasto não é orçamento, e a leitura do orçamento e do histórico da conta depende do fluxo do n8n, que está pedindo autorização. Se você deu o passo, me diga numa palavra e eu apago esta linha e escrevo o desfecho; se não deu, o gasto caiu por outro motivo e isso é mais importante que a linha. | Mídia paga |
| 2026-11-08 | n8n | **Colar o App Secret da Meta numa credencial do n8n, para o webhook do Instagram passar a conferir a assinatura.** No n8n: Credentials > New > "Header Auth" (ou Generic > Query/Header), nome "Meta: app secret", e colar o valor que está em developers.facebook.com > o app do Mentorque > Configurações > Básico > Chave Secreta do Aplicativo. Só isso do seu lado; a engenharia liga o nó de conferência depois (linha de 08/11 em `entre-papeis.md`). NÃO precisa girar nada e nada para de funcionar enquanto isso | O webhook que recebe os comentários do Instagram não autentica nada hoje, e o fluxo responde no Direct pela nossa conta a partir do corpo que recebe. Quem souber o endereço pode fabricar um comentário e escolher em qual conversa a nossa conta responde (o texto, não: ele sai da nossa tabela de regras). Medido em 08/11: as 11 execuções da janela guardada são todas da Meta de verdade, e **cada entrega dela já chega com o cabeçalho de assinatura**, que é o que fecharia a porta e está sendo ignorado. Ou seja: a prova de origem chega de graça e falta só a chave para conferir. Sem evidência de abuso, e por isso isto não é urgente; é porta aberta com a tranca ao lado. **O TAMANHO EXATO, medido de novo em 15/11, porque linha parada tem que dizer o que se ganha e o que não se ganha:** existe UMA regra ativa na tabela, de uma campanha de setembro, então o que um estranho consegue hoje é fazer a nossa conta mandar ESSA mensagem numa conversa escolhida por ele, e gravar linhas nas tabelas de controle (o que pode queimar um comentário ou uma pessoa e sumir com uma resposta legítima depois). O que ele NÃO consegue: escrever o texto (sai da nossa tabela), mandar para quem não está preso a um comentário que a Meta aceite, ler qualquer coisa de volta (a resposta do webhook não carrega dado), chegar ao nosso banco ou às nossas rotas (este fluxo não chama a nossa API), nem usar o token para outra coisa. As 3 execuções desde 08/11 são todas da Meta, e a de 14/11 era um comentário real que não casou com a regra, ou seja, o fluxo se comportou | Segurança |
| 2026-10-17 | app-store | **Criar o teste grátis de 3 dias nas duas assinaturas da Apple** (a chave da API que a casa usa só lê, a Apple recusou a criação com 403): App Store Connect > Apps > Mentorque > Assinaturas > grupo "Premium" > "Mentorque Anual" > em "Preços da assinatura", "Configurar oferta introdutória" > todos os países > início hoje, sem fim > tipo "Teste gratuito" > duração "3 dias" > Confirmar. Repetir em "Mentorque Mensal". NÃO criar nas "Anual 10off" e "Anual 25off" | Lido pela API da App Store em 17/10 às 11h29 UTC: as quatro assinaturas do grupo têm zero ofertas introdutórias, e o app no iPhone diz "Começar 3 dias grátis" no paywall e "Aproveite seus primeiros 3 dias, grátis" no onboarding. São 3 dias porque é o que a tela já promete; mudar para 7 pede build. Mesmo defeito que o Play tinha, consertado lá pela API no mesmo dia | Engenharia |
| 2026-10-16 | lojas | **Trocar a captura de tela com a prova social antiga, nas DUAS lojas**: na Play é a 4ª captura ("Amado por motoristas de todo o Brasil", 4,8, 10.000+, 5.000+ e quatro depoimentos com nome); na App Store é a 5ª (o celular mostra os mesmos 4,8, 10.000+ e 5.000+). Tirar ou trocar por uma captura atual do app | Lido em 16/10 nas páginas públicas das duas lojas (imagens salvas em `docs/lojas/play-ficha-2026-10-16/` e `docs/lojas/appstore-ficha-2026-10-16/`). Em 04/10 o dono decidiu tirar esses números do app, porque nenhum instrumento os sustentava, e o app hoje mostra 5,0, 170+ e 250+ com dois depoimentos reais (`lib/app/content.ts`). As lojas continuaram com a versão antiga: é a mesma promessa sem lastro, agora na vitrine que recebe o tráfego pago. A nota real nas duas lojas é 5,0. CUSTO DE HOJE, acrescentado pela Mídia em 14/11, aos 29 dias desta linha, pela regra dos 21 dias: todos os 656 cliques pagos da semana passaram por essa página antes de virar instalação ou de virar nada, e a instalação por clique caiu 8,9 pontos na semana (64,4% para 55,5%), o que sobre esses cliques são 59 instalações e uns R$ 62 dos R$ 205 gastos. A Mídia NÃO afirma que a captura é a causa: afirma que a página da loja é o único degrau entre o clique pago e a instalação que ninguém mede, e que o degrau moveu | Engenharia, 16/10, ao conferir a lista do dono |
| 2026-10-20 | appsflyer | **Uma tela: a AppsFlyer tem algum OneLink?** Console da AppsFlyer > Configuration > OneLink. Se existir, me diga o nome e eu aponto o `/baixar` para ele por código; se não existir, criar um (o console não tem API) e eu aponto depois. Não precisa de mais nada seu nesta volta | A Mídia reduziu a pergunta em 15/10 com dois instrumentos que ela alcança: no fonte, `lib/stores.ts` tem os dois endereços crus das lojas e nenhum OneLink, então a linha de código é necessária de qualquer jeito; e as únicas fontes pagas da atribuição se atribuem sozinhas. O conserto é clique mais linha. ESCOPO CORRIGIDO EM 20/10 (Engenharia): o OneLink serve ao `/baixar`, o clique do site até a loja (uns 150 aparelhos por mês). Ele NÃO é o que deixa os cadastros sem origem: as instalações pagas da Meta e do Google não passam por ele, e a causa daquela cegueira era o app nunca escutar o retorno de conversão da AppsFlyer, consertado no código em 20/10 e chegando com a 3.3. Prioridade baixa. ATENÇÃO ao histórico desta linha: em 22/09 um item de OneLink saiu desta lista marcado como FEITO com base no painel da Meta, que responde outra pergunta; por isso este pedido começa por leitura e não por criação | Diretor, 20/10, ao achar que o pedido saiu da fila entre papéis sem destino |
| 2026-10-20 | search-console | **Uma tela, uns dois minutos: abrir o Search Console do mentorque.com.br, menu Links, e me mandar o print** (ou os números de "Sites com mais links" e "Páginas mais linkadas"). Não precisa mexer em nada | PASSOU DOS 21 DIAS, e aqui está o custo de hoje em vez do pedido repetido (17/11): sem esta tela, qualquer plano de conseguir citação de fora nasce sem linha de base e não terá como ser conferido depois, e ela é a ÚNICA ação de busca que sobrou para esta cadeira no trimestre. Em 17/11 a busca não registrou NENHUMA consulta de categoria (as quatro linhas são a marca, duas delas escritas errado), então a sexta leitura da régua é a mais dura das seis. ACONTECEU O QUE ESTA LINHA PREVIA (03/11): a régua leu hoje, a mediana de posição de categoria está em 98 com uma consulta só, e as cinco leituras (9, 4, 2, 2 e 1 consultas) caem todas no ramo "pior que 65". A cadeira PAROU de escrever página nova para busca e a recomendação dela passou a ser conseguir a primeira citação de fora, que é exatamente o que esta tela mede o ponto de partida. O relatório de links NÃO está na API do Search Console, que serve só busca, sitemap e inspeção de URL, então nenhuma rotina da casa consegue ler isso: é tela, e ninguém nesta casa nunca abriu essa tela. Sem ela, "temos zero citação de fora" é suposição minha, não medida, e um plano de conseguir citação sem saber o ponto de partida não tem como ser conferido depois | Conteúdo e SEO |
| 2026-11-01 | lojas | **Reordenar as capturas da Play, sem desenhar nada** (cinco minutos, arrastando): 1ª a atual 2ª (`captura-2`, "Entenda sintomas e evite gastos"), 2ª a atual 8ª (`captura-8`, Estudos, que tem "gaste menos" escrito na tela), 3ª a atual 3ª (`captura-3`, histórico), 4ª a atual 7ª (`captura-7`, a Home de verdade), 5ª a atual 1ª (`captura-1`, cadastre o carro). Saem a 4ª (prova social inventada, que é a linha de 16/10 e se resolve na mesma visita), a 5ª (paywall com preço) e a 6ª (pede o cadastro pela terceira vez). Os nomes dos arquivos são os de `docs/lojas/play-ficha-2026-10-16/` | **Metade de quem clica no anúncio e chega na página não instala depois de ver estas oito telas**: a conversão da ficha em "Ads and referrals" é 50,7% (331 de 653, relatório `stats/store_performance/`, 04 a 08/10, lido em 16/10). É a maior perda medida desta cadeira. As oito capturas são o onboarding na ordem do onboarding, e três delas pedem o mesmo cadastro antes de o produto aparecer; as duas telas de produto de verdade estão em 7º e 8º. Reordenar é reversível em um minuto. Remover tem um porém dito na ficha: as cópias do repositório são de 720 px, baixadas da página pública, então são registro e não cópia de segurança | ASO |
| 2026-10-13 | youtube | **Gravar um Short de uns 50 segundos: qual cabo da bateria soltar primeiro.** Roteiro pronto, plano por plano, em `docs/conteudo/pautas.md` (Pauta 03). Precisa do seu carro e de uma chave de boca 10mm: nada para comprar, nada para desmontar. Se preferir gravar outra das três pautas escritas, me diga qual e eu adapto o roteiro | Conferido em 13/10 no pacote `youtube` do retrato: o canal não publica desde 19/09, são 24 dias. E `diy-battery` é a aula mais aberta do catálogo entre as que ainda não têm vídeo (35 aparelhos distintos em 30 dias, lido no banco em 13/10, contra 17 do filtro de ar e 9 das palhetas). Gravar esta fecha duas coisas num take: a promessa de vídeo daquela aula, aberta desde 01/09, e a volta do canal. As duas pautas anteriores ficaram 42 e 21 dias só dentro de um arquivo, sem contador de idade, e isso é falha minha contra a obrigação 3 de DIRETRIZES | Conteúdo e SEO |
| 2026-12-15 | play-console | **Na mesma visita das outras duas linhas de loja, copiar a régua da categoria**: na tela de conversão da ficha, a Play mostra a MEDIANA dos apps parecidos na mesma origem de tráfego. Copiar esse número junto com o nosso | Sem ela a frase "metade de quem clica no anúncio não instala" não tem tamanho: 50% pode ser ruim, normal ou bom para a categoria, e eu publiquei como se fosse ruim em 15/11. Foi a crítica do seu retorno do mesmo dia, e é o único jeito de saber se a ficha é o problema ou se ela está na média e o gargalo está antes | ASO |
