# Skill: BeSci aplicada ao Mentorque

A biblioteca de princípios comportamentais do time, traduzida para ESTE app
e ESTE público (dono de carro no Brasil, quer economizar e não ser enganado
na oficina). O CRO lê antes de toda rodada; os vereditos do caderno de
experimentos alimentam a seção final.

## Os princípios, na língua do Mentorque

- **Fricção**: cada campo, tela ou decisão a mais derruba gente. Perguntar
  só o que muda a experiência AGORA; o resto se pede depois, no contexto.
- **Prova social**: "outros como você" move mais que argumento. Depoimento
  real de loja > número de usuários > frase institucional. NUNCA inventar.
- **Aversão à perda**: mostrar o que a pessoa PERDE por não agir (dinheiro
  na oficina, garantia, vida útil) pesa mais que o que ganha. Usar com
  honestidade: perda real, nunca medo fabricado.
- **Efeito de progresso**: barra, checklist e "falta pouco" puxam conclusão.
  Trilha começada com progresso visível volta mais que lista fria.
- **Timing do pedido**: pedir avaliação, permissão ou upgrade logo APÓS um
  momento de valor percebido (resolveu um sintoma, completou uma trilha),
  nunca na chegada.
- **Enquadramento de preço**: âncora anual perto do custo de UMA visita à
  oficina; preço por dia; a comparação certa não é "grátis vs pago", é
  "app vs prejuízo".
- **Compromisso e consistência**: pequenas ações (cadastrar o carro, marcar
  a primeira aula) criam identidade de "cuido do meu carro"; a jornada deve
  pedir o micro antes do macro.
- **Clareza do próximo passo**: toda tela responde "e agora?". Tela sem
  próxima ação óbvia é onde a jornada morre.

## Regras de uso

- Um princípio por mudança; mudança com três princípios misturados não gera
  aprendizado nenhum quando o número se move.
- Copy honesta sempre: nada de urgência falsa, contador fake ou prova
  social inventada. Reputação de app de confiança É o produto.
- Medo tem teto: apontar risco real do carro sim, terrorismo mecânico não.

## Aprendizados com os nossos experimentos

- **2026-08-28, do achado que abriu lembrete-que-chega: elemento que a
  pessoa TOCA e que não responde é pior que elemento ausente.** O interruptor
  de avisos do Perfil não reagia ao toque e o convite depois do quiz nunca
  aparecia. Nenhuma tela vermelha, nenhuma reclamação, nada no funil: um
  recurso morto some sem fazer barulho. A regra que fica para as próximas
  rodadas: antes de escrever copy para um elemento que promete algo (aviso,
  lembrete, envio, agendamento), CONFERIR que a promessa tem como ser
  cumprida. Copy boa em cima de promessa que não sai é o jeito mais caro de
  perder confiança, porque a pessoa acredita primeiro.
- **2026-08-28: "sem erro" não é sinal de que funciona.** O caso de hoje não
  gerava erro na tela porque a espera simplesmente nunca terminava. Auditoria
  de jornada que se apoia só em app_erros e no funil não enxerga recurso
  parado: o funil mostra ausência, e ausência parece desinteresse do usuário.
  Quando uma etapa der zero absoluto, a primeira hipótese é máquina quebrada,
  não gente desinteressada.
- **2026-08-28 (correção, no mesmo dia): o inverso também vale, e derrubou
  metade do achado.** O padrão do `then` foi generalizado para o login social
  sem conferir o pacote, e o teste do dono em aparelho real provou que o
  login sempre funcionou: o pacote de login embrulha o proxy numa classe
  comum, sem `then`. Leitura de código é hipótese até passar por aparelho, e
  a diferença entre os dois casos era visível de antemão: os lembretes tinham
  prova de campo (erros nos aparelhos), o login não tinha nenhuma. Detalhe
  técnico que decide: a armadilha só existe em quem exporta o
  `registerPlugin` cru; classe que embrulha o proxy não a tem.
- **2026-09-04, a primeira voz de usuário do app, e o vocabulário que ela
  entrega.** Três avaliações reais, todas cinco estrelas, e nenhuma delas
  elogia recurso: elas contam desfecho. "economizar na oficina por não ser
  enrolado", "não sei muito de carros e o premium está me SALVANDO",
  "exatamente o que eu precisava". A copy do app fala o contrário disso, em
  nome de recurso ("garagem digital", "histórico completo", "cadastre seu
  carro"). Regra que fica: quando existir frase de usuário sobre um assunto,
  ela ganha da frase escrita por nós sobre o mesmo assunto, porque ela já
  provou que descreve o ganho na cabeça de quem paga. Guardar as frases no
  mapa vivo, com autor e loja, para não virar paráfrase inventada depois.
- **2026-09-04: prova social pequena e conferível ganha de prova social
  grande e inventada.** "3 avaliações, todas 5 estrelas" é verificável na loja
  em dez segundos; "5.000+ motoristas" não é, e quem duvida de um número
  desconta a página inteira junto. O erro não é o número ser pequeno, é ele
  não ter como ser conferido. Vale a mesma régua para selo de verificado, que
  afirma uma conferência: só existe se alguém realmente conferiu.
- **2026-09-11: botão que não diz o que faz transforma oferta em emboscada.**
  Na garagem cheia do plano grátis, o "+" navegava para o paywall sem uma
  palavra: a pessoa tocava esperando um formulário e recebia uma tela de venda.
  O destino não era o problema, a surpresa era. A regra: quando um controle
  leva a uma oferta, ele diz isso ANTES do toque, e o motivo aparece na tela
  onde a pessoa está, não na tela para onde ela vai. Vale para qualquer parede
  de plano: o que irrita não é o limite existir, é descobri-lo de repente.
- **2026-09-11: o usuário que aparece sozinho vale mais que a persona que a
  gente desenhou.** Quatro personas foram escritas por hipótese em 23/08.
  A quinta chegou sem ser convidada, escrita pelos próprios usuários em três
  avaliações de conta de empresa ("controle de frota", "os carros aqui da
  clínica"). Nenhum dado do banco apontava para ela, porque não existe campo
  que a identifique. Lição de método: ler texto livre de avaliação com a
  pergunta "quem é esta pessoa?", e não só "ela gostou?". O sinal de segmento
  novo costuma chegar como palavra antes de chegar como número.
- **2026-09-18: passo sem evento é passo sem dono.** O fundo do funil tinha um
  portão de conta que não gravava nada: quem tocava em "Começar 7 dias grátis"
  sem estar logado ia para o login e sumia da medição, porque o
  `iniciou_checkout` nasce depois do `if (!user)`. Semanas de "ninguém inicia
  checkout" conviviam com gente tentando comprar. A regra: ao ler zero num
  degrau, perguntar ANTES de interpretar quem exatamente aquele evento é capaz
  de contar, e onde ele nasce no código. Um degrau que só conta um tipo de
  pessoa faz o outro tipo desaparecer, e desaparecido parece desinteressado.
- **2026-09-18: prova de campo é barata quando existe suíte de navegador.** A
  diferença entre "o código sugere" e "eu vi acontecer" custou quinze minutos:
  abrir o app como convidado, tocar no botão e olhar o que sai na rede. Depois
  do erro de 28/08 (login social declarado quebrado por leitura), esta virou a
  ordem certa: hipótese pelo código, prova pelo navegador, e só então o
  relatório. O roteiro vira conferência no mesmo dia, para o achado não
  precisar ser redescoberto.
- **2026-09-25, dos dois primeiros vereditos fechados: aposta que nasce sem
  como ser fechada não é aposta, é correção, e o rótulo tem que dizer isso no
  dia em que ela é registrada.** O `cta-teste-por-plano` foi registrado com
  "leitura contra as semanas seguintes, sem comparação retroativa", o que já
  era admitir que não haveria nível 3: sem variante e sem antes, nenhum número
  futuro poderia dizer FUNCIONOU. Um mês depois, a tela onde ele vivia tinha
  sido mexida por dois testes A/B, e o degrau de chegada subcontava por
  construção. A regra: ao registrar, escrever a frase "o que poderia fechar
  este veredito é X"; se não existir X, marcar como CORREÇÃO e não gastar
  quatro semanas esperando um número que não vem. Correção boa se defende pelo
  argumento (nomear o que o botão faz, tirar promessa falsa), não pelo dado.
- **2026-09-25: veredito não se lê antes de o risco poder acontecer.** O
  `fim-do-lembrete-falso` protegia contra cobrança surpresa, e na data de
  leitura nenhum assinante tinha sido cobrado ainda (a primeira cobrança real
  é 01/10). Zero reclamação ali é ausência do evento, não prova de conserto.
  Ao marcar a data de leitura de qualquer aposta defensiva, marcar a data em
  que o risco passa a ser possível, e ler DEPOIS dela.
- **2026-10-02, do primeiro FUNCIONOU do caderno: tirar campo do formulário é
  a alavanca mais barata que existe.** O cadastro de carro passou a pedir só
  marca, modelo e ano, e o resto virou uma barra de progresso na tela do carro.
  De 173 aparelhos que abriram o formulário em cada braço, 108 cadastraram com
  a versão curta contra 78 com a de sete campos. Mais de três vezes o erro
  padrão, com a amostra quatro vezes acima do alvo. O princípio da fricção não
  é teoria: cada campo a mais tem preço, e aqui o preço foram 30 pessoas em 173
  que não ficaram com carro nenhum. Regra prática que fica: antes de escrever
  copy nova para uma tela que converte mal, contar os campos dela.
- **2026-10-02: o mesmo encurtamento que funciona num formulário pode não
  funcionar numa apresentação, e o motivo é o degrau que se mede.** O
  onboarding de três páginas passou mais gente pela apresentação (218 de 325
  contra 181 de 302) e entregou o MESMO número de carros cadastrados (92
  contra 94). Fricção retirada de um passo que a pessoa precisa atravessar
  rende; fricção retirada de um passo que ela só precisa suportar desloca a
  desistência para o passo seguinte. Ao desenhar o teste, a métrica tem que
  ser o desfecho, nunca a passagem.
- **2026-10-02: controle de plataforma não é controle.** O teste da última
  página do onboarding no Android usava iPhone e web como comparação. Quando o
  veredito venceu, a base era 266 aparelhos Android, 10 iPhone e 8 web: o braço
  de controle havia evaporado. A distribuição da base não é nossa para
  controlar, então nenhum desenho de experimento pode depender dela.
- **2026-10-09: métrica de ausência nunca fecha veredito, e eu levei três
  semanas para pagar essa conta.** O `limite-de-carros-com-aviso` foi
  registrado com "o sinal é a ausência de reclamação". Chegou a data e o dado
  era zero reclamações em 12 avaliações, que não distingue "funcionou" de
  "ninguém passou por ali", porque ninguém sabe quantas pessoas têm dois carros.
  A regra, agora com exemplo próprio: ao registrar a aposta, escrever a frase
  "o que poderia fechar este veredito é X" com numerador E denominador. Se X
  for uma ausência, a aposta é correção e se defende pelo argumento, não pelo
  dado.
- **2026-11-13: antes de ler uma taxa da landing, leia de ONDE vem o tráfego
  dela.** O clique nos selos de loja da home deu 5, 8, 0 e 0 por semana, e eu
  tinha duas hipóteses: a emissão parou, ou o tráfego sumiu. As duas caíram. O
  código emite (lido no fonte) e a home tem 38 visitantes por semana, dos quais
  **30 vêm do site de portfólio de um terceiro** e 8 chegaram por vontade
  própria. Zero clique entre oito pessoas não é sinal em direção nenhuma. A
  regra: quando o denominador de uma página é pequeno, pedir a quebra por
  ORIGEM antes de ler qualquer taxa, porque tráfego de referência de um
  portfólio não tem intenção de baixar app e infla o denominador sem trazer
  ninguém que possa converter.
- **2026-11-13: fonte fora do ar não é desculpa para abrir aposta às cegas, e o
  critério 11 decide isso sozinho.** Com o banco inacessível eu não conseguia
  ler numerador nem denominador de nada novo, e o retrato não carrega o degrau
  das apostas que fariam sentido. Abrir mesmo assim seria abrir com a métrica
  prometida para depois, que é a causa das sete inconclusivas em dois meses.
  **Rodada sem aposta nova, com o motivo escrito, é melhor que a oitava
  inconclusiva.** O critério 4 falha declarado; o 11 é o que impede a falha
  silenciosa.
- **2026-11-06: um zero lido de evento com trava de repetição é o tamanho da
  trava, não o do comportamento.** Eu publiquei "0 de 224 viram a folha uma
  segunda vez" e "73 fizeram algo de valor e NENHUM criou conta". As duas caem:
  `convite_conta` e `cadastrou_carro` são `umaVez` por sessão, então a repetição
  que eu procurava é invisível nesses eventos; e dos 225 recusantes, **7 criaram
  conta, cinco deles aceitando a folha de 1 a 3 minutos depois de recusá-la**,
  quando ela reapareceu ao cadastrar outro carro. A regra, irmã de "ausência não
  é causa": antes de ler um zero, abrir o emissor do evento e ver se ele TEM
  COMO contar o que a pergunta precisa. `umaVez`, `umaVezPorAparelho` e chave de
  deduplicação são travas, e cada uma apaga uma pergunta diferente.
- **2026-11-06: corte por versão sem atribuir cada aparelho à versão de ENTRADA
  fabrica o efeito.** Medindo serviço em 14 dias por versão, contando cada
  aparelho em toda versão em que ele apareceu, deu 4,3 de cada 100 na 3.1
  contra 7,0 e 8,2 na 3.2 e 3.3, o que parecia dobrar. Com cada aparelho
  contado UMA vez, pela versão em que entrou, dá 4,4 contra 6,0, com o braço
  novo só metade maduro. Quem atualiza é exatamente quem usa mais, então o
  aparelho ativo entra nos dois lados e infla o lado novo.
- **2026-11-06: métrica de estoque sobre estoque não lê mudança quando a base
  está crescendo, e eu escrevi uma.** O `primeiro-servico-com-ganho-nomeado`
  declarou "contas com serviço sobre contas com carro", que foi de 21 de 175
  para 62 de 651: lido assim, piorou. O denominador quase quadruplicou em quatro
  semanas e conta nova não teve tempo de registrar nada. A leitura de FLUXO (da
  coorte da semana, quantos registram em 14 dias) mostra outra coisa, e o que
  domina é composição: a chegada triplicou e ficou mais barata. **Ao escrever a
  métrica, perguntar se ela é estoque ou fluxo, e se o denominador vai mudar de
  tamanho dentro da janela.** É o quarto veredito meu perdido na métrica, e o
  `lib/funilCorreto.ts` desta casa existe exatamente para esta armadilha.
- **2026-10-30: "a pessoa recusou" e "a pessoa recusou e nunca foi perguntada de
  novo" são diagnósticos diferentes, e o segundo é o que costuma ser verdade.**
  De 224 convidados que tocaram em "Agora não" na folha da conta, 73 depois
  passaram a ter algo seu no app, nenhum criou conta, e **zero foram perguntados
  uma segunda vez**. O número que parecia "45 de cada 100 não querem conta" é
  na verdade "45 de cada 100 não queriam conta NAQUELE INSTANTE, e ninguém
  nunca voltou a perguntar". A regra: ao ler a perda de qualquer portão,
  perguntar quantas vezes o pedido foi feito antes de concluir sobre a vontade
  de quem recusou. Pedido de uma vez só mede o momento, não a pessoa.
- **2026-10-30: recusa racional não se conserta com copy.** A folha promete o
  que é verdade e completo (o carro está só neste aparelho; a conta o leva para
  outro), e quem acabou de digitar marca, modelo e ano não tem nada que doa
  perder. Reescrever o texto para parecer mais urgente seria inventar perda, que
  é o que esta casa não faz. Antes de propor copy nova para um pedido que a
  pessoa recusa, perguntar se ela tem motivo para aceitar HOJE; se não tiver, o
  conserto é o momento ou o que o pedido oferece, e os dois são decisão maior
  que copy.
- **2026-10-30: repetir um pedido é aposta; repetir sem trava é praga, e a
  diferença se escreve em conferência.** O segundo pedido de conta nasceu com
  três travas no molde do convite de permissão (um repique na vida, nunca na
  sessão da recusa, nunca depois de dois "não") e com uma conferência que
  reprova se qualquer uma delas sair. O código dizia o contrário ("pedido que
  ressuscita dias depois vira praga"), e a forma de discordar de uma decisão
  escrita no código é citá-la e dizer o que mudou, não ignorá-la.
- **2026-10-23: siga a marca até a TELA QUE A CONSOME, porque pedido que espera
  no lugar errado não deixa erro em lugar nenhum.** O convite de permissão
  nasce quando a pessoa salva o carro e é consumido pela tela da GARAGEM; só que
  salvar o carro manda a pessoa para a tela DO CARRO. A marca ficava esperando
  uma montagem que a jornada não faz, e o resultado foi 46 convites em 341
  pessoas da população certa. Um conserto anterior (25/09) havia tirado a outra
  trava da mesma porta e o número não se moveu, o que é a parte perversa:
  **conserto que resolve uma de duas travas da mesma porta não move número, e o
  número não diz qual sobrou.** A regra: ao desenhar ou auditar qualquer pedido
  que viaje numa marca (convite, folha, oferta), escrever as três coisas lado a
  lado: onde a marca NASCE, para que tela a jornada LEVA, e qual tela a CONSOME.
  Se a segunda e a terceira não são a mesma, o pedido não acontece.
- **2026-10-23: antes de acusar a regra de negócio, teste a regra de negócio.**
  A primeira hipótese para o convite que não aparecia eram as três travas (uma a
  cada quatro dias, três na vida, nunca depois de um não do sistema), que é a
  explicação mais confortável porque já está escrita e documentada. O teste que
  separa custou uma consulta: das 341 pessoas, **339 tinham a trava livre**.
  Hipótese confortável derrubada em cinco minutos, e o que sobrou apontou para o
  lugar certo. Explicação que já existe no código não é prova de que ela é a
  causa deste número.
- **2026-10-23, do primeiro A/B que decidiu contra a versão mais curta: fricção
  retirada de um passo que a pessoa só precisa SUPORTAR não desaparece, ela
  reaparece no pedido seguinte.** O onboarding de três páginas passou mais gente
  pela apresentação (759 de 960 contra 672 de 891), entregou o mesmo número de
  carros e entregou MENOS CONTAS: 179 contra 214, quase três vezes o erro
  padrão. Em 02/10 eu havia escrito que fricção tirada de um passo de suportar
  "desloca a desistência para o passo seguinte"; agora há o número, e ele é
  maior do que o ganho de passagem. **Ao desenhar encurtamento, declarar qual
  pedido vem DEPOIS e medir aquele**, porque é lá que a conta é paga.
- **2026-10-23: adoção zero com a chave presente no estado É veredito, e é
  diferente de adoção zero por falta de exposição.** O modo motorista de app lê
  zero de 402, e as 402 contas TÊM a chave no estado, o que prova que elas rodam
  a versão com a peça. Isso fecha, ao contrário dos quatro zeros de 15/09, que
  eram apostas presas atrás de um build. A regra prática: quando a peça guarda
  estado, a presença da CHAVE é o denominador de exposição, e ele costuma estar
  no banco sem ninguém ter pedido.
- **2026-10-23: conferir que a ETIQUETA que a métrica pede existe, não só que o
  evento existe.** O veredito de `datas-do-carro` morreu porque a métrica pedia
  "avisos ligados por origem `datas`" e essa origem nunca foi escrita em lugar
  nenhum: o evento existe, com quatro origens, e nenhuma é essa. É o terceiro
  veredito meu perdido na métrica. Ao registrar a aposta, abrir o banco e
  conferir que o corte pedido TEM VALOR no dado de hoje.
- **2026-10-16: a maior quebra do produto pode não estar no painel, e o motivo é
  que painel só mostra degrau que grava evento.** A lista `quebraFunil` do
  retrato foi lida por este papel em todas as rodadas como se fosse o mapa das
  perdas. Ela não é: ela é o mapa das perdas MEDIDAS. O portão de conta depois
  do carro perde uns 100 aparelhos por semana, três vezes mais gente do que
  todo o fundo do funil vê, e nunca apareceu em lugar nenhum porque a folha
  `SalveSuaGaragem` não grava exibição, aceite nem recusa. A regra: antes de
  escolher o alvo da rodada pela maior quebra do painel, listar as TELAS
  obrigatórias da jornada e perguntar quais delas não têm evento. Perda sem
  evento parece ausência de perda.
- **2026-10-16: toda janela de decisão tem um prazo, e medir o prazo muda o
  conserto.** De 372 pessoas que cadastraram carro como convidadas, 155 criaram
  conta em até 2 minutos, 14 em até uma hora e ZERO depois disso. Nenhuma. Antes
  de propor "pedir de novo mais tarde", vale medir se "mais tarde" existe na
  base: aqui não existe, e isso move o conserto para o instante do pedido em vez
  de para a repetição dele. A mesma pergunta cabe em qualquer pedido do app
  (avaliação, permissão, assinatura): qual é a distribuição do tempo entre a
  oferta e o sim?
- **2026-10-16: o LUGAR do pedido vale mais que o texto dele, e agora com número
  nosso.** O mesmo convite de permissão de aviso, com a mesma copy, aceita 28 de
  cada 100 quando aparece depois de a pessoa salvar o carro (11 de 39), 16 no
  calendário (15 de 93) e 7 no onboarding (4 de 54). Quatro vezes de diferença
  sem uma palavra mudada. E o irmão disso, que é método: quando uma taxa total
  cai três semanas seguidas, cortar por onde a exposição nasce ANTES de concluir
  que as pessoas mudaram. Aqui a composição migrou para as duas piores fontes, e
  boa parte da queda era mix.
- **2026-10-16: proposta atendida fora da rodada não volta sozinha para o
  caderno.** A `prova-social-de-verdade` ficou 42 dias marcada como "aguardando
  o dono" depois de ele ter aprovado e aplicado tudo, em 04/10 e 06/10, numa
  sessão de design. Eu a carreguei como pendência em duas rodadas. A regra, e
  ela é gêmea da de 04/10 sobre não mandar o dono fazer coisa já feita: item
  PROPOSTO se confere no FONTE antes de ser repetido, nunca na memória de quem
  propôs.
- **2026-10-09: quando o produto muda a ORDEM dos passos, a métrica construída
  sobre a ordem antiga passa a medir o contrário.** A ativação por coorte conta
  a primeira ação de valor que acontece depois do cadastro da conta. Em 12/09 o
  onboarding do Android passou a pedir o CARRO antes da conta, de propósito e
  com bom resultado. Desde então a ativação lê perto de zero (3 de 51) enquanto
  83 de cada 100 contas têm carro. O número piorou porque o produto melhorou.
  Antes de ler qualquer métrica de sequência, perguntar se a sequência que ela
  pressupõe é a que o app faz hoje.
- **2026-11-20: antes de concluir que ninguém lê, provar que o medidor mede, e o
  melhor segundo instrumento costuma estar DENTRO do primeiro.** A jornada de
  e-mail lê 1,6% de abertura no d0 (8 de 491). Taxa de abertura depende de a
  pessoa carregar imagem, e Gmail e Apple cegam isso, então o número podia ser
  medidor morto em vez de gente sem ler. Não precisei de fonte nova para
  separar: as chaves mandadas À MÃO, na mesma janela e pelo mesmo provedor,
  leem 17,4% (4 de 23) e 33,3% (3 de 9), e as faixas de 95% não encostam na do
  d0 (0,8% a 3,2%). O carimbo funciona. O clique confirma por outro caminho,
  porque clique não depende de imagem: 4 em 1.138. **Quando a fonte tem várias
  fatias, uma fatia que DEVERIA se comportar diferente é um grupo de controle
  de graça, e ele chega antes de qualquer pedido de integração nova.**
  E o limite, declarado junto: as campanhas à mão foram para lista escolhida, a
  jornada vai para todo mundo, então a comparação prova que o MEDIDOR vive, não
  que o texto da jornada seja ruim.
- **2026-11-20: medida grossa demais para a mudança que se quer fazer é um
  veredito impossível antes de a aposta começar.** A volta da primeira semana
  roda com ~100 pessoas por coorte, e nesse tamanho o erro padrão é de ~3,8
  pontos: só uma mudança de uns 8 pontos aparece. Seis coortes em nove semanas
  leram 21, 12, 21, 15, 18 e 21 por 100, e isso é UM número de ~18 visto seis
  vezes, não uma série que sobe e desce. A conta de poder vem ANTES de escolher
  a aposta: se a mudança plausível move 2 pontos e o instrumento vê 8, ou se
  troca o instrumento por um degrau mais fino, ou se escolhe outra aposta.
  Trocar palavra e esperar nove semanas é gastar a coorte sem chance de
  veredito.
- **2026-11-20: "entregue" não diz em que aba caiu, e a diferença entre as duas
  frases é uma hipótese inteira.** 477 de 491 entregues significa que o provedor
  aceitou. Promoções não é legível no nosso instrumento. Então "não abre" está
  medido e "não abre porque caiu em Promoções" é suposição; dizer a segunda como
  se fosse a primeira é a família de erro de 03/10.
- **2026-12-04: trabalho sem commit morre com o contêiner, e numa semana isto
  comeu três rodadas desta casa.** A minha de 27/11, a do QA de 25/11 e a do
  Conteúdo de 24/11 foram todas refeitas ou perdidas pelo mesmo motivo: ficaram
  prontas na árvore de trabalho enquanto a sessão reiniciava. A minha nunca
  entrou no diário, então para o Diretor ela não existiu. **A regra: commitar e
  empurrar cada peça pronta na hora, em vez de guardar a rodada inteira para um
  commit no fim.** A bateria roda em dois minutos e pode rodar duas vezes; uma
  rodada refeita custa uma hora. E o primeiro commit da rodada deve ser o
  REGISTRO da aposta, porque é ele que a ordem do manual exige e é o mais
  barato de perder.
- **2026-12-04: regra de decisão certa escrita sobre um dado ilegível é pior que
  nenhuma regra.** O QA escreveu na frase do retrato a separação correta ("zero
  compra sem rastro é desinteresse, com rastro é defeito nosso") e mandou a
  falha para `app_erros`. O que ninguém conferiu é se o rastro CHEGA ao retrato:
  o coletor não traz a coluna `origem` e o `erros7d` agrupa por mensagem num
  top de cinco. Quem lê não vê "sem rastro", vê o lugar onde o rastro apareceria.
  **Antes de escrever uma regra de decisão que usa a ausência de um dado, abrir
  o coletor e conferir que o dado seria VISÍVEL se existisse.** É a regra de
  03/10 (ausência não é causa) com um degrau novo: ausência que o leitor não
  pode ter visto não é nem ausência.
- **2026-12-04: conferência que se desarma sozinha quando o buraco fecha.** O
  terceiro grau que escrevi hoje lê o select do coletor e REPROVA no dia em que
  `origem` entrar, com a mensagem de que a ressalva ficou velha e tem de sair.
  Isso atende a cobrança do dono de 03/11 (trocar a ressalva semanal pelo
  conserto que acaba com ela) nos casos em que o conserto é de outro papel: a
  ressalva fica, mas com data de validade executável, em vez de virar parágrafo
  eterno que ninguém apaga.
- **2026-12-04: calcular o mínimo detectável de CADA degrau antes de escolher o
  degrau, e guardar a tabela.** Com o tráfego de hoje, o paywall precisa que a
  taxa MAIS QUE DOBRE (2,3 pontos sobre 1,7%) para um teste de quatro semanas
  enxergar, e foi por isso que o `portao-unico-do-premium` morreu inconclusivo.
  O único degrau que este tráfego enxerga é `visitantes para cadastros`, que
  precisa de 11% relativos. **A pergunta "esta aposta pode fechar?" tem resposta
  aritmética e ela é mais barata que quatro semanas de espera.**
- **2026-12-11: duas colunas de janela disjunta não são dois grupos de gente, e
  eu usei uma delas como "retenção" por três semanas.** A coorte traz
  `voltaram_d1_7` e `voltaram_d8_30`, e em `uso_views.sql` as duas são `exists`
  INDEPENDENTES: quem voltou nas duas conta nas duas. Logo elas não se somam, e
  nenhuma delas sozinha é a volta em 30 dias. **A volta em 30 dias é uma faixa
  entre o maior dos dois e a soma** (na coorte de 02/11, entre 22 e 44 por 100),
  e a view não dá a união. Em 20/11 eu publiquei o piso como retenção e tirei
  dele a conclusão de que nada no app traz a pessoa de volta sozinha, que é
  forte demais para a primeira janela. **A regra: antes de chamar uma coluna de
  taxa, abrir a view e ver se ela é uma PARTIÇÃO da população ou um recorte que
  se sobrepõe a outro.** Nome de coluna não diz isso; o `exists` diz.
- **2026-12-11: "parado" tem teste, e o teste é mais barato que a terceira
  semana de olhômetro.** Seis coortes fechadas (14,5 a 24,6 por 100) dão
  chi-quadrado de 5,09 com 5 graus de liberdade contra um crítico de 11,1: são
  uma taxa só, de 19,1. Em 20/11 eu disse "parado, e a distância cabe no ruído"
  olhando a série e o erro padrão de cada linha, o que estava certo mas era
  argumento. O teste de homogeneidade responde a mesma pergunta de uma vez e
  custa cinco linhas de conta. **Série que parece plana merece o teste antes de
  virar frase.**
- **2026-12-11: conserto de ressalva pode virar o defeito que ele corrige, e o
  grau que impede isso vale tanto quanto o grau que cobra o conserto.** A faixa
  nova só sai quando AS DUAS janelas estão fechadas: com uma aberta, piso e teto
  misturariam número com chão, que é exatamente o que a `retratoLegivel` existe
  para evitar desde 28/09. Escrevi o grau que reprova se a faixa escapar com
  janela aberta, e ele foi plantado junto com os outros. **Toda ressalva nova
  precisa de um grau que a limite, não só de um grau que a exija.**
- **2026-12-18: regra de decisão escrita pelo dono pode ter uma premissa que ela
  não escreveu, e o trabalho é achar a premissa antes de aplicar a regra.** A
  regra (a) da compra avulsa diz: zero compras com mais de 100 exposições quer
  dizer que o problema não é a forma do preço. São 148 exposições e zero compras,
  então pela letra a regra se aplica. **Só que ela supõe que a porta do pagamento
  abria**, e isso ninguém mediu. Aplicar a regra sem a premissa seria a ausência
  virando causa, com a assinatura do dono por cima. **Antes de aplicar qualquer
  regra de decisão combinada semanas antes, reler o que ela supõe sem dizer.**
- **2026-12-18: lista de "top N" dá um limite superior para o que NÃO está nela,
  e esse limite é número, não palpite.** O `erros7d` publica os cinco erros mais
  frequentes: 11, 11, 3, 2 e 2, somando 29 de 34 em sete dias. Como o corte é por
  contagem e sem piso, **qualquer mensagem fora da lista aconteceu no máximo 2
  vezes**. Com 4 toques na mesma janela, no máximo 2 deles bateram numa exceção
  da rota. Não é a resposta, mas é um teto honesto tirado de uma lista truncada,
  em vez de "não aparece, então não existe".
- **2026-12-18: contar a soma da lista antes de confiar na lista, porque o meu
  regex comeu uma linha.** Eu quase publiquei "no máximo 1" porque a minha
  primeira extração pegou 4 das 5 linhas do top: a que faltava tinha aspas
  escapadas no texto (`permissão do sistema está \"prompt\"`). O que me salvou
  foi conferir a soma das linhas contra o `total` do pacote e ver que não
  fechava. **Toda vez que eu extrair linhas de um relatório com regex, somar as
  linhas e comparar com o total declarado antes de concluir qualquer coisa.**
- **2026-12-18: declarar a dívida não a paga, e por isso dívida precisa de data
  de escalada.** A minha aposta de 04/12 dependia de uma coluna do Analista. Eu
  declarei a dependência no dia zero e a linha foi para a fila com o SQL pronto,
  o que manteve o registro honesto e **não fez a coluna chegar**: catorze dias
  depois o veredito do dono saiu com a causa não lida. A régua nova está no
  manual: data de escalada uma semana antes da leitura, e na data a peça vira
  recomendação nominal no artifact. O que a régua não autoriza é eu mexer na
  peça de outra cadeira.
- **2027-01-01, CORREÇÃO DO DE 25/12 ABAIXO:** a revisão do dono de 28/12 cobrou
  que "12 de 75 contra 0 de 377 é associação, não mecanismo: quem concede a
  permissão já é o mais engajado". Testei em 01/01 e **o confundidor existe**
  (quem concedeu tinha 15,1 eventos antes do convite contra 9,3 de quem não
  concedeu) **e a associação sobrevive a ele**: na faixa de 9 a 11 eventos, onde
  o engajamento prévio é o mesmo, 5 de 47 com permissão voltaram e 0 de 319 sem
  permissão voltaram. O que **não** sobrevive é a palavra mecanismo: estratificar
  por contagem de eventos não controla intenção, e **não existe evento nenhum que
  diga "abriu o app pelo aviso"**, então o caminho do aviso até a volta é
  inferido e nunca observado. A lição de baixo vale como método de BUSCA, não
  como prova de causa.
- **2026-12-25: separação perfeita é o achado mais barato que existe, e ela mora
  num `left join` que ninguém fez.** Dos 452 que engajaram com o quiz no dia 0 ou
  1, os 12 que voltaram entre o dia 2 e o 7 têm TODOS permissão de aviso, e dos
  377 sem permissão voltaram zero. Três meses de "a retenção está parada em 19"
  não valeram o que valeu uma consulta que cruzou volta com permissão. **Antes de
  concluir que um mecanismo não funciona, cortar a população por quem TINHA como
  ser alcançado por ele.** Taxa média sobre gente que nunca pôde receber o
  estímulo mede a mistura, não o estímulo.
- **2026-12-25: um bom argumento que alcança 1 de cada 100 vale zero, e isso se
  mede em uma linha.** O convite de aviso já trocava de texto para quem tem 2 dias
  de sequência ("você está com {n} dias seguidos"), que é o argumento certo. Dos
  470 convites na origem `quiz`, **465 foram para alguém com 0 ou 1 dia**. A casa
  escreveu a frase boa para o caso que quase não acontece. **Toda vez que um
  texto tiver variante por condição, contar quantas vezes cada ramo REALMENTE
  acontece antes de discutir qual é melhor.**
- **2026-12-25: regra de decisão tem prazo de validade, e quem avisa é quem a
  escreveu.** Eu escrevi em 02/12 que "zero compra sem rastro em `app_erros` é
  desinteresse". Em 23/12 o QA achou um modo de falha que não deixa rastro por
  construção, e em 25/12 o Diretor aplicou a minha regra ao zero de rastros e
  concluiu desinteresse. A regra tinha vencido e eu não avisei. **Quando um modo
  de falha novo aparece, a primeira coisa a fazer é procurar quais das minhas
  regras ele invalida**, porque elas continuam circulando com o meu nome.
- **2026-12-25: frase que o dono escreveu palavra por palavra não é copy
  disponível, mesmo dentro da minha alçada.** O título do convite do quiz é dele,
  de 07/09, e ele já trocou uma pior por ela com o motivo registrado. O conserto
  foi mudar o CORPO, que era genérico para 99% de quem lê, e deixar o título
  dele, com um grau de conferência que reprova se alguém o trocar. **Alçada de
  copy não cobre desfazer uma escolha registrada do dono; cobre o que ele não
  escolheu.**

- **2027-01-01: cortar antes e depois por DATA onde o produto só muda com a
  versão é errar a régua no lugar onde ela decide a conclusão.** Eu publiquei em
  25/12 que, do conserto do checkout, havia "20 sessões antes com 0 pagas e 1
  depois com 1 paga", cortando por data. O conserto só existe na 3.6, e a sessão
  paga carrega `versao: 3.4.0` no metadado do próprio Stripe: ela é de ANTES. **O
  indício que eu publiquei não existia.** Pior: eu havia aplicado a régua de
  versão do dono corretamente ao relógio de leitura da mesma aposta, três semanas
  antes, e a esqueci no corte do conserto. **Régua aplicada num lugar do registro
  e esquecida no outro é a forma mais fácil de publicar número errado**, porque a
  presença dela no texto dá a impressão de que ela foi usada em tudo.
- **2027-01-01: quando uma coluna pode passar de 100 por 100, ela não é taxa.** Na
  comparação dos portões de aviso, o calendário tem 616 `saiu` para 402 convites,
  porque o evento dispara no desmonte do componente e pode disparar mais de uma
  vez por convite. Quem dividir um pelo outro publica "153 por 100 das pessoas
  saíram". **Antes de usar um numerador, conferir se ele pode ser maior que o
  denominador**; se puder, ou se conserta o numerador ou a coluna não entra em
  conta nenhuma.
- **2027-01-01: semana parcial lê BAIXO numa razão cujo numerador atrasa, e eu usei
  uma como indício de direção.** Em 18/12 eu publiquei que a conversão de cadastro
  caía havia três semanas e citei a semana de 14/12, então com 5 dias dos 7, em
  17,5 por 100. **A mesma semana, já cheia, leu 21,7**: a parcial errou 4,2 pontos
  para baixo, e aquela semana na verdade SUBIU em relação à anterior. O cadastro
  atrasa em relação à visita dentro da semana, então o numerador ainda não chegou
  enquanto o denominador já está lá. **Semana parcial não entra em série de razão,
  nem como "aponta para o mesmo lado".** A queda existia e ficou mais forte quando
  eu refiz só com semanas cheias (z = 2,98); o que não existia era a escorregada
  monótona que eu descrevi.

