const express = require("express");
const router = express.Router();

const autenticarToken = require("../middlewares/autenticarToken");
const comunicadoController = require("../controllers/comunicadoController");

// Publicar comunicado — somente secretaria
router.post("/", autenticarToken, comunicadoController.publicar);

// Consultar comunicados — usuários autenticados
router.get("/", autenticarToken, comunicadoController.buscarTodos);

module.exports = router;