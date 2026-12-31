const chatModel = require("../models/chatModel");

// Pesquisar usuários para iniciar uma conversa
async function pesquisarUsuarios(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const busca = String(req.query.search || "").trim();

    const conta = await chatModel.buscarPerfil(usuarioId);

    if (!conta) {
      return res.status(401).json({
        message: "Usuário não encontrado."
      });
    }

    const tipo = conta.tipo;

    if (!["aluno", "responsavel", "secretaria"].includes(tipo)) {
      return res.status(403).json({
        message: "Perfil sem permissão para iniciar conversas."
      });
    }

    if (busca.length < 2) {
      return res.status(200).json([]);
    }

    if (busca.length > 100) {
      return res.status(400).json({
        message: "Pesquisa muito longa."
      });
    }

    const tiposPermitidos = tipo === "secretaria"
      ? ["aluno", "responsavel"]
      : ["secretaria"];

    const termo = `%${busca.replace(/[\\%_]/g, "\\$&")}%`;

    const usuarios = await chatModel.pesquisarUsuarios(
      usuarioId,
      tiposPermitidos,
      termo
    );

    return res.status(200).json(usuarios);
  } catch (erro) {
    console.error("Erro ao pesquisar usuários:", erro);

    return res.status(500).json({
      message: "Erro ao pesquisar usuários."
    });
  }
}

// Criar ou recuperar conversa
async function criarConversa(req, res) {
  try {
    const usuarioId = Number(req.usuario.id);
    const destinatarioId = Number(req.body?.userId);

    if (
      !Number.isSafeInteger(destinatarioId) ||
      destinatarioId <= 0 ||
      destinatarioId === usuarioId
    ) {
      return res.status(400).json({
        message: "Destinatário inválido."
      });
    }

    const usuarios = await chatModel.buscarParticipantes(
      usuarioId,
      destinatarioId
    );

    const remetente = usuarios.find(
      usuario => Number(usuario.id) === usuarioId
    );

    const destinatario = usuarios.find(
      usuario => Number(usuario.id) === destinatarioId
    );

    if (!remetente || !destinatario) {
      return res.status(404).json({
        message: "Usuário não encontrado."
      });
    }

    const conversaPermitida =
      (
        ["aluno", "responsavel"].includes(remetente.tipo) &&
        destinatario.tipo === "secretaria"
      ) ||
      (
        remetente.tipo === "secretaria" &&
        ["aluno", "responsavel"].includes(destinatario.tipo)
      );

    if (!conversaPermitida) {
      return res.status(403).json({
        message: "Conversa não permitida entre esses perfis."
      });
    }

    const usuario1 = Math.min(usuarioId, destinatarioId);
    const usuario2 = Math.max(usuarioId, destinatarioId);

    const conversa = await chatModel.buscarConversa(usuario1, usuario2);

    if (conversa) {
      return res.status(200).json({
        id: conversa.id,
        message: "Conversa existente."
      });
    }

    const id = await chatModel.criarConversa(usuario1, usuario2);

    return res.status(201).json({
      id,
      message: "Conversa criada com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao criar conversa:", erro);

    return res.status(500).json({
      message: "Erro ao criar conversa."
    });
  }
}

// Listar conversas do usuário
async function listarConversas(req, res) {
  try {
    const conversas = await chatModel.listarConversas(req.usuario.id);

    return res.status(200).json(conversas);
  } catch (erro) {
    console.error("Erro ao listar conversas:", erro);

    return res.status(500).json({
      message: "Erro ao listar conversas."
    });
  }
}

// Consultar mensagens
async function listarMensagens(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const conversaId = Number(req.query.conversationId);

    if (!Number.isSafeInteger(conversaId) || conversaId <= 0) {
      return res.status(400).json({
        message: "Conversa inválida."
      });
    }

    const participa = await chatModel.verificarParticipacao(
      conversaId,
      usuarioId
    );

    if (!participa) {
      return res.status(404).json({
        message: "Conversa não encontrada."
      });
    }

    const mensagens = await chatModel.listarMensagens(
      conversaId,
      usuarioId
    );

    return res.status(200).json(mensagens);
  } catch (erro) {
    console.error("Erro ao buscar mensagens:", erro);

    return res.status(500).json({
      message: "Erro ao buscar mensagens."
    });
  }
}

// Enviar mensagem
async function enviarMensagem(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const conversaId = Number(req.body?.conversationId);
    const mensagem = req.body?.message;

    if (
      !Number.isSafeInteger(conversaId) ||
      conversaId <= 0 ||
      typeof mensagem !== "string" ||
      !mensagem.trim()
    ) {
      return res.status(400).json({
        message: "Dados da mensagem inválidos."
      });
    }

    const participa = await chatModel.verificarParticipacao(
      conversaId,
      usuarioId
    );

    if (!participa) {
      return res.status(404).json({
        message: "Conversa não encontrada."
      });
    }

    const id = await chatModel.enviarMensagem(
      conversaId,
      usuarioId,
      mensagem.trim()
    );

    return res.status(201).json({
      id,
      sender: "me",
      text: mensagem.trim(),
      timestamp: new Date().toISOString()
    });
  } catch (erro) {
    console.error("Erro ao enviar mensagem:", erro);

    return res.status(500).json({
      message: "Erro ao enviar mensagem."
    });
  }
}

// Consultar foto de um contato autorizado
async function obterFotoContato(req, res) {
  try {
    const usuarioId = Number(req.usuario.id);
    const contatoId = Number(req.params.id);

    if (!Number.isSafeInteger(contatoId) || contatoId <= 0) {
      return res.status(400).json({ message: "Contato inválido." });
    }

    const conversa = await chatModel.buscarConversa(
      Math.min(usuarioId, contatoId),
      Math.max(usuarioId, contatoId)
    );

    if (!conversa) {
      return res.status(404).json({ message: "Contato não encontrado." });
    }

    const participantes = await chatModel.buscarParticipantes(usuarioId, contatoId);
    const remetente = participantes.find(u => Number(u.id) === usuarioId);
    const destinatario = participantes.find(u => Number(u.id) === contatoId);

    const permitido = remetente && destinatario && (
      (["aluno", "responsavel"].includes(remetente.tipo) && destinatario.tipo === "secretaria") ||
      (remetente.tipo === "secretaria" && ["aluno", "responsavel"].includes(destinatario.tipo))
    );

    if (!permitido) {
      return res.status(404).json({ message: "Contato não encontrado." });
    }

    const contato = await chatModel.buscarFotoContato(contatoId);

    if (!contato?.foto_perfil) {
      return res.status(204).end();
    }

    const imagem = contato.foto_perfil;
    let tipo = "image/jpeg";

    if (imagem.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
      tipo = "image/png";
    } else if (
      imagem.subarray(0, 4).toString() === "RIFF" &&
      imagem.subarray(8, 12).toString() === "WEBP"
    ) {
      tipo = "image/webp";
    }

    res.setHeader("Content-Type", tipo);
    res.setHeader("Cache-Control", "private, no-store");

    return res.send(imagem);
  } catch (erro) {
    console.error("Erro ao buscar foto do contato:", erro.message);
    return res.status(500).json({ message: "Erro ao buscar foto do contato." });
  }
}

module.exports = {
  pesquisarUsuarios,
  criarConversa,
  listarConversas,
  listarMensagens,
  enviarMensagem,
  obterFotoContato
};