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

export function fraseDaVendaAvulsa(linhas: LinhaVendaAvulsa[] | null | undefined): { texto: string; semLeitura: boolean } {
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
  // E O RASTRO NAO SE LE DAQUI (conserto do CRO, 04/12/2026).
  //
  // A frase mandava decidir assim: "zero compra SEM rastro la e desinteresse,
  // zero compra COM rastro la e defeito nosso". A regra esta certa e o rastro
  // existe, mas ELE NAO CHEGA AO RETRATO: o coletor le `app_erros` pedindo
  // `criado_em, tipo, mensagem, plataforma, versao, anon_id` (lib/operacao.ts),
  // e `origem` nao esta na lista; o `erros7d` agrupa por MENSAGEM e publica so
  // um top. Entao quem le o retrato nao ve "sem rastro": ve o lugar onde o
  // rastro apareceria se alguem o tivesse trazido.
  //
  // Isso e pior que nao ter regra, porque "nao vejo rastro" se parece com "nao
  // ha rastro", e as duas pedem decisoes opostas. Em 04/12 sao 89 pessoas que
  // viram a folha, 6 que tocaram e 0 compras, e a aposta do dono fecha veredito
  // em 16/12 com a regra de decisao dele mandando concluir "o problema nao e a
  // forma do preco" se o zero continuar. Essa conclusao precisa do rastro LIDO.
  // A coluna no coletor e alcada do Analista, e virou linha na fila em 04/12;
  // ate ela entrar, a frase manda consultar o banco em vez de deixar o leitor
  // tirar conclusao de uma ausencia que ele nao pode ter visto.
  const um = (l: LinhaVendaAvulsa) =>
    `${l.podiam_ver} podiam ver os pacotes, ${l.viram} viram, ${l.tocaram} tocaram em comprar${porProduto(l.toques_por_produto)}, ` +
    `${l.compras} compraram${porProduto(l.compras_por_produto)} (${reais(l.receita_centavos)}), ${l.recusas} voltaram e levaram recusa de limite`;
  return {
    texto:
      `Venda avulsa, 7 dias: ${um(l7)}. 30 dias: ${um(l30)}. ` +
      `"Viram" e "tocaram" so medem desde 14/11 21h50 UTC. Recusa em versao abaixo da 3.4 nao viu oferta, so o Premium. ` +
      `E "tocaram" e o TOQUE no botao, nao a pagina do Stripe aberta: checkout que falha ao abrir deixa rastro em app_erros ` +
      `(origem checkout-avulsa). ATENCAO: esse rastro NAO E LEGIVEL NESTE RETRATO, porque o coletor nao traz a coluna origem de ` +
      `app_erros e o erros7d agrupa por mensagem. Entao zero compra aqui NAO autoriza concluir desinteresse: antes de concluir ` +
      `qualquer coisa sobre a oferta, consulte app_erros com origem checkout-avulsa no banco.`,
    semLeitura: false,
  };
}
