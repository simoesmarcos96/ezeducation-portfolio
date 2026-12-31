const conexao = require("./backend/config/database");

async function testarConexao() {
  try {
    const [resultado] = await conexao.query("SELECT 1 AS teste");

    console.log("Conexão com MySQL funcionando!");
    console.log(resultado);

  } catch (erro) {
    console.error("Erro ao conectar ao MySQL:", erro.message);

  } finally {
    await conexao.end();
  }
}

testarConexao();