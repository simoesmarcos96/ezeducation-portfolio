const express = require("express");
const router = express.Router();

const autenticarToken = require("../middlewares/autenticarToken");
const solicitacaoController = require("../controllers/solicitacaoController");

// Criar solicitação
router.post("/", autenticarToken, solicitacaoController.criar);

// Consultar próprias solicitações
router.get("/minhas", autenticarToken, solicitacaoController.buscarMinhas);

// Editar solicitação
router.patch("/:id", autenticarToken, solicitacaoController.editar);

// Excluir solicitação
router.delete("/:id", autenticarToken, solicitacaoController.excluir);

// Consultar todas — somente secretaria
router.get("/", autenticarToken, solicitacaoController.buscarTodas);

// Atualizar status — somente secretaria
router.patch("/:id/status", autenticarToken, solicitacaoController.atualizarStatus);

module.exports = router;