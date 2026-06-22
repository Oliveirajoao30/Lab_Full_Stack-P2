const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/sql/Usuario");

async function register(req, res) {
  try {
    const { nome, email, senha } = req.body;
    const hash = await bcrypt.hash(senha, 10);
    const usuario = await Usuario.create({ nome, email, senha: hash });
    return res.status(201).json({ id: usuario.id, email: usuario.email, nome: usuario.nome });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "E-mail já cadastrado" });
    }
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

async function login(req, res) {
  try {
    const { email, senha } = req.body;
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) return res.status(401).json({ error: "Credenciais inválidas" });
    const valid = await bcrypt.compare(senha, usuario.senha);
    if (!valid) return res.status(401).json({ error: "Credenciais inválidas" });
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, role: usuario.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    return res.json({ token });
  } catch {
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
}

module.exports = { register, login };
