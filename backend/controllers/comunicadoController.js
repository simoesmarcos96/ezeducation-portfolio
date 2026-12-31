const comunicadoModel = require("../models/comunicadoModel");

// Publicar comunicado — somente secretaria
async function publicar(req, res) {
  try {
    if (req.usuario.tipo !== "secretaria") {
      return res.status(403).json({
        message: "Apenas a secretaria pode publicar comunicados."
      });
    }

    const { titulo, mensagem } = req.body;

    if (
      typeof titulo !== "string" ||
      typeof mensagem !== "string" ||
      !titulo.trim() ||
      !mensagem.trim() ||
      titulo.trim().length > 255
    ) {
      return res.status(400).json({
        message: "Informe um título de até 255 caracteres e uma mensagem."
      });
    }

    const id = await comunicadoModel.publicar(
      titulo.trim(),
      mensagem.trim(),
      req.usuario.id
    );

    return res.status(201).json({
      message: "Comunicado publicado com sucesso!",
      id
    });
  } catch (erro) {
    console.error("Erro ao publicar comunicado:", erro.message);

    return res.status(500).json({
      message: "Erro ao publicar comunicado."
    });
  }
}

// Consultar comunicados — usuários autenticados
async function buscarTodos(req, res) {
  try {
    const comunicados = await comunicadoModel.buscarTodos();

    return res.status(200).json(comunicados);
  } catch (erro) {
    console.error("Erro ao consultar comunicados:", erro.message);

    return res.status(500).json({
      message: "Erro ao consultar comunicados."
    });
  }
}

module.exports = {
  publicar,
  buscarTodos
};