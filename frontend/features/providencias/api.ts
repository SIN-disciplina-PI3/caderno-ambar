import type {
  Comentario,
  ProcessoOpcao,
  Providencia,
  ProvidenciaEntrada,
  StatusProvidencia,
} from './tipos';

// Variáveis públicas (.env.local). Nunca usar a master key no navegador.
const SERVER = process.env.NEXT_PUBLIC_BACK4APP_SERVER_URL ?? 'https://parseapi.back4app.com';
const APP_ID = process.env.NEXT_PUBLIC_BACK4APP_APP_ID ?? '';
const JS_KEY = process.env.NEXT_PUBLIC_BACK4APP_JS_KEY ?? '';

/**
 * Lê o token de sessão do usuário logado.
 * Funciona com o SDK do Parse (Parse.User.logIn guarda o usuário no localStorage).
 * Se o login do Luiz guardar o token em outra chave, ajuste aqui.
 */
function tokenDeSessao(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const direto = window.localStorage.getItem('caderno-ambar:sessionToken');
    if (direto) return direto;
    const salvo = window.localStorage.getItem(`Parse/${APP_ID}/currentUser`);
    if (salvo) return (JSON.parse(salvo) as { sessionToken?: string }).sessionToken ?? null;
  } catch {
    return null;
  }
  return null;
}

async function requisicao<T>(caminho: string, metodo = 'GET', corpo?: unknown): Promise<T> {
  const headers: Record<string, string> = {
    'X-Parse-Application-Id': APP_ID,
    'X-Parse-Javascript-Key': JS_KEY,
    'Content-Type': 'application/json',
  };
  const token = tokenDeSessao();
  if (token) headers['X-Parse-Session-Token'] = token;

  const resposta = await fetch(`${SERVER}${caminho}`, {
    method: metodo,
    headers,
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const mensagem = (dados as { error?: string }).error;
    throw new Error(mensagem ?? `Erro ${resposta.status} ao acessar o servidor`);
  }
  return dados as T;
}

const ponteiro = (className: string, objectId: string) => ({ __type: 'Pointer', className, objectId });
const consulta = (where: object) => encodeURIComponent(JSON.stringify(where));

async function meuId(): Promise<string> {
  const eu = await requisicao<{ objectId: string }>('/users/me');
  return eu.objectId;
}

/** ACL: só o dono lê e altera. Alinhar com a equipe se precisar compartilhar. */
const aclDoDono = (userId: string) => ({ [userId]: { read: true, write: true } });

function paraParse(e: ProvidenciaEntrada, edicao: boolean) {
  const dados: Record<string, unknown> = {
    titulo: e.titulo.trim(),
    descricao: e.descricao.trim(),
    status: e.status,
  };
  if (e.prazo) {
    dados.prazo = { __type: 'Date', iso: new Date(`${e.prazo}T12:00:00`).toISOString() };
  } else if (edicao) {
    dados.prazo = { __op: 'Delete' };
  }
  if (e.processoId) {
    dados.processo = ponteiro('Processo', e.processoId);
  } else if (edicao) {
    dados.processo = { __op: 'Delete' };
  }
  return dados;
}

// ----- Providências (CRUD)

export async function listarProvidencias(status?: StatusProvidencia): Promise<Providencia[]> {
  const where = status ? { status } : {};
  const r = await requisicao<{ results: Providencia[] }>(
    `/classes/Providencia?where=${consulta(where)}&order=prazo,-createdAt&include=processo`,
  );
  return r.results;
}

export async function criarProvidencia(e: ProvidenciaEntrada): Promise<void> {
  const id = await meuId();
  await requisicao('/classes/Providencia', 'POST', {
    ...paraParse(e, false),
    dono: ponteiro('_User', id),
    ACL: aclDoDono(id),
  });
}

export async function atualizarProvidencia(objectId: string, e: ProvidenciaEntrada): Promise<void> {
  await requisicao(`/classes/Providencia/${objectId}`, 'PUT', paraParse(e, true));
}

/** Exclusão real: apaga os comentários da providência e depois a providência. */
export async function excluirProvidencia(objectId: string): Promise<void> {
  const comentarios = await listarComentarios(objectId);
  for (const c of comentarios) {
    await excluirComentario(c.objectId);
  }
  await requisicao(`/classes/Providencia/${objectId}`, 'DELETE');
}

/** Processos para o campo de seleção (classe da Suellen; só leitura aqui). */
export async function listarProcessosOpcoes(): Promise<ProcessoOpcao[]> {
  const r = await requisicao<{ results: ProcessoOpcao[] }>(
    '/classes/Processo?order=-createdAt&limit=100',
  );
  return r.results;
}

// ----- Comentários

export async function listarComentarios(providenciaId: string): Promise<Comentario[]> {
  const where = { providencia: ponteiro('Providencia', providenciaId) };
  const r = await requisicao<{ results: Comentario[] }>(
    `/classes/Comentario?where=${consulta(where)}&order=-createdAt&include=autor`,
  );
  return r.results;
}

export async function criarComentario(providenciaId: string, texto: string): Promise<void> {
  const id = await meuId();
  await requisicao('/classes/Comentario', 'POST', {
    texto: texto.trim(),
    providencia: ponteiro('Providencia', providenciaId),
    autor: ponteiro('_User', id),
    ACL: aclDoDono(id),
  });
}

export async function excluirComentario(objectId: string): Promise<void> {
  await requisicao(`/classes/Comentario/${objectId}`, 'DELETE');
}
