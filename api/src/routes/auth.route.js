const router = require("express").Router();
const { body } = require("express-validator");
const { handleValidation } = require("../middleware/validate");
const { register, login } = require("../controllers/auth.controller");

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Autenticação e registro de usuários
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Registra um novo usuário no sistema
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: João Victor
 *               email:
 *                 type: string
 *                 format: email
 *                 example: joao@email.com
 *               senha:
 *                 type: string
 *                 minLength: 6
 *                 example: senha123
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 *       409:
 *         description: E-mail já cadastrado
 *       422:
 *         description: Dados de entrada inválidos
 */
router.post(
  "/register",
  [
    body("nome").notEmpty().withMessage("Nome é obrigatório").trim().escape(),
    body("email").isEmail().withMessage("E-mail inválido").normalizeEmail(),
    body("senha").isLength({ min: 6 }).withMessage("Senha deve ter no mínimo 6 caracteres"),
    handleValidation,
  ],
  register
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Autentica o usuário e retorna um token JWT
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: joao@email.com
 *               senha:
 *                 type: string
 *                 example: senha123
 *     responses:
 *       200:
 *         description: Token JWT gerado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       401:
 *         description: Credenciais inválidas
 *       422:
 *         description: Dados de entrada inválidos
 */
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("E-mail inválido").normalizeEmail(),
    body("senha").notEmpty().withMessage("Senha é obrigatória"),
    handleValidation,
  ],
  login
);

module.exports = router;
