const router = require("express").Router();
const { body } = require("express-validator");
const { handleValidation } = require("../middleware/validate");
const auth = require("../middleware/auth");
const ctrl = require("../controllers/moto.controller");

/**
 * @swagger
 * tags:
 *   name: Motos
 *   description: CRUD de Motos (MongoDB)
 */

/**
 * @swagger
 * /motos:
 *   get:
 *     summary: Lista todas as motos
 *     tags: [Motos]
 *     security: []
 *     responses:
 *       200:
 *         description: Lista de motos retornada com sucesso
 */
router.get("/", ctrl.listar);

/**
 * @swagger
 * /motos/{id}:
 *   get:
 *     summary: Busca uma moto pelo ID
 *     tags: [Motos]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Moto encontrada
 *       404:
 *         description: Moto não encontrada
 */
router.get("/:id", ctrl.buscarPorId);

/**
 * @swagger
 * /motos:
 *   post:
 *     summary: Cria uma nova moto (requer autenticação)
 *     tags: [Motos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [marca, modelo, ano, cilindrada, preco]
 *             properties:
 *               marca:
 *                 type: string
 *                 example: Honda
 *               modelo:
 *                 type: string
 *                 example: CB 500
 *               ano:
 *                 type: integer
 *                 example: 2021
 *               cilindrada:
 *                 type: number
 *                 example: 500
 *               preco:
 *                 type: number
 *                 example: 35000
 *     responses:
 *       201:
 *         description: Moto criada com sucesso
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
    body("cilindrada").isFloat({ min: 50 }).withMessage("Cilindrada mínima é 50"),
    body("preco").isFloat({ min: 0 }).withMessage("Preço inválido"),
    handleValidation,
  ],
  ctrl.criar
);

/**
 * @swagger
 * /motos/{id}:
 *   put:
 *     summary: Atualiza uma moto existente (requer autenticação)
 *     tags: [Motos]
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
 *     responses:
 *       200:
 *         description: Moto atualizada
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Moto não encontrada
 */
router.put("/:id", auth, ctrl.atualizar);

/**
 * @swagger
 * /motos/{id}:
 *   delete:
 *     summary: Remove uma moto (requer autenticação)
 *     tags: [Motos]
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
 *         description: Moto removida com sucesso
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Moto não encontrada
 */
router.delete("/:id", auth, ctrl.deletar);

module.exports = router;
