import { QuoteWizard } from "@/components/QuoteWizard";
import { lerStore } from "@/lib/store";

export default async function NovoOrcamentoPage() {
  const store = lerStore();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Novo orçamento</h1>
        <p className="text-sm text-[#5b6b78]">
          Motor técnico com perguntas condicionais — replica o raciocínio de um vendedor experiente.
        </p>
      </div>
      <QuoteWizard produtos={store.produtos} empresa={store.empresa} />
    </div>
  );
}
