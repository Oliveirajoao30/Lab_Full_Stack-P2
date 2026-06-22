const Moto = require("../models/nosql/Moto");

async function listar(req, res) {
  try {
    return res.json(await Moto.find());
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function buscarPorId(req, res) {
  try {
    const doc = await Moto.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Moto não encontrada" });
    return res.json(doc);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function criar(req, res) {
  try {
    const doc = await Moto.create(req.body);
    return res.status(201).json(doc);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function atualizar(req, res) {
  try {
    const doc = await Moto.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ error: "Moto não encontrada" });
    return res.json(doc);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function deletar(req, res) {
  try {
    const doc = await Moto.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: "Moto não encontrada" });
    return res.status(204).send();
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
