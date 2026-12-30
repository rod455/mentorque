// A venda avulsa no retrato: a frase que os agentes leem todo dia. Pura.
//
// POR QUE (14/11/2026). A 3.4 foi a produção com a compra avulsa pelo Stripe
// e o retrato não lia nada dela. A view `venda_avulsa_resumo` traz os degraus
// em 7 e 30 dias (supabase/venda_avulsa_resumo.sql); esta função escreve a
// frase, e `npm run conferir:avulsa` a EXECUTA com entradas conhecidas.
//
// Duas ressalvas vão na frase sempre, porque sem elas o número engana:
//   - `viram` e `tocaram` só existem desde 14/11 21h50 UTC (antes, o banco
//     recusava o evento); um zero anterior é buraco, não desinteresse;
//   - quem levou recusa numa versão ABAIXO da 3.4 não viu oferta nenhuma, só
//     o Premium: as recusas medem demanda, não a oferta.

export type LinhaVendaAvulsa = {
  janela: string;
  podiam_ver: number;
  viram: number;
  tocaram: number;
  toques_por_produto: Record<string, number> | null;
  compras: number;
  compras_por_produto: Record<string, number> | null;
  receita_centavos: number;
  recusas: number;
};

export const EVENTOS_MEDIDOS_DESDE = "2026-11-14T21:50:00Z";

function reais(centavos: number): string {
  return `R$ ${Math.floor(centavos / 100)},${String(Math.abs(centavos) % 100).padStart(2, "0")}`;
}

function porProduto(m: Record<string, number> | null | undefined): string {
  const partes = Object.entries(m ?? {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`);
  return partes.length ? ` (${partes.join(", ")})` : "";
}

/** A mesma palavra que app/api/avulsa/checkout/route.ts grava. */
export const ORIGEM_CHECKOUT_AVULSA = "checkout-avulsa";
/** A mesma palavra que lib/app/erros.ts grava, do lado do aparelho. */
export const ORIGEM_CHECKOUT_APARELHO = "checkout-avulsa-aparelho";

export function fraseDaVendaAvulsa(
  linhas: LinhaVendaAvulsa[] | null | undefined,
  checkoutsQueFalharam: number | null = null,
): { texto: string; semLeitura: boolean } {
  const l7 = (linhas ?? []).find((l) => l.janela === "7d");
  const l30 = (linhas ?? []).find((l) => l.janela === "30d");
  if (!l7 || !l30) {
    return { texto: "Venda avulsa: SEM LEITURA hoje (a view venda_avulsa_resumo nao respondeu); sem leitura nao e zero", semLeitura: true };
  }
  // "TOCARAM" NAO E "ABRIRAM O CHECKOUT" (conserto do QA, 02/12/2026).
  //
  // A frase dizia "abriram o checkout", que e uma afirmacao sobre o Stripe. O
  // evento nao sustenta isso: `tentou_avulsa` sai no TOQUE, em
  // components/app/CompraAvulsa.tsx, ANTES de `abrirCheckout` ser chamado, e
  // quando a rota falha a pessoa ve o texto de erro e nada ficava gravado onde
  // se possa ler (a rota so fazia `console.error`). Agora fica, em `app_erros`
  // com origem `checkout-avulsa`, e e isso que separa as duas leituras.
  //
  // Por que importa: em 02/12 a frase diz "5 abriram o checkout, 0 compraram"
  // em 30 dias, e "0 abriram o checkout" em 7. Lido como esta, convida a
  // conclusao "as pessoas nao querem pagar", que e indistinguivel de "a pagina
  // do Stripe nunca abriu" e pede decisao oposta. Degrau lido mais abaixo do
  // que ele mede e a doenca que esta casa persegue desde 03/10.
  // O RASTRO AGORA CHEGA AQUI (27/12/2026, pedido do CRO de 04/12). Por semanas
  // a frase mandou consultar o banco, porque o coletor nao trazia `origem` e
  // "nao vejo rastro" se parecia com "nao ha rastro". Com a coluna no coletor,
  // a contagem vem pronta. Nula quer dizer que os erros nao foram lidos hoje,
  // e ai o zero de compra continua sem autorizar conclusao nenhuma.
  // E ESTE ZERO NAO QUERIA DIZER O QUE PARECIA (conserto do QA, 30/12/2026).
  //
  // Ate aqui o zero vinha com a ressalva "so pagina aberta e abandonada nao
  // deixa rastro", que nomeia UM caso invisivel e esconde o outro: o achado de
  // 23/12 e uma falha DEPOIS da resposta da rota, no aparelho, que por
  // construcao nao cai em `checkout-avulsa`. Quem lia "0 falhas" com essa
  // ressalva concluia que a abertura funcionou. Foi por essa frase que o Diretor
  // pendeu para "desinteresse" em 25/12, e o dono cobrou em 28/12: quando um
  // modo de falha novo aparece, a primeira coisa e procurar que frases ele
  // invalida.
  //
  // Agora o aparelho relata (origem `checkout-avulsa-aparelho`, 3.7.0). A
  // ressalva que FICA e de versao, nao de caso: aparelho em versao mais antiga
  // nao relata, entao zero ali ainda nao prova que a abertura funcionou.
  const rastro =
    typeof checkoutsQueFalharam === "number"
      ? `Checkout que falhou ao abrir, 7 dias: ${checkoutsQueFalharam} (app_erros, origem ${ORIGEM_CHECKOUT_AVULSA}). ` +
        (checkoutsQueFalharam > 0
          ? `Zero compra com falha aqui e defeito nosso, nao desinteresse.`
          : `Mede so a falha que a ROTA viu. A falha de abrir no APARELHO (origem ${ORIGEM_CHECKOUT_APARELHO}) so e relatada da 3.7.0 em diante, e pagina do Stripe aberta e abandonada nao deixa rastro nenhum: zero aqui ainda NAO prova que a abertura funcionou.`)
      : `Checkout que falhou ao abrir (app_erros, origem ${ORIGEM_CHECKOUT_AVULSA}): SEM LEITURA hoje, entao zero compra NAO autoriza concluir desinteresse.`;
  const um = (l: LinhaVendaAvulsa) =>
    `${l.podiam_ver} podiam ver os pacotes, ${l.viram} viram, ${l.tocaram} tocaram em comprar${porProduto(l.toques_por_produto)}, ` +
    `${l.compras} compraram${porProduto(l.compras_por_produto)} (${reais(l.receita_centavos)}), ${l.recusas} voltaram e levaram recusa de limite`;
  return {
    texto:
      `Venda avulsa, 7 dias: ${um(l7)}. 30 dias: ${um(l30)}. ` +
      `"Viram" e "tocaram" so medem desde 14/11 21h50 UTC. Recusa em versao abaixo da 3.4 nao viu oferta, so o Premium. ` +
      `E "tocaram" e o TOQUE no botao, nao a pagina do Stripe aberta. ${rastro}`,
    semLeitura: false,
  };
}
