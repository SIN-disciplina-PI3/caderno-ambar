import { redirect } from "next/navigation";
import { contaAtiva } from "../../lib/conta-ativa";

export default async function EscritorioLayout({ children }: { children: React.ReactNode }) {
  if (!(await contaAtiva())) redirect("/entrar");
  return children;
}
