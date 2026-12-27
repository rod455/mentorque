-- APLICADO em 27/12/2026 (migração chamadas_de_ia), com o sim do
-- dono. Fica aqui como registro do que rodou.
--
-- O contador e o teto diário de quatro rotas de IA: Biela, orçamento,
-- plano de revisões e passo a passo. Os tetos moram em lib/ia/freio.ts.
--
-- Pode rodar antes ou depois do deploy: sem a função, as rotas seguem como
-- hoje. Não toca em tabela que já existe.
--
-- O QUE NÃO ENTRA: a pergunta, a resposta, a foto, o carro.
-- QUEM ESCREVE: só o servidor, com a chave de serviço. RLS ligado e SEM
-- política, como leituras_de_foto.
--
-- Para desfazer:
--   drop function public.reservar_chamada_de_ia(text, integer, uuid, text, text, text);
--   drop table public.chamadas_de_ia;
begin;

create table if not exists public.chamadas_de_ia (
  id              uuid primary key default gen_random_uuid(),
  criado_em       timestamptz not null default now(),
  rota            text not null check (rota in ('biela', 'orcamento', 'revisoes', 'passo_a_passo')),
  user_id         uuid,
  anon_id         text,
  tokens_entrada  integer,
  tokens_saida    integer,
  plataforma      text,
  versao          text
);

alter table public.chamadas_de_ia enable row level security;
revoke all on public.chamadas_de_ia from public, anon, authenticated;
grant select, insert, update, delete on public.chamadas_de_ia to service_role;

create index if not exists chamadas_de_ia_rota_criado on public.chamadas_de_ia (rota, criado_em);

-- Devolve o id da vaga, ou NULL quando o teto do dia (UTC) acabou.
-- A trava é por rota e dura só esta transação: contar e gravar viram um passo
-- só, e pedidos simultâneos entram em fila.
create or replace function public.reservar_chamada_de_ia(
  p_rota       text,
  p_teto       integer,
  p_user_id    uuid default null,
  p_anon_id    text default null,
  p_plataforma text default null,
  p_versao     text default null
)
returns uuid
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('chamadas_de_ia:' || p_rota));

  if (
    select count(*)
    from public.chamadas_de_ia c
    where c.rota = p_rota
      and c.criado_em >= (date_trunc('day', now() at time zone 'utc') at time zone 'utc')
  ) >= p_teto then
    return null;
  end if;

  insert into public.chamadas_de_ia (rota, user_id, anon_id, plataforma, versao)
  values (p_rota, p_user_id, left(p_anon_id, 64), left(p_plataforma, 16), left(p_versao, 16))
  returning id into v_id;

  return v_id;
end
$$;

revoke all on function public.reservar_chamada_de_ia(text, integer, uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.reservar_chamada_de_ia(text, integer, uuid, text, text, text) to service_role;

commit;
