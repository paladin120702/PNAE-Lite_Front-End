# PNAE Lite — Frontend

Interface web do **PNAE Lite** (Sistema Simplificado de Gestão de Merenda Escolar).
Permite selecionar um cardápio, informar a quantidade de alunos e registrar o consumo,
exibindo o resultado dos descontos ou o alerta de falta de estoque.


## O que este projeto demonstra

Projeto de portfólio com aplicações para **Desenvolvimento Fullstack** e **Suporte de Sistemas Júnior**:

- **Desenvolvimento:** React/TypeScript, formulário com validação, tipos alinhados aos DTOs e consumo de API REST com `fetch`.
- **Experiência de uso:** estados de carregamento, bloqueio de envio inválido e mensagens diferentes para falta de estoque e outros erros.
- **Investigação de integrações:** leitura do status/corpo da API e distinção entre erro de rede, validação e regra de negócio.
- **Documentação técnica:** configuração da URL base e instruções para executar o frontend junto ao backend.

Evidências: [`App.tsx`](src/App.tsx), [`client.ts`](src/api/client.ts), [`types.ts`](src/api/types.ts) e [`Dockerfile`](Dockerfile).

## Diagnóstico no ambiente local

| Sintoma | Conferência sugerida |
|---|---|
| Lista de cardápios não carrega | Conferir se o backend responde a `GET /cardapios` e se `VITE_API_BASE_URL` aponta para ele. |
| Erro de rede ou CORS | Conferir a origem do navegador, porta da API e configuração do backend. |
| Aviso de estoque insuficiente | Ler ingrediente, necessário e disponível no retorno `422`; não reenviar a mesma quantidade como correção técnica. |
| Formulário não permite envio | Conferir quantidade mínima e se já existe uma requisição em andamento. |
| Docker usa endereço antigo | A variável Vite é aplicada no build; conferir o argumento e reconstruir a imagem após a alteração. |

No painel de rede do navegador, registrar método, rota, status e mensagem retornada para reproduzir o problema. Para validar uma alteração, usar os scripts de lint/build e conferir manualmente os fluxos de sucesso e erro descritos acima.

## Stack

- **React 19** + **TypeScript**
- **Vite** (dev server + build)
- **fetch** nativo (sem dependências de HTTP)

## Estrutura

```
frontend/
├── src/
│   ├── api/
│   │   ├── types.ts          # Tipos espelhando os DTOs do backend
│   │   └── client.ts         # getCardapios(), registrarConsumo() + classe ApiError
│   ├── App.tsx               # Tela principal (dropdown, formulário, resultados)
│   ├── App.css               # Estilos do componente
│   └── index.css             # Base/tema (variáveis CSS)
├── nginx.conf                # Config do Nginx (servir SPA em produção/Docker)
├── Dockerfile                # Build Vite -> Nginx
└── .env                      # VITE_API_BASE_URL
```

## Funcionalidades

- **Dropdown de cardápios** carregado de `GET /cardapios`, mostrando os ingredientes
  por aluno do cardápio selecionado.
- **Campo numérico** de quantidade de alunos (mínimo 1), com botão desabilitado
  enquanto o formulário é inválido ou está enviando.
- **Resultado de sucesso**: tabela com o que foi descontado e o que restou de cada
  ingrediente.
- **Tratamento visual de erro**:
  - `422` (falta de estoque) → alerta de aviso com detalhes (ingrediente, necessário,
    disponível).
  - `400` / `404` / falha de rede → alerta de erro com a mensagem da API.

## Integração com a API

A URL base do backend é configurável via variável de ambiente do Vite:

```env
# .env
VITE_API_BASE_URL=http://localhost:8080
```

O cliente (`src/api/client.ts`) usa esse valor (com fallback para
`http://localhost:8080`) e converte respostas de erro do backend em uma instância de
`ApiError`, que expõe `status`, o corpo estruturado e o helper `isEstoqueInsuficiente`
(`status === 422`) para a UI reagir adequadamente.

> A comunicação é 100% via **JSON/REST** — o frontend é totalmente desacoplado do backend.

## Como rodar

### Pré-requisito

O backend precisa estar no ar (veja `../backend/README.md`):

```bash
cd ../backend && mvn spring-boot:run
```

### Local (Vite)

```bash
cd frontend
npm install
npm run dev          # UI em http://localhost:5173
```

### Build de produção

```bash
npm run build        # gera os estáticos em dist/ (faz typecheck do TS antes)
npm run preview      # serve o build localmente para conferência
```

### Docker

```bash
# apenas o frontend (Nginx servindo o build)
docker build -t pnae-frontend .
docker run -p 5173:80 pnae-frontend
```

> O `docker-compose.yml` que sobe **frontend + backend juntos** vive no repositório do
> **backend** (e referencia este repo como pasta irmã `../frontend`). Para subir o stack
> completo, clone os dois repositórios lado a lado e rode `docker compose up --build` a
> partir da pasta do backend — veja o `README.md` do backend.

No Docker, a `VITE_API_BASE_URL` é injetada como `ARG` em tempo de build (o compose define
`http://localhost:8080`, acessado pelo navegador no host). O frontend é publicado em
`http://localhost:5173`, origem já liberada no CORS do backend.

## Scripts

| Script | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (HMR) |
| `npm run build` | Typecheck (`tsc -b`) + build de produção (`vite build`) |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | ESLint |
