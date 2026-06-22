const router = require("express").Router();
const { body } = require("express-validator");
const { handleValidation } = require("../middleware/validate");
const auth = require("../middleware/auth");
const ctrl = require("../controllers/carro.controller");

/**
 * @swagger
 * tags:
 *   name: Carros
 *   description: CRUD de Carros (MongoDB)
 */

/**
 * @swagger
 * /carros:
 *   get:
 *     summary: Lista todos os carros
 *     tags: [Carros]
 *     security: []
 *     responses:
 *       200:
 *         description: Lista de carros retornada com sucesso
 */
router.get("/", ctrl.listar);

/**
 * @swagger
 * /carros/{id}:
 *   get:
 *     summary: Busca um carro pelo ID
 *     tags: [Carros]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do carro (MongoDB ObjectId)
 *     responses:
 *       200:
 *         description: Carro encontrado
 *       404:
 *         description: Carro não encontrado
 */
router.get("/:id", ctrl.buscarPorId);

/**
 * @swagger
 * /carros:
 *   post:
 *     summary: Cria um novo carro (requer autenticação)
 *     tags: [Carros]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [marca, modelo, ano, preco]
 *             properties:
 *               marca:
 *                 type: string
 *                 example: Toyota
 *               modelo:
 *                 type: string
 *                 example: Corolla
 *               ano:
 *                 type: integer
 *                 example: 2022
 *               preco:
 *                 type: number
 *                 example: 120000
 *               cor:
 *                 type: string
 *                 example: Branco
 *     responses:
 *       201:
 *         description: Carro criado com sucesso
 *       401:
 *         description: Não autorizado
 *       422:
 *         description: Dados de entrada inválidos
 */
router.post(
  "/",
  auth,
  [
    body("marca").notEmpty().withMessage("Marca é obrigatória").trim().escape(),
    body("modelo").notEmpty().withMessage("Modelo é obrigatório").trim().escape(),
    body("ano").isInt({ min: 1900, max: 2100 }).withMessage("Ano inválido"),
    body("preco").isFloat({ min: 0 }).withMessage("Preço inválido"),
    handleValidation,
  ],
  ctrl.criar
);

/**
 * @swagger
 * /carros/{id}:
 *   put:
 *     summary: Atualiza um carro existente (requer autenticação)
 *     tags: [Carros]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               marca:
 *                 type: string
 *               modelo:
 *                 type: string
 *               ano:
 *                 type: integer
 *               preco:
 *                 type: number
 *               cor:
 *                 type: string
 *     responses:
 *       200:
 *         description: Carro atualizado
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Carro não encontrado
 */
router.put("/:id", auth, ctrl.atualizar);

/**
 * @swagger
 * /carros/{id}:
 *   delete:
 *     summary: Remove um carro (requer autenticação)
 *     tags: [Carros]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Carro removido com sucesso
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Carro não encontrado
 */
router.delete("/:id", auth, ctrl.deletar);

module.exports = router;
