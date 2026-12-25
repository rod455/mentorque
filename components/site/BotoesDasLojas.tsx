"use client";

import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/stores";
import { funil } from "@/lib/app/funil";

// Os botões das lojas nas páginas públicas, com o clique contado.
//
// POR QUE (25/12/2026). Nos guias e na /sobre os botões eram links soltos: a
// pessoa saía para a loja e nada ficava. Os `clicou_baixar` da base vinham só
// da home e do /baixar, então "nenhum guia trouxe gente" e "ninguém contou"
// eram a mesma leitura. A `origem` diz de QUAL página o clique saiu, e a
// etiqueta de chegada (Bing, ChatGPT, Instagram) vai junto pelo próprio funil.
//
// Não avisa o Google Ads nem a Meta, de propósito: aqui não é página de
// anúncio, e mandar conversão orgânica para lá ensinaria o lance errado.
export function BotoesDasLojas({ origem, compacto = false }: { origem: string; compacto?: boolean }) {
  const marcar = (loja: "play" | "app_store") => {
    try {
      const de = `${origem}:${loja}`;
      funil("clicou_baixar", { origem: de, umaVez: true, chave: `baixar:${de}` });
    } catch {
      /* medição não segura a navegação */
    }
  };
  const base = compacto
    ? "inline-flex h-9 items-center rounded-lg px-3 font-display text-xs font-semibold transition-colors"
    : "inline-flex h-12 items-center justify-center rounded-xl px-5 font-display text-sm font-semibold transition-colors";
  return (
    <div className={compacto ? "flex shrink-0 items-center gap-2" : "flex flex-col gap-3 sm:flex-row"}>
      <a href={PLAY_STORE_URL} target="_blank" rel="noreferrer" onClick={() => marcar("play")} className={`${base} bg-amber text-graphite hover:bg-amber-300`}>
        {compacto ? "Google Play" : "Baixar no Google Play"}
      </a>
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noreferrer"
        onClick={() => marcar("app_store")}
        className={`${base} bg-graphite-700 text-cream ring-1 ring-white/15 hover:bg-graphite-600`}
      >
        {compacto ? "App Store" : "Baixar na App Store"}
      </a>
    </div>
  );
}
