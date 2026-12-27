// O pacote do catálogo remoto: o formato e a régua que o aceita ou recusa.
//
// SAIU DE `remoteLessons.ts` EM 27/12/2026, a pedido do Guardião (21/11). Lá o
// módulo é "use client" e fala com a rede, então a conferência só conseguia LER
// o validador como texto: um `return true` na primeira linha passava verde. Aqui
// é função pura, e `npm run conferir:catalogo-remoto` a EXECUTA.
//
// Os imports são só de tipo, de propósito: é o que deixa o node abrir isto sem
// carregar o catálogo inteiro.
import type { Content } from "./content.ts";

type Aula = Content["lessons"][number];

export type Bilingue = { pt: string; en: string };

// Derivado do tipo real da aula, e não escrito à mão: assim um campo novo em
// `Lesson` aparece aqui como erro de compilação, em vez de sumir calado no
// payload e chegar `undefined` no aparelho — que foi como toda aula quebrou ao
// abrir na primeira versão disto.
export type AulaRemota = Omit<Aula, "title" | "body" | "need" | "steps" | "safety" | "stepsByLevel"> & {
  title: Bilingue;
  body?: Bilingue[];
  need: Bilingue[];
  steps: Bilingue[];
  safety: Bilingue[];
  stepsByLevel?: { iniciante: Bilingue[]; avancado: Bilingue[]; mecanico: Bilingue[] };
};

// Trilhas guiadas também viajam no pacote: trilha nova ou reordenada entra por
// deploy do site, sem build. Campo OPCIONAL de ponta a ponta — payload antigo
// (só lessons) continua válido, e app antigo ignora o campo que não conhece.
type Curso = Content["courses"][number];
export type CursoRemoto = Omit<Curso, "title" | "goal"> & { title: Bilingue; goal: Bilingue };

// `populares` (06/10/2026): os ids das aulas mais vistas por todo mundo nos
// últimos 30 dias (distinct de aparelho em `viu_aula`), do mais visto para o
// menos. Opcional de ponta a ponta, como as trilhas. O Início usa o primeiro
// que ainda não esteja na lista como "o que mais gente acessa".
//
// `aulasDoSintoma` (27/12/2026): a ligação do sintoma à aula que o responde.
// Até aqui ela morava só no binário, então aula publicada pela rede ficava sem
// o card do sintoma até a build seguinte. Também opcional.
export type Pacote = {
  version: string;
  lessons: AulaRemota[];
  courses?: CursoRemoto[];
  populares?: string[];
  aulasDoSintoma?: Record<string, string[]>;
};

// Um payload quebrado é pior que payload nenhum: ele substituiria o catálogo
// bom por lixo, e ficaria guardado. Por isso a conferência é feita antes de
// aceitar, e vale tanto para o que chega da rede quanto para o que está no
// armazenamento (que pode ter sido gravado por uma versão anterior do app).
export function valido(p: unknown): p is Pacote {
  if (!p || typeof p !== "object") return false;
  const { version, lessons } = p as Pacote;
  if (typeof version !== "string" || !Array.isArray(lessons) || lessons.length === 0) return false;
  return lessons.every(
    (a) =>
      a && typeof a.id === "string" && a.id.length > 0 &&
      a.title && typeof a.title.pt === "string" && typeof a.title.en === "string" &&
      typeof a.track === "string" && typeof a.type === "string" &&
      // Obrigatórios no tipo da aula. A tela lê `.length` deles direto, então
      // um payload sem eles derruba o app — melhor recusar o pacote inteiro e
      // seguir com o embutido.
      Array.isArray(a.need) && Array.isArray(a.steps) && Array.isArray(a.safety) &&
      (a.body === undefined || Array.isArray(a.body))
  ) && cursosValidos((p as Pacote).courses) && popularesValidos((p as Pacote).populares) && ligacoesValidas((p as Pacote).aulasDoSintoma);
}

function popularesValidos(ps: unknown): boolean {
  if (ps === undefined) return true;
  return Array.isArray(ps) && ps.every((x) => typeof x === "string");
}

// Trilha torta não derruba o pacote das aulas? Derruba sim — de propósito: um
// pacote meio-válido gravado no armazenamento viraria fonte permanente de
// estado esquisito. Ou vem tudo certo, ou fica o catálogo anterior.
function cursosValidos(cs: unknown): boolean {
  if (cs === undefined) return true; // payload antigo, sem trilhas
  if (!Array.isArray(cs)) return false;
  return cs.every(
    (t) =>
      t && typeof t.id === "string" && t.id.length > 0 &&
      t.title && typeof t.title.pt === "string" && typeof t.title.en === "string" &&
      t.goal && typeof t.goal.pt === "string" && typeof t.goal.en === "string" &&
      Array.isArray(t.order) && t.order.every((x: unknown) => typeof x === "string")
  );
}

/** Sintoma → ids de aula. Texto em vez de lista derrubaria a tela no `.map`. */
function ligacoesValidas(t: unknown): boolean {
  if (t === undefined) return true; // pacote antigo, sem a tabela
  if (!t || typeof t !== "object" || Array.isArray(t)) return false;
  return Object.values(t).every((ids) => Array.isArray(ids) && ids.every((x) => typeof x === "string"));
}
