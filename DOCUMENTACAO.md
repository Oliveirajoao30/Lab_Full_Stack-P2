# Documentação — Lab Full Stack P2 (Frontend)
**Aluno:** João Victor Oliveira da Silva | **Prof.:** Fabricio Dias | Universidade de Vassouras

---

## Como executar

```bash
# Na raiz do projeto (Lab_Full_Stack-P2/)
docker-compose up --build
```

Acesse `http://localhost:5173` no navegador após os containers subirem.

---

## Arquitetura

O projeto é composto por **4 containers** Docker em rede interna:

| Container | Tecnologia | Porta |
|---|---|---|
| `p2_mongo` | MongoDB 7 | 27018 |
| `p2_postgres` | PostgreSQL 16 | 5433 |
| `p2_api` | Node.js + Express | 3001 |
| `p2_frontend` | React + nginx | 5173 |

O **frontend** é uma SPA (Single Page Application) servida pelo nginx. O browser carrega o JavaScript e faz chamadas REST diretas à API em `http://localhost:3001`.

---

## Frontend

- **React 19** com React Router v6 para navegação entre páginas (SPA)
- **Tailwind CSS v4** para estilização — utilitários inline sem CSS personalizado
- **Axios** para requisições HTTP com interceptor automático de JWT
- **Context API** para estado global de autenticação (`AuthContext`) e notificações (`ToastContext`)
- Build de produção gerado pelo **Vite** e servido por **nginx**

---

## Autenticação

O usuário faz login via `POST /auth/login` e recebe um token JWT. O token é armazenado no `localStorage` e injetado automaticamente em toda requisição pelo interceptor do Axios (`Authorization: Bearer <token>`). O componente `ProtectedRoute` bloqueia rotas privadas, redirecionando usuários não autenticados para `/login`.

---

## Páginas e funcionalidades

- **Dashboard** — Visão geral com links para cada módulo
- **Login / Cadastro** — Integração com `POST /auth/login` e `POST /auth/register`
- **Carros** — CRUD completo (pública para leitura, JWT para escrita)
- **Motos** — CRUD completo (pública para leitura, JWT para escrita)
- **Marcas de Roupa** — CRUD completo com segmento e status ativo/inativo
- **Usuários** — CRUD completo (rota protegida — requer JWT)

---

## Comunicação com o Backend

A URL da API é configurada pela variável de ambiente `VITE_API_URL` (padrão: `http://localhost:3001`), injetada em tempo de build pelo Vite. Em Docker, o valor é passado como `build arg` no `docker-compose.yml`. Respostas de erro da API (`4xx`/`5xx`) são capturadas com `try/catch` e exibidas como notificações toast.
