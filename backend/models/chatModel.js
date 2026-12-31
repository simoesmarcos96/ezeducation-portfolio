const conexao = require("../config/database");

// Consultar o perfil do usuário
async function buscarPerfil(usuarioId) {
  const [contas] = await conexao.execute(
    "SELECT tipo FROM usuarios WHERE id = ?",
    [usuarioId]
  );

  return contas[0] || null;
}

// Pesquisar usuários disponíveis para conversar
async function pesquisarUsuarios(usuarioId, tiposPermitidos, termo) {
  const [usuarios] = await conexao.execute(
    `SELECT id, nome, tipo
     FROM usuarios
     WHERE id <> ?
       AND tipo IN (?, ?)
       AND nome LIKE ?
     ORDER BY nome ASC
     LIMIT 20`,
    [
      usuarioId,
      tiposPermitidos[0],
      tiposPermitidos[1] || tiposPermitidos[0],
      termo
    ]
  );

  return usuarios;
}

// Consultar os perfis dos participantes
async function buscarParticipantes(usuarioId, destinatarioId) {
  const [usuarios] = await conexao.execute(
    "SELECT id, tipo FROM usuarios WHERE id IN (?, ?)",
    [usuarioId, destinatarioId]
  );

  return usuarios;
}

// Buscar conversa existente
async function buscarConversa(usuario1, usuario2) {
  const [conversas] = await conexao.execute(
    `SELECT id FROM conversas
     WHERE (usuario1_id = ? AND usuario2_id = ?)
        OR (usuario1_id = ? AND usuario2_id = ?)
     LIMIT 1`,
    [usuario1, usuario2, usuario2, usuario1]
  );

  return conversas[0] || null;
}

// Criar conversa
async function criarConversa(usuario1, usuario2) {
  const [resultado] = await conexao.execute(
    `INSERT INTO conversas (usuario1_id, usuario2_id)
     VALUES (?, ?)`,
    [usuario1, usuario2]
  );

  return resultado.insertId;
}

// Listar conversas do usuário
async function listarConversas(usuarioId) {
  const [conversas] = await conexao.execute(
    `SELECT
      c.id,
      u.id AS contactId,
      u.nome AS name,
      u.tipo AS role,
      COALESCE((
        SELECT m.conteudo
        FROM mensagens m
        WHERE m.conversa_id = c.id
        ORDER BY m.criado_em DESC, m.id DESC
        LIMIT 1
      ), '') AS lastMessage,
      COALESCE((
        SELECT DATE_FORMAT(m.criado_em, '%d/%m %H:%i')
        FROM mensagens m
        WHERE m.conversa_id = c.id
        ORDER BY m.criado_em DESC, m.id DESC
        LIMIT 1
      ), '') AS time,
      (
      SELECT COUNT(*)
      FROM mensagens m
      WHERE m.conversa_id = c.id
      AND m.remetente_id <> ?
      AND m.lida = 0
      ) AS unread
     FROM conversas c
     JOIN usuarios u
       ON u.id = CASE
         WHEN c.usuario1_id = ? THEN c.usuario2_id
         ELSE c.usuario1_id
       END
     JOIN usuarios u1 ON u1.id = c.usuario1_id
     JOIN usuarios u2 ON u2.id = c.usuario2_id
     WHERE (c.usuario1_id = ? OR c.usuario2_id = ?)
       AND (
         (u1.tipo = 'secretaria' AND u2.tipo IN ('aluno', 'responsavel'))
         OR
         (u2.tipo = 'secretaria' AND u1.tipo IN ('aluno', 'responsavel'))
       )
     ORDER BY c.id DESC`,
    [usuarioId, usuarioId, usuarioId, usuarioId]
  );

  return conversas;
}

// Verificar se o usuário participa de uma conversa permitida
async function verificarParticipacao(conversaId, usuarioId) {
  const [conversas] = await conexao.execute(
    `SELECT c.id
     FROM conversas c
     INNER JOIN usuarios u1 ON u1.id = c.usuario1_id
     INNER JOIN usuarios u2 ON u2.id = c.usuario2_id
     WHERE c.id = ?
       AND (c.usuario1_id = ? OR c.usuario2_id = ?)
       AND (
         (u1.tipo = 'secretaria' AND u2.tipo IN ('aluno', 'responsavel'))
         OR
         (u2.tipo = 'secretaria' AND u1.tipo IN ('aluno', 'responsavel'))
       )`,
    [conversaId, usuarioId, usuarioId]
  );

  return conversas.length > 0;
}

// Listar mensagens de uma conversa
async function listarMensagens(conversaId, usuarioId) {
  const [mensagens] = await conexao.execute(
    `SELECT
       id,
       CASE WHEN remetente_id = ? THEN 'me'
            ELSE 'contact' END AS sender,
       conteudo AS text,
       criado_em AS timestamp
     FROM mensagens
     WHERE conversa_id = ?
     ORDER BY criado_em ASC, id ASC`,
    [usuarioId, conversaId]
  );

  await conexao.execute(
    `UPDATE mensagens
     SET lida = 1
     WHERE conversa_id = ?
       AND remetente_id <> ?
       AND lida = 0`,
    [conversaId, usuarioId]
  );

  return mensagens;
}

// Enviar mensagem
async function enviarMensagem(conversaId, usuarioId, mensagem) {
  const [resultado] = await conexao.execute(
    `INSERT INTO mensagens
       (conversa_id, remetente_id, conteudo)
     VALUES (?, ?, ?)`,
    [conversaId, usuarioId, mensagem]
  );

  return resultado.insertId;
}

async function buscarFotoContato(usuarioId) {
  const [usuarios] = await conexao.execute(
    "SELECT foto_perfil FROM usuarios WHERE id = ?",
    [usuarioId]
  );

  return usuarios[0] || null;
}

module.exports = {
  buscarPerfil,
  pesquisarUsuarios,
  buscarParticipantes,
  buscarConversa,
  criarConversa,
  listarConversas,
  verificarParticipacao,
  listarMensagens,
  enviarMensagem,
  buscarFotoContato
};