const conexao = require("../config/database");

// Criar ou atualizar avaliação
async function salvar(usuarioId, estrelas, comentario) {
  await conexao.execute(
    `INSERT INTO avaliacoes (usuario_id, estrelas, comentario)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE
       estrelas = VALUES(estrelas),
       comentario = VALUES(comentario)`,
    [usuarioId, estrelas, comentario]
  );
}

// Consultar avaliação de um usuário
async function buscarPorUsuario(usuarioId) {
  const [avaliacoes] = await conexao.execute(
    `SELECT id, estrelas, comentario, criado_em, atualizado_em
     FROM avaliacoes
     WHERE usuario_id = ?`,
    [usuarioId]
  );

  return avaliacoes[0] || null;
}

// Consultar todas as avaliações
async function buscarTodas() {
  const [avaliacoes] = await conexao.execute(
    `SELECT
      a.id,
      u.nome AS nome_usuario,
      u.tipo AS tipo_usuario,
      a.estrelas,
      a.comentario,
      a.criado_em,
      a.atualizado_em
     FROM avaliacoes a
     INNER JOIN usuarios u ON u.id = a.usuario_id
     ORDER BY a.atualizado_em DESC`
  );

  const quantidade = avaliacoes.length;

  const soma = avaliacoes.reduce(
    (total, avaliacao) => total + Number(avaliacao.estrelas),
    0
  );

  const media = quantidade > 0
    ? Number((soma / quantidade).toFixed(1))
    : 0;

  return { quantidade, media, avaliacoes };
}

module.exports = {
  salvar,
  buscarPorUsuario,
  buscarTodas
};