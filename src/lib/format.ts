export function brl(valor: number | null | undefined): string {
  if (valor == null || Number.isNaN(valor)) return "Sob consulta";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function m2(valor: number | null | undefined): string {
  if (valor == null) return "—";
  return `${valor.toLocaleString("pt-BR")} m²`;
}

export function m3h(valor: number | null | undefined): string {
  if (valor == null) return "—";
  return `${Math.round(valor).toLocaleString("pt-BR")} m³/h`;
}

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

export function formatarCnpj(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function linhaLabel(linha: string): string {
  const map: Record<string, string> = {
    home_office: "Home/Office",
    portatil: "Portátil",
    parede: "Parede",
    teto: "Teto",
    pro_parede: "PRO — Parede",
    exaustor: "Exaustor",
    peca: "Peça",
  };
  return map[linha] ?? linha;
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    aberto: "Aberto",
    enviado: "Enviado",
    aprovado: "Aprovado",
    recusado: "Recusado",
    expirado: "Expirado",
  };
  return map[status] ?? status;
}

export function proximoNumero(seq: number): string {
  const ano = new Date().getFullYear();
  return `ORC-${ano}-${String(seq).padStart(4, "0")}`;
}
