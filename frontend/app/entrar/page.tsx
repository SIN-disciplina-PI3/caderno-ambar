import { redirect } from "next/navigation";
import { contaAtiva } from "../../lib/conta-ativa";
import FormularioEntrar from "./FormularioEntrar";

export default async function EntrarPage() {
  if (await contaAtiva()) redirect("/escritorio");
  return <FormularioEntrar />;
}
