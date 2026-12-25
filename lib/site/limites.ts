import { getContent } from "@/lib/app/content";
import { LIMITS } from "@/lib/app/premium";
import { LIMITE_GRATIS_POR_MES } from "@/lib/biela/limite";

// Preço e limites do gratuito como o app os aplica, para texto público. Mudar
// valor ou limite é decisão do dono e acontece nos arquivos de origem; aqui só
// se lê.
const PLANOS = getContent("pt").subscribe;

export const PRECOS_DO_TEXTO = {
  mensal: PLANOS.monthly.price,
  anual: PLANOS.annual.price,
  biela: LIMITE_GRATIS_POR_MES,
  carros: LIMITS.freeCars,
  servicos: LIMITS.freeServices,
  orcamentos: LIMITS.freeOrcamentosMes,
};
