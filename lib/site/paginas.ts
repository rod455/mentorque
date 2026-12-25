// As páginas públicas do site que NÃO são guia de sintoma: ferramentas e
// consultas que resolvem uma dúvida inteira ali mesmo, sem app e sem cadastro.
//
// POR QUE UM REGISTRO SEPARADO DO DE GUIAS (25/12/2026). O guia tem estrutura
// própria (blocos por sintoma, urgência, bloco de segurança), e forçar uma
// calculadora naquele tipo deixaria metade dos campos mentindo. O que as duas
// famílias dividem é a distribuição: sitemap, resumo para IAs, aviso ao Bing,
// cartão de compartilhamento e links internos leem DAQUI e do registro de guias.
// Página nova entra em todos no dia em que nasce, e a `npm run conferir:paginas`
// cobra.
//
// A DECISÃO DO DONO (25/12/2026). O papel de Conteúdo parou de escrever guia
// para busca até 02/02/2027. Estas páginas são exceção pedida por ele, e a
// pausa dos guias continua valendo.
//
// AS REGRAS DE TEXTO, as mesmas dos guias: a resposta vem na primeira frase;
// fato de fora leva fonte e data; nada de preço nosso inventado; só se promete
// o que o app faz (docs/marketing/o-que-o-app-faz.md); sem travessão.

export type PaginaDoSite = {
  /** Caminho com barra na frente. É a chave do registro. */
  caminho: string;
  /** aaaa-mm-dd. `atualizadoEm` sobe a cada mudança de texto ou de dado. */
  publicadoEm: string;
  atualizadoEm: string;
  /** Quando um fato da página vence e precisa ser relido na fonte. */
  relerEm?: { quando: string; porque: string };
  /** Etiqueta acima do H1. */
  rotulo: string;
  h1: string;
  tituloSeo: string;
  descricaoSeo: string;
  palavras: string[];
  /** O texto do link no rodapé. */
  link: string;
  /** Como ela se apresenta no fim das outras páginas. */
  chamada: string;
  /** A resposta curta, que abre a página e vai para o resumo das IAs. */
  resposta: string;
  faq: { p: string; r: string }[];
};

export const PAGINA_ETANOL: PaginaDoSite = {
  caminho: "/etanol-ou-gasolina",
  publicadoEm: "2026-12-25",
  atualizadoEm: "2026-12-25",
  // A mistura de 32% entrou em vigor em 01/08/2026 por 180 dias (Resolução
  // CNPE 9, de 14/07/2026, arts. 1º e 4º). Sem prorrogação, volta a 30%.
  relerEm: { quando: "2027-01-28", porque: "acaba o prazo de 180 dias da mistura de 32% de etanol na gasolina, contado de 01/08/2026" },
  rotulo: "Calculadora",
  h1: "Etanol ou gasolina: qual compensa?",
  tituloSeo: "Etanol ou gasolina: calculadora do que compensa | Mentorque",
  descricaoSeo:
    "Digite os dois preços do posto e veja na hora se compensa etanol ou gasolina. Se souber o consumo do seu carro, a conta sai exata. Grátis e sem cadastro.",
  palavras: ["etanol ou gasolina", "calculadora etanol ou gasolina", "álcool ou gasolina", "regra dos 70%", "quando compensa etanol"],
  link: "Etanol ou gasolina",
  chamada: "Etanol ou gasolina: faça a conta do posto",
  resposta:
    "O etanol costuma compensar quando custa menos de cerca de 70% do preço da gasolina. O ponto exato muda de carro para carro: é o consumo dele no etanol dividido pelo consumo na gasolina.",
  faq: [
    {
      p: "Como saber se compensa etanol ou gasolina?",
      r: "Divida o preço do etanol pelo preço da gasolina. Se o resultado for menor que cerca de 0,70, o etanol costuma sair mais barato por quilômetro. Para a conta exata, troque o 0,70 pelo consumo do seu carro no etanol dividido pelo consumo na gasolina.",
    },
    {
      p: "A regra dos 70% vale para todo carro?",
      r: "Não. Ela é uma média. Motor turbo ou com taxa de compressão alta costuma aproveitar melhor o etanol, e nesse caso ele pode compensar um pouco acima de 70%. O jeito de descobrir o número do seu carro é medir um tanque de cada combustível no mesmo tipo de trajeto.",
    },
    {
      p: "Por que o carro gasta mais com etanol?",
      r: "Porque o litro do etanol carrega menos energia que o da gasolina. O motor precisa queimar mais litros para andar a mesma distância. Isso é normal e não indica defeito: a comparação que importa é o custo por quilômetro.",
    },
    {
      p: "Quanto etanol tem na gasolina hoje?",
      r: "A gasolina comum leva 32% de etanol anidro desde 01/08/2026, por decisão do CNPE. A regra vale por 180 dias, até o fim de janeiro de 2027, e pode ser prorrogada uma vez. Até 25/12/2026 não encontramos decisão publicada sobre a prorrogação.",
    },
    {
      p: "Posso misturar etanol e gasolina no tanque?",
      r: "Em carro flex, sim, em qualquer proporção. O sistema de injeção se ajusta à mistura. Em carro que não é flex, use só o combustível indicado no manual.",
    },
  ],
};

export const PAGINA_IPVA: PaginaDoSite = {
  caminho: "/calendario-ipva",
  publicadoEm: "2026-12-25",
  atualizadoEm: "2026-12-25",
  relerEm: { quando: "2027-12-01", porque: "os estados publicam o calendário do ano seguinte entre novembro e dezembro" },
  rotulo: "Consulta",
  h1: "Calendário do IPVA 2027 por final de placa",
  tituloSeo: "Calendário IPVA 2027 por final de placa, por estado | Mentorque",
  descricaoSeo:
    "Veja quando vence o IPVA 2027 pelo final da placa em 19 estados e no Distrito Federal, com o desconto à vista de cada um e a fonte de cada data.",
  palavras: ["calendário ipva 2027", "ipva 2027 sp", "ipva 2027 final de placa", "ipva 2027 mg", "ipva 2027 rj", "ipva 2027 ce", "ipva 2027 df", "ipva 2027 pa", "vencimento ipva 2027"],
  link: "Calendário do IPVA 2027",
  chamada: "Quando vence o IPVA 2027 do seu carro",
  resposta:
    "Em São Paulo, o IPVA 2027 vence de 11 a 22 de janeiro, conforme o final da placa. No Rio de Janeiro, de 19 de janeiro a 3 de fevereiro. Em Minas Gerais, de 15 a 19 de fevereiro.",
  faq: [
    {
      p: "Quando vence o IPVA 2027 em São Paulo?",
      r: "Final 1 em 11/01, 2 em 12/01, 3 em 13/01, 4 em 14/01, 5 em 15/01, 6 em 18/01, 7 em 19/01, 8 em 20/01, 9 em 21/01 e 0 em 22/01/2027. É o prazo da cota única com 3% de desconto e também o da primeira parcela.",
    },
    {
      p: "O que é o final da placa?",
      r: "É o último número da placa. Na placa antiga, ABC-1234, o final é 4. Na placa Mercosul, ABC1D23, o final é 3. As letras não contam para o calendário.",
    },
    {
      p: "Dá para parcelar o IPVA?",
      r: "Na maioria dos estados, sim. Em São Paulo são de 3 a 5 parcelas conforme o valor, sempre sem o desconto da cota única. A primeira parcela vence no mesmo dia da cota única, então quem perde essa data perde o desconto e o parcelamento.",
    },
    {
      p: "Pagar o IPVA já deixa o licenciamento em dia?",
      r: "Não. O licenciamento é uma taxa separada, com calendário próprio. Até 25/12/2026 não encontramos o calendário de licenciamento de 2027 publicado em São Paulo nem no Rio de Janeiro.",
    },
    {
      p: "Meu estado não está na lista. O que eu faço?",
      r: "Até 25/12/2026, Amazonas, Amapá, Mato Grosso, Pernambuco, Rondônia, Roraima e Tocantins ainda não tinham publicado o calendário de 2027. Procure no site da Secretaria da Fazenda ou do Detran do seu estado: esta página só publica data que já saiu.",
    },
  ],
};

/** Todas as páginas publicadas. Página nova entra no fim. */
export const PAGINA_COMPARACAO: PaginaDoSite = {
  caminho: "/melhores-apps-manutencao-carro",
  publicadoEm: "2026-12-25",
  atualizadoEm: "2026-12-25",
  relerEm: { quando: "2027-03-25", porque: "preço, limite e função dos outros apps mudam: reler as cinco fichas na loja e no site de cada um" },
  rotulo: "Comparação",
  h1: "Melhores apps para cuidar da manutenção do carro",
  tituloSeo: "Melhores apps de manutenção do carro: comparação | Mentorque",
  descricaoSeo:
    "Drivvo, Fuelio, O Meu Carro, Gringo e Mentorque lado a lado: o que cada um faz, o que é grátis e para quem serve. Com fonte, data e os limites do nosso.",
  palavras: ["melhores apps de manutenção do carro", "app para controlar manutenção do carro", "aplicativo de gastos do carro", "app para cuidar do carro"],
  link: "Comparação de apps de carro",
  chamada: "Melhores apps de manutenção do carro",
  resposta:
    "Depende do que você quer resolver. Para anotar abastecimento e gasto, Drivvo e Fuelio. Para consultar e pagar IPVA e multa, Gringo. Para entender um sintoma ou um orçamento de oficina, Mentorque, que é o nosso.",
  faq: [
    {
      p: "Qual é o melhor app grátis para controlar a manutenção do carro?",
      r: "Para registrar serviços, gastos e receber lembrete de revisão sem pagar, o Drivvo aceita até 2 veículos com registros ilimitados, com anúncios. O Mentorque também é grátis para 2 carros, com até 20 serviços no histórico. Se você tem 3 carros, O Meu Carro aceita os três, mas o lembrete de serviço é do plano pago.",
    },
    {
      p: "Qual app avisa quando vence o IPVA?",
      r: "O Gringo consulta o débito do veículo e permite pagar por lá, nos estados que ele atende. O Mentorque avisa 30, 7 e 1 dia antes da data, mas não consulta débito nem recebe pagamento. São usos diferentes: um lembra, o outro resolve a conta. O Drivvo também tem lembrete de IPVA, por data.",
    },
    {
      p: "Existe app que diz o que o carro tem?",
      r: "Nenhum aplicativo confirma um defeito à distância. O Mentorque faz perguntas sobre o sintoma e mostra causas prováveis e a urgência, para você chegar preparado à oficina. Quem confirma é o mecânico, com o carro na frente.",
    },
    {
      p: "Por que a comparação inclui o app de vocês?",
      r: "Porque ele resolve parte do problema, e esconder que é nosso seria pior. Por isso a página diz o que ele não faz, aponta onde outro app serve melhor e traz a fonte e a data de cada informação dos concorrentes.",
    },
  ],
};

export const PAGINAS_DO_SITE: PaginaDoSite[] = [PAGINA_ETANOL, PAGINA_IPVA, PAGINA_COMPARACAO];
