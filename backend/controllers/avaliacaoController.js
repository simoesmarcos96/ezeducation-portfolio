const avaliacaoModel = require("../models/avaliacaoModel");

// Registrar ou atualizar avaliação
async function salvar(req, res) {
  try {
    const { estrelas, comentario } = req.body;

    if (!Number.isInteger(estrelas) || estrelas < 1 || estrelas > 5) {
      return res.status(400).json({
        message: "Escolha uma avaliação de 1 a 5 estrelas."
      });
    }

    if (
      comentario !== undefined &&
      comentario !== null &&
      typeof comentario !== "string"
    ) {
      return res.status(400).json({
        message: "Comentário inválido."
      });
    }

    const texto = (comentario || "").trim();

    if (texto.length > 1000) {
      return res.status(400).json({
        message: "O comentário deve ter no máximo 1000 caracteres."
      });
    }

    await avaliacaoModel.salvar(req.usuario.id, estrelas, texto);

    return res.status(200).json({
      message: "Avaliação salva com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao salvar avaliação:", erro.message);

    return res.status(500).json({
      message: "Erro ao salvar avaliação."
    });
  }
}

// Consultar avaliação do usuário autenticado
async function buscarMinha(req, res) {
  try {
    const avaliacao = await avaliacaoModel.buscarPorUsuario(req.usuario.id);

    return res.status(200).json(avaliacao);
  } catch (erro) {
    console.error("Erro ao consultar avaliação:", erro.message);

    return res.status(500).json({
      message: "Erro ao consultar avaliação."
    });
  }
}

// Consultar todas as avaliações — somente secretaria
async function buscarTodas(req, res) {
  try {
    if (req.usuario.tipo !== "secretaria") {
      return res.status(403).json({
        message: "Apenas a secretaria pode consultar as avaliações."
      });
    }

    const resultado = await avaliacaoModel.buscarTodas();

    return res.status(200).json(resultado);
  } catch (erro) {
    console.error("Erro ao consultar avaliações:", erro.message);

    return res.status(500).json({
      message: "Erro ao consultar avaliações."
    });
  }
}

module.exports = {
  salvar,
  buscarMinha,
  buscarTodas
};