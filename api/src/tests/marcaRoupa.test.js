process.env.JWT_SECRET = "test_secret_key";
process.env.JWT_EXPIRES_IN = "1h";

const marcas = require("./mocks/marcaRoupa.mock");

jest.mock("../models/nosql/MarcaRoupa", () => ({
  find:              jest.fn(),
  findById:          jest.fn(),
  create:            jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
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
const MarcaRoupa = require("../models/nosql/MarcaRoupa");

const token = jwt.sign(
  { id: 1, email: "teste@email.com", role: "user" },
  "test_secret_key"
);

describe("GET /marcasRoupa", () => {
  it("deve retornar lista de marcas com status 200", async () => {
    MarcaRoupa.find.mockResolvedValueOnce(marcas);
    const res = await request(app).get("/marcasRoupa");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe("GET /marcasRoupa/:id", () => {
  it("deve retornar uma marca pelo ID", async () => {
    MarcaRoupa.findById.mockResolvedValueOnce(marcas[0]);
    const res = await request(app).get(`/marcasRoupa/${marcas[0]._id}`);
    expect(res.status).toBe(200);
    expect(res.body.nome).toBe("Nike");
  });

  it("deve retornar 404 para ID inexistente", async () => {
    MarcaRoupa.findById.mockResolvedValueOnce(null);
    const res = await request(app).get("/marcasRoupa/000000000000000000000099");
    expect(res.status).toBe(404);
  });
});

describe("POST /marcasRoupa", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app)
      .post("/marcasRoupa")
      .send({ nome: "Adidas", pais: "Alemanha" });
    expect(res.status).toBe(401);
  });

  it("deve criar marca e retornar 201 com token válido", async () => {
    MarcaRoupa.create.mockResolvedValueOnce({
      _id: "64c000000000000000000099",
      nome: "Adidas",
      pais: "Alemanha",
      segmento: "esportivo",
      ativa: true,
    });

    const res = await request(app)
      .post("/marcasRoupa")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Adidas", pais: "Alemanha", segmento: "esportivo" });

    expect(res.status).toBe(201);
    expect(res.body.nome).toBe("Adidas");
  });

  it("deve retornar 422 se segmento for inválido", async () => {
    const res = await request(app)
      .post("/marcasRoupa")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Teste", pais: "Brasil", segmento: "invalido" });
    expect(res.status).toBe(422);
  });
});

describe("PUT /marcasRoupa/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app)
      .put(`/marcasRoupa/${marcas[0]._id}`)
      .send({ ativa: false });
    expect(res.status).toBe(401);
  });

  it("deve atualizar marca com token válido", async () => {
    MarcaRoupa.findByIdAndUpdate.mockResolvedValueOnce({ ...marcas[0], ativa: false });
    const res = await request(app)
      .put(`/marcasRoupa/${marcas[0]._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ativa: false });
    expect(res.status).toBe(200);
    expect(res.body.ativa).toBe(false);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    MarcaRoupa.findByIdAndUpdate.mockResolvedValueOnce(null);
    const res = await request(app)
      .put("/marcasRoupa/000000000000000000000099")
      .set("Authorization", `Bearer ${token}`)
      .send({ ativa: false });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /marcasRoupa/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).delete(`/marcasRoupa/${marcas[0]._id}`);
    expect(res.status).toBe(401);
  });

  it("deve remover marca e retornar 204", async () => {
    MarcaRoupa.findByIdAndDelete.mockResolvedValueOnce(marcas[0]);
    const res = await request(app)
      .delete(`/marcasRoupa/${marcas[0]._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    MarcaRoupa.findByIdAndDelete.mockResolvedValueOnce(null);
    const res = await request(app)
      .delete("/marcasRoupa/000000000000000000000099")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
