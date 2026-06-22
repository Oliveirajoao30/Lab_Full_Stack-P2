const Carro = require("../models/nosql/Carro");

async function listar(req, res) {
  try {
    const carros = await Carro.find();
    return res.json(carros);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function buscarPorId(req, res) {
  try {
    const doc = await Carro.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Carro não encontrado" });
    return res.json(doc);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function criar(req, res) {
  try {
    const doc = await Carro.create(req.body);
    return res.status(201).json(doc);
  } catch (err) {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function atualizar(req, res) {
  try {
    const doc = await Carro.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ error: "Carro não encontrado" });
    return res.json(doc);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function deletar(req, res) {
  try {
    const doc = await Carro.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: "Carro não encontrado" });
    return res.status(204).send();
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
