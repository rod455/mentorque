import { textoCompletoParaIA } from "@/lib/site/llms";

// Estático: o texto só muda quando o código muda. Ver lib/site/llms.ts.
export const dynamic = "force-static";

export function GET() {
  return new Response(textoCompletoParaIA(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
