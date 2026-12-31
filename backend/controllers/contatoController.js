const contatoModel = require("../models/contatoModel");

// Receber mensagens do formulário Contato e Ajuda
async function criarMensagem(req, res) {
  try {
    const { nome, email, assunto, mensagem } = req.body;

    if (
      typeof nome !== "string" ||
      typeof email !== "string" ||
      typeof assunto !== "string" ||
      typeof mensagem !== "string" ||
      !nome.trim() ||
      !email.trim() ||
      !assunto.trim() ||
      !mensagem.trim()
    ) {
      return res.status(400).json({
        message: "Preencha todos os campos."
      });
    }

    if (
      nome.trim().length > 100 ||
      email.trim().length > 150 ||
      assunto.trim().length > 200 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      mensagem.trim().length > 5000
    ) {
      return res.status(400).json({
        message: "Verifique os dados informados."
      });
    }

    await contatoModel.criarMensagem(
      nome.trim(),
      email.trim(),
      assunto.trim(),
      mensagem.trim()
    );

    return res.status(201).json({
      message: "Mensagem enviada com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao receber contato:", erro.message);

    return res.status(500).json({
      message: "Erro ao enviar mensagem."
    });
  }
}

// Consultar mensagens — somente secretaria
async function listarMensagens(req, res) {
  try {
    if (req.usuario.tipo !== "secretaria") {
      return res.status(403).json({
        message: "Apenas a secretaria pode consultar mensagens de contato."
      });
    }

    const mensagens = await contatoModel.listarMensagens();

    return res.status(200).json(mensagens);

  } catch (erro) {
    console.error("Erro ao consultar mensagens:", erro.message);

    return res.status(500).json({
      message: "Erro ao consultar mensagens de contato."
    });
  }
}

// Atualizar status — somente secretaria
async function atualizarStatus(req, res) {
  try {
    if (req.usuario.tipo !== "secretaria") {
      return res.status(403).json({
        message: "Apenas a secretaria pode atualizar mensagens."
      });
    }

    const id = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "ID da mensagem inválido."
      });
    }

    if (!["pendente", "respondida"].includes(status)) {
      return res.status(400).json({
        message: "Status inválido."
      });
    }

    const linhasAfetadas = await contatoModel.atualizarStatus(id, status);

    if (linhasAfetadas === 0) {
      return res.status(404).json({
        message: "Mensagem não encontrada."
      });
    }

    return res.status(200).json({
      message: "Status atualizado com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao atualizar mensagem:", erro.message);

    return res.status(500).json({
      message: "Erro ao atualizar status da mensagem."
    });
  }
}

module.exports = {
  criarMensagem,
  listarMensagens,
  atualizarStatus
};