import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError, getCardapios, registrarConsumo } from './api/client';
import type { Cardapio, ConsumoResponse } from './api/types';
import './App.css';

// Escola fixa para esta versao "lite" (corresponde a escola criada pelo DataSeeder).
const ESCOLA_ID = 1;

function App() {
  const [cardapios, setCardapios] = useState<Cardapio[]>([]);
  const [carregandoCardapios, setCarregandoCardapios] = useState(true);
  const [cardapioId, setCardapioId] = useState<number | ''>('');
  const [alunos, setAlunos] = useState<number | ''>('');

  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<ConsumoResponse | null>(null);
  const [erro, setErro] = useState<ApiError | string | null>(null);

  useEffect(() => {
    let ativo = true;
    getCardapios()
      .then((dados) => {
        if (ativo) setCardapios(dados);
      })
      .catch((e) => {
        if (ativo) setErro(e instanceof ApiError ? e : 'Falha ao carregar os cardapios.');
      })
      .finally(() => {
        if (ativo) setCarregandoCardapios(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const cardapioSelecionado = useMemo(
    () => cardapios.find((c) => c.id === cardapioId),
    [cardapios, cardapioId],
  );

  const formValido = cardapioId !== '' && alunos !== '' && Number(alunos) >= 1;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formValido) return;

    setEnviando(true);
    setResultado(null);
    setErro(null);
    try {
      const resposta = await registrarConsumo({
        escolaId: ESCOLA_ID,
        cardapioId: Number(cardapioId),
        quantidadeAlunos: Number(alunos),
      });
      setResultado(resposta);
    } catch (e) {
      setErro(e instanceof ApiError ? e : 'Erro inesperado ao registrar o consumo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>🍽️ PNAE Lite</h1>
        <p>Registro de consumo da merenda escolar</p>
      </header>

      <main className="card">
        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Cardápio</span>
            <select
              value={cardapioId}
              onChange={(e) => {
                setCardapioId(e.target.value === '' ? '' : Number(e.target.value));
                setResultado(null);
                setErro(null);
              }}
              disabled={carregandoCardapios}
            >
              <option value="">
                {carregandoCardapios ? 'Carregando...' : 'Selecione um cardápio'}
              </option>
              {cardapios.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </label>

          {cardapioSelecionado && (
            <div className="ingredientes">
              <span className="ingredientes-titulo">Ingredientes por aluno:</span>
              <ul>
                {cardapioSelecionado.itens.map((item) => (
                  <li key={item.ingredienteId}>
                    {item.ingrediente}: {item.quantidadePorAluno} {item.unidadeMedida}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <label className="field">
            <span>Quantidade de alunos</span>
            <input
              type="number"
              min={1}
              value={alunos}
              placeholder="ex.: 50"
              onChange={(e) => {
                setAlunos(e.target.value === '' ? '' : Number(e.target.value));
                setResultado(null);
                setErro(null);
              }}
            />
          </label>

          <button type="submit" disabled={!formValido || enviando}>
            {enviando ? 'Registrando...' : 'Registrar consumo'}
          </button>
        </form>

        {erro && (
          <div className="alerta alerta-erro" role="alert">
            <strong>
              {erro instanceof ApiError && erro.isEstoqueInsuficiente
                ? '⚠️ Estoque insuficiente'
                : '❌ Não foi possível registrar'}
            </strong>
            <p>{erro instanceof ApiError ? erro.message : erro}</p>
            {erro instanceof ApiError && erro.body?.details && (
              <DetalhesErro details={erro.body.details} />
            )}
          </div>
        )}

        {resultado && (
          <div className="alerta alerta-sucesso" role="status">
            <strong>✅ {resultado.mensagem}</strong>
            <p>
              {resultado.cardapio} — {resultado.quantidadeAlunos} aluno(s)
            </p>
            <table className="tabela">
              <thead>
                <tr>
                  <th>Ingrediente</th>
                  <th>Descontado</th>
                  <th>Restante</th>
                </tr>
              </thead>
              <tbody>
                {resultado.descontos.map((d) => (
                  <tr key={d.ingrediente}>
                    <td>{d.ingrediente}</td>
                    <td>
                      {d.quantidadeDescontada} {d.unidadeMedida}
                    </td>
                    <td>
                      {d.quantidadeRestante} {d.unidadeMedida}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

/** Renderiza os detalhes estruturados de um erro de estoque insuficiente (422). */
function DetalhesErro({ details }: { details: Record<string, unknown> }) {
  const { ingrediente, necessario, disponivel, unidadeMedida } = details as {
    ingrediente?: string;
    necessario?: number;
    disponivel?: number;
    unidadeMedida?: string;
  };

  if (ingrediente === undefined) return null;

  return (
    <ul className="detalhes">
      <li>Ingrediente: {ingrediente}</li>
      <li>
        Necessário: {necessario} {unidadeMedida}
      </li>
      <li>
        Disponível: {disponivel} {unidadeMedida}
      </li>
    </ul>
  );
}

export default App;
