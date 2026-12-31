const conexao = require("../config/database");

// Publicar comunicado
async function publicar(titulo, mensagem, autorId) {
  const [resultado] = await conexao.execute(
    `INSERT INTO comunicados (titulo, mensagem, autor_id)
     VALUES (?, ?, ?)`,
    [titulo, mensagem, autorId]
  );

  return resultado.insertId;
}

// Consultar todos os comunicados
async function buscarTodos() {
  const [comunicados] = await conexao.execute(
    `SELECT c.id, c.titulo, c.mensagem, c.criado_em,
            u.nome AS nome_autor
     FROM comunicados c
     INNER JOIN usuarios u ON u.id = c.autor_id
     ORDER BY c.criado_em DESC, c.id DESC`
  );

  return comunicados;
}

module.exports = {
  publicar,
  buscarTodos
};