# Vela

O Vela é um site de missões diárias que ajuda a organizar hábitos conforme o tempo disponível no dia.

O projeto usa uma interface responsiva em HTML, CSS e JavaScript puro e uma API em Node.js com Express. Os dados de hábitos e missões são armazenados em MySQL por meio do Prisma.

## Tecnologias

### Front-end

- HTML5
- CSS3 com Flexbox e variáveis CSS
- JavaScript
- Fetch API
- Módulos ES
- Localização em português do Brasil

### Back-end

- Node.js
- Express 5
- Zod 4
- Prisma 6
- dotenv
- CORS
- MySQL

## Pré-requisitos

- Node.js
- MySQL
- Extensão Live Server no VS Code ou outro servidor estático

## Instalação

```bash
git clone URL_DO_REPOSITORIO
cd Vela/backend
npm install
```

Crie o banco `vela` no MySQL:

```sql
CREATE DATABASE vela;
```

Copie o arquivo de exemplo:

```bash
copy .env.example .env
```

Preencha o `.env` com os dados locais do MySQL. O arquivo não deve ser enviado ao GitHub.

Exemplo:

```text
DATABASE_URL="mysql://usuario:senha@localhost:3306/vela"
PORT=3000
FRONTEND_URL="http://localhost:5500"
```

Depois, gere o banco:

```bash
npx prisma migrate dev
```

## Executando o projeto

Execute o back-end:

```bash
cd backend
npm run dev
```

A API ficará disponível em:

```text
http://localhost:3000
```

Abra `frontend/index.html` pelo Live Server. O endereço padrão do front-end deve ser `http://localhost:5500`.

## Rotas da API

### Hábitos

| Método | Caminho | Descrição | Sucesso |
|---|---|---|---|
| GET | `/habitos` | Lista todos os hábitos e suas missões | 200 |
| GET | `/habitos/:id` | Busca um hábito pelo ID | 200 |
| POST | `/habitos` | Cria um hábito | 201 |
| PUT | `/habitos/:id` | Atualiza um hábito | 200 |
| DELETE | `/habitos/:id` | Exclui um hábito e suas missões | 204 |

### Missões

| Método | Caminho | Descrição | Sucesso |
|---|---|---|---|
| GET | `/missoes` | Lista missões; aceita `?data=AAAA-MM-DD` | 200 |
| POST | `/missoes` | Cria uma missão ligada a um hábito | 201 |
| PATCH | `/missoes/:id` | Atualiza o status da missão | 200 |
| DELETE | `/missoes/:id` | Exclui uma missão | 204 |

Status aceitos pela missão:

- `PENDENTE`
- `CONCLUIDA`
- `PULADA`

## Estrutura de pastas

```text
Vela/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── js/
│       └── api.js
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── handlers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   └── schemas/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Diagrama das tabelas

```text
+------------------------------+
| HABITO                       |
|------------------------------|
| id: inteiro, chave primaria  |
| nome: texto                  |
| motivo: texto, opcional      |
| prioridade: enum             |
| duracaoNormal: inteiro       |
| duracaoMinima: inteiro       |
| horarioPreferido: texto      |
| tipoMeta: enum               |
| valorMeta: inteiro           |
+------------------------------+
             |
             | 1
             |
             | possui
             |
             | N
             v
+------------------------------+
| MISSAO                       |
|------------------------------|
| id: inteiro, chave primaria  |
| data: texto AAAA-MM-DD       |
| status: enum                 |
| habitoId: chave estrangeira  |
| observacao: texto, opcional  |
+------------------------------+
```

Um hábito pode ter várias missões. Cada missão pertence a um hábito.

## Funcionalidades do front-end

- Listagem dos hábitos reais do banco
- Cadastro e edição de hábitos
- Exclusão de hábitos
- Criação automática de missão no dia de hoje
- Conclusão e pulada de missão
- Listagem das missões por data
- Exclusão de missão pelo calendário
- Cálculo das metas da semana
- Tela dos porquês usando o motivo do hábito
- Validação visual dos erros 400
- Mensagem clara quando a API está fora do ar

## Ficou para depois

Essenciais, fixos, login real, evolução com dados reais e sugestões automáticas continuam como protótipo visual. Não são enviados ao banco.

## Autor

Matheus
