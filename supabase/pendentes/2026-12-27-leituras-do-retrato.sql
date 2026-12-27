-- APLICADO em 27/12/2026 (migração leituras_do_retrato), com o sim do
-- dono. Fica aqui como registro do que rodou.
--
-- Quatro leituras que os papéis pediam há semanas e que hoje só existem para
-- quem abre o banco. São funções de LEITURA: não criam tabela, não gravam nada
-- e devolvem contagem, nunca linha de pessoa. A quinta mudança é uma coluna a
-- mais no fim da view `retencao_coortes`; as que já existem ficam iguais.
--
-- Rodar ANTES do deploy que as chama (lib/operacao.ts). Sem elas o retrato
-- continua saindo, com cada uma declarada em `falhas`.
--
-- Para desfazer: drop function das quatro. A coluna da view pode ficar.
begin;

-- 1. AULAS (Conteúdo, 01/12 e 20/12). Eventos e aparelhos distintos de
--    `viu_aula`, por aula e por porta. Eventos dividido por aparelhos é a
--    pessoa que VOLTA à aula; a porta diz de onde ela abriu.
create or replace function public.aulas_vistas(p_dias integer default 30)
returns table(corte text, chave text, eventos bigint, aparelhos bigint)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with v as (
    select origem, anon_id, nullif(extra->>'detalhe', '') as porta
    from public.funil_eventos
    where evento = 'viu_aula'
      and criado_em >= now() - make_interval(days => p_dias)
  )
  select 'aula', coalesce(origem, 'sem-id'), count(*), count(distinct anon_id) from v group by 2
  union all
  select 'porta', coalesce(porta, 'sem-porta'), count(*), count(distinct anon_id) from v group by 2
  union all
  select 'total', 'total', count(*), count(distinct anon_id) from v
$$;

-- 2. O FUNIL POR SEMANA (CRO, 18/12). A queda de cadastro de dezembro não tinha
--    onde ser localizada: os degraus do meio só existiam somados desde agosto.
create or replace function public.funil_etapas_por_semana(p_semanas integer default 8)
returns table(semana date, evento text, pessoas bigint)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select
    date_trunc('week', e.criado_em at time zone 'America/Sao_Paulo')::date,
    e.evento,
    count(distinct public.identidade(e.anon_id, e.user_id))
  from public.funil_eventos e
  where e.evento in ('abriu_app', 'comecou_onboarding', 'terminou_onboarding',
                     'abriu_cadastro_de_carro', 'cadastrou_carro', 'cadastro')
    and e.criado_em >= (date_trunc('week', now() at time zone 'America/Sao_Paulo')
                        - make_interval(weeks => greatest(p_semanas, 1) - 1)) at time zone 'America/Sao_Paulo'
  group by 1, 2
$$;

-- 3. O CONVITE DE CONTA POR SEMANA E POR BOTÃO, e APARELHOS POR VERSÃO (CRO,
--    20/11). A segunda responde "a versão nova já passou da metade?".
create or replace function public.convite_de_conta_por_semana(p_semanas integer default 8)
returns table(semana date, evento text, detalhe text, eventos bigint, aparelhos bigint)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select
    date_trunc('week', e.criado_em at time zone 'America/Sao_Paulo')::date,
    e.evento,
    coalesce(nullif(e.extra->>'detalhe', ''), 'sem-detalhe'),
    count(*),
    count(distinct e.anon_id)
  from public.funil_eventos e
  where e.evento in ('convite_conta', 'aceitou_convite_conta', 'recusou_convite_conta')
    and e.criado_em >= (date_trunc('week', now() at time zone 'America/Sao_Paulo')
                        - make_interval(weeks => greatest(p_semanas, 1) - 1)) at time zone 'America/Sao_Paulo'
  group by 1, 2, 3
$$;

-- O aparelho conta UMA vez, na versão do último evento dele: quem atualizou no
-- meio da semana não aparece nas duas.
create or replace function public.aparelhos_por_versao(p_dias integer default 7)
returns table(plataforma text, versao text, aparelhos bigint)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with ultimo as (
    select distinct on (f.anon_id) f.anon_id, f.plataforma, f.versao
    from public.funil_eventos f
    where f.criado_em >= now() - make_interval(days => p_dias)
      and public.identidade(f.anon_id, null) is not null
      and f.versao is not null
    order by f.anon_id, f.criado_em desc
  )
  select coalesce(u.plataforma, 'desconhecida'), u.versao, count(*)
  from ultimo u
  group by 1, 2
$$;

revoke all on function public.aulas_vistas(integer) from public, anon, authenticated;
revoke all on function public.funil_etapas_por_semana(integer) from public, anon, authenticated;
revoke all on function public.convite_de_conta_por_semana(integer) from public, anon, authenticated;
revoke all on function public.aparelhos_por_versao(integer) from public, anon, authenticated;
grant execute on function public.aulas_vistas(integer) to service_role;
grant execute on function public.funil_etapas_por_semana(integer) to service_role;
grant execute on function public.convite_de_conta_por_semana(integer) to service_role;
grant execute on function public.aparelhos_por_versao(integer) to service_role;

-- 4. A VOLTA EM 30 DIAS COMO UM NÚMERO SÓ (CRO, 11/12). Cópia fiel do que está
--    em supabase/uso_views.sql.
create or replace view public.retencao_coortes
  with (security_invoker = on) as
with cadastros as (
  select public.identidade(anon_id, user_id) as pessoa, min(criado_em) as cadastrado_em
  from public.funil_eventos
  where evento = 'cadastro' and public.identidade(anon_id, user_id) is not null
  group by 1
)
select
  date_trunc('week', c.cadastrado_em at time zone 'America/Sao_Paulo')::date as coorte,
  count(*) as cadastrados,
  count(*) filter (where exists (
    select 1 from public.funil_eventos a
    where a.evento = 'abriu_app'
      and public.identidade(a.anon_id, a.user_id) = c.pessoa
      and a.criado_em >= c.cadastrado_em + interval '1 day'
      and a.criado_em <  c.cadastrado_em + interval '8 days'
  )) as voltaram_d1_7,
  count(*) filter (where exists (
    select 1 from public.funil_eventos a
    where a.evento = 'abriu_app'
      and public.identidade(a.anon_id, a.user_id) = c.pessoa
      and a.criado_em >= c.cadastrado_em + interval '8 days'
      and a.criado_em <  c.cadastrado_em + interval '31 days'
  )) as voltaram_d8_30,
  (date_trunc('week', c.cadastrado_em at time zone 'America/Sao_Paulo')::date + 7)
    <= (now() at time zone 'America/Sao_Paulo')::date as semana_fechada,
  max(c.cadastrado_em) + interval '8 days' <= now() as d1_7_fechada,
  max(c.cadastrado_em) + interval '31 days' <= now() as d8_30_fechada,
  -- A UNIÃO (27/12/2026, pedido do CRO de 11/12). As duas colunas de cima se
  -- sobrepõem e não se somam. Esta conta cada pessoa UMA vez. Começa no mesmo
  -- "+ 1 dia" da primeira: contar a sessão do próprio cadastro daria perto de
  -- 100 por 100. Fica no FIM porque `create or replace view` só acrescenta lá.
  count(*) filter (where exists (
    select 1 from public.funil_eventos a
    where a.evento = 'abriu_app'
      and public.identidade(a.anon_id, a.user_id) = c.pessoa
      and a.criado_em >= c.cadastrado_em + interval '1 day'
      and a.criado_em <  c.cadastrado_em + interval '31 days'
  )) as voltaram_d1_30
from cadastros c
group by 1
order by 1 desc;

revoke all on public.retencao_coortes from anon, authenticated;
grant select on public.retencao_coortes to service_role;

commit;
