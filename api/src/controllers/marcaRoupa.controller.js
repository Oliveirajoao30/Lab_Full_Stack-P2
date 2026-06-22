const MarcaRoupa = require("../models/nosql/MarcaRoupa");

async function listar(req, res) {
  try {
    return res.json(await MarcaRoupa.find());
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function buscarPorId(req, res) {
  try {
    const doc = await MarcaRoupa.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Marca de roupa não encontrada" });
    return res.json(doc);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function criar(req, res) {
  try {
    const doc = await MarcaRoupa.create(req.body);
    return res.status(201).json(doc);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Marca já cadastrada" });
    }
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function atualizar(req, res) {
  try {
    const doc = await MarcaRoupa.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ error: "Marca de roupa não encontrada" });
    return res.json(doc);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function deletar(req, res) {
  try {
    const doc = await MarcaRoupa.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: "Marca de roupa não encontrada" });
    return res.status(204).send();
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
