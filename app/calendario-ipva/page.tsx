import { ConsultaDoIpva } from "@/components/site/ConsultaDoIpva";
import { metadataDaPagina, PaginaDeConsulta, porExtenso, Secao } from "@/components/site/PaginaDeConsulta";
import { ANO_DO_IPVA, ipvaDoAno, NOME_DA_UF, NOME_SEM_CALENDARIO, porData, vencimentos } from "@/lib/site/ipvaDoAno";
import { PAGINA_IPVA } from "@/lib/site/paginas";

// As datas vêm de lib/app/calendarioDaPlaca.ts, a mesma tabela do app. O
// registro (título, perguntas, datas da página) mora em lib/site/paginas.ts.
export const metadata = metadataDaPagina(PAGINA_IPVA);

const link = "underline decoration-amber/50 underline-offset-4 hover:text-amber";

export default function Page() {
  const cals = ipvaDoAno();
  return (
    <PaginaDeConsulta
      pagina={PAGINA_IPVA}
      ferramenta={<ConsultaDoIpva />}
      convite={{
        titulo: "Receba o aviso antes de vencer",
        texto:
          "No app, você informa o estado e o final da placa uma vez e ele avisa 30, 7 e 1 dia antes do IPVA. O mesmo vale para licenciamento, seguro e CNH. É grátis.",
      }}
    >
      <Secao titulo={`As datas de ${ANO_DO_IPVA}, estado por estado`}>
        <p>
          A data é a primeira que você precisa respeitar: a do pagamento à vista ou da primeira parcela. Conferimos cada tabela em {porExtenso(PAGINA_IPVA.atualizadoEm)}.
          Antes de pagar, confirme no site do seu estado.
        </p>
        <div className="space-y-5">
          {cals.map((c) => (
            <article key={c.uf} id={c.uf.toLowerCase()} className="scroll-mt-20 rounded-2xl bg-graphite-800 p-5 ring-1 ring-white/5 sm:p-6">
              <h3 className="font-serif text-xl font-bold text-cream">IPVA {ANO_DO_IPVA} {NOME_DA_UF[c.uf]}</h3>
              <p className="mt-1.5 text-sm text-cream/65">{c.regra.charAt(0).toUpperCase() + c.regra.slice(1)}.</p>
              <table className="mt-4 w-full text-left text-sm">
                <thead>
                  <tr className="text-cream/50">
                    <th scope="col" className="pb-2 font-medium">Final da placa</th>
                    <th scope="col" className="pb-2 font-medium">Vencimento</th>
                  </tr>
                </thead>
                <tbody>
                  {porData(c).map((l) => (
                    <tr key={l.em} className="border-t border-white/5 text-cream/80">
                      <td className="py-2 pr-3">{l.finais}</td>
                      <td className="py-2">{vencimentos(c, l.finais === "Todos" ? "1" : l.finais[0])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-cream/50">
                Fonte: <a className={link} href={c.fonte} rel="noreferrer" target="_blank">{c.oficial ? "página oficial do estado" : "imprensa, com a tabela do estado"}</a>
              </p>
            </article>
          ))}
        </div>
        <p data-sem-calendario>
          Ainda sem calendário de {ANO_DO_IPVA} publicado em {porExtenso(PAGINA_IPVA.atualizadoEm)}: {Object.values(NOME_SEM_CALENDARIO).join(", ")}. Quando sair, a data entra aqui.
        </p>
      </Secao>

      <Secao titulo="Perdi a data. E agora?">
        <p>
          Em São Paulo ainda dá para pagar o valor inteiro em fevereiro, sem desconto, no mesmo dia do final da sua placa. Depois do prazo de cada estado entram
          multa e juros, que mudam de um para outro. Emita a guia atualizada no site da Secretaria da Fazenda.
        </p>
        <p>
          Desconfie de link de pagamento que chega por mensagem. Entre pelo site do governo ou pelo aplicativo do seu banco, digitando você mesmo o endereço.
        </p>
      </Secao>
    </PaginaDeConsulta>
  );
}
