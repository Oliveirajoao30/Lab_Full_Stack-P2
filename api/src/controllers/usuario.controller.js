const bcrypt = require("bcryptjs");
const Usuario = require("../models/sql/Usuario");

const SAFE_ATTRS = { exclude: ["senha"] };

async function listar(req, res) {
  try {
    return res.json(await Usuario.findAll({ attributes: SAFE_ATTRS }));
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function buscarPorId(req, res) {
  try {
    const u = await Usuario.findByPk(req.params.id, { attributes: SAFE_ATTRS });
    if (!u) return res.status(404).json({ error: "Usuário não encontrado" });
    return res.json(u);
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function criar(req, res) {
  try {
    const { nome, email, senha } = req.body;
    const hash = await bcrypt.hash(senha, 10);
    const u = await Usuario.create({ nome, email, senha: hash });
    return res.status(201).json({ id: u.id, nome: u.nome, email: u.email });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "E-mail já cadastrado" });
    }
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function atualizar(req, res) {
  try {
    const u = await Usuario.findByPk(req.params.id);
    if (!u) return res.status(404).json({ error: "Usuário não encontrado" });
    const { nome, email } = req.body;
    await u.update({ nome, email });
    return res.json({ id: u.id, nome: u.nome, email: u.email });
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function deletar(req, res) {
  try {
    const u = await Usuario.findByPk(req.params.id);
    if (!u) return res.status(404).json({ error: "Usuário não encontrado" });
    await u.destroy();
    return res.status(204).send();
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
