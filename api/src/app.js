const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const authRoute = require("./routes/auth.route");
const carroRoute = require("./routes/carro.route");
const motoRoute = require("./routes/moto.route");
const marcaRoupaRoute = require("./routes/marcaRoupa.route");
const usuarioRoute = require("./routes/usuario.route");

const app = express();

// OWASP A05 — Security Misconfiguration: cabeçalhos HTTP seguros
// CSP desativado para permitir que o Swagger UI carregue seus assets
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());

// Limita payload a 10kb — previne ataques de payload gigante
app.use(express.json({ limit: "10kb" }));

// OWASP A07 — Rate limiting: 100 requisições por 15 minutos por IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Muitas requisições. Tente novamente em 15 minutos." },
});
app.use(limiter);

// Documentação Swagger — http://localhost:3000/api-docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas
app.use("/auth", authRoute);
app.use("/carros", carroRoute);
app.use("/motos", motoRoute);
app.use("/marcasRoupa", marcaRoupaRoute);
app.use("/usuarios", usuarioRoute);

module.exports = app;
