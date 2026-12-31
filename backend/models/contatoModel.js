const conexao = require("../config/database");

// Salvar mensagem enviada pelo formulário
async function criarMensagem(nome, email, assunto, mensagem) {
  const [resultado] = await conexao.execute(
    `INSERT INTO mensagens_contato
     (nome, email, assunto, mensagem)
     VALUES (?, ?, ?, ?)`,
    [nome, email, assunto, mensagem]
  );

  return resultado.insertId;
}

// Listar todas as mensagens de contato
async function listarMensagens() {
  const [mensagens] = await conexao.execute(
    `SELECT id, nome, email, assunto, mensagem, status, criado_em
     FROM mensagens_contato
     ORDER BY criado_em DESC, id DESC`
  );

  return mensagens;
}

// Atualizar o status de uma mensagem
async function atualizarStatus(id, status) {
  const [resultado] = await conexao.execute(
    `UPDATE mensagens_contato
     SET status = ?
     WHERE id = ?`,
    [status, id]
  );

  return resultado.affectedRows;
}

module.exports = {
  criarMensagem,
  listarMensagens,
  atualizarStatus
};