// Tipos espelhando os DTOs do backend (PNAE Lite API).

export interface ItemCardapio {
  ingredienteId: number;
  ingrediente: string;
  unidadeMedida: string;
  quantidadePorAluno: number;
}

export interface Cardapio {
  id: number;
  nome: string;
  descricao: string;
  itens: ItemCardapio[];
}

export interface ConsumoRequest {
  escolaId: number;
  cardapioId: number;
  quantidadeAlunos: number;
}

export interface Desconto {
  ingrediente: string;
  unidadeMedida: string;
  quantidadeDescontada: number;
  quantidadeRestante: number;
}

export interface ConsumoResponse {
  mensagem: string;
  cardapio: string;
  quantidadeAlunos: number;
  descontos: Desconto[];
}

/** Corpo de erro padrao retornado pelo GlobalExceptionHandler do backend. */
export interface ApiErrorBody {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  details?: Record<string, unknown>;
}
