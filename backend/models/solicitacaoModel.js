const conexao = require("../config/database");

// Criar solicitação
async function criar(usuarioId, titulo, descricao) {
  const [resultado] = await conexao.execute(
    `INSERT INTO solicitacoes (usuario_id, titulo, descricao)
     VALUES (?, ?, ?)`,
    [usuarioId, titulo, descricao]
  );

  return resultado.insertId;
}

// Consultar solicitações do usuário
async function buscarMinhas(usuarioId) {
  const [solicitacoes] = await conexao.execute(
    `SELECT id, titulo, descricao, status, criado_em, atualizado_em
     FROM solicitacoes
     WHERE usuario_id = ?
     ORDER BY criado_em DESC`,
    [usuarioId]
  );

  return solicitacoes;
}

// Editar solicitação aberta do próprio usuário
async function editar(id, usuarioId, titulo, descricao) {
  const [resultado] = await conexao.execute(
    `UPDATE solicitacoes
     SET titulo = ?, descricao = ?
     WHERE id = ? AND usuario_id = ? AND status = 'aberta'`,
    [titulo, descricao, id, usuarioId]
  );

  return resultado.affectedRows;
}

// Excluir solicitação aberta do próprio usuário
async function excluir(id, usuarioId) {
  const [resultado] = await conexao.execute(
    `DELETE FROM solicitacoes
     WHERE id = ? AND usuario_id = ? AND status = 'aberta'`,
    [id, usuarioId]
  );

  return resultado.affectedRows;
}

// Consultar todas as solicitações
async function buscarTodas() {
  const [solicitacoes] = await conexao.execute(
    `SELECT s.id, s.usuario_id, u.nome AS nome_usuario,
            s.titulo, s.descricao, s.status,
            s.criado_em, s.atualizado_em
     FROM solicitacoes s
     INNER JOIN usuarios u ON u.id = s.usuario_id
     ORDER BY s.criado_em DESC`
  );

  return solicitacoes;
}

// Atualizar status
async function atualizarStatus(id, status) {
  const [resultado] = await conexao.execute(
    `UPDATE solicitacoes
     SET status = ?
     WHERE id = ?`,
    [status, id]
  );

  return resultado.affectedRows;
}

// Buscar solicitação pelo ID
async function buscarPorId(id) {
  const [linhas] = await conexao.execute(
    `SELECT s.id, s.usuario_id, s.titulo, s.status,
        u.email AS email_usuario
    FROM solicitacoes s
    INNER JOIN usuarios u ON u.id = s.usuario_id
    WHERE s.id = ?`,
    [id]
  );

  return linhas[0] || null;
}

module.exports = {
  criar,
  buscarMinhas,
  editar,
  excluir,
  buscarTodas,
  atualizarStatus,
  buscarPorId
};