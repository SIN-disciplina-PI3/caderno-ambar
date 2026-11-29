import { cache } from "react";
import { session } from "./back4app-server";

export const contaAtiva = cache(async () => {
  try {
    const { user } = await session();
    return {
      nome: String(user.nome || user.email || user.username || "Minha conta"),
      email: String(user.email || user.username || ""),
      escritorio: String(user.empresa || "Meu escritório"),
    };
  } catch {
    return null;
  }
});
