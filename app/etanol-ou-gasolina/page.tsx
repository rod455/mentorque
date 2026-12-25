import { CalculadoraDeCombustivel } from "@/components/site/CalculadoraDeCombustivel";
import { metadataDaPagina, PaginaDeConsulta, Secao } from "@/components/site/PaginaDeConsulta";
import { PAGINA_ETANOL } from "@/lib/site/paginas";

// O registro (título, datas, perguntas) mora em lib/site/paginas.ts.
export const metadata = metadataDaPagina(PAGINA_ETANOL);

const MME = "https://www.gov.br/mme/pt-br/assuntos/conselhos-e-comites/cnpe/comunicacoes/cnpe-aprova-elevacao-do-teor-de-etanol-anidro-na-gasolina-para-32";
const NORMA = "https://www.legisweb.com.br/legislacao/?id=498722";
const link = "underline decoration-amber/50 underline-offset-4 hover:text-amber";

export default function Page() {
  return (
    <PaginaDeConsulta
      pagina={PAGINA_ETANOL}
      ferramenta={<CalculadoraDeCombustivel />}
      convite={{
        titulo: "Guarde o consumo do seu carro",
        texto:
          "No app, a mesma conta já abre com o consumo do seu carro guardado, e você registra cada abastecimento em três toques. É grátis.",
      }}
    >
      <Secao titulo="Como a conta é feita">
        <p>
          A conta compara o custo por quilômetro, e não o preço do litro. O etanol é mais barato na bomba e rende menos, então a pergunta é se o desconto
          no litro cobre o que ele rende a menos.
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Divida o preço do etanol pelo da gasolina. Por exemplo, etanol a R$ 4,00 e gasolina a R$ 6,00 dão 0,67, ou 67%.</li>
          <li>Divida o consumo do carro no etanol pelo consumo na gasolina. Um carro que faz 7,7 km/l no etanol e 11 km/l na gasolina dá 0,70, ou 70%.</li>
          <li>Se o primeiro número for menor que o segundo, o etanol sai mais barato por quilômetro. No exemplo, 67% é menor que 70%, então compensa etanol.</li>
        </ol>
        <p className="text-sm text-cream/55">Os preços e consumos acima são só exemplo.</p>
      </Secao>

      <Secao titulo="De onde vêm os 70%">
        <p>
          É a diferença de energia entre os dois combustíveis. Quando você não sabe o consumo do carro, a calculadora usa essa proporção, perto de 71%, e
          sobe um pouco para motor turbo, que costuma aproveitar melhor o etanol.
        </p>
        <p>
          A proporção muda quando muda a mistura. Desde 01/08/2026 a gasolina comum leva{" "}
          <a className={link} href={MME} rel="noreferrer" target="_blank">32% de etanol, segundo o Ministério de Minas e Energia</a>. A{" "}
          <a className={link} href={NORMA} rel="noreferrer" target="_blank">resolução do CNPE</a> vale por 180 dias e pode ser prorrogada uma vez. Se não for,
          a mistura volta a 30% no fim de janeiro de 2027.
        </p>
      </Secao>

      <Secao titulo="Como medir o consumo do seu carro">
        <p>
          Encha o tanque até o bico desarmar, zere o hodômetro parcial, rode normalmente e encha de novo no mesmo posto. Divida os quilômetros pelos litros.
          Faça uma vez com cada combustível, no mesmo tipo de trajeto.
        </p>
        <p>
          Se o consumo piorou sem você trocar de combustível, o caminho é outro: veja{" "}
          <a className={link} href="/carro-gastando-muita-gasolina">como descobrir se o carro está mesmo gastando mais</a>.
        </p>
      </Secao>
    </PaginaDeConsulta>
  );
}
