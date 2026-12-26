// A foto que chega do app, antes de ir ao modelo: tipo e tamanho conferidos.
//
// Nasceu dentro de app/api/orcamento/route.ts (13/09/2026) e saiu de lá em
// 26/12/2026, quando a segunda rota que lê foto apareceu (app/api/leitura).
// A regra é uma só de propósito: o teto de tamanho é freio de custo, e um teto
// copiado é um teto que diverge.

/** Bytes de base64, uns 3,3 MB de imagem. */
export const MAX_IMAGEM = 4_500_000;
const TIPOS_DE_IMAGEM = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** Aceita data URL ou base64 puro. null quando não dá para usar. */
export function separaImagem(bruto: unknown, tipoDito?: unknown): { tipo: string; dados: string } | null {
  if (typeof bruto !== "string" || !bruto) return null;
  const m = bruto.match(/^data:([a-z]+\/[a-z0-9.+-]+);base64,(.+)$/i);
  const tipo = (m ? m[1] : typeof tipoDito === "string" ? tipoDito : "image/jpeg").toLowerCase();
  const dados = m ? m[2] : bruto;
  if (!TIPOS_DE_IMAGEM.has(tipo)) return null;
  if (dados.length > MAX_IMAGEM || dados.length < 100) return null;
  return { tipo, dados };
}
