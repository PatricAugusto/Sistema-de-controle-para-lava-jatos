# 🚗 Lava Jato App

Sistema de controle e gestão para lava jatos de carros e motos — controle de entrada/saída de veículos, atendimentos, itens de serviço, despesas e dashboard de faturamento.

---

## 📋 Índice

- [Visão geral](#visão-geral)
- [Regras de negócio](#regras-de-negócio)
- [Stack tecnológica](#stack-tecnológica)
- [Arquitetura](#arquitetura)
- [Modelo de dados](#modelo-de-dados)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como rodar o projeto](#como-rodar-o-projeto)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Endpoints da API](#endpoints-da-api)
- [Notas de versão e breaking changes](#notas-de-versão-e-breaking-changes)
- [Fluxo de versionamento (Git)](#fluxo-de-versionamento-git)
- [Roadmap](#roadmap)

---

## Visão geral

O **Lava Jato App** digitaliza o controle operacional de um lava jato de pequeno/médio porte, permitindo:

- Registrar a **entrada e saída** de veículos (carros e motos)
- Vincular cada atendimento a um **cliente** e seu **veículo**
- Adicionar **itens de serviço** utilizados (lavagem, cera, aspiração, polimento etc.), cada um com seu valor
- Calcular automaticamente o **valor total pago** por atendimento a partir dos itens utilizados
- Registrar **despesas** do negócio (produtos, manutenção, energia/água, funcionários)
- Visualizar um **dashboard** com faturamento x despesas para acompanhamento financeiro

---

## Regras de negócio

1. Todo atendimento está vinculado a um **veículo**, que por sua vez está vinculado a um **cliente**.
2. Um veículo pode ser do tipo `CARRO` ou `MOTO`.
3. Um atendimento nasce com status `EM_ANDAMENTO` no momento da **entrada** (`horaEntrada` preenchida automaticamente).
4. Durante o atendimento, podem ser adicionados **N itens de serviço** (ex: lavagem simples + cera + aspiração).
5. O **valor cobrado por item** é congelado no momento em que é adicionado ao atendimento (`valorCobrado`), mesmo que o preço do item de serviço mude depois — isso preserva o histórico financeiro.
6. Ao **finalizar** o atendimento:
   - `horaSaida` é preenchida com o horário atual;
   - `valorTotal` é calculado no **backend**, somando todos os `valorCobrado` dos itens (nunca confia em valor vindo do front-end);
   - status muda para `FINALIZADO`.
7. Um atendimento também pode ser `CANCELADO`, preenchendo `horaSaida` sem calcular valor.
8. Despesas são registradas de forma independente dos atendimentos, categorizadas (`PRODUTO`, `MANUTENCAO_EQUIPAMENTO`, `ENERGIA_AGUA`, `FUNCIONARIO`, `OUTROS`) para alimentar o dashboard financeiro.
9. O dashboard cruza **faturamento** (soma de `valorTotal` dos atendimentos `FINALIZADO`) com **despesas** do mesmo período, permitindo acompanhar o resultado líquido do negócio.

---

## Stack tecnológica

### Backend
| Tecnologia | Função |
|---|---|
| Node.js + TypeScript | Runtime e tipagem estática |
| Express | Framework HTTP / rotas |
| Prisma ORM (v7) | Acesso ao banco de dados |
| PostgreSQL | Banco de dados relacional |
| `@prisma/adapter-pg` | Driver adapter obrigatório do Prisma 7 para PostgreSQL |
| Zod | Validação de payloads de entrada |
| tsx | Execução/hot-reload do TypeScript em desenvolvimento |

### Frontend
| Tecnologia | Função |
|---|---|
| Next.js | Framework React |
| TypeScript | Tipagem estática |
| styled-components | Estilização (CSS-in-JS) |
| React Icons | Ícones |
| Recharts | Gráficos do dashboard |
| React Hook Form + Zod | Formulários e validação |

---

## Arquitetura

O backend segue arquitetura em camadas, isolando responsabilidades:

```
Requisição HTTP
      │
      ▼
   routes/         → define os endpoints e aplica middlewares (ex: validação)
      │
      ▼
 controllers/      → recebe req/res, extrai dados, chama o service
      │
      ▼
  services/         → regra de negócio (cálculo de valores, validações de fluxo)
      │
      ▼
repositories/       → única camada que fala diretamente com o Prisma/banco
      │
      ▼
  PostgreSQL
```

**Por quê:** manter o acesso ao banco isolado nos repositories facilita trocar de ORM no futuro e facilita testes unitários dos services sem precisar de banco real.

---

## Modelo de dados

```
Cliente 1 ──── N Veiculo 1 ──── N Atendimento 1 ──── N AtendimentoItem N ──── 1 ItemServico

Despesa (entidade independente, usada apenas para o dashboard financeiro)
```

### Entidades

**Cliente**
- `id`, `nome`, `telefone?`, `createdAt`

**Veiculo**
- `id`, `placa`, `tipo` (`CARRO` | `MOTO`), `modelo?`, `clienteId`, `createdAt`

**Atendimento**
- `id`, `veiculoId`, `horaEntrada`, `horaSaida?`, `status` (`EM_ANDAMENTO` | `FINALIZADO` | `CANCELADO`), `valorTotal`, `createdAt`

**ItemServico**
- `id`, `nome`, `categoria` (`LAVAGEM` | `CERA` | `ASPIRACAO` | `POLIMENTO` | `OUTROS`), `valorUnitario`, `ativo`

**AtendimentoItem** (tabela de associação com dado próprio)
- `id`, `atendimentoId`, `itemServicoId`, `quantidade`, `valorCobrado`

**Despesa**
- `id`, `descricao`, `valor`, `categoria` (`PRODUTO` | `MANUTENCAO_EQUIPAMENTO` | `ENERGIA_AGUA` | `FUNCIONARIO` | `OUTROS`), `data`, `createdAt`

> Todos os campos monetários usam `Decimal` (não `Float`), evitando erros de arredondamento em cálculos financeiros.

### Itens de serviço (seed inicial)

| Item | Categoria | Valor |
|---|---|---|
| Lavagem Simples - Carro | LAVAGEM | R$ 35,00 |
| Lavagem Simples - Moto | LAVAGEM | R$ 20,00 |
| Lavagem Completa - Carro | LAVAGEM | R$ 60,00 |
| Cera Automotiva | CERA | R$ 25,00 |
| Aspiração Interna | ASPIRACAO | R$ 15,00 |
| Polimento Farol | POLIMENTO | R$ 40,00 |
| Higienização de Estofados | OUTROS | R$ 80,00 |

---

## Estrutura do repositório

```
lava-jato-app/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   ├── prisma.config.ts
│   ├── src/
│   │   ├── config/          # cliente Prisma centralizado
│   │   ├── generated/       # client do Prisma gerado (não versionado)
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── schemas/         # validações Zod
│   │   ├── middlewares/
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/                # Next.js + TS + styled-components
├── .gitignore
└── README.md
```

---

## Como rodar o projeto

### Pré-requisitos
- Node.js 20.19+ (exigência do Prisma 7)
- PostgreSQL 16+ (local ou via Docker)
- npm

### 1. Clonar o repositório
```bash
git clone <url-do-repositorio>
cd lava-jato-app
```

### 2. Subir o PostgreSQL (opcional, via Docker)
```bash
docker run --name lava-jato-db \
  -e POSTGRES_USER=usuario \
  -e POSTGRES_PASSWORD=senha \
  -e POSTGRES_DB=lava_jato_db \
  -p 5432:5432 -d postgres:16
```

### 3. Configurar e rodar o backend
```bash
cd backend
npm install
cp .env.example .env   # preencha DATABASE_URL e PORT
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```
API disponível em `http://localhost:3333`. Teste com `GET /health`.

### 4. Configurar e rodar o frontend
```bash
cd frontend
npm install
npm run dev
```
Aplicação disponível em `http://localhost:3000`.

---

## Variáveis de ambiente

`backend/.env`
```env
PORT=3333
DATABASE_URL="postgresql://usuario:senha@localhost:5432/lava_jato_db?schema=public"
```

> No Prisma 7, o `DATABASE_URL` é lido tanto pelo `prisma.config.ts` (usado pelo CLI — migrations, generate, studio) quanto pelo driver adapter (`@prisma/adapter-pg`) instanciado em tempo de execução na aplicação.

---

## Endpoints da API

Prefixo base: `/api`

### Clientes
| Método | Rota | Descrição |
|---|---|---|
| POST | `/clientes` | Cria cliente |
| GET | `/clientes` | Lista clientes (com veículos) |
| GET | `/clientes/:id` | Busca cliente por id |
| PUT | `/clientes/:id` | Atualiza cliente |
| DELETE | `/clientes/:id` | Remove cliente |

### Veículos
| Método | Rota | Descrição |
|---|---|---|
| POST | `/veiculos` | Cria veículo (`placa`, `tipo`, `clienteId`, `modelo?`) |
| GET | `/veiculos` | Lista veículos (com cliente) |
| GET | `/veiculos/:id` | Busca veículo por id |
| PUT | `/veiculos/:id` | Atualiza veículo |
| DELETE | `/veiculos/:id` | Remove veículo |

### Atendimentos
| Método | Rota | Descrição |
|---|---|---|
| POST | `/atendimentos` | Dá entrada (`veiculoId`) — status `EM_ANDAMENTO` |
| GET | `/atendimentos?status=` | Lista atendimentos, filtro opcional por status |
| GET | `/atendimentos/:id` | Busca atendimento (com itens) |
| POST | `/atendimentos/:id/itens` | Adiciona item ao atendimento (`itemServicoId`, `quantidade`) |
| PATCH | `/atendimentos/:id/finalizar` | Finaliza, calcula `valorTotal` e preenche `horaSaida` |
| PATCH | `/atendimentos/:id/cancelar` | Cancela o atendimento |

### Fluxo típico de uso
```
1. POST /clientes                          → cria cliente
2. POST /veiculos                          → cria veículo vinculado ao cliente
3. POST /atendimentos                      → dá entrada do veículo (status EM_ANDAMENTO)
4. POST /atendimentos/:id/itens (N vezes)  → adiciona os serviços utilizados
5. PATCH /atendimentos/:id/finalizar       → calcula valorTotal e registra horaSaida
```

---

## Notas de versão e breaking changes

Durante o desenvolvimento, duas mudanças recentes do ecossistema exigiram ajustes no projeto — documentadas aqui para referência futura:

### TypeScript 7
- A API programática usada pelo `ts-node`/`ts-node-dev` não é mais compatível com o TS 7 (só volta a ser suportada na 7.1). **Solução adotada:** substituição do `ts-node-dev` por `tsx` (baseado em esbuild).
- `tsc --init` no TS7 passou a gerar `verbatimModuleSyntax: true` e resolução de módulo mais rígida (`node10`/`classic` removidos). **Solução adotada:** `moduleResolution: "Bundler"` + `verbatimModuleSyntax: false` no `tsconfig.json`, e `"type": "module"` no `package.json`.

### Prisma 7
- Removeu o engine em Rust: agora é **obrigatório** um *driver adapter* (`@prisma/adapter-pg` para PostgreSQL) passado explicitamente ao `PrismaClient`.
- O client gerado não fica mais em `node_modules/@prisma/client` — é gerado em `src/generated/prisma` (pasta ignorada no git, precisa rodar `npx prisma generate` após clonar o projeto ou reinstalar dependências).
- O provider do generator mudou de `prisma-client-js` para `prisma-client`.
- A leitura de configuração do CLI (schema, migrations, datasource) migrou para `prisma.config.ts`.

> **Sempre que clonar o repositório ou rodar `npm install`, execute `npx prisma generate` antes de `npm run dev`.**

---

## Fluxo de versionamento (Git)

O projeto segue commits semânticos (Conventional Commits), um commit por etapa concluída:

```
feat: implementa CRUD de clientes, veiculos e fluxo de atendimento
fix: adapta projeto ao Prisma 7 e ao TypeScript 7
chore: estrutura inicial do monorepo
```

Prefixos utilizados: `feat` (nova funcionalidade), `fix` (correção), `chore` (configuração/infra), `docs` (documentação), `refactor` (refatoração sem mudança de comportamento).

---

## Roadmap

- [x] Estrutura do repositório e versionamento
- [x] Setup do backend (Node + Express + TypeScript)
- [x] PostgreSQL + Prisma + schema inicial
- [x] CRUD de clientes, veículos e atendimentos (entrada/saída/itens/finalização)
- [ ] CRUD de itens de serviço + despesas
- [ ] Endpoints de dashboard (faturamento x despesas, ticket médio)
- [ ] Setup do frontend (Next + TS + styled-components)
- [ ] Telas de cadastro
- [ ] Dashboard visual
- [ ] Ajustes finais e testes end-to-end
