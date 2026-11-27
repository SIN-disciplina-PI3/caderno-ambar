"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { office } from "../lib/office";
const publicRoutes = ["/","/entrar","/cadastrar","/recuperar-senha","/redefinir-senha","/painel"];
export default function ProtectedArea({children}:{children:React.ReactNode}) {
  const path=usePathname();
  const isPublic=publicRoutes.includes(path);
  const user=useQuery({queryKey:["session"],queryFn:()=>office("conta"),enabled:!isPublic,retry:false,staleTime:0});
  if(isPublic) return <>{children}</>;
  if(user.isPending) return <main id="conteudo" className="office-page"><p role="status">Verificando seu acesso…</p></main>;
  if(user.error) return <main id="conteudo" className="office-page"><p className="eyebrow">ACESSO AO CADERNO</p><h1>Entre para continuar.</h1><p role="alert">{user.error.message}</p><Link className="primary" href="/entrar">Entrar</Link> <Link className="secondary" href="/cadastrar">Criar conta</Link></main>;
  return <>{children}</>;
}
