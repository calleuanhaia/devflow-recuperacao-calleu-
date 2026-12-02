# DevFlow — Gestão de Projetos e Produtividade

**Aluno:** [Calléu Anhaia]  
**Turma:** [Técnico em Desenvolvimento de Sistemas]  
**Unidade Curricular:** Programação de Aplicativos — SENAI/SC  

## Descrição do Projeto

O **DevFlow** é uma aplicação web Full-Stack para gerenciamento completo (CRUD) de projetos armazenados em banco de dados **MySQL**, consumindo uma **API REST em Node.js e Express**, com validações em tempo real, controle de orçamento com alerta condicional, alternância entre Modo Claro e Modo Escuro e cronômetro Pomodoro integrado.

## Tecnologias Utilizadas

- **Banco de Dados:** MySQL (`devflow_db`)
- **Back-end:** Node.js, Express, CORS, `mysql2`
- **Front-end:** HTML5, CSS3, JavaScript (ES6+, Fetch API, DOM)

## Estrutura do Repositório

```text
devflow-recuperacao/
├── backend/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── database.sql
├── .gitignore
└── README.md
```

## Passo a Passo para Configuração e Execução

### 1. Importar o Banco de Dados MySQL

Execute o script `database.sql` no MySQL Workbench ou via linha de comando:

```bash
mysql -u root -p < database.sql
```

Caso seu usuário ou senha do MySQL sejam diferentes do padrão (`root` / senha vazia), defina as variáveis de ambiente antes de iniciar o servidor:

```bash
export DB_HOST=localhost
export DB_USER=root
export DB_PASSWORD=sua_senha
export DB_NAME=devflow_db
```

### 2. Instalar Dependências e Iniciar o Back-end

```bash
cd backend
npm install
node server.js
```

A API REST será iniciada em `http://localhost:3000`.

### 3. Abrir o Front-end

Abra o arquivo `frontend/index.html` utilizando a extensão **Live Server** (VS Code) ou diretamente no navegador.

## Rotas da API REST

- `GET /projetos` — Lista todos os projetos cadastrados (`200 OK`)
- `POST /projetos` — Cadastra um novo projeto (`201 Created`, retorna `409 Conflict` em caso de `codigo` duplicado)
- `PUT /projetos/:id` — Atualiza um projeto existente (`200 OK`, retorna `409 Conflict` em caso de `codigo` duplicado)
- `DELETE /projetos/:id` — Remove um projeto pelo `id` (`200 OK`)

## Capturas de Tela

### Modo Claro
![DevFlow Modo Claro](./prints/modo-claro.png)

### Modo Escuro
![DevFlow Modo Escuro](./prints/modo-escuro.png)
