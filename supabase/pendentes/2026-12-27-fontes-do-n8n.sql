-- APLICADO em 27/12/2026 (migração metricas_diarias_fontes_do_n8n), com o sim do
-- dono. Fica aqui como registro do que rodou.
--
-- Duas fontes novas na mesa de métricas: se o e-mail da Mídia saiu, e a
-- contagem de comentários do Instagram. Rodar ANTES de o n8n gravar nelas: sem
-- isto o banco recusa o pacote. Não muda linha nenhuma que já existe.
--
-- Para desfazer: a mesma troca sem as duas últimas (só com a mesa sem elas).
begin;

alter table public.metricas_diarias drop constraint if exists metricas_diarias_fonte_check;
alter table public.metricas_diarias add constraint metricas_diarias_fonte_check check (fonte in (
  'search_console', 'stripe', 'youtube', 'meta_ads', 'google_ads',
  'revenuecat', 'vercel', 'admob', 'app_store_connect', 'play_console',
  'app_store_downloads', 'play_downloads', 'appsflyer', 'vercel_analytics',
  'midia_email', 'instagram_comentarios'
));

commit;
