-- Leituras de foto (cupom, bomba, nota da oficina, painel), sem a foto e sem
-- o que estava nela.
--
-- NÃO APLICADO (26/12/2026). Escrito junto com a rota /api/leitura e à espera
-- do sim do dono. Enquanto esta tabela não existir, a rota responde 503 e não
-- chama a IA: é o interruptor da peça. Aplicar ANTES de publicar a versão.
--
-- POR QUE EXISTE. Cada leitura é uma chamada paga. Esta tabela faz duas coisas:
--   1. o FREIO: 30 por mês por pessoa (gratuito e Premium iguais) e 300 por dia
--      na casa inteira. Os dois números moram em lib/foto/leitura.ts;
--   2. o CUSTO MEDIDO: os tokens de cada chamada. A conta em dinheiro é
--      tokens x preço do modelo, sem estimativa.
--
-- O QUE NÃO ENTRA: a foto, o valor, os litros, o km, a oficina, a data da nota.
--
-- QUEM ESCREVE: só o servidor, com a chave de serviço. RLS ligado e SEM
-- política, como orcamentos_analisados.

create table if not exists public.leituras_de_foto (
  id              uuid primary key default gen_random_uuid(),
  criado_em       timestamptz not null default now(),
  mes             text not null,          -- "2027-01": o mês do limite
  user_id         uuid,                   -- quem estava logado, ou null
  anon_id         text,                   -- o aparelho, quando não há conta
  tipo            text check (tipo in ('abastecimento', 'servico', 'painel', 'nenhum', 'falhou')),
  tem_km          boolean,                -- o km estava escrito na foto?
  tokens_entrada  integer,
  tokens_saida    integer,
  plataforma      text,
  versao          text,
  constraint leituras_de_foto_tem_dono check (user_id is not null or anon_id is not null)
);

alter table public.leituras_de_foto enable row level security;
revoke all on public.leituras_de_foto from anon, authenticated;
grant select, insert, update, delete on public.leituras_de_foto to service_role;

create index if not exists leituras_de_foto_mes_user on public.leituras_de_foto (mes, user_id);
create index if not exists leituras_de_foto_mes_anon on public.leituras_de_foto (mes, anon_id);
create index if not exists leituras_de_foto_criado on public.leituras_de_foto (criado_em);
