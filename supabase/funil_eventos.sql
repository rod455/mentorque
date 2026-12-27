-- Funil da operação: do primeiro acesso à assinatura (e ao churn).
--
-- Rode uma vez no painel do Supabase: SQL Editor → cole → Run.
--
-- QUEM ESCREVE AQUI: só o servidor, pela rota /api/funil, usando a chave de
-- serviço. Igual à biela_votos: RLS ligado e SEM política nenhuma — anon e
-- authenticated não leem nem escrevem nada; a chave de serviço passa por cima.
--
-- Os eventos vêm de duas origens com pesos diferentes:
--   · do APP (via rota): abriu_app, cadastro, viu_paywall, iniciou_checkout.
--     São sinais de comportamento — bons para taxas, não são dinheiro.
--   · dos WEBHOOKS (RevenueCat e Stripe): assinou, renovou, cancelou, expirou.
--     São o fato financeiro, confirmados pela loja/processador. A rota do app
--     RECUSA esses quatro de propósito: ninguém fabrica conversão via fetch.
--
-- ATENÇÃO À LINHA DE CIMA, que foi meia verdade por quarenta dias e ensinou a
-- ler o funil errado (achado do QA em 01/10/2026): o `renovou` existia só no
-- webhook do RevenueCat, e a loja nunca vendeu. No Stripe, que é quem vende,
-- NADA escrevia `renovou`. A primeira cobrança real do produto caiu em
-- 01/10/2026 e não deixou uma linha aqui. Desde então quem escreve o `renovou`
-- da web é a VIRADA DE CICLO reconhecida em /api/stripe/webhook (o endpoint
-- está cadastrado com quatro eventos e não recebe `invoice.*`), e por isso o
-- evento da web não carrega valor: quem sabe quanto entrou é a fatura.
--
-- anon_id: identidade anônima criada no aparelho antes do login (localStorage)
-- para o funil enxergar "abriu → cadastrou" como a mesma pessoa. Não é PII.

create table if not exists public.funil_eventos (
  id         uuid primary key default gen_random_uuid(),
  criado_em  timestamptz not null default now(),

  -- abriu_trilha e cadastrou_carro entraram depois (primeira ação de valor,
  -- a linha 'ativacao' de funil_etapas_28d). Estavam no banco e faltavam
  -- AQUI: rodar este arquivo como estava recriava a restrição sem os dois, e
  -- a partir daí toda ativação seria recusada em silêncio, porque
  -- /api/funil não confere o erro do insert e responde ok do mesmo jeito.
  -- 'atribuicao' é o único evento TÉCNICO desta tabela, e entrou por uma
  -- razão específica (29/08): o SDK de atribuição falha em silêncio de
  -- propósito, e por isso não havia como responder "o SDK subiu neste
  -- aparelho?" sem adivinhar. Ele grava o desfecho da inicialização (ok,
  -- sem-plugin, erro) em `origem`, no máximo uma linha por aparelho por
  -- desfecho — cresce com INSTALAÇÕES, não com uso.
  evento     text not null check (evento in (
    'abriu_app', 'cadastro', 'viu_paywall', 'iniciou_checkout',
    'abriu_trilha', 'cadastrou_carro', 'atribuicao',
    'assinou', 'renovou', 'cancelou', 'expirou',
    -- A primeira sessão, medida em 01/09/2026.
    'comecou_onboarding', 'terminou_onboarding', 'abriu_cadastro_de_carro',
    -- O portão de permissão de aviso, medido em 11/09/2026 (a restrição foi
    -- recriada no banco nesse dia: funil_eventos_evento_check).
    'convite_aviso', 'aceitou_convite_aviso', 'permissao_aviso_concedida', 'permissao_aviso_negada',
    -- Valor consumado, medido em 12/09/2026 (restrição recriada no banco
    -- nesse dia: migração funil_eventos_de_conclusao).
    'viu_aula', 'consultou_sintoma', 'registrou_servico',
    -- A Biela como porta de entrada, medida em 28/09/2026 (migração
    -- funil_eventos_perguntou_biela).
    'perguntou_biela',
    -- Orçamento por foto, medido em 13/09/2026 (restrição recriada no banco
    -- nesse dia: migração funil_eventos_orcamento).
    'analisou_orcamento',
    -- Caderno de gastos, medido em 13/09/2026 (migração funil_eventos_abastecimento).
    'registrou_abastecimento',
    -- Modo motorista de aplicativo, medido em 13/09/2026 (migração funil_eventos_ganho).
    'lancou_ganho',
    -- A tentativa de compra de quem NÃO tem conta, medida em 18/09/2026
    -- (migração funil_tentou_assinar). Achado do CRO: os seis caminhos do
    -- paywall desviavam para o login ANTES de emitir evento, então o zero de
    -- `iniciou_checkout` não separava "não quis" de "foi barrado pela conta".
    'tentou_assinar',
    -- O clique no link inteligente de download, medido em 19/09/2026
    -- (migração funil_clicou_baixar). O link da bio do Instagram mandava a
    -- pessoa direto para a loja, e a loja não conta de onde ela veio: clique
    -- de Instagram era invisível no funil. A página /baixar é a parada do
    -- meio, guarda a etiqueta, emite este evento e só então manda para a
    -- loja certa pelo aparelho.
    'clicou_baixar',
    -- O clique no botão de consultoria, medido em 19/09/2026 (migração
    -- funil_aceita_clicou_consultoria). É a ÚNICA porta de "falar com gente"
    -- do site inteiro, e ela era cega: o botão leva ao WhatsApp e não emitia
    -- nada. Sem isso, "ninguém quer consultoria" e "ninguém acha o botão" são
    -- a mesma cara no painel e levam a decisões opostas. Entrou quando o dono
    -- perguntou se valia montar atendimento automático por voz, e a resposta
    -- honesta era que não dava para saber.
    'clicou_consultoria',
    -- A fila de atalhos do Início, medida em 06/10/2026 (migração
    -- funil_eventos_clicou_atalho). `origem` leva o nome do atalho.
    'clicou_atalho',
    -- A tela do quiz abriu, medida em 08/10/2026 (migração
    -- funil_eventos_abriu_quiz). `origem` é 'pergunta' ou 'ja-respondeu'.
    'abriu_quiz',
    -- Os desfechos que faltavam, medidos em 17/10/2026 (migração
    -- funil_eventos_desfechos), a pedido do dono depois do diagnóstico da
    -- assinatura. Até aqui três portões só gravavam o SIM, e o resto era
    -- silêncio: o convite de aviso (78 de 93 convites no calendário sem rastro),
    -- a folha "Salve sua garagem" (a maior quebra do produto, sem evento
    -- nenhum) e a folha de compra da loja (16 toques em assinar, 1 compra, e
    -- nenhuma desistência registrada). `extra.detalhe` diz o como: botao ou
    -- saiu nas recusas, o código do erro da loja em `erro_na_compra`.
    'recusou_convite_aviso',
    'convite_conta', 'aceitou_convite_conta', 'recusou_convite_conta',
    'desistiu_da_compra', 'erro_na_compra',
    -- O quiz de saúde e o km, medidos em 22/10/2026 (migração
    -- funil_eventos_quiz_saude), a pedido da varredura do QA de 21/10: a folha
    -- não salva quiz incompleto, então quem desiste no meio não deixava rastro,
    -- e 322 de 401 carros com zero respostas podiam ser quem nunca abriu ou
    -- quem abriu e saiu. `origem` em abriu/completou é 'primeira' ou
    -- 'refazer'; em `informou_km` é a tela onde o km foi dado.
    'abriu_quiz_saude', 'completou_quiz_saude', 'informou_km',
    -- A compra avulsa pelo Stripe (migração funil_eventos_avulsa, 14/11/2026).
    -- Os três entraram no app e no servidor em 09/11 e ficaram FORA daqui, com
    -- a conferência cega para isso (ver verifica-funil.ts): no primeiro dia da
    -- 3.4 em produção, o banco recusou as oportunidades de venda caladas.
    -- `viu_avulsa` e `tentou_avulsa` vêm do app (origem = produto no toque);
    -- `comprou_avulsa` só o servidor grava.
    'viu_avulsa', 'tentou_avulsa', 'comprou_avulsa',
    -- O teste de demanda do seguro (migração funil_eventos_seguro, 16/11/2026,
    -- plano de receita): o toque em "Cotar meu seguro" e o "sim, me avise".
    'viu_seguro', 'tocou_seguro', 'quer_seguro',
    -- A data do carro salva e a volta por um aviso (26/12/2026, da revisão dos
    -- dados; migração funil_eventos_datas_e_avisos, 27/12/2026).
    -- `origem` em salvou_data é o tipo da data; em abriu_por_aviso, o nome do
    -- aviso. `extra.detalhe`: sugerida/digitada e lembrete/push.
    'salvou_data', 'abriu_por_aviso',
    -- A folha de pedir nota (27/12/2026, pedido do ASO; migração
    -- funil_eventos_pedido_de_nota, em supabase/pendentes até o sim do dono).
    -- `origem`: o momento que armou a folha, ou a loja no toque.
    -- `extra.detalhe`: nota-1 a nota-5.
    'pediu_nota', 'respondeu_nota', 'tocou_avaliar_na_loja'
  )),

  anon_id    text,
  user_id    uuid,
  plataforma text,   -- ios | android | web
  versao     text,   -- versão do app que gerou o evento
  origem     text,   -- de onde veio: onboarding, home, exit10, revenuecat…
  extra      jsonb
);

alter table public.funil_eventos enable row level security;
revoke all on public.funil_eventos from anon, authenticated;

create index if not exists funil_eventos_evento_criado
  on public.funil_eventos (evento, criado_em);
-- Unicidade dos eventos que NAO podem contar duas vezes.
--
-- Ficam no banco, e nao num "confere antes de inserir", porque os dois
-- caminhos que gravam podem chegar no mesmo segundo: o webhook do Stripe e o
-- /api/stripe/sync gravam o mesmo `assinou`, e nenhuma verificacao no codigo
-- da conta de uma corrida assim. O segundo bate no indice e some.
--
-- `renovou` de proposito FICA DE FORA: renovar de novo e fato novo todo mes, e
-- travar isso apagaria receita da leitura.
create unique index if not exists funil_eventos_assinou_unico
  on public.funil_eventos (evento, (extra->>'sub'))
  where evento = 'assinou' and extra->>'sub' is not null;

-- Um cadastro por conta. E o que permite o app mandar o evento sem janela
-- apertada de tempo: manda, e o banco fica so com o primeiro.
create unique index if not exists funil_eventos_cadastro_unico
  on public.funil_eventos (evento, user_id)
  where evento = 'cadastro' and user_id is not null;

-- Reentrega do webhook da LOJA (RevenueCat), aplicado em 02/09/2026.
--
-- O indice do `assinou` acima casa por `extra->>'sub'`, e so o Stripe escreve
-- essa chave. A compra pela Apple ou pela Play caia FORA dele: a reentrega de
-- um webhook (que o RevenueCat faz quando nao recebe 2xx) inseria a mesma
-- venda de novo, sem nada barrando.
--
-- A chave aqui e o id do EVENTO, nao o da assinatura, e e de proposito: a
-- reentrega repete o id, entao ela e barrada; `renovou` de um mes novo tem id
-- proprio e passa. Por assinatura, travar `renovou` apagaria receita da
-- leitura, que e justamente por isso que ele fica de fora do indice de cima.
--
-- Ensaiado no banco antes de subir: reentrega barrada, renovacao nova passa,
-- e as linhas do ensaio desfeitas na mesma transacao.
create unique index if not exists funil_eventos_rc_evento_unico
  on public.funil_eventos (evento, (extra->>'rc_event'))
  where extra->>'rc_event' is not null;

create index if not exists funil_eventos_anon
  on public.funil_eventos (anon_id) where anon_id is not null;

-- Resumo semanal pronto para os agentes e para o GET /api/funil.
-- security_invoker: a view NÃO fura o RLS — só a chave de serviço lê.
create or replace view public.funil_semana
  with (security_invoker = on) as
select
  date_trunc('week', criado_em)::date            as semana,
  count(*) filter (where evento = 'abriu_app')                                    as aberturas,
  count(distinct public.identidade(anon_id, user_id))
    filter (where evento = 'abriu_app')                                           as visitantes,
  count(*) filter (where evento = 'cadastro')                                     as cadastros,
  count(*) filter (where evento = 'viu_paywall')                                  as viram_paywall,
  count(*) filter (where evento = 'iniciou_checkout')                             as iniciaram_checkout,
  count(*) filter (where evento = 'assinou')                                      as assinaturas,
  count(*) filter (where evento = 'renovou')                                      as renovacoes,
  count(*) filter (where evento = 'cancelou')                                     as cancelamentos,
  count(*) filter (where evento = 'expirou')                                      as expirados
from public.funil_eventos
group by 1
order by 1 desc;

revoke all on public.funil_semana from anon, authenticated;

-- Conferencia entre a fonte da verdade e a medicao, aplicada em 02/09/2026.
--
-- POR QUE ELA EXISTE. `subscriptions` diz quem tem Premium; `funil_eventos`
-- diz quantas vendas houve. Ninguem comparava as duas, e elas divergiam: em
-- 02/09 havia 4 contas com Premium e apenas 2 eventos `assinou`. Faltava
-- justamente o do UNICO cliente que ja tinha pagado de verdade, porque ele
-- assinou em 25/08, antes de a segunda porta (/api/stripe/sync) existir.
--
-- O veredito separa os tres casos que nao podem virar um numero so: cortesia
-- liberada na mao (nunca foi venda), evento faltando (a medicao perdeu uma
-- venda real) e evento duplicado (a medicao inventou uma).
-- security_invoker = on, acrescentado em 04/10/2026. Ele FALTAVA, e a view era a
-- única da casa sem a cláusula: sem ela, herda `off` e roda com os privilégios
-- do dono, furando o RLS de `subscriptions` e de `funil_eventos` trinta linhas
-- abaixo do comentário que promete o contrário sobre a `funil_semana`.
--
-- Não era buraco quando foi achado, porque só a chave de serviço lê esta view, e
-- a chave de serviço passa por cima do RLS de qualquer jeito. Por isso a
-- mudança é no-op hoje: ela existe para o dia em que alguém liberar esta view
-- para um painel, e aí a cláusula decide se cada pessoa logada lê a assinatura
-- das outras. A `conferir:banco` passou a reprovar view sem a cláusula.
create or replace view public.assinaturas_conferencia
  with (security_invoker = on) as
select
  s.user_id,
  s.status,
  s.plan,
  s.current_period_end,
  -- Desde 15/10/2026 a cortesia vem da `origem` gravada pelo escritor
  -- (supabase/subscriptions_origem.sql); "sem Stripe" só vale para linha sem
  -- origem. Antes, a venda da Play de 25/09 aparecia aqui como cortesia.
  coalesce(s.origem = 'cortesia', s.stripe_subscription_id is null) as cortesia_manual,
  (select count(*) from public.funil_eventos f
     where f.user_id = s.user_id and f.evento = 'assinou') as eventos_assinou,
  case
    when coalesce(s.origem = 'cortesia', s.stripe_subscription_id is null) then 'cortesia, nao e venda'
    when (select count(*) from public.funil_eventos f
            where f.user_id = s.user_id and f.evento = 'assinou') = 0 then 'FALTA o evento assinou'
    when (select count(*) from public.funil_eventos f
            where f.user_id = s.user_id and f.evento = 'assinou') > 1 then 'evento assinou DUPLICADO'
    else 'ok'
  end as veredito,
  -- VENDA DE LOJA, coluna acrescentada em 14/10/2026 (QA), e o `veredito` acima
  -- ficou INTACTO de propósito, porque a rota e o painel já o leem.
  --
  -- POR QUE ELA EXISTE. O `veredito` nasceu em 02/09, quando venda de loja não
  -- existia, e o único identificador que ele conhece é o do Stripe: sem ele,
  -- ele responde "cortesia, nao e venda". Em 14/10 a ÚNICA assinatura ativa do
  -- produto é uma venda de Play de verdade (a de 25/09, recuperada em 03/10),
  -- com evento `assinou` de origem `revenuecat`, e a conferência obrigatória do
  -- dinheiro a chamava de cortesia. Rótulo errado no único cliente pagante que
  -- existe, e errado para o lado que parece calmo.
  --
  -- E O PONTO CEGO QUE ELA ABRE CAMINHO PARA FECHAR, que é DEDUZIDO do código e
  -- não observado: `lojaConferida` conta "assinatura de loja no banco" como
  -- linha ativa SEM id do Stripe (lib/operacao.ts), o que inclui cortesia dada
  -- na mão. Uma cortesia mais uma venda de loja perdida dá o mesmo total que
  -- uma venda de loja presente: RevenueCat 1 e banco 1, "batem", e a pessoa que
  -- pagou fica sem Premium em silêncio. Hoje a leitura está certa por sorte,
  -- porque só existe uma linha ativa e ela é a venda.
  --
  -- A RAIZ é que `subscriptions` não tem campo dizendo que a assinatura veio da
  -- loja; esta coluna deduz isso do evento, que é o melhor que dá para fazer sem
  -- mexer no webhook da cobrança. O campo de verdade é recomendação, não alçada
  -- do QA (ver o diário de 14/10).
  exists (select 1 from public.funil_eventos f
            where f.user_id = s.user_id and f.evento = 'assinou'
              and f.origem = 'revenuecat') as venda_de_loja,
  -- A origem gravada (15/10/2026), no FIM pelo mesmo motivo da coluna acima.
  -- Ao lado de `venda_de_loja` ela vira conferência: a origem diz o que o
  -- webhook gravou, o evento diz o que o funil viu, e os dois têm que contar a
  -- mesma história.
  s.origem
from public.subscriptions s
where s.status in ('active', 'trialing');

-- Ensaiada no banco em 14/10/2026, antes de entrar aqui: a view devolveu
-- `cortesia_manual` true, `venda_de_loja` true e `veredito` "cortesia, nao e
-- venda" para a mesma linha, que é o retrato exato do rótulo errado.
--
-- E O POSTGRES COBROU A REGRA ADITIVA SOZINHO: a primeira tentativa punha a
-- coluna no meio e ele recusou com "cannot change name of view column". Em
-- `create or replace view`, coluna nova só entra no FIM. Vale guardar: a regra
-- de alçada do QA (aditivo é o que não remove nem renomeia) tem o motor
-- obrigando.

revoke all on public.assinaturas_conferencia from anon, authenticated;
grant select on public.assinaturas_conferencia to service_role;

-- Correcao retroativa aplicada junto: a venda de 25/08 (luizfmviana) entrou
-- com origem `stripe-retroativo` e o carimbo de tempo REAL da venda, nao o do
-- dia em que foi gravada. O indice `funil_eventos_assinou_unico` impede que
-- ela entre duas vezes.

-- Cupom na assinatura, aplicado em 02/09/2026 (ver a coluna em subscriptions).
--
-- As tres vendas que ja existiam foram preenchidas na mao a partir do Stripe:
--   sub_1UBIBn...  MENSAL-ALESSANDRO100
--   sub_1U9Phe...  MENSAL-ALESSANDRO100
--   sub_1U8U8h...  MENSAL-LANCAMENTO100
-- Daqui para a frente quem preenche e a /api/stripe/checkout, carimbando o
-- codigo na metadata da assinatura, e o upsertSubscription copiando de la.
