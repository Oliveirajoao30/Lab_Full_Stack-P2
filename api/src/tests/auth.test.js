process.env.JWT_SECRET = "test_secret_key";
process.env.JWT_EXPIRES_IN = "1h";

const bcrypt = require("bcryptjs");

jest.mock("../models/sql/Usuario", () => ({
  create: jest.fn(),
  findOne: jest.fn(),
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
const app = require("../app");
const Usuario = require("../models/sql/Usuario");

describe("POST /auth/register", () => {
  it("deve registrar um novo usuário e retornar 201", async () => {
    Usuario.create.mockResolvedValueOnce({
      id: 1,
      nome: "João Victor",
      email: "joao@email.com",
    });

    const res = await request(app).post("/auth/register").send({
      nome: "João Victor",
      email: "joao@email.com",
      senha: "senha123",
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("email", "joao@email.com");
  });

  it("deve retornar 422 se e-mail for inválido", async () => {
    const res = await request(app).post("/auth/register").send({
      nome: "Teste",
      email: "email-invalido",
      senha: "senha123",
    });
    expect(res.status).toBe(422);
  });

  it("deve retornar 422 se senha for curta demais", async () => {
    const res = await request(app).post("/auth/register").send({
      nome: "Teste",
      email: "teste@email.com",
      senha: "123",
    });
    expect(res.status).toBe(422);
  });
});

describe("POST /auth/login", () => {
  it("deve retornar token JWT ao logar com credenciais válidas", async () => {
    Usuario.findOne.mockResolvedValueOnce({
      id: 1,
      email: "joao@email.com",
      role: "user",
      senha: bcrypt.hashSync("senha123", 1),
    });

    const res = await request(app).post("/auth/login").send({
      email: "joao@email.com",
      senha: "senha123",
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
  });

  it("deve retornar 401 se o usuário não existir", async () => {
    Usuario.findOne.mockResolvedValueOnce(null);

    const res = await request(app).post("/auth/login").send({
      email: "inexistente@email.com",
      senha: "senha123",
    });
    expect(res.status).toBe(401);
  });

  it("deve retornar 401 se a senha estiver errada", async () => {
    Usuario.findOne.mockResolvedValueOnce({
      id: 1,
      email: "joao@email.com",
      role: "user",
      senha: bcrypt.hashSync("senha123", 1),
    });

    const res = await request(app).post("/auth/login").send({
      email: "joao@email.com",
      senha: "senhaerrada",
    });
    expect(res.status).toBe(401);
  });
});
