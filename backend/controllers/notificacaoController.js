const notificacaoModel = require("../models/notificacaoModel");

// Consultar preferências de notificações
async function buscarPreferencias(req, res) {
  try {
    const preferencias = await notificacaoModel.buscarPorUsuario(req.usuario.id);

    return res.status(200).json(preferencias);
  } catch (erro) {
    console.error("Erro ao consultar preferências:", erro.message);

    return res.status(500).json({
      message: "Erro ao consultar preferências."
    });
  }
}

// Salvar preferências de notificações
async function salvarPreferencias(req, res) {
  try {
    const { canal, frequencia } = req.body;

    if (
      !["app", "email"].includes(canal) ||
      !["evento", "diaria"].includes(frequencia)
    ) {
      return res.status(400).json({
        message: "Preferências inválidas."
      });
    }

    await notificacaoModel.salvar(req.usuario.id, canal, frequencia);

    return res.status(200).json({
      message: "Preferências salvas com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao salvar preferências:", erro.message);

    return res.status(500).json({
      message: "Erro ao salvar preferências."
    });
  }
}

async function listar(req, res) {
  try {
    const usuarioId = req.usuario.id;

    const notificacoes = await notificacaoModel.listarPorUsuario(usuarioId);
    const eventosDiarios = await notificacaoModel.listarEventosDiarios(usuarioId);
    console.log("DEBUG RESUMO DIÁRIO:", usuarioId, eventosDiarios);
    if (eventosDiarios.length > 0) {
      notificacoes.unshift({
        id: null,
        titulo: "Resumo diário",
        mensagem: `Você teve ${eventosDiarios.length} atualização(ões):\n` +
          eventosDiarios.map(e => `• ${e.mensagem}`).join("\n"),
        lida: true,
        criado_em: eventosDiarios[0].criado_em
      });
    }

    return res.status(200).json(notificacoes);
  } catch (erro) {
    console.error("Erro ao listar notificações:", erro.message);
    return res.status(500).json({
      message: "Erro ao listar notificações."
    });
  }
}

async function marcarLida(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID inválido." });
    }

    const alteradas = await notificacaoModel.marcarComoLida(
      id,
      req.usuario.id
    );

    if (alteradas === 0) {
      return res.status(404).json({
        message: "Notificação não encontrada."
      });
    }

    return res.status(200).json({
      message: "Notificação marcada como lida."
    });
  } catch (erro) {
    console.error("Erro ao marcar notificação:", erro.message);
    return res.status(500).json({
      message: "Erro ao marcar notificação."
    });
  }
}

module.exports = {
  buscarPreferencias,
  salvarPreferencias,
  listar,
  marcarLida
};