// A entrada das rotas de IA, com tamanho máximo.
//
// Estas rotas são públicas, e o que chega nelas é o que alguém quis mandar. O
// app já manda pouco; sem corte aqui, um corpo forjado vira um pedido gigante
// pago por nós. É a mesma razão do `contextoLimpo` da /api/biela.
import type { CarCtx } from "../rag.ts";

/** Pergunta maior que isto não é pergunta de motorista. */
export const MAX_PERGUNTA = 2000;

/** Texto aparado e cortado; qualquer outra coisa vira "". */
export function textoCurto(v: unknown, max = 120): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** Lista de textos com teto de itens e de tamanho, sem os vazios. */
export function listaCurta(v: unknown, itens: number, max = 120): string[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, itens).map((x) => textoCurto(x, max)).filter(Boolean);
}

/** O carro do pedido, campo a campo. Sem marca nem modelo, não há carro. */
export function carroLimpo(v: unknown): (CarCtx & { purchaseDate?: string }) | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const c = v as Record<string, unknown>;
  const texto = (x: unknown, n: number) => textoCurto(x, n) || undefined;
  const numero = (x: unknown) => {
    const n = typeof x === "string" && x.trim() ? Number(x) : x;
    return typeof n === "number" && Number.isFinite(n) && n >= 0 && n < 10_000_000 ? n : undefined;
  };
  const carro = {
    make: texto(c.make, 40),
    model: texto(c.model, 60),
    year: numero(c.year),
    km: numero(c.km) ?? null,
    engine: texto(c.engine, 40),
    version: texto(c.version, 80),
    purchaseDate: texto(c.purchaseDate, 10),
  };
  return carro.make || carro.model ? carro : null;
}
