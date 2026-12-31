const express = require("express");
const router = express.Router();

const autenticarToken = require("../middlewares/autenticarToken");
const contatoController = require("../controllers/contatoController");

// Enviar mensagem pelo formulário público
router.post("/", contatoController.criarMensagem);

// Consultar mensagens — somente secretaria
router.get("/", autenticarToken, contatoController.listarMensagens);

// Atualizar status — somente secretaria
router.patch("/:id/status", autenticarToken, contatoController.atualizarStatus);

module.exports = router;