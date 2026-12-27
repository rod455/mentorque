"use client";

import { apiUrl } from "./apiBase";
import { valido, type Bilingue, type Pacote } from "./catalogoRemoto";
import { lessonPublicada, type Content } from "./content";

// Catálogo de aulas vindo da rede.
//
// O app continua nascendo com o catálogo embutido no binário. Este módulo só
// SOBREPÕE, e apenas quando tem um payload válido em mãos. Se a rede falhar, se
// o JSON vier torto ou se for a primeira abertura, o embutido segue valendo —
// o motorista nunca vê tela vazia por causa disto.
//
// Assim, publicar uma aula nova passa a ser um deploy do site em vez de um
// build, uma revisão da Apple e uma atualização na mão do usuário.

type Aula = Content["lessons"][number];
type Curso = Content["courses"][number];

export type { AulaRemota, Bilingue, CursoRemoto } from "./catalogoRemoto";

// Interruptor do catálogo remoto.
//
// LIGADO. Ficou `false` durante o envio à App Store: o mecanismo tinha acabado
// de causar uma quebra (a rota descartava campos obrigatórios da aula) e não
// valia carregar esse risco numa submissão já devolvida duas vezes. O app foi
// aprovado, e a causa daquela quebra não volta — a rota agora espalha a aula
// inteira em vez de enumerar campo a campo.
//
// O embutido continua sendo o piso: `valido()` recusa pacote torto, e rede
// fora, JSON estranho ou primeira abertura caem no catálogo do binário. O que
// muda é que publicar aula passa a ser um deploy do site.
//
// CAPAS: `thumb` viaja como está escrito na aula. Caminho relativo
// (`/learn/x.png`) resolve DENTRO do pacote do app — serve para arte que já foi
// no binário. Aula publicada entre um build e outro precisa do endereço
// completo do site, senão o card chega sem imagem. Ver a nota em `content.ts`,
// no campo `thumb`.
const REMOTO_LIGADO = true;

const CHAVE = "mentorque-aulas-remotas";

let memoria: Pacote | null = null;
let lido = false;
let buscando = false;
const ouvintes = new Set<() => void>();

/** Os ids mais vistos por todo mundo, ou vazio quando o pacote não os traz. */
export function populares(p: Pacote | null): string[] {
  return p?.populares ?? [];
}

/**
 * As aulas de cada sintoma, pela tabela da rede. `null` quando o pacote não a
 * traz: aí vale a do binário.
 *
 * A tabela da rede SUBSTITUI a embutida, não soma: ligação que a casa retirou
 * tem de sumir do aparelho também.
 */
export function aulasDosSintomas(p: Pacote | null): Record<string, string[]> | null {
  return p?.aulasDoSintoma ?? null;
}

function ler(): Pacote | null {
  if (lido) return memoria;
  lido = true;
  try {
    const cru = window.localStorage.getItem(CHAVE);
    if (cru) {
      const p = JSON.parse(cru);
      if (valido(p)) memoria = p;
      else window.localStorage.removeItem(CHAVE);
    }
  } catch { /* armazenamento indisponível: segue com o embutido */ }
  return memoria;
}

function avisar() { for (const f of ouvintes) f(); }

async function buscar() {
  if (buscando) return;
  buscando = true;
  try {
    const res = await fetch(apiUrl("/api/lessons"), { cache: "no-store" });
    if (!res.ok) return;
    const p = await res.json();
    if (!valido(p)) return;
    if (memoria?.version === p.version) return; // nada mudou
    memoria = p;
    try { window.localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* cota cheia: vale só nesta sessão */ }
    avisar();
  } catch { /* offline: o embutido cobre */ } finally {
    buscando = false;
  }
}

/** Assina mudanças do catálogo remoto. A primeira assinatura dispara a busca. */
export function subscribe(fn: () => void): () => void {
  ouvintes.add(fn);
  if (ouvintes.size === 1) {
    if (!REMOTO_LIGADO) {
      // Apaga o que estiver guardado: um aparelho que já baixou um catálogo
      // antes de o interruptor cair não pode continuar usando aquilo.
      try { window.localStorage.removeItem(CHAVE); } catch { /* ignore */ }
      return () => { ouvintes.delete(fn); };
    }
    ler();
    void buscar();
  }
  return () => { ouvintes.delete(fn); };
}

/** Instantâneo para o cliente: o pacote guardado, ou null. */
export function snapshot(): Pacote | null {
  if (!REMOTO_LIGADO || typeof window === "undefined") return null;
  return ler();
}

/**
 * Instantâneo do servidor e da hidratação: sempre null.
 *
 * O HTML é gerado com o catálogo embutido. Se a primeira renderização do
 * cliente já usasse o remoto, o React acusaria divergência de hidratação —
 * então a troca acontece no passo seguinte, sem piscar.
 */
export function serverSnapshot(): Pacote | null { return null; }

/**
 * Converte o pacote bilíngue para o idioma ativo, no formato que o app usa.
 *
 * A trava de aula agendada aparece AQUI TAMBÉM, e não é redundância inútil.
 * Quem decide de verdade é o servidor, que não manda a aula antes do dia (ver
 * /api/lessons). Mas o app das lojas carrega um catálogo EMBUTIDO NO BINÁRIO, e
 * esse não passa por servidor nenhum: se um build sair entre a escrita da aula
 * e a data dela, a aula viaja dentro do aplicativo e apareceria antes da hora.
 * Este filtro é a única defesa desse caso.
 *
 * O preço é conhecido e aceito: aqui a data que vale é a do RELÓGIO DO
 * APARELHO. Celular adiantado vê a aula um pouco antes, e tudo bem, porque o
 * texto já estava dentro do aparelho dele de qualquer jeito.
 */
export function paraIdioma(p: Pacote, locale: string): Aula[] {
  const i = locale === "pt" ? "pt" : "en";
  const um = (v: Bilingue[] | undefined) => v?.map((t) => t[i]);
  return p.lessons.filter((a) => lessonPublicada(a)).map((a) => ({
    ...a,
    title: a.title[i],
    body: um(a.body),
    need: um(a.need) ?? [],
    steps: um(a.steps) ?? [],
    safety: um(a.safety) ?? [],
    stepsByLevel: a.stepsByLevel
      ? {
          iniciante: um(a.stepsByLevel.iniciante) ?? [],
          avancado: um(a.stepsByLevel.avancado) ?? [],
          mecanico: um(a.stepsByLevel.mecanico) ?? [],
        }
      : undefined,
  }));
}

/** Trilhas do pacote no idioma ativo — null quando o payload não as traz. */
export function cursosParaIdioma(p: Pacote, locale: string): Curso[] | null {
  if (!p.courses) return null;
  const i = locale === "pt" ? "pt" : "en";
  return p.courses.map((t) => ({ ...t, title: t.title[i], goal: t.goal[i] }));
}
