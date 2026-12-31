const jwt = require("jsonwebtoken");
const authModel = require("../models/authModel");
// Verifica o token JWT enviado pelo cliente
async function autenticarToken(req, res, next) {
  const cabecalho = req.headers["authorization"];

  if (!cabecalho) {
    return res.status(401).json({
      message: "Token não informado."
    });
  }

  const partes = cabecalho.split(" ");
  const token = partes[1];

  if (partes[0] !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Formato do token inválido."
    });
  }

  try {
    const usuarioToken = jwt.verify(token, process.env.JWT_SECRET);

    if (!Number.isInteger(usuarioToken.id)) {
      return res.status(403).json({
        message: "Token inválido."
      });
    }

    const usuarioBanco = await authModel.buscarUsuarioPorId(usuarioToken.id);

    if (!usuarioBanco || usuarioBanco.ativo !== 1) {
      return res.status(403).json({
        message: "Conta inexistente ou desativada."
      });
    }

    if (
      !Number.isInteger(usuarioToken.token_version) ||
      usuarioToken.token_version !== usuarioBanco.token_version
    ) {
      return res.status(403).json({
        message: "Sessão invalidada. Faça login novamente."
      });
    }

    req.usuario = {
      ...usuarioToken,
      tipo: usuarioBanco.tipo
    };

    next();
  } catch (erro) {
    if (erro.name === "JsonWebTokenError" || erro.name === "TokenExpiredError" || erro.name === "NotBeforeError") {
      return res.status(403).json({
        message: "Token inválido ou expirado."
      });
    }

    console.error("Erro ao autenticar usuário:", erro);

    return res.status(500).json({
      message: "Erro interno na autenticação."
    });
  }
}

module.exports = autenticarToken;