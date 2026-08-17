import { NextResponse } from "next/server";
import { getSessao } from "@/lib/auth";
import { gerarPdfOrcamento } from "@/lib/pdf";
import { lerStore } from "@/lib/store";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const sessao = await getSessao();
  if (!sessao) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });

  const { id } = await ctx.params;
  const store = lerStore();
  const orcamento = store.orcamentos.find((o) => o.id === id);
  if (!orcamento) return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });

  const bytes = await gerarPdfOrcamento(orcamento, store.empresa);
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${orcamento.numero}.pdf"`,
    },
  });
}
