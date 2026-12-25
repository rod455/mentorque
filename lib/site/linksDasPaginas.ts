// As páginas de consulta como LINK, para o rodapé da home e o da /sobre.
//
// Separada do registro (lib/site/paginas.ts) pelo mesmo motivo de
// guias/links.ts: o rodapé é componente de cliente, e importar o registro
// levaria as perguntas e respostas de todas as páginas para o navegador. A
// `npm run conferir:paginas` compara as duas listas e reprova se divergirem.
import type { LinkDeGuia } from "./guias/links.ts";

export const LINKS_DAS_PAGINAS: LinkDeGuia[] = [
  { caminho: "/etanol-ou-gasolina", rotulo: "Etanol ou gasolina" },
  { caminho: "/calendario-ipva", rotulo: "Calendário do IPVA 2027" },
  { caminho: "/melhores-apps-manutencao-carro", rotulo: "Comparação de apps de carro" },
];
