import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { brl, m2, m3h } from "./format";
import type { EmpresaConfig, Orcamento } from "./qualification/types";

function linha(texto: string, max = 95): string[] {
  if (texto.length <= max) return [texto];
  const palavras = texto.split(" ");
  const linhas: string[] = [];
  let atual = "";
  for (const p of palavras) {
    if ((atual + " " + p).trim().length > max) {
      linhas.push(atual.trim());
      atual = p;
    } else {
      atual = `${atual} ${p}`.trim();
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

export async function gerarPdfOrcamento(
  orcamento: Orcamento,
  empresa: EmpresaConfig,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const azul = rgb(0.05, 0.22, 0.36);
  const ciano = rgb(0.12, 0.62, 0.68);
  const cinza = rgb(0.35, 0.4, 0.45);
  let y = 800;

  const write = (text: string, x: number, size = 10, b = false, color = azul) => {
    page.drawText(text, { x, y, size, font: b ? bold : font, color });
  };

  page.drawRectangle({ x: 0, y: 790, width: 595.28, height: 52, color: azul });
  page.drawText(empresa.nomeFantasia, {
    x: 40,
    y: 818,
    size: 16,
    font: bold,
    color: rgb(1, 1, 1),
  });
  page.drawText(`Representante: ${empresa.representante}`, {
    x: 40,
    y: 800,
    size: 10,
    font,
    color: rgb(0.75, 0.9, 0.92),
  });
  page.drawText(orcamento.numero, {
    x: 420,
    y: 818,
    size: 12,
    font: bold,
    color: ciano,
  });

  y = 760;
  write("ORÇAMENTO TÉCNICO", 40, 14, true);
  y -= 22;
  write(`Cliente: ${orcamento.cliente.nomeFantasia || orcamento.cliente.razaoSocial}`, 40, 10, true);
  y -= 14;
  write(`CNPJ: ${orcamento.cliente.cnpj}   Responsável: ${orcamento.cliente.responsavel}`, 40, 9, false, cinza);
  y -= 14;
  write(`Endereço: ${orcamento.cliente.endereco}`, 40, 9, false, cinza);
  y -= 14;
  write(`Área: ${m2(orcamento.contexto.areaM2)}   Pé-direito: ${orcamento.contexto.peDireitoM ?? "—"} m   Modalidade: ${orcamento.modalidade}`, 40, 9);

  y -= 24;
  write("Dimensionamento", 40, 12, true);
  y -= 16;
  if (orcamento.recomendacao.vazaoNecessariaM3h && orcamento.recomendacao.faixaTrocas) {
    write(
      `Volume ${Math.round(orcamento.recomendacao.volumeM3 || 0)} m³ × ${orcamento.recomendacao.faixaTrocas.usada} trocas/h = ${m3h(orcamento.recomendacao.vazaoNecessariaM3h)}`,
      40,
      9,
    );
    y -= 13;
    write(orcamento.recomendacao.faixaTrocas.motivo, 40, 8, false, cinza);
    y -= 16;
  }

  write("Indicação", 40, 12, true);
  y -= 16;
  for (const item of orcamento.itens) {
    write(`${item.quantidade} × ${item.nome}`, 40, 10, true);
    y -= 13;
    write(`Unitário: ${brl(item.precoUnitario)}`, 50, 9, false, cinza);
    y -= 16;
  }

  y -= 4;
  write(`Total: ${brl(orcamento.valorTotal)}`, 40, 13, true, ciano);
  y -= 22;

  if (orcamento.recomendacao.alertas.length) {
    write("Observações técnicas", 40, 12, true);
    y -= 14;
    for (const alerta of orcamento.recomendacao.alertas) {
      for (const l of linha(`• ${alerta.mensagem}`, 90)) {
        write(l, 40, 8, false, cinza);
        y -= 11;
      }
      y -= 4;
    }
  }

  y -= 10;
  write(
    "Validade: 15 dias. Preços de aluguel pendentes de tabela oficial. Exaustores fora da indicação automática.",
    40,
    8,
    false,
    cinza,
  );
  page.drawRectangle({ x: 0, y: 0, width: 595.28, height: 28, color: azul });
  page.drawText(empresa.email || "", {
    x: 40,
    y: 10,
    size: 8,
    font,
    color: rgb(1, 1, 1),
  });

  return doc.save();
}
