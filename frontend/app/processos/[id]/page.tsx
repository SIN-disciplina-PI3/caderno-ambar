import FichaProcesso from "../../../features/processos/FichaProcesso";
import s from "../../../features/processos/processos.module.css";

export default async function ProcessoPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  return <main className={s.ficha}><FichaProcesso id={id}/></main>;
}
