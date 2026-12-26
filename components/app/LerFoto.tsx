"use client";

import { useRef, useState } from "react";
import { anonId } from "@/lib/app/anon";
import { apiPost } from "@/lib/app/apiBase";
import { APP_VERSION } from "@/lib/app/content";
import { resizeImage } from "@/lib/app/image";
import { isNativeApp, nativePlatform } from "@/lib/app/wrapper";
import { LIMITE_DE_LEITURAS_POR_MES, leuAlgo, type KmDoFormulario, type LeituraDaFoto } from "@/lib/foto/leitura";
import { getBrowserSupabase } from "@/lib/supabaseBrowser";
import { Button } from "@/components/ui/Button";
import { useContent } from "./ui";

// O registro por foto, nas telas de abastecimento e de serviço (26/12/2026).
//
// Este arquivo só pega a foto, manda ler e devolve o que veio. Quem decide o
// que fazer com cada campo é a tela, e quem salva é a pessoa: aqui não existe
// caminho que grave nada.

/**
 * Câmera e galeria, em DOIS botões. No Android a ponte do Capacitor só sabe
 * abrir um dos dois: com `capture`, abre SÓ a câmera
 * (BridgeWebChromeClient.onShowFileChooser), e muita nota chega por mensagem.
 * O perfil já tinha resolvido isto; a tela do orçamento, não.
 */
export function BotoesDeFoto({ camera, galeria, onFile, disabled, principal = true }: {
  camera: string;
  galeria: string;
  onFile: (f?: File) => void;
  disabled?: boolean;
  principal?: boolean;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galeriaRef = useRef<HTMLInputElement>(null);
  // Zerar o valor permite escolher a MESMA foto de novo depois de uma falha.
  const escolheu = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    onFile(f);
  };
  return (
    <div className="flex gap-2">
      <Button type="button" variant={principal ? "primary" : "secondary"} className="flex-1" disabled={disabled} onClick={() => cameraRef.current?.click()} data-foto="camera">{camera}</Button>
      <Button type="button" variant="secondary" className="flex-1" disabled={disabled} onClick={() => galeriaRef.current?.click()} data-foto="galeria">{galeria}</Button>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={escolheu} data-arquivo="camera" />
      <input ref={galeriaRef} type="file" accept="image/*" className="hidden" onChange={escolheu} data-arquivo="galeria" />
    </div>
  );
}

type Estado = "parado" | "lendo" | "leu" | "nada" | "falhou" | "limite" | "outroTipo";

const hojeLocal = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export function LerFoto({ para, onLido, onOutroTipo, jaLida }: {
  para: "abastecimento" | "servico";
  onLido: (l: LeituraDaFoto) => void;
  /** A foto era da outra tela: leva a leitura para lá, sem ler (e pagar) de novo. */
  onOutroTipo: (l: LeituraDaFoto) => void;
  jaLida?: LeituraDaFoto;
}) {
  const t = useContent().leitura;
  const [estado, setEstado] = useState<Estado>(jaLida ? "leu" : "parado");
  const [lida, setLida] = useState<LeituraDaFoto | null>(jaLida ?? null);

  const ler = async (file?: File) => {
    if (!file || estado === "lendo") return;
    setEstado("lendo");
    try {
      // 1600 px: letra de cupom some com a compressão da foto do carro. Passar
      // pelo canvas também tira da foto o local e o aparelho que ela carrega.
      const imagem = await resizeImage(file, 1600, 0.85);
      const sb = getBrowserSupabase();
      const token = sb ? (await sb.auth.getSession()).data.session?.access_token : undefined;
      const res = await apiPost(
        "/api/leitura",
        { imagem, anonId: anonId(), hoje: hojeLocal(), plataforma: isNativeApp() ? nativePlatform() ?? "nativo" : "web", versao: APP_VERSION },
        token ? { authorization: `Bearer ${token}` } : {},
      );
      if (res.status === 429) { setEstado("limite"); return; }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data.leitura) { setEstado("falhou"); return; }
      const l = data.leitura as LeituraDaFoto;
      if (!leuAlgo(l)) { setEstado("nada"); return; }
      setLida(l);
      if (l.tipo !== "painel" && l.tipo !== para) { setEstado("outroTipo"); return; }
      setEstado("leu");
      onLido(l);
    } catch {
      setEstado("falhou");
    }
  };

  const campos = lida
    ? ([
        lida.valor != null && t.campos.valor,
        lida.litros != null && t.campos.litros,
        lida.combustivel && t.campos.combustivel,
        lida.servicos.length > 0 && t.campos.servicos,
        lida.itens.length > 0 && t.campos.itens,
        lida.oficina && t.campos.oficina,
        lida.data && t.campos.data,
        lida.km != null && t.campos.km,
      ].filter(Boolean) as string[]).join(", ")
    : "";

  return (
    <div className="rounded-2xl bg-amber/10 p-4 ring-1 ring-amber/25" data-ler-foto={estado}>
      <p className="text-sm font-semibold text-cream">{t.titulo}</p>
      <p className="mt-0.5 text-xs text-cream/65">{estado === "leu" ? t.outra : para === "servico" ? t.subServico : t.subAbastecimento}</p>
      {estado !== "limite" && (
        <div className="mt-3">
          <BotoesDeFoto camera={t.camera} galeria={t.galeria} onFile={ler} disabled={estado === "lendo"} principal={estado !== "leu"} />
        </div>
      )}
      <div aria-live="polite">
        {estado === "lendo" && <p className="mt-3 text-xs text-cream/75">{t.lendo}</p>}
        {estado === "leu" && <p className="mt-3 text-xs text-teal/90">{t.li.replace("{campos}", campos)}</p>}
        {estado === "nada" && <p className="mt-3 text-xs text-amber/90">{t.nada}</p>}
        {estado === "falhou" && <p className="mt-3 text-xs text-red-300/90">{t.falhou}</p>}
        {estado === "limite" && <p className="mt-3 text-xs text-amber/90">{t.limite.replace("{n}", String(LIMITE_DE_LEITURAS_POR_MES))}</p>}
        {estado === "outroTipo" && lida && (
          <div className="mt-3">
            <p className="text-xs text-amber/90">{para === "servico" ? t.ehAbastecimento : t.ehServico}</p>
            <Button type="button" variant="secondary" className="mt-2 w-full" onClick={() => onOutroTipo(lida)}>{para === "servico" ? t.irAbastecimento : t.irServico}</Button>
          </div>
        )}
      </div>
      {estado !== "leu" && estado !== "limite" && <p className="mt-3 text-[11px] leading-snug text-cream/45">{t.privacidade}</p>}
    </div>
  );
}

/**
 * O "está certo?" embaixo do campo de km depois de uma foto. Sem o toque aqui
 * a tela não salva (`podeSalvarComKm`), e mexer no campo desfaz o toque.
 */
export function ConfirmarKm({ km, atual, info, confirmado, onConfirmar }: {
  km: string;
  atual: number | undefined;
  info: KmDoFormulario;
  confirmado: boolean;
  onConfirmar: () => void;
}) {
  const t = useContent().leitura;
  const br = (n: number) => n.toLocaleString("pt-BR");
  const n = parseInt(km, 10);
  if (confirmado) return <p className="mt-1.5 text-xs text-teal/90" data-km-confirmado>✓ {t.kmConfirmado}</p>;
  const mexido = Number.isFinite(n) && n !== info.km;
  const frase = info.origem === "foto" && info.km != null ? t.kmDaFoto.replace("{km}", br(info.km))
    : info.origem === "ultimo" && info.km != null ? t.kmUltimo.replace("{km}", br(info.km))
      : t.kmFalta;
  return (
    <div className="mt-2 rounded-xl bg-graphite-800 p-3 ring-1 ring-amber/40" data-confirmar-km>
      {!mexido && <p className="text-xs text-cream/85">{frase}</p>}
      {!mexido && info.aviso && atual != null && (
        <p className="mt-1 text-xs text-amber/90">{(info.aviso === "menor" ? t.kmMenor : t.kmSalto).replace("{atual}", br(atual))}</p>
      )}
      {Number.isFinite(n) && (
        <Button type="button" variant="secondary" className={mexido ? "w-full" : "mt-2 w-full"} onClick={onConfirmar}>{t.kmConfirmar.replace("{km}", br(n))}</Button>
      )}
    </div>
  );
}
