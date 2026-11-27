export type Processo = {
    id: string;
    numero: string;
    titulo: string;
    status: string;
    descricao: string;
};

export type DadosProcesso = Omit<Processo, "id">;

let processos: Processo[] = [
    { id: "1", numero: "0001/2026", titulo: "Processo de exemplo 1", status: "Em andamento", descricao: "" },
    { id: "2", numero: "0002/2026", titulo: "Processo de exemplo 2", status: "Concluído", descricao: "" },
];

export async function listarProcessos(): Promise<Processo[]> {
    return [...processos];
}

export async function criarProcesso(dados: DadosProcesso): Promise<Processo> {
    const novo = { ...dados, id: String(Date.now()) };
    processos = [...processos, novo];
    return novo;
}

export async function editarProcesso(id: string, dados: DadosProcesso): Promise<Processo> {
    processos = processos.map((p) => (p.id === id ? { ...p, ...dados } : p));
    return processos.find((p) => p.id === id)!;
}

export async function excluirProcesso(id: string): Promise<void> {
    processos = processos.filter((p) => p.id !== id);
}