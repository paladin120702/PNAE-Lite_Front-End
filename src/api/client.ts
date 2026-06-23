import type {
  ApiErrorBody,
  Cardapio,
  ConsumoRequest,
  ConsumoResponse,
} from './types';

const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080';

/**
 * Erro de API com o status HTTP e o corpo estruturado do backend.
 * Permite ao componente reagir de forma diferente para 422 (falta de estoque),
 * 400 (validacao), 404 (nao encontrado), etc.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly body?: ApiErrorBody;

  constructor(message: string, status: number, body?: ApiErrorBody) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }

  /** True quando o backend recusou por falta de estoque (Regra Critica -> 422). */
  get isEstoqueInsuficiente(): boolean {
    return this.status === 422;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let body: ApiErrorBody | undefined;
  try {
    body = (await response.json()) as ApiErrorBody;
  } catch {
    body = undefined;
  }
  const message = body?.message ?? `Erro ${response.status} ao chamar a API.`;
  return new ApiError(message, response.status, body);
}

export async function getCardapios(): Promise<Cardapio[]> {
  const response = await fetch(`${BASE_URL}/cardapios`);
  if (!response.ok) {
    throw await parseError(response);
  }
  return (await response.json()) as Cardapio[];
}

export async function registrarConsumo(
  request: ConsumoRequest,
): Promise<ConsumoResponse> {
  const response = await fetch(`${BASE_URL}/consumo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    throw await parseError(response);
  }
  return (await response.json()) as ConsumoResponse;
}
