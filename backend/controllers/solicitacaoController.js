const solicitacaoModel = require("../models/solicitacaoModel");
const notificacaoModel = require("../models/notificacaoModel");
const { enviarNotificacao } = require("../services/notificacaoEmailService");
// Criar solicitação
async function criar(req, res) {
  try {
    if (!["aluno", "responsavel"].includes(req.usuario.tipo)) {
      return res.status(403).json({
        message: "Apenas alunos e responsáveis podem criar solicitações."
      });
    }

    const { titulo, descricao } = req.body;

    if (
      typeof titulo !== "string" ||
      typeof descricao !== "string" ||
      !titulo.trim() ||
      !descricao.trim() ||
      titulo.trim().length > 150
    ) {
      return res.status(400).json({
        message: "Informe o título e a descrição."
      });
    }

    const id = await solicitacaoModel.criar(
      req.usuario.id,
      titulo.trim(),
      descricao.trim()
    );

    return res.status(201).json({
      message: "Solicitação registrada com sucesso!",
      id
    });
  } catch (erro) {
    console.error("Erro ao criar solicitação:", erro.message);
    return res.status(500).json({
      message: "Erro ao registrar solicitação."
    });
  }
}

// Consultar solicitações do próprio usuário
async function buscarMinhas(req, res) {
  try {
    const solicitacoes = await solicitacaoModel.buscarMinhas(req.usuario.id);
    return res.status(200).json(solicitacoes);
  } catch (erro) {
    console.error("Erro ao consultar solicitações:", erro.message);
    return res.status(500).json({
      message: "Erro ao consultar solicitações."
    });
  }
}

// Editar solicitação aberta do próprio usuário
async function editar(req, res) {
  try {
    if (!["aluno", "responsavel"].includes(req.usuario.tipo)) {
      return res.status(403).json({
        message: "Você não tem permissão para editar solicitações."
      });
    }

    const { id } = req.params;
    const { titulo, descricao } = req.body;

    if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({ message: "ID inválido." });
    }

    if (
      typeof titulo !== "string" ||
      typeof descricao !== "string" ||
      !titulo.trim() ||
      !descricao.trim() ||
      titulo.trim().length > 150
    ) {
      return res.status(400).json({
        message: "Informe título e descrição válidos (título até 150 caracteres)."
      });
    }

    const alteradas = await solicitacaoModel.editar(
      Number(id),
      req.usuario.id,
      titulo.trim(),
      descricao.trim()
    );

    if (alteradas === 0) {
      return res.status(404).json({
        message: "Solicitação não encontrada ou não está aberta para edição."
      });
    }

    return res.status(200).json({
      message: "Solicitação atualizada com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao editar solicitação:", erro.message);
    return res.status(500).json({
      message: "Erro ao editar solicitação."
    });
  }
}

// Excluir solicitação aberta do próprio usuário
async function excluir(req, res) {
  try {
    if (!["aluno", "responsavel"].includes(req.usuario.tipo)) {
      return res.status(403).json({
        message: "Você não tem permissão para excluir solicitações."
      });
    }

    const { id } = req.params;

    if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "ID inválido."
      });
    }

    const excluidas = await solicitacaoModel.excluir(
      Number(id),
      req.usuario.id
    );

    if (excluidas === 0) {
      return res.status(404).json({
        message: "Solicitação não encontrada ou não está aberta para exclusão."
      });
    }

    return res.status(200).json({
      message: "Solicitação excluída com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao excluir solicitação:", erro.message);
    return res.status(500).json({
      message: "Erro ao excluir solicitação."
    });
  }
}

// Consultar todas as solicitações — somente secretaria
async function buscarTodas(req, res) {
  try {
    if (req.usuario.tipo !== "secretaria") {
      return res.status(403).json({
        message: "Apenas a secretaria pode consultar todas as solicitações."
      });
    }

    const solicitacoes = await solicitacaoModel.buscarTodas();
    return res.status(200).json(solicitacoes);
  } catch (erro) {
    console.error("Erro ao consultar solicitações:", erro.message);
    return res.status(500).json({
      message: "Erro ao consultar solicitações."
    });
  }
}

// Atualizar status — somente secretaria
async function atualizarStatus(req, res) {
  try {
    if (req.usuario.tipo !== "secretaria") {
      return res.status(403).json({
        message: "Apenas a secretaria pode atualizar o status."
      });
    }

    const { status } = req.body;
    const { id } = req.params;
    const statusPermitidos = [
      "aberta",
      "em_andamento",
      "concluida",
      "cancelada"
    ];

    if (!statusPermitidos.includes(status)) {
      return res.status(400).json({
        message: "Status inválido."
      });
    }

    const solicitacao = await solicitacaoModel.buscarPorId(Number(id));
    const alteradas = await solicitacaoModel.atualizarStatus(
      Number(id),
      status
    );

    if (alteradas === 0) {
      return res.status(404).json({
        message: "Solicitação não encontrada."
      });
    }

    console.log("DEBUG NOTIFICAÇÃO:", {
      solicitacao,
      novoStatus: status,
      alteradas
    });

    if (solicitacao && solicitacao.status !== status) {
      const preferencias = await notificacaoModel.buscarPorUsuario(
        solicitacao.usuario_id
      );

      if (preferencias.frequencia === "diaria") {
  await notificacaoModel.criar(
    solicitacao.usuario_id,
    "Solicitação atualizada",
    `Sua solicitação "${solicitacao.titulo}" teve o status alterado para "${status}".`,
    preferencias.canal,
    "diaria"
  );
}

      if (preferencias.canal === "app" && preferencias.frequencia === "evento") {
        await notificacaoModel.criar(
          solicitacao.usuario_id,
          "Solicitação atualizada",
          `Sua solicitação "${solicitacao.titulo}" teve o status alterado para "${status}".`
        );
      }

    if (preferencias.canal === "email" && preferencias.frequencia === "evento") {
      try {
        await enviarNotificacao(
          solicitacao.email_usuario,
          "Solicitação atualizada - EzEducation",
          `Sua solicitação "${solicitacao.titulo}" teve o status alterado para "${status}".`
        );
      } catch (erroEmail) {
        console.error("Erro ao enviar e-mail:", erroEmail.message);
      }
    }
  }
    return res.status(200).json({
      message: "Status atualizado com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao atualizar status:", erro.message);
    return res.status(500).json({
      message: "Erro ao atualizar status."
    });
  }
}

module.exports = {
  criar,
  buscarMinhas,
  editar,
  excluir,
  buscarTodas,
  atualizarStatus
};