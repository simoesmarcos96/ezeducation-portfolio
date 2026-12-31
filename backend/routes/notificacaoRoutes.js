const express = require("express");
const router = express.Router();

const autenticarToken = require("../middlewares/autenticarToken");
const notificacaoController = require("../controllers/notificacaoController");

// Consultar preferências de notificações
router.get(
  "/preferencias",
  autenticarToken,
  notificacaoController.buscarPreferencias
);

// Salvar preferências de notificações
router.put(
  "/preferencias",
  autenticarToken,
  notificacaoController.salvarPreferencias
);

router.get("/", autenticarToken, notificacaoController.listar);

router.patch("/:id/lida", autenticarToken, notificacaoController.marcarLida);

module.exports = router;