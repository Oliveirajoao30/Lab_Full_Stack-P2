process.env.JWT_SECRET = "test_secret_key";
process.env.JWT_EXPIRES_IN = "1h";

const bcrypt = require("bcryptjs");

const usuariosMock = [
  { id: 1, nome: "João Victor", email: "joao@email.com", role: "user" },
  { id: 2, nome: "Maria Silva", email: "maria@email.com", role: "admin" },
];

jest.mock("../models/sql/Usuario", () => ({
  findAll:  jest.fn(),
  findByPk: jest.fn(),
  create:   jest.fn(),
}));

jest.mock("../config/mongo", () => ({ connectMongo: jest.fn() }));
jest.mock("../config/postgres", () => ({
  sequelize: {
    authenticate: jest.fn(),
    sync: jest.fn(),
    define: jest.fn(() => ({})),
  },
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const Usuario = require("../models/sql/Usuario");

const token = jwt.sign(
  { id: 1, email: "joao@email.com", role: "user" },
  "test_secret_key"
);

describe("GET /usuarios", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).get("/usuarios");
    expect(res.status).toBe(401);
  });

  it("deve retornar lista de usuários com token válido", async () => {
    Usuario.findAll.mockResolvedValueOnce(usuariosMock);
    const res = await request(app)
      .get("/usuarios")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe("GET /usuarios/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).get("/usuarios/1");
    expect(res.status).toBe(401);
  });

  it("deve retornar usuário pelo ID com token", async () => {
    Usuario.findByPk.mockResolvedValueOnce(usuariosMock[0]);
    const res = await request(app)
      .get("/usuarios/1")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe("joao@email.com");
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Usuario.findByPk.mockResolvedValueOnce(null);
    const res = await request(app)
      .get("/usuarios/999")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});

describe("POST /usuarios", () => {
  it("deve criar usuário e retornar 201", async () => {
    Usuario.create.mockResolvedValueOnce({
      id: 3,
      nome: "Novo Usuário",
      email: "novo@email.com",
    });

    const res = await request(app).post("/usuarios").send({
      nome: "Novo Usuário",
      email: "novo@email.com",
      senha: "senha789",
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("email", "novo@email.com");
  });

  it("deve retornar 422 se dados inválidos", async () => {
    const res = await request(app).post("/usuarios").send({
      nome: "",
      email: "email-invalido",
      senha: "123",
    });
    expect(res.status).toBe(422);
  });
});

describe("PUT /usuarios/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).put("/usuarios/1").send({ nome: "Novo Nome" });
    expect(res.status).toBe(401);
  });

  it("deve atualizar usuário com token", async () => {
    const mockUpdate = jest.fn().mockResolvedValue(undefined);
    Usuario.findByPk.mockResolvedValueOnce({
      ...usuariosMock[0],
      update: mockUpdate,
      nome: "Novo Nome",
    });

    const res = await request(app)
      .put("/usuarios/1")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Novo Nome" });

    expect(res.status).toBe(200);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Usuario.findByPk.mockResolvedValueOnce(null);
    const res = await request(app)
      .put("/usuarios/999")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "X" });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /usuarios/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).delete("/usuarios/1");
    expect(res.status).toBe(401);
  });

  it("deve remover usuário e retornar 204", async () => {
    const mockDestroy = jest.fn().mockResolvedValue(undefined);
    Usuario.findByPk.mockResolvedValueOnce({
      ...usuariosMock[0],
      destroy: mockDestroy,
    });

    const res = await request(app)
      .delete("/usuarios/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Usuario.findByPk.mockResolvedValueOnce(null);
    const res = await request(app)
      .delete("/usuarios/999")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
