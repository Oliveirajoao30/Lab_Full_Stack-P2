# Documentação — Trabalho Final: Laboratório de Programação Full Stack

**Aluno:** João Victor Oliveira da Silva  
**Professor:** Fabricio Dias  
**Universidade de Vassouras — 6° Período — Engenharia de Software**

---

## 1. Objetivo do Projeto

Este projeto consiste em uma API RESTful desenvolvida com Node.js e Express, contemplando dois contextos distintos de persistência de dados (NoSQL e SQL), autenticação com JWT, proteção de rotas baseada nas diretrizes OWASP Top 10, testes de integração e conteinerização via Docker.

## 2. Como Executar

Com o Docker instalado, execute na raiz do projeto:

```bash
docker-compose up --build
```

A API ficará disponível em `http://localhost:3000` e a documentação interativa Swagger em `http://localhost:3000/api-docs`.

## 3. Tecnologias Utilizadas

### Node.js + Express
Node.js é um runtime JavaScript assíncrono e orientado a eventos, amplamente utilizado para APIs. Express é o framework web mais popular do ecossistema Node, responsável por roteamento, middlewares e tratamento de requisições HTTP.

### MongoDB + Mongoose
MongoDB é um banco de dados NoSQL orientado a documentos, ideal para dados com esquema flexível. Foi utilizado para os recursos `carro`, `moto` e `marcaRoupa`, pois esses dados não possuem relacionamentos complexos e se beneficiam da flexibilidade do modelo de documentos. A biblioteca Mongoose adiciona schemas tipados e validação ao MongoDB.

### PostgreSQL + Sequelize
PostgreSQL é um banco de dados relacional robusto, ideal para dados estruturados com integridade referencial. Foi utilizado para o recurso `usuario` por ser dado sensível que exige consistência (unicidade de e-mail, transações ACID). O Sequelize é um ORM (Object-Relational Mapper) que abstrai as queries SQL e utiliza queries parametrizadas, protegendo contra SQL Injection.

### JWT (JSON Web Token)
JWT é um padrão aberto (RFC 7519) para transmitir informações de autenticação de forma segura entre partes. Após o login, o servidor gera um token assinado com uma chave secreta (definida no `.env`). Esse token é enviado pelo cliente no cabeçalho `Authorization: Bearer <token>` em cada requisição protegida. O servidor verifica a assinatura e extrai os dados do usuário sem consultar o banco.

### bcryptjs
Biblioteca para hash de senhas utilizando o algoritmo bcrypt. Senhas nunca são armazenadas em texto puro — antes de salvar no banco, a senha é convertida em um hash irreversível com fator de custo 10. Na autenticação, o hash armazenado é comparado com a senha fornecida usando `bcrypt.compare()`.

### OWASP Top 10 — Medidas Implementadas
A API aplica diversas proteções baseadas nas principais vulnerabilidades catalogadas pela OWASP:
- **A01 (Broken Access Control):** rotas de escrita e listagem de usuários protegidas por JWT.
- **A02 (Cryptographic Failures):** senhas com bcrypt, JWT secret via variável de ambiente.
- **A03 (Injection):** express-validator sanitiza todos os inputs; Sequelize usa queries parametrizadas.
- **A05 (Security Misconfiguration):** Helmet configura cabeçalhos HTTP seguros (CSP, HSTS, X-Frame-Options etc.).
- **A07 (Identification and Authentication Failures):** rate limiting de 100 requisições por 15 minutos previne ataques de força bruta.

### Helmet
Middleware de segurança para Express que configura automaticamente 11 cabeçalhos HTTP, incluindo Content-Security-Policy, X-Content-Type-Options, Strict-Transport-Security, entre outros, reduzindo a superfície de ataque da aplicação.

### Express Rate Limit
Middleware que limita o número de requisições por IP em uma janela de tempo. Configurado para bloquear após 100 requisições em 15 minutos, prevenindo ataques de força bruta e DDoS simples.

### Swagger / OpenAPI 3.0
A documentação da API é gerada automaticamente com `swagger-jsdoc`, que lê os comentários JSDoc nas rotas, e exibida com `swagger-ui-express`. A interface interativa em `/api-docs` permite testar todos os endpoints, incluindo autenticação com Bearer token.

### Jest + Supertest
Jest é o framework de testes mais utilizado no ecossistema JavaScript. Supertest permite realizar requisições HTTP diretamente à instância do Express sem iniciar um servidor real. Os testes utilizam `jest.mock()` para substituir os modelos de banco por funções simuladas, permitindo que todos os cenários sejam testados sem dependência de banco de dados em execução. São cobertos: listagem, busca por ID (sucesso e 404), criação (com e sem autenticação, com e sem validação), atualização e exclusão.

### Docker + Docker Compose
O Dockerfile utiliza a imagem `node:20-alpine` (leve e segura) e executa a aplicação com `node src/server.js` diretamente. O `docker-compose.yml` orquestra três serviços: `mongo` (MongoDB 7), `postgres` (PostgreSQL 16) e `api`, todos conectados pela rede interna `lab_net`. Volumes nomeados garantem persistência dos dados entre reinicializações.

### Variáveis de Ambiente (.env)
Todas as configurações sensíveis (URI do banco, credenciais, chave JWT) são definidas via arquivo `.env` e carregadas com a biblioteca `dotenv`. Isso segue a prática de separar configuração do código, facilitando a implantação em diferentes ambientes sem alterar o código-fonte.

---

## 4. Estrutura da API

| Método | Rota               | Auth? | Descrição                    |
|--------|--------------------|-------|------------------------------|
| POST   | /auth/register     | Não   | Registra novo usuário         |
| POST   | /auth/login        | Não   | Autentica e retorna JWT       |
| GET    | /carros            | Não   | Lista todos os carros         |
| GET    | /carros/:id        | Não   | Busca carro por ID            |
| POST   | /carros            | Sim   | Cria novo carro               |
| PUT    | /carros/:id        | Sim   | Atualiza carro                |
| DELETE | /carros/:id        | Sim   | Remove carro                  |
| GET    | /motos             | Não   | Lista todas as motos          |
| GET    | /motos/:id         | Não   | Busca moto por ID             |
| POST   | /motos             | Sim   | Cria nova moto                |
| PUT    | /motos/:id         | Sim   | Atualiza moto                 |
| DELETE | /motos/:id         | Sim   | Remove moto                   |
| GET    | /marcasRoupa       | Não   | Lista marcas de roupa         |
| GET    | /marcasRoupa/:id   | Não   | Busca marca por ID            |
| POST   | /marcasRoupa       | Sim   | Cria nova marca               |
| PUT    | /marcasRoupa/:id   | Sim   | Atualiza marca                |
| DELETE | /marcasRoupa/:id   | Sim   | Remove marca                  |
| GET    | /usuarios          | Sim   | Lista usuários (sem senha)    |
| GET    | /usuarios/:id      | Sim   | Busca usuário por ID          |
| POST   | /usuarios          | Não   | Cria usuário                  |
| PUT    | /usuarios/:id      | Sim   | Atualiza usuário              |
| DELETE | /usuarios/:id      | Sim   | Remove usuário                |
