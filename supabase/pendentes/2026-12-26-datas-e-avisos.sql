-- APLICADO em 27/12/2026 (migração funil_eventos_datas_e_avisos), com o sim do
-- dono. Fica aqui como registro do que rodou.
--
-- Ensina o banco a aceitar dois eventos novos do funil: `salvou_data` e
-- `abriu_por_aviso`. Sem isto o insert é recusado e a medição some calada, que
-- foi o que aconteceu com a venda avulsa em 09/11.
--
-- Rodar ANTES de publicar a versão que emite os dois. Não apaga nem altera
-- linha nenhuma: só troca a lista de nomes aceitos por uma maior. Se algo
-- falhar, a transação inteira volta e a lista antiga continua valendo.
begin;
alter table public.funil_eventos drop constraint if exists funil_eventos_evento_check;
alter table public.funil_eventos add constraint funil_eventos_evento_check check (evento in (
  'abriu_app', 'cadastro', 'viu_paywall', 'iniciou_checkout',
  'abriu_trilha', 'cadastrou_carro', 'atribuicao', 'assinou',
  'renovou', 'cancelou', 'expirou', 'comecou_onboarding',
  'terminou_onboarding', 'abriu_cadastro_de_carro', 'convite_aviso', 'aceitou_convite_aviso',
  'permissao_aviso_concedida', 'permissao_aviso_negada', 'viu_aula', 'consultou_sintoma',
  'registrou_servico', 'perguntou_biela', 'analisou_orcamento', 'registrou_abastecimento',
  'lancou_ganho', 'tentou_assinar', 'clicou_baixar', 'clicou_consultoria',
  'clicou_atalho', 'abriu_quiz', 'recusou_convite_aviso', 'convite_conta',
  'aceitou_convite_conta', 'recusou_convite_conta', 'desistiu_da_compra', 'erro_na_compra',
  'abriu_quiz_saude', 'completou_quiz_saude', 'informou_km', 'viu_avulsa',
  'tentou_avulsa', 'comprou_avulsa', 'viu_seguro', 'tocou_seguro',
  'quer_seguro', 'salvou_data', 'abriu_por_aviso'
));
commit;
