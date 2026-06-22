const router = require("express").Router();
const { body } = require("express-validator");
const { handleValidation } = require("../middleware/validate");
const auth = require("../middleware/auth");
const ctrl = require("../controllers/marcaRoupa.controller");

/**
 * @swagger
 * tags:
 *   name: MarcasRoupa
 *   description: CRUD de Marcas de Roupa (MongoDB)
 */

/**
 * @swagger
 * /marcasRoupa:
 *   get:
 *     summary: Lista todas as marcas de roupa
 *     tags: [MarcasRoupa]
 *     security: []
 *     responses:
 *       200:
 *         description: Lista de marcas retornada com sucesso
 */
router.get("/", ctrl.listar);

/**
 * @swagger
 * /marcasRoupa/{id}:
 *   get:
 *     summary: Busca uma marca de roupa pelo ID
 *     tags: [MarcasRoupa]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Marca encontrada
 *       404:
 *         description: Marca não encontrada
 */
router.get("/:id", ctrl.buscarPorId);

/**
 * @swagger
 * /marcasRoupa:
 *   post:
 *     summary: Cria uma nova marca de roupa (requer autenticação)
 *     tags: [MarcasRoupa]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, pais]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Nike
 *               pais:
 *                 type: string
 *                 example: Estados Unidos
 *               segmento:
 *                 type: string
 *                 enum: [luxo, casual, esportivo, outro]
 *                 example: esportivo
 *               ativa:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Marca criada com sucesso
 *       401:
 *         description: Não autorizado
 *       409:
 *         description: Marca já cadastrada
 *       422:
 *         description: Dados de entrada inválidos
 */
router.post(
  "/",
  auth,
  [
    body("nome").notEmpty().withMessage("Nome é obrigatório").trim().escape(),
    body("pais").notEmpty().withMessage("País é obrigatório").trim().escape(),
    body("segmento")
      .optional()
      .isIn(["luxo", "casual", "esportivo", "outro"])
      .withMessage("Segmento inválido"),
    handleValidation,
  ],
  ctrl.criar
);

/**
 * @swagger
 * /marcasRoupa/{id}:
 *   put:
 *     summary: Atualiza uma marca de roupa (requer autenticação)
 *     tags: [MarcasRoupa]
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
 *         description: Marca atualizada
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Marca não encontrada
 */
router.put("/:id", auth, ctrl.atualizar);

/**
 * @swagger
 * /marcasRoupa/{id}:
 *   delete:
 *     summary: Remove uma marca de roupa (requer autenticação)
 *     tags: [MarcasRoupa]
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
 *         description: Marca removida com sucesso
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Marca não encontrada
 */
router.delete("/:id", auth, ctrl.deletar);

module.exports = router;
