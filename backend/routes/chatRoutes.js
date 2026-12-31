const express = require("express");
const router = express.Router();

const autenticarToken = require("../middlewares/autenticarToken");
const chatController = require("../controllers/chatController");

// Pesquisar usuários
router.get("/users", autenticarToken, chatController.pesquisarUsuarios);

// Criar ou recuperar conversa
router.post("/conversations", autenticarToken, chatController.criarConversa);

// Listar conversas
router.get("/conversations", autenticarToken, chatController.listarConversas);

// Consultar mensagens
router.get("/messages", autenticarToken, chatController.listarMensagens);

// Enviar mensagem
router.post("/messages", autenticarToken, chatController.enviarMensagem);

// Foto de perfil
router.get("/users/:id/photo", autenticarToken, chatController.obterFotoContato);
module.exports = router;