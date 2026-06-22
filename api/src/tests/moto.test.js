process.env.JWT_SECRET = "test_secret_key";
process.env.JWT_EXPIRES_IN = "1h";

const motos = require("./mocks/moto.mock");

jest.mock("../models/nosql/Moto", () => ({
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
const Moto = require("../models/nosql/Moto");

const token = jwt.sign(
  { id: 1, email: "teste@email.com", role: "user" },
  "test_secret_key"
);

describe("GET /motos", () => {
  it("deve retornar lista de motos com status 200", async () => {
    Moto.find.mockResolvedValueOnce(motos);
    const res = await request(app).get("/motos");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe("GET /motos/:id", () => {
  it("deve retornar uma moto pelo ID", async () => {
    Moto.findById.mockResolvedValueOnce(motos[0]);
    const res = await request(app).get(`/motos/${motos[0]._id}`);
    expect(res.status).toBe(200);
    expect(res.body.modelo).toBe("CB 500");
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Moto.findById.mockResolvedValueOnce(null);
    const res = await request(app).get("/motos/000000000000000000000099");
    expect(res.status).toBe(404);
  });
});

describe("POST /motos", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app)
      .post("/motos")
      .send({ marca: "Yamaha", modelo: "Fazer", ano: 2020, cilindrada: 250, preco: 20000 });
    expect(res.status).toBe(401);
  });

  it("deve criar moto e retornar 201 com token válido", async () => {
    Moto.create.mockResolvedValueOnce({
      _id: "64b000000000000000000099",
      marca: "Yamaha",
      modelo: "Fazer",
      ano: 2020,
      cilindrada: 250,
      preco: 20000,
    });

    const res = await request(app)
      .post("/motos")
      .set("Authorization", `Bearer ${token}`)
      .send({ marca: "Yamaha", modelo: "Fazer", ano: 2020, cilindrada: 250, preco: 20000 });

    expect(res.status).toBe(201);
    expect(res.body.marca).toBe("Yamaha");
  });

  it("deve retornar 422 se dados inválidos", async () => {
    const res = await request(app)
      .post("/motos")
      .set("Authorization", `Bearer ${token}`)
      .send({ marca: "", modelo: "Fazer", ano: 2020, cilindrada: 10, preco: -5 });
    expect(res.status).toBe(422);
  });
});

describe("PUT /motos/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).put(`/motos/${motos[0]._id}`).send({ preco: 40000 });
    expect(res.status).toBe(401);
  });

  it("deve atualizar moto com token válido", async () => {
    Moto.findByIdAndUpdate.mockResolvedValueOnce({ ...motos[0], preco: 40000 });
    const res = await request(app)
      .put(`/motos/${motos[0]._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ preco: 40000 });
    expect(res.status).toBe(200);
    expect(res.body.preco).toBe(40000);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Moto.findByIdAndUpdate.mockResolvedValueOnce(null);
    const res = await request(app)
      .put("/motos/000000000000000000000099")
      .set("Authorization", `Bearer ${token}`)
      .send({ preco: 1 });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /motos/:id", () => {
  it("deve retornar 401 sem token", async () => {
    const res = await request(app).delete(`/motos/${motos[0]._id}`);
    expect(res.status).toBe(401);
  });

  it("deve remover moto e retornar 204", async () => {
    Moto.findByIdAndDelete.mockResolvedValueOnce(motos[0]);
    const res = await request(app)
      .delete(`/motos/${motos[0]._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it("deve retornar 404 para ID inexistente", async () => {
    Moto.findByIdAndDelete.mockResolvedValueOnce(null);
    const res = await request(app)
      .delete("/motos/000000000000000000000099")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
