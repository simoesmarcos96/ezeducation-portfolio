const express = require("express");
const router = express.Router();

const autenticarToken = require("../middlewares/autenticarToken");
const avaliacaoController = require("../controllers/avaliacaoController");

// Registrar ou atualizar avaliação
router.put("/minha", autenticarToken, avaliacaoController.salvar);

// Consultar avaliação do usuário autenticado
router.get("/minha", autenticarToken, avaliacaoController.buscarMinha);

// Consultar todas as avaliações — somente secretaria
router.get("/", autenticarToken, avaliacaoController.buscarTodas);

module.exports = router;