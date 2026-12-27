# Novidades da versão 3.7

Aberta em 27/12/2026, quando a 3.6 foi publicada no Android. O piso do
versionCode é 79: a 3.6 saiu com 78 pela conta, sem a tela da Play lida. Tudo o que entra aqui **já roda na web** pelo deploy da Vercel; o
binário só importa para o app das lojas.

**Onde a 3.7 está:** aberta, nada gerado.

**Árvore do build:** (escrever o commit NA HORA de apertar o botão do
Codemagic, antes de qualquer frase sobre o que o binário tem.)

## O que vai NO BINÁRIO

### Vai no binário, e a pessoa sente

1. **Serviço e abastecimento por foto** (27/12, commit 15c2e9b; pedido do dono:
   "sim, pode fazer tudo" em 26/12 e "Publicar agora" em 27/12). Cupom, bomba,
   nota da oficina ou painel, pela câmera ou pela galeria. Depois de uma foto,
   nada é salvo sem a pessoa confirmar o km. Limite de 30 leituras por mês.
2. **O orçamento por foto em destaque no Início** (27/12, commit 020107c), com
   um exemplo antes da foto e a galeria, que o Android não abria.
3. **A foto que não é orçamento ganha saída** (27/12, commit 930cc43): painel ou
   carro levam ao Biela, em vez de pedir mais luz.
4. **Duas medições** (27/12, commit cf77309): `salvou_data` e `abriu_por_aviso`.
   A segunda só existe em aparelho, então só mede com a 3.7 nas lojas.

## Ficou FORA do binário, de propósito

## A nota das lojas

**Para as duas lojas, a confirmar com o dono na hora do envio:**

```
Registre abastecimentos e serviços com uma foto do cupom, da nota ou do painel. Você confere tudo antes de salvar.
Recebeu um orçamento da oficina? Escolha a foto da galeria e entenda cada item.
```

## Plugin nativo nesta versão

Nenhum novo. A foto usa o campo de arquivo da própria tela.

## Roteiro de aparelho, escrito ANTES do build

NADA DISTO FOI VISTO EM APARELHO ATÉ 27/12. Os testes usaram o app compilado
com respostas simuladas.

1. Abastecer, **Tirar foto** de um cupom de verdade: valor, litros e data batem.
2. **Da galeria**: abre a galeria, e não a câmera.
3. Foto do painel: o km aparece, e **Salvar** não grava antes de confirmar.
4. Nota de oficina na tela de abastecer: leva ao serviço já preenchido.
5. Início, linha do orçamento, **Da galeria**: abre e lê.
