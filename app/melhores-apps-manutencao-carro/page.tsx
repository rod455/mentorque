import { metadataDaPagina, PaginaDeConsulta, Secao } from "@/components/site/PaginaDeConsulta";
import { PRECOS_DO_TEXTO as P } from "@/lib/site/limites";
import { PAGINA_COMPARACAO } from "@/lib/site/paginas";

// A comparação de apps. Só entra aqui o que o próprio concorrente publica, na
// ficha da loja ou no site dele, com a data em que lemos. Nada de nota, de
// opinião sobre a qualidade do outro nem de "não tem" sem ressalva: o que não
// aparece na descrição pode existir no app.
export const metadata = metadataDaPagina(PAGINA_COMPARACAO);

const link = "underline decoration-amber/50 underline-offset-4 hover:text-amber";

type App = { nome: string; serve: string; faz: string; gratis: string; pago: string; atencao: string; fonte: { url: string; rotulo: string }[]; lido: string };

const APPS: App[] = [
  {
    nome: "Drivvo",
    serve: "Quem quer anotar tudo o que gasta com o carro.",
    faz: "Abastecimentos, despesas, serviços, lembrete por data ou por km, gráficos e relatórios. Também funciona no navegador.",
    gratis: "Até 2 veículos ativos, com registros ilimitados e anúncios.",
    pago: "Tira os anúncios, exporta em planilha, guarda anexos e aceita 5 ou 10 veículos.",
    atencao: "É um caderno de contas. A ficha não fala em explicar sintoma nem orçamento de oficina.",
    fonte: [
      { url: "https://www.drivvo.com/en-US/pricing/", rotulo: "planos no site do Drivvo" },
      { url: "https://apps.apple.com/br/app/drivvo-gest%C3%A3o-de-ve%C3%ADculos/id1206041425", rotulo: "ficha na App Store" },
    ],
    lido: "25/12/2026 (planos) e 30/11/2026 (ficha)",
  },
  {
    nome: "Fuelio",
    serve: "Quem quer acompanhar o consumo de combustível.",
    faz: "Registro de abastecimento, consumo, histórico, gráficos e busca de postos por perto.",
    gratis: "Registro de abastecimento e consumo, sem anúncios e sem criar conta.",
    pago: "R$ 24,90 por mês ou R$ 99,90 por ano. Pela ficha, inclui as outras despesas do carro e o lembrete de manutenção.",
    atencao: "Se a sua necessidade é manutenção, e não combustível, confira antes o que fica no plano pago.",
    fonte: [{ url: "https://apps.apple.com/br/app/fuelio-controle-combust%C3%ADvel/id1487753318", rotulo: "ficha na App Store" }],
    lido: "12/11/2026",
  },
  {
    nome: "O Meu Carro",
    serve: "Quem tem mais de dois carros em casa.",
    faz: "Registro de serviços, abastecimentos e despesas, inclusive sem internet.",
    gratis: "Até 3 veículos.",
    pago: "R$ 5,50 por mês ou R$ 39,90 por ano: até 6 veículos, lembrete de serviço, cópia na nuvem e relatório em PDF, sem anúncios.",
    atencao: "O lembrete de serviço é do plano pago.",
    fonte: [{ url: "https://apps.apple.com/br/app/o-meu-carro-gestor-auto/id1165749302", rotulo: "ficha na App Store" }],
    lido: "24/10/2026",
  },
  {
    nome: "Gringo",
    serve: "Quem quer resolver IPVA, multa e licenciamento.",
    faz: "Consulta e pagamento de débitos, alerta de multa nova e documento do carro no celular.",
    gratis: "O download é grátis.",
    pago: "Você paga os débitos do veículo. Veja no app as condições de cada forma de pagamento.",
    atencao: "Não é aplicativo do governo, como a própria ficha avisa, e não atende todos os estados. A ficha não traz histórico de manutenção.",
    fonte: [{ url: "https://apps.apple.com/br/app/gringo-ipva-e-licenciamento/id1477985456", rotulo: "ficha na App Store" }],
    lido: "29/11/2026",
  },
  {
    nome: "Mentorque (o nosso)",
    serve: "Quem não entende de mecânica e quer chegar preparado à oficina.",
    faz: "Causas prováveis a partir do sintoma, explicação do orçamento da oficina por foto, assistente de IA, histórico, aviso de datas e aulas curtas.",
    gratis: `Até ${P.carros} carros, ${P.servicos} serviços no histórico, ${P.orcamentos} análises de orçamento e ${P.biela} pergunta à assistente por mês. No Android tem anúncios.`,
    pago: `${P.mensal} por mês ou ${P.anual} por ano: tira os limites e libera todas as causas, o custo por quilômetro e o acervo de aulas.`,
    atencao: "Não consulta multa nem débito, não exporta planilha e não substitui o mecânico. Para controle detalhado de gasto sem pagar, o Drivvo entrega mais.",
    fonte: [{ url: "/sobre", rotulo: "o que o Mentorque faz e não faz" }],
    lido: "25/12/2026",
  },
];

const LINHAS: [string, (a: App) => string][] = [
  ["O que faz", (a) => a.faz],
  ["Grátis", (a) => a.gratis],
  ["Pago", (a) => a.pago],
  ["Atenção", (a) => a.atencao],
];

export default function Page() {
  return (
    <PaginaDeConsulta
      pagina={PAGINA_COMPARACAO}
      aplicativoWeb={false}
      convite={{
        titulo: "Se a sua dúvida é o barulho ou o orçamento",
        texto: "É para isso que fizemos o Mentorque. Conte o que o carro está fazendo e veja o que pode ser, antes de ir à oficina. É grátis para começar.",
      }}
    >
      <Secao titulo="Os cinco apps, lado a lado">
        <p>
          O Mentorque é nosso, e por isso ele vem por último e com os limites escritos. As informações dos outros vêm do que cada empresa publica, na data
          indicada. Preço e função mudam: confira na loja antes de assinar.
        </p>
        <div className="grid gap-4">
          {APPS.map((a) => (
            <article key={a.nome} className="rounded-2xl bg-graphite-800 p-5 ring-1 ring-white/5 sm:p-6">
              <h3 className="font-serif text-2xl font-bold text-cream">{a.nome}</h3>
              <p className="mt-1 text-amber">{a.serve}</p>
              <dl className="mt-4 space-y-3 text-[15px]">
                {LINHAS.map(([rotulo, ler]) => (
                  <div key={rotulo} className="sm:grid sm:grid-cols-[6rem_1fr] sm:gap-3">
                    <dt className="font-display text-sm font-semibold text-cream/55">{rotulo}</dt>
                    <dd>{ler(a)}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-cream/45">
                Fonte:{" "}
                {a.fonte.map((f, i) => (
                  <span key={f.url}>
                    {i > 0 && " e "}
                    <a className={link} href={f.url} {...(f.url.startsWith("/") ? {} : { target: "_blank", rel: "noreferrer" })}>{f.rotulo}</a>
                  </span>
                ))}
                . Lido em {a.lido}.
              </p>
            </article>
          ))}
        </div>
      </Secao>

      <Secao titulo="Como escolher em um minuto">
        <ul className="list-disc space-y-2 pl-5">
          <li>Quer saber quanto o carro custa por mês: comece por um app de gastos, como Drivvo ou Fuelio.</li>
          <li>Quer pagar IPVA ou ver se tem multa: use o Gringo ou o site do Detran do seu estado.</li>
          <li>O carro está com um barulho, uma luz acesa ou um orçamento que você não entendeu: use o Mentorque.</li>
          <li>Dá para usar mais de um. Eles resolvem coisas diferentes.</li>
        </ul>
      </Secao>
    </PaginaDeConsulta>
  );
}
