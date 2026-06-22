const bcrypt = require("bcryptjs");

module.exports = [
  {
    id: 1,
    nome: "João Victor",
    email: "joao@email.com",
    senha: bcrypt.hashSync("senha123", 1),
    role: "user",
  },
  {
    id: 2,
    nome: "Maria Silva",
    email: "maria@email.com",
    senha: bcrypt.hashSync("senha456", 1),
    role: "admin",
  },
];
