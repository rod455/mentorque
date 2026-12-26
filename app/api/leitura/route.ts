import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { separaImagem } from "@/lib/foto/imagemRecebida";
import { LIMITE_DE_LEITURAS_POR_MES, normalizarLeitura, podeLer, promptDaLeitura } from "@/lib/foto/leitura";
import { extrairJson, mesDe } from "@/lib/orcamento/analise";

export const runtime = "nodejs";
export const maxDuration = 60;

// O registro por foto (26/12/2026): cupom, bomba, nota da oficina ou painel.
// O molde e a poda moram em lib/foto/leitura.ts; aqui é a borda pública.
//
// SEM TABELA, SEM LEITURA. A contagem sai de `leituras_de_foto`
// (supabase/leituras_de_foto.sql). Se ela não existir ou não responder, a rota
// devolve 503 ANTES de chamar o modelo: chamada paga sem contador é conta sem
// teto. É também o interruptor: enquanto o dono não aplicar o SQL, nada gasta.
//
// A RESERVA VEM ANTES DA CHAMADA, e não depois como no orçamento: dez pedidos
// ao mesmo tempo contariam zero os dez. Leitura que falha continua contando,
// porque a chamada foi paga.
//
// O QUE SAI DAQUI PARA A IA: a foto e o pedido. Nem carro, nem conta, nem
// aparelho. O QUE FICA NO BANCO: que houve uma leitura, de que tipo, e quantos
// tokens custou. Nem foto, nem valor, nem oficina, nem km.

const MODELO = process.env.BIELA_MODEL ?? "claude-sonnet-5";

type Body = { imagem?: string; anonId?: string; hoje?: string; plataforma?: string; versao?: string };

const curto = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);

export async function POST(req: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "sem_modelo" }, { status: 503 });

  let b: Body = {};
  try { b = (await req.json()) as Body; } catch { /* abaixo */ }
  const imagem = separaImagem(b?.imagem);
  if (!imagem) return NextResponse.json({ error: "imagem_invalida" }, { status: 400 });

  const bearer = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  let userId: string | null = null;
  if (bearer) {
    const { data } = await admin.auth.getUser(bearer).catch(() => ({ data: { user: null } }));
    userId = data?.user?.id ?? null;
  }
  const anonId = typeof b.anonId === "string" && b.anonId.trim() ? b.anonId.trim().slice(0, 64) : null;
  if (!userId && !anonId) return NextResponse.json({ error: "sem_identidade" }, { status: 400 });

  const mes = mesDe();
  const comecoDoDia = `${new Date().toISOString().slice(0, 10)}T00:00:00Z`;
  const contar = () => admin.from("leituras_de_foto").select("id", { count: "exact", head: true });
  const [daPessoa, daCasa] = await Promise.all([
    userId ? contar().eq("mes", mes).eq("user_id", userId) : contar().eq("mes", mes).eq("anon_id", anonId!),
    contar().gte("criado_em", comecoDoDia),
  ]);
  if (daPessoa.error || daCasa.error || daPessoa.count == null || daCasa.count == null) {
    console.error("[leitura] sem contador, não chamo o modelo", { motivo: daPessoa.error?.message ?? daCasa.error?.message ?? "count nulo" });
    return NextResponse.json({ error: "sem_contador" }, { status: 503 });
  }
  const veredito = podeLer(daPessoa.count, daCasa.count);
  if (veredito !== "ok") {
    if (veredito === "teto") console.error("[leitura] teto do dia atingido na casa inteira", { hoje: daCasa.count });
    return NextResponse.json({ error: veredito, limite: LIMITE_DE_LEITURAS_POR_MES }, { status: veredito === "limite" ? 429 : 503 });
  }

  const reserva = await admin
    .from("leituras_de_foto")
    .insert({ mes, user_id: userId, anon_id: userId ? null : anonId, plataforma: curto(b.plataforma, 16), versao: curto(b.versao, 16) })
    .select("id")
    .single();
  if (reserva.error || !reserva.data) {
    console.error("[leitura] não reservei, não chamo o modelo", { motivo: reserva.error?.message });
    return NextResponse.json({ error: "sem_contador" }, { status: 503 });
  }

  // "Hoje" é o do aparelho, porque o servidor vira o dia três horas antes do
  // Brasil. Aceito no máximo um dia à frente do servidor: é só fuso.
  const amanha = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const hoje = typeof b.hoje === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.hoje) && b.hoje <= amanha ? b.hoje : new Date().toISOString().slice(0, 10);

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: MODELO,
        max_tokens: 1500,
        // Copiar número de papel não pede raciocínio, e raciocínio é cobrado
        // como saída. Só no modelo que sabidamente aceita o parâmetro: noutro,
        // ele pode virar erro 400, e o modelo é escolhido por variável.
        ...(MODELO === "claude-sonnet-5" ? { thinking: { type: "disabled" } } : {}),
        system: promptDaLeitura(),
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: imagem.tipo, data: imagem.dados } },
            { type: "text", text: "Leia esta foto e devolva o JSON." },
          ],
        }],
      }),
    });
    if (!res.ok) {
      const detalhe = await res.text().catch(() => "");
      throw new Error(`anthropic_${res.status}: ${detalhe.slice(0, 500)}`);
    }
    const data = await res.json();
    const textoDoModelo = Array.isArray(data.content)
      ? data.content.filter((x: { type: string }) => x.type === "text").map((x: { text: string }) => x.text).join("\n")
      : "";
    const leitura = normalizarLeitura(extrairJson(textoDoModelo), hoje);

    // O custo de verdade, por leitura: é o que troca a estimativa por medida.
    const { error } = await admin
      .from("leituras_de_foto")
      .update({ tipo: leitura?.tipo ?? "falhou", tem_km: leitura?.km != null, tokens_entrada: data.usage?.input_tokens ?? null, tokens_saida: data.usage?.output_tokens ?? null })
      .eq("id", reserva.data.id);
    if (error) console.error("[leitura] não gravei o custo", { motivo: error.message });

    if (!leitura) throw new Error(`resposta_sem_json (${data.stop_reason ?? "?"})`);
    return NextResponse.json({ ok: true, leitura });
  } catch (err) {
    console.warn("[leitura] falhou:", err);
    return NextResponse.json({ error: "falhou" }, { status: 502 });
  }
}
