// O clique para a loja, somado por de onde a pessoa chegou e por página. Puro.
//
// Conta APARELHO, e não clique: quem toca nas duas lojas é um interessado.
// `null` na entrada é consulta que falhou e volta `null`, porque zero escrito
// por cima de falha parece resultado. Ver docs/dados/como-medimos-o-app.md.

export type CliqueDeLoja = {
  criado_em: string;
  anon_id: string | null;
  origem: string | null;
  extra: { utm?: { utm_source?: string; utm_medium?: string } | null } | null;
};

export type SomaDeCliques = { nome: string; aparelhos7d: number; aparelhos28d: number };

const SEM = "(sem origem)";

function soma(linhas: CliqueDeLoja[], d7: string, nomeDe: (l: CliqueDeLoja) => string): SomaDeCliques[] {
  const grupos = new Map<string, { a7: Set<string>; a28: Set<string> }>();
  linhas.forEach((l, i) => {
    const nome = nomeDe(l);
    const g = grupos.get(nome) ?? { a7: new Set<string>(), a28: new Set<string>() };
    const quem = l.anon_id ?? `sem-id-${i}`;
    g.a28.add(quem);
    if (l.criado_em >= d7) g.a7.add(quem);
    grupos.set(nome, g);
  });
  return [...grupos.entries()]
    .map(([nome, g]) => ({ nome, aparelhos7d: g.a7.size, aparelhos28d: g.a28.size }))
    .sort((a, b) => b.aparelhos28d - a.aparelhos28d || a.nome.localeCompare(b.nome));
}

/** A página do clique: "etanol-ou-gasoli-topo:play" vira "etanol-ou-gasoli"; a origem do /baixar é só a loja. */
export function paginaDoClique(origem: string | null): string {
  if (!origem) return SEM;
  const antes = origem.includes(":") ? origem.split(":")[0] : "baixar";
  return antes.replace(/-(topo|fim)$/, "");
}

export function cliquesParaLoja(linhas: CliqueDeLoja[] | null, d7: string) {
  if (!linhas) return null;
  return {
    janela: "28 dias, com o recorte dos últimos 7",
    porOrigem: soma(linhas, d7, (l) => {
      const u = l.extra?.utm;
      return u?.utm_source ? [u.utm_source, u.utm_medium].filter(Boolean).join(" / ") : SEM;
    }),
    porPagina: soma(linhas, d7, (l) => paginaDoClique(l.origem)),
  };
}
