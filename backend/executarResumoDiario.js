require("dotenv").config();

const { enviarResumosDiarios } = require("./services/resumoDiarioService");

enviarResumosDiarios()
  .then(() => {
    console.log("Resumo diário processado.");
    process.exit(0);
  })
  .catch((erro) => {
    console.error("Erro no resumo diário:", erro);
    process.exit(1);
  });