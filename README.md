# Vela

Site de missões diárias que se adapta ao tempo livre do dia, em vez de cobrar uma meta fixa que ignora os dias difíceis.

O nome vem da vela de barco: ela não precisa de força constante, só de estar bem posicionada para aproveitar o vento que já existe. No Vela, o "vento" é o tempo livre que a pessoa realmente tem.

Projeto Pessoal Full Stack da UC de Desenvolvimento de Sistemas (SENAI): interface web em HTML, CSS e JavaScript puro conectada a uma API Node.js/Express com banco MySQL, usando Prisma 6.

## Sumário

- [Problema que o projeto resolve](#problema-que-o-projeto-resolve)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Executando o projeto](#executando-o-projeto)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Modelagem do banco](#modelagem-do-banco)
- [Migrations](#migrations)
- [API: rotas](#api-rotas)
- [Validação e tratamento de erros](#validação-e-tratamento-de-erros)
- [Como testar a API](#como-testar-a-api)
- [Front-end](#front-end)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Segurança](#segurança)
- [Problemas comuns](#problemas-comuns)
- [Ficou para depois](#ficou-para-depois)
- [Autor](#autor)

## Problema que o projeto resolve

Apps de hábitos costumam cobrar a mesma meta todos os dias. Quando o dia está cheio, a pessoa falha, se sente culpada e abandona o app. O Vela parte do contrário: cada atividade é cadastrada com prioridade, duração normal, duração mínima e meta semanal, e o dia é montado em torno do que cabe na rotina.

Existem três tipos de atividade:

| Tipo | Exemplo | Comportamento |
|---|---|---|
| **Essencial** | Dormir, refeições | Bloqueia o horário na rotina. Não é meta. |
| **Fixo** | Trabalho, curso, aulas | Tem dias da semana e horário de início e fim que não mudam. |
| **Variável** (hábito) | Estudar, ler, treinar | Tem prioridade, duração normal e mínima, horário preferido e meta semanal (em vezes ou em minutos). |

Cada atividade pode gerar várias **missões**, uma por data. A missão é o que a pessoa conclui ou pula no dia.

## Funcionalidades

- Cadastro, listagem, edição e exclusão de atividades (CRUD completo) pelos três tipos: essencial, fixo e variável.
- Criação, listagem por data, conclusão, pulada e exclusão de missões.
- Tela **Hoje** com a missão em destaque, filtros (todas, alta prioridade, blocos) e barra de progresso do dia.
- Tela **Missões de hoje** com a lista completa e detalhes de cada missão.
- Tela **Semana** com calendário mensal, missões do dia escolhido, adição de missão em qualquer data e objetivos da semana calculados com dados reais.
- Tela **Os porquês** com o motivo de cada atividade e atalho para editar.
- Tela **Evolução** com o total de missões concluídas nas últimas seis semanas.
- Mensagens de erro de validação exibidas ao lado de cada campo.
- Aviso claro quando a API está fora do ar.
- Layout responsivo: navegação inferior no celular e menu lateral no computador.

## Tecnologias

**Front-end**

- HTML5 semântico
- CSS3 com Flexbox e variáveis CSS
- JavaScript com módulos ES (`import`/`export`)
- Fetch API
- Fontes Inter e Lora (Google Fonts)

**Back-end**

| Tecnologia | Versão | Uso |
|---|---|---|
| Node.js | LTS | Execução do servidor |
| Express | 5.3.0 | Rotas e middlewares |
| Zod | 4.6.7 | Validação dos dados recebidos |
| Prisma (client e CLI) | 6.19.3 | ORM, modelagem e migrations |
| MySQL | 8 | Banco de dados |
| dotenv | 18.0.10 | Variáveis de ambiente |
| cors | 2.8.6 | Liberação da origem do front-end |

## Pré-requisitos

- [Node.js](https://nodejs.org) (versão LTS) e npm
- [MySQL](https://dev.mysql.com/downloads/) 8 em execução
- [Git](https://git-scm.com)
- Extensão **Live Server** no VS Code (ou outro servidor estático na porta 5500)

## Instalação

**1. Clonar o repositório**

```bash
git clone URL_DO_REPOSITORIO
cd Vela/backend
```

**2. Instalar as dependências**

```bash
npm install
```

**3. Criar o banco de dados** (no MySQL Workbench ou no terminal do MySQL)

```sql
CREATE DATABASE vela;
```

**4. Criar o arquivo `.env`** a partir do exemplo e preencher com os seus dados do MySQL

```bash
# Windows
copy .env.example .env

# Linux ou macOS
cp .env.example .env
```

O `.env` fica dentro da pasta `backend`. Não envie esse arquivo ao GitHub (ele já está no `.gitignore`).

**5. Criar as tabelas** (aplica todas as migrations e gera o Prisma Client)

```bash
npx prisma migrate dev
```

Resultado esperado: as migrations são aplicadas e aparece `Your database is now in sync with your schema`. No MySQL, `USE vela; SHOW TABLES;` mostra `Habito` e `Missao`.

## Executando o projeto

**Back-end** (dentro de `backend`):

```bash
npm run dev
```

Resultado esperado: mensagem de servidor rodando em `http://localhost:3000`. Com `npm start` o servidor roda sem reiniciar ao salvar arquivos.

**Front-end:** abra `frontend/index.html` com o Live Server (botão direito no arquivo → *Open with Live Server*).

> **Importante:** acesse o site por `http://localhost:5500`, e não por `http://127.0.0.1:5500`. O CORS compara a origem exata, e o back-end só aceita a origem configurada em `FRONTEND_URL`. Se preferir usar `127.0.0.1`, ajuste o `FRONTEND_URL` no `.env` e reinicie o servidor.

## Variáveis de ambiente

Definidas em `backend/.env` (modelo em `backend/.env.example`):

| Variável | Descrição | Exemplo |
|---|---|---|
| `DATABASE_URL` | Conexão com o MySQL (usuário, senha, porta e banco) | `mysql://root:SENHA@localhost:3306/vela` |
| `PORT` | Porta da API (padrão 3000) | `3000` |
| `FRONTEND_URL` | Única origem aceita pelo CORS | `http://localhost:5500` |

Se a senha tiver caracteres especiais (`@`, `#`, `/`, `:`), eles precisam ser codificados na URL (por exemplo, `@` vira `%40`).

## Modelagem do banco

Relacionamento **1:N**: um hábito (atividade) possui várias missões, e cada missão pertence a um único hábito. Ao excluir um hábito, suas missões são excluídas junto (`onDelete: Cascade`).

```mermaid
erDiagram
    HABITO ||--o{ MISSAO : "possui"
    HABITO {
        int id PK
        string nome
        string motivo "opcional"
        enum prioridade "ALTA, MEDIA, BAIXA"
        int duracaoNormal "minutos"
        int duracaoMinima "minutos"
        string horarioPreferido "HH:MM"
        enum tipoMeta "VEZES, TEMPO"
        int valorMeta
        enum tipoBloco "ESSENCIAL, FIXO, VARIAVEL"
        string diasSemana "opcional, ex: 1,2,3"
        string horarioInicio "opcional, HH:MM"
        string horarioFim "opcional, HH:MM"
        string observacao "opcional"
    }
    MISSAO {
        int id PK
        string data "AAAA-MM-DD"
        enum status "PENDENTE, CONCLUIDA, PULADA"
        int habitoId FK
        string observacao "opcional"
    }
```

Observações sobre as decisões de modelagem:

- Os três tipos de atividade (essencial, fixo e variável) ficam na mesma tabela `Habito`, diferenciados pelo campo `tipoBloco`. Assim, todos podem ter missões ligadas pela mesma relação 1:N.
- `diasSemana` guarda os dias separados por vírgula, de `0` (domingo) a `6` (sábado), por exemplo `1,2,3,4,5`.
- Horários são texto no formato `HH:MM` e datas são texto no formato `AAAA-MM-DD` (horário local).
- Enums garantem que prioridade, tipo de meta, tipo de bloco e status só aceitem valores válidos.
- O `include` é usado nos dois sentidos: `GET /habitos` traz as missões de cada hábito, e `GET /missoes` traz o hábito de cada missão.

## Migrations

As migrations ficam em `backend/prisma/migrations` e são aplicadas em ordem:

| Migration | O que faz |
|---|---|
| `20261213231841_init` | Cria as tabelas `Habito` e `Missao`, os enums e a chave estrangeira com `ON DELETE CASCADE` |
| `20261213232030_add_observacao` | Adiciona o campo opcional `observacao` em `Missao` |
| `20261213235000_add_tipo_bloco` | Adiciona `tipoBloco` em `Habito` (padrão `VARIAVEL`) |
| `20261214000000_add_bloco_schedule` | Adiciona `diasSemana`, `horarioInicio`, `horarioFim` e `observacao` em `Habito` |

## API: rotas

URL base: `http://localhost:3000`. Todas as respostas são JSON.

### Hábitos (`/habitos`)

| Método | Caminho | Descrição | Sucesso |
|---|---|---|---|
| GET | `/habitos` | Lista todos os hábitos, cada um com suas missões (`include`) | 200 |
| GET | `/habitos/:id` | Busca um hábito pelo id, com suas missões | 200 |
| POST | `/habitos` | Cria um hábito | 201 |
| PUT | `/habitos/:id` | Atualiza um hábito | 200 |
| DELETE | `/habitos/:id` | Exclui o hábito e suas missões | 204 |

Corpo para criar ou editar um hábito **variável**:

```json
{
  "nome": "Estudar backend",
  "motivo": "Quero trabalhar como desenvolvedor backend",
  "tipoBloco": "VARIAVEL",
  "prioridade": "ALTA",
  "duracaoNormal": 60,
  "duracaoMinima": 20,
  "horarioPreferido": "09:00",
  "tipoMeta": "VEZES",
  "valorMeta": 3
}
```

Corpo para um bloco **fixo** (o essencial é igual, sem `observacao`):

```json
{
  "nome": "Curso SENAI",
  "tipoBloco": "FIXO",
  "diasSemana": "1,2,3,4,5",
  "horarioInicio": "13:30",
  "horarioFim": "17:30",
  "horarioPreferido": "13:30",
  "observacao": "Aulas presenciais",
  "prioridade": "MEDIA",
  "duracaoNormal": 240,
  "duracaoMinima": 240,
  "tipoMeta": "VEZES",
  "valorMeta": 1
}
```

### Missões (`/missoes`)

| Método | Caminho | Descrição | Sucesso |
|---|---|---|---|
| GET | `/missoes` | Lista as missões com o hábito de cada uma (`include`). Aceita `?data=AAAA-MM-DD` | 200 |
| POST | `/missoes` | Cria uma missão ligada a um hábito | 201 |
| PATCH | `/missoes/:id` | Altera o status da missão | 200 |
| DELETE | `/missoes/:id` | Exclui a missão | 204 |

Corpo para criar uma missão:

```json
{ "data": "2026-12-14", "habitoId": 1 }
```

Corpo para alterar o status (`PENDENTE`, `CONCLUIDA` ou `PULADA`):

```json
{ "status": "CONCLUIDA" }
```

## Validação e tratamento de erros

A validação usa **Zod**, em um middleware reutilizável (`validar`) que roda antes do handler. Os dados válidos são guardados em `req.validado`, e o handler só trabalha com dados já limpos.

Regras principais:

- `id` na URL: número inteiro positivo.
- `nome`: obrigatório, até 100 caracteres.
- `prioridade`, `tipoMeta`, `tipoBloco` e `status`: apenas os valores dos enums.
- Durações e `valorMeta`: inteiros positivos; a duração mínima não pode ser maior que a normal.
- Horários: formato `HH:MM`.
- `data` da missão: formato `AAAA-MM-DD`.
- Blocos fixos e essenciais: exigem `diasSemana`, `horarioInicio` e `horarioFim`, e o fim precisa ser depois do início.

Um **tratador de erros central** converte os erros em respostas padronizadas, sem expor detalhes internos:

| Situação | Status | Exemplo de resposta |
|---|---|---|
| Dados inválidos | 400 | `{ "erro": "Dados inválidos", "detalhes": [{ "campo": "nome", "mensagem": "Nome é obrigatório" }] }` |
| JSON malformado | 400 | `{ "erro": "JSON inválido" }` |
| Referência inexistente (`habitoId` que não existe) | 400 | `{ "erro": "Referência inválida (o hábito não existe)" }` |
| Registro não encontrado | 404 | `{ "erro": "Registro não encontrado" }` |
| Erro inesperado | 500 | `{ "erro": "Erro interno" }` |

## Como testar a API

Com o back-end rodando, use o Postman, o Thunder Client ou o `curl`.

```bash
# listar hábitos
curl http://localhost:3000/habitos

# criar missão para o hábito 1
curl -X POST http://localhost:3000/missoes -H "Content-Type: application/json" -d "{\"data\":\"2026-12-14\",\"habitoId\":1}"

# erro de validação (nome vazio) retorna 400
curl -X POST http://localhost:3000/habitos -H "Content-Type: application/json" -d "{\"nome\":\"\"}"

# hábito inexistente retorna 404
curl http://localhost:3000/habitos/9999
```

Roteiro de conferência:

| Teste | Resultado esperado |
|---|---|
| `POST /habitos` válido | 201 com o hábito criado |
| `POST /habitos` com nome vazio ou duração mínima maior que a normal | 400 com `detalhes` |
| `GET /habitos/9999` | 404 |
| `POST /missoes` com `habitoId` inexistente | 400 |
| `PATCH /missoes/:id` com `{ "status": "XYZ" }` | 400 |
| `DELETE /habitos/:id` | 204, e as missões dele somem junto |

## Front-end

O front-end é uma página única (`frontend/index.html`) que troca entre as telas sem recarregar. Toda a comunicação com a API passa por uma função única, `apiFetch`, em `frontend/js/api.js`, que monta a requisição, trata a resposta 204 e transforma respostas de erro em mensagens para a tela.

| Tela | O que mostra |
|---|---|
| **Hoje** | Missão em destaque, filtros, botões de concluir e pular, progresso do dia |
| **Missões de hoje** | Lista completa do dia; tocar numa missão abre os detalhes e a exclusão |
| **Semana** | Calendário, missões da data escolhida, adição de missão e objetivos da semana |
| **Porquês** | Motivo de cada atividade, com botão de editar |
| **Evolução** | Missões concluídas nas últimas seis semanas |
| **Formulário** | Cadastro e edição de hábito, bloco fixo ou bloco essencial, com exclusão |

Botão **+** (Adicionar): abre a escolha entre Hábito, Bloco fixo e Bloco essencial.

Pontos técnicos:

- Os dados exibidos vêm sempre do banco; nada é guardado só no navegador.
- Os elementos são criados com `createElement` e `textContent`, sem `innerHTML`, para evitar injeção de HTML.
- As datas usam o horário local, no formato `AAAA-MM-DD`.
- Metas semanais: para meta em vezes, conta as missões concluídas na semana; para meta em tempo, soma a duração normal (em minutos) das concluídas.
- Responsivo: abaixo de 769px usa barra de navegação inferior; a partir disso, menu lateral. Botões com no mínimo 44px de altura.

## Estrutura de pastas

```text
Vela/
├── frontend/
│   ├── index.html          # estrutura das telas e modais
│   ├── styles.css          # tema visual e responsividade
│   ├── app.js              # comportamento da interface
│   └── js/
│       └── api.js          # função única de acesso à API (fetch)
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma   # modelo de dados
│   │   └── migrations/     # histórico do banco
│   ├── src/
│   │   ├── server.js       # inicialização do Express
│   │   ├── routes/         # liga caminho, validação e handler
│   │   ├── handlers/       # lógica e acesso ao banco
│   │   ├── schemas/        # regras de validação (Zod)
│   │   ├── middlewares/    # validar e tratador de erros
│   │   └── lib/
│   │       └── prisma.js   # instância única do PrismaClient
│   ├── prisma.config.ts
│   ├── .env.example        # modelo das variáveis (sem senha)
│   └── package.json
├── .gitignore
└── README.md
```

Organização do back-end: a **rota** só liga caminho, validação e handler; o **handler** só tem a lógica e fala com o Prisma; o **schema** só descreve o formato dos dados.

## Segurança

- O arquivo `.env` (com a senha do banco) está no `.gitignore` e nunca vai para o repositório. O `.env.example` mostra só o formato, com senha fictícia.
- O CORS aceita somente a origem definida em `FRONTEND_URL`, nunca `*`.
- Todos os dados recebidos são validados com Zod antes de chegarem ao banco.
- O tratador de erros não expõe detalhes internos nem stack trace ao cliente.
- O front-end não usa `innerHTML` com dados vindos da API.
- Se uma senha for enviada ao GitHub por engano, apagar o arquivo não resolve: é preciso trocar a senha no MySQL.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| Erro de CORS no console do navegador | O site está em `127.0.0.1` e o `FRONTEND_URL` está como `localhost` (ou o contrário). Use `localhost:5500` ou ajuste o `.env` e reinicie a API |
| `Environment variable not found: DATABASE_URL` | O `.env` não existe ou não está dentro de `backend` |
| `P1000` ou `Access denied` | Usuário ou senha errados no `DATABASE_URL` |
| `P1001` | MySQL desligado ou porta errada |
| "A API está fora do ar" na tela | O back-end não está rodando; execute `npm run dev` em `backend` |
| A lista aparece vazia | Ainda não há atividades cadastradas; use o botão **+** |

## Ficou para depois

Estes itens estão fora do escopo desta entrega:

- Login e cadastro de usuários (hoje o site abre direto nas missões e os dados não são separados por usuário).
- Motor de encaixe automático das missões conforme o tempo livre e recálculo do dia.
- Edição de horário do dia ("Adicionar horas").
- Sugestões baseadas em padrões de uso (IA).
- Instalação como aplicativo (PWA) e uso offline.
- Testes automatizados.
- Publicação com HTTPS.

## Autor

**Matheus**, aluno do curso de Desenvolvimento de Sistemas do SENAI.
