const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
require("dotenv").config({ path: envFile });

const app = require("./app");
const { connectMongo } = require("./config/mongo");
const { sequelize } = require("./config/postgres");

const PORT = process.env.PORT || 3000;

async function start() {
  await connectMongo();
  await sequelize.authenticate();
  // Cria as tabelas SQL automaticamente se não existirem
  await sequelize.sync();
  console.log("PostgreSQL sincronizado");
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`Swagger disponível em http://localhost:${PORT}/api-docs`);
  });
}

start().catch((err) => {
  console.error("Falha ao iniciar o servidor:", err);
  process.exit(1);
});
