export class OfficeError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function office<T>(path: string, data?: object): Promise<T> {
  const response = await fetch("/api/escritorio/" + path, data === undefined ? undefined : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new OfficeError(response.status, result.erro ?? result.error ?? result.detail ?? "Não foi possível completar a operação.");
  return result as T;
}
