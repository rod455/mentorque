// Quatro leituras que os papéis pediam e que só existiam para quem abre o
// banco: aulas, funil por semana, convite de conta e aparelhos por versão.
// Puro, e executado por `npm run conferir:legivel`.
//
// POR QUE EM FRASES (27/12/2026). O retrato é lido por gente e por agente todo
// dia, e tabela crua convida a somar o que não se soma. Cada frase carrega a
// ressalva da conta dela.
//
// As contas vêm de supabase/pendentes/2026-12-27-leituras-do-retrato.sql.
// Função que não respondeu vira SEM LEITURA: ausência não é zero.

/** `extra.detalhe`, `origem` e `versao` chegam do aparelho, e o retrato é
 * público. Só passa etiqueta curta e sem espaço, o resto vira um rótulo só. */
export function etiqueta(v: unknown): string {
  const s = String(v ?? "").trim();
  return /^[A-Za-z0-9][A-Za-z0-9._:-]{0,59}$/.test(s) ? s : "fora-do-padrao";
}

const n = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const diaMes = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export type LinhaDeAula = { corte: string; chave: string; eventos: number | string; aparelhos: number | string };

export function lerAulas(linhas: LinhaDeAula[] | null | undefined): { linhas: string[]; semLeitura: boolean } {
  const total = (linhas ?? []).find((l) => l.corte === "total");
  if (!total) return { linhas: ["Aulas: SEM LEITURA hoje; sem leitura nao e zero"], semLeitura: true };
  const corte = (nome: string) =>
    (linhas ?? [])
      .filter((l) => l.corte === nome)
      .map((l) => ({ chave: etiqueta(l.chave), eventos: n(l.eventos), aparelhos: n(l.aparelhos) }))
      .sort((a, b) => b.aparelhos - a.aparelhos || b.eventos - a.eventos);
  const escreve = (l: { chave: string; eventos: number; aparelhos: number }) => `${l.chave} ${l.eventos}/${l.aparelhos}`;
  const saida = [
    `Aulas, 30 dias: ${n(total.eventos)} aberturas em ${n(total.aparelhos)} aparelhos. ` +
      `Aparelho repete entre aulas, entao as partes nao somam o total`,
  ];
  const aulas = corte("aula").slice(0, 10);
  if (aulas.length) saida.push(`Por aula, aberturas/aparelhos (as 10 maiores): ${aulas.map(escreve).join("; ")}`);
  const portas = corte("porta");
  if (portas.length) saida.push(`Por porta, aberturas/aparelhos: ${portas.map(escreve).join("; ")}`);
  return { linhas: saida, semLeitura: false };
}

export type LinhaDaSemana = { semana: string; evento: string; pessoas: number | string };

const DEGRAUS: [string, string][] = [
  ["abriu_app", "abriram"],
  ["comecou_onboarding", "comecaram a apresentacao"],
  ["terminou_onboarding", "terminaram"],
  ["abriu_cadastro_de_carro", "abriram o cadastro do carro"],
  ["cadastrou_carro", "salvaram o carro"],
  ["cadastro", "criaram conta"],
];

/** `hoje` em ISO: a semana corrente sai marcada, porque semana pela metade
 * comparada com semana cheia é queda inventada. */
export function lerFunilPorSemana(linhas: LinhaDaSemana[] | null | undefined, hoje: Date): { linhas: string[]; semLeitura: boolean } {
  if (!linhas?.length) return { linhas: ["Funil por semana: SEM LEITURA hoje; sem leitura nao e zero"], semLeitura: true };
  const semanas = new Map<string, Map<string, number>>();
  for (const l of linhas) {
    const s = String(l.semana).slice(0, 10);
    if (!semanas.has(s)) semanas.set(s, new Map());
    semanas.get(s)!.set(l.evento, n(l.pessoas));
  }
  const saida = [...semanas.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([s, m]) => {
      const fim = new Date(`${s}T03:00:00Z`).getTime() + 7 * 86_400_000;
      const aberta = hoje.getTime() < fim ? " (semana ainda aberta, nao comparar)" : "";
      return `Semana de ${diaMes(s)}${aberta}: ${DEGRAUS.map(([e, rotulo]) => `${m.get(e) ?? 0} ${rotulo}`).join(", ")}`;
    });
  saida.push("Pessoas distintas por semana. Quem abre inclui quem ja tinha conta, entao conta dividida por abertura nao e taxa de conversao");
  return { linhas: saida, semLeitura: false };
}

export type LinhaDoConvite = { semana: string; evento: string; detalhe: string; eventos: number | string; aparelhos: number | string };

export function lerConviteDeConta(linhas: LinhaDoConvite[] | null | undefined): { linhas: string[]; semLeitura: boolean } {
  if (!linhas) return { linhas: ["Convite de conta: SEM LEITURA hoje; sem leitura nao e zero"], semLeitura: true };
  if (!linhas.length) return { linhas: ["Convite de conta: nenhum convite registrado nas 8 semanas lidas"], semLeitura: false };
  const nome: Record<string, string> = {
    convite_conta: "viram",
    aceitou_convite_conta: "aceitaram",
    recusou_convite_conta: "recusaram",
  };
  const grupos = new Map<string, Record<string, number>>();
  for (const l of linhas) {
    const chave = `${String(l.semana).slice(0, 10)}|${etiqueta(l.detalhe)}`;
    const g = grupos.get(chave) ?? {};
    // Dois detalhes estranhos caem no mesmo rótulo: soma, para não apagar um.
    g[l.evento] = (g[l.evento] ?? 0) + n(l.aparelhos);
    grupos.set(chave, g);
  }
  return {
    linhas: [...grupos.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 16)
      .map(([chave, g]) => {
        const [s, detalhe] = chave.split("|");
        return `Convite de conta, semana de ${diaMes(s)}, ${detalhe}: ${Object.entries(nome).map(([e, r]) => `${g[e] ?? 0} ${r}`).join(", ")} (aparelhos)`;
      }),
    semLeitura: false,
  };
}

export type LinhaDaVersao = { plataforma: string; versao: string; aparelhos: number | string };

export function lerVersoes(linhas: LinhaDaVersao[] | null | undefined): { linhas: string[]; semLeitura: boolean } {
  if (!linhas?.length) return { linhas: ["Aparelhos por versao: SEM LEITURA hoje; sem leitura nao e zero"], semLeitura: true };
  const porPlataforma = new Map<string, { versao: string; aparelhos: number }[]>();
  for (const l of linhas) {
    const p = etiqueta(l.plataforma);
    porPlataforma.set(p, [...(porPlataforma.get(p) ?? []), { versao: etiqueta(l.versao), aparelhos: n(l.aparelhos) }]);
  }
  return {
    linhas: [...porPlataforma.entries()].sort().map(([p, versoes]) => {
      const total = versoes.reduce((a, v) => a + v.aparelhos, 0);
      const lista = versoes
        .sort((a, b) => b.aparelhos - a.aparelhos)
        .map((v) => `${v.versao} ${v.aparelhos} (${total ? Math.round((v.aparelhos / total) * 100) : 0} por 100)`);
      return `Versoes em 7 dias, ${p}, ${total} aparelhos: ${lista.join(", ")}`;
    }),
    semLeitura: false,
  };
}
