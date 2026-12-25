import { CALENDARIOS, type Calendario } from "../app/calendarioDaPlaca.ts";

// O calendário do IPVA que a página pública mostra. Vem da MESMA tabela do app
// (lib/app/calendarioDaPlaca.ts): data corrigida lá aparece aqui, e a pessoa
// nunca vê um dia no site e outro no aviso do celular.

export const ANO_DO_IPVA = 2027;

export const NOME_DA_UF: Record<string, string> = {
  SP: "São Paulo", RJ: "Rio de Janeiro", MG: "Minas Gerais", PR: "Paraná", SC: "Santa Catarina",
  RS: "Rio Grande do Sul", GO: "Goiás", BA: "Bahia", ES: "Espírito Santo",
  DF: "Distrito Federal", MS: "Mato Grosso do Sul", CE: "Ceará", MA: "Maranhão", PI: "Piauí", PB: "Paraíba",
  RN: "Rio Grande do Norte", AL: "Alagoas", SE: "Sergipe", PA: "Pará", AC: "Acre",
};

/** Os estados que ainda não publicaram o calendário do ano: a página diz isso, sem projetar data. */
export const NOME_SEM_CALENDARIO: Record<string, string> = {
  AM: "Amazonas", AP: "Amapá", MT: "Mato Grosso", PE: "Pernambuco", RO: "Rondônia", RR: "Roraima", TO: "Tocantins",
};

const ORDEM = Object.keys(NOME_DA_UF);

/** Os calendários do ano, na ordem em que a página os mostra. */
export function ipvaDoAno(ano = ANO_DO_IPVA): Calendario[] {
  return CALENDARIOS.filter((c) => c.tipo === "ipva" && c.ano === ano).sort((a, b) => ORDEM.indexOf(a.uf) - ORDEM.indexOf(b.uf));
}

export const diaMes = (iso: string) => iso.split("-").slice(1).reverse().join("/");

/** O vencimento de uma linha, com as três datas onde o estado também olha o penúltimo número (Pará). */
export function vencimentos(c: Calendario, final: string): string {
  const depois = c.porPenultimo?.[final];
  const primeira = diaMes(c.porFinal[final]);
  return depois ? `${primeira}, ${diaMes(depois[0])} ou ${diaMes(depois[1])}/${c.ano}` : `${primeira}/${c.ano}`;
}

/** Agrupa os finais que vencem no mesmo dia: [["1 e 2", "2027-02-15"], ...]. */
export function porData(c: Calendario): { finais: string; em: string }[] {
  const ordem = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
  const grupos = new Map<string, string[]>();
  for (const f of ordem) grupos.set(c.porFinal[f], [...(grupos.get(c.porFinal[f]) ?? []), f]);
  return [...grupos.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([em, fs]) => ({ em, finais: fs.length === 10 ? "Todos" : fs.length === 1 ? fs[0] : `${fs.slice(0, -1).join(", ")} e ${fs[fs.length - 1]}` }));
}
