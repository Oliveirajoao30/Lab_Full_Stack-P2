process.env.JWT_SECRET = "test_secret_key";
process.env.JWT_EXPIRES_IN = "1h";

const carros = require("./mocks/carro.mock");

jest.mock("../models/nosql/Carro", () => ({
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
const Carro = require("../models/nosql/Carro");

const token = jwt.sign(
  { id: 1, email: "teste@email.com", role: "user" },
  "test_secret_key"
);

describe("GET /carros", () => {
  it("deve retornar lista de carros com status 200", async () => {
    Carro.find.mockResolvedValueOnce(carros);
    const res = await request(app).get("/carros");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe("GET /carros/:id", () => {
  it("deve retornar um carro pelo ID", async () => {
    Carro.findById.mockResolvedValueOnce(carros[0]);
    const res = await request(app).get(`/carros/${carros[0]._id}`);
    expect(res.status).toBe(200);
    expect(res.body.marca).toBe("Toyota");
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Carro.findById.mockResolvedValueOnce(null);
    const res = await request(app).get("/carros/000000000000000000000099");
    expect(res.status).toBe(404);
  });
});

describe("POST /carros", () => {
  it("deve retornar 401 sem token de autenticação", async () => {
    const res = await request(app)
      .post("/carros")
      .send({ marca: "Fiat", modelo: "Uno", ano: 2019, preco: 45000 });
    expect(res.status).toBe(401);
  });

  it("deve criar carro e retornar 201 com token válido", async () => {
    Carro.create.mockResolvedValueOnce({
      _id: "64a000000000000000000099",
      marca: "Fiat",
      modelo: "Uno",
      ano: 2019,
      preco: 45000,
    });

    const res = await request(app)
      .post("/carros")
      .set("Authorization", `Bearer ${token}`)
      .send({ marca: "Fiat", modelo: "Uno", ano: 2019, preco: 45000 });

    expect(res.status).toBe(201);
    expect(res.body.marca).toBe("Fiat");
  });

  it("deve retornar 422 se dados inválidos", async () => {
    const res = await request(app)
      .post("/carros")
      .set("Authorization", `Bearer ${token}`)
      .send({ marca: "", modelo: "Uno", ano: 1800, preco: -1 });
    expect(res.status).toBe(422);
  });
});

describe("PUT /carros/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app)
      .put(`/carros/${carros[0]._id}`)
      .send({ preco: 99000 });
    expect(res.status).toBe(401);
  });

  it("deve atualizar carro com token válido", async () => {
    Carro.findByIdAndUpdate.mockResolvedValueOnce({ ...carros[0], preco: 99000 });
    const res = await request(app)
      .put(`/carros/${carros[0]._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ preco: 99000 });
    expect(res.status).toBe(200);
    expect(res.body.preco).toBe(99000);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Carro.findByIdAndUpdate.mockResolvedValueOnce(null);
    const res = await request(app)
      .put("/carros/000000000000000000000099")
      .set("Authorization", `Bearer ${token}`)
      .send({ preco: 1 });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /carros/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).delete(`/carros/${carros[0]._id}`);
    expect(res.status).toBe(401);
  });

  it("deve remover carro e retornar 204", async () => {
    Carro.findByIdAndDelete.mockResolvedValueOnce(carros[0]);
    const res = await request(app)
      .delete(`/carros/${carros[0]._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Carro.findByIdAndDelete.mockResolvedValueOnce(null);
    const res = await request(app)
      .delete("/carros/000000000000000000000099")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
