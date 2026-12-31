const conexao = require("../config/database");

// Consultar preferências do usuário
async function buscarPorUsuario(usuarioId) {
  const [registros] = await conexao.execute(
    `SELECT canal, frequencia
     FROM preferencias_notificacoes
     WHERE usuario_id = ?`,
    [usuarioId]
  );

  return registros[0] || { canal: "app", frequencia: "evento" };
}

// Salvar ou atualizar preferências
async function salvar(usuarioId, canal, frequencia) {
  await conexao.execute(
    `INSERT INTO preferencias_notificacoes
     (usuario_id, canal, frequencia)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE
       canal = VALUES(canal),
       frequencia = VALUES(frequencia)`,
    [usuarioId, canal, frequencia]
  );
}

// Criar notificação para um usuário
async function criar(usuarioId, titulo, mensagem) {
  const [resultado] = await conexao.execute(
    `INSERT INTO notificacoes (usuario_id, titulo, mensagem)
     VALUES (?, ?, ?)`,
    [usuarioId, titulo, mensagem]
  );

  console.log("NOTIFICAÇÃO CRIADA, ID:", resultado.insertId);

  return resultado.insertId;
}

async function listarPorUsuario(usuarioId) {
  const [registros] = await conexao.execute(
    `SELECT id, titulo, mensagem, lida, criado_em
    FROM notificacoes
    WHERE usuario_id = ?
    AND canal = 'app'
    AND frequencia = 'evento'
    ORDER BY criado_em DESC
    LIMIT 50`,
    [usuarioId]
  );

  return registros;
}

async function listarEventosDiarios(usuarioId) {
  const [registros] = await conexao.execute(
    `SELECT id, titulo, mensagem, criado_em
     FROM notificacoes
     WHERE usuario_id = ?
       AND canal = 'app'
       AND frequencia = 'diaria'
       AND DATE(criado_em) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
     ORDER BY criado_em DESC
     LIMIT 50`,
    [usuarioId]
  );

  return registros;
}

async function listarEmailsDiariosPendentes() {
  const [registros] = await conexao.execute(
    `SELECT n.id, n.usuario_id, n.mensagem, u.email
     FROM notificacoes n
     INNER JOIN usuarios u ON u.id = n.usuario_id
     WHERE n.canal = 'email'
       AND n.frequencia = 'diaria'
       AND n.enviado_em IS NULL
       AND DATE(n.criado_em) < CURDATE()
     ORDER BY n.usuario_id, n.criado_em`
  );

  return registros;
}

async function marcarEmailComoEnviado(ids) {
  if (!ids.length) return;

  await conexao.query(
    `UPDATE notificacoes
     SET enviado_em = NOW()
     WHERE id IN (?)
       AND canal = 'email'
       AND frequencia = 'diaria'
       AND enviado_em IS NULL`,
    [ids]
  );
}

async function marcarComoLida(id, usuarioId) {
  const [resultado] = await conexao.execute(
    `UPDATE notificacoes
     SET lida = 1
     WHERE id = ? AND usuario_id = ?`,
    [id, usuarioId]
  );

  return resultado.affectedRows;
}

async function criar(usuarioId, titulo, mensagem, canal = "app", frequencia = "evento") {
  const [resultado] = await conexao.execute(
    `INSERT INTO notificacoes
     (usuario_id, titulo, mensagem, canal, frequencia)
     VALUES (?, ?, ?, ?, ?)`,
    [usuarioId, titulo, mensagem, canal, frequencia]
  );

  return resultado.insertId;
}

module.exports = {
  buscarPorUsuario,
  salvar,
  criar,
  listarPorUsuario,
  marcarComoLida,
  listarEmailsDiariosPendentes,
  marcarEmailComoEnviado,
  listarEventosDiarios
};