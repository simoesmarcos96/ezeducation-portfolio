const express = require("express");
const router = express.Router();

const autenticarToken = require("../middlewares/autenticarToken");
const authController = require("../controllers/authController");

// Cadastro de usuários
router.post("/register", authController.cadastrarUsuario);

// Login
router.post("/google", authController.loginGoogle);
router.post("/login", authController.login);

// Autenticação em duas etapas (2FA)
router.post("/send-code", authController.reenviarCodigo2FA);
router.post("/verify-2fa", authController.verificarCodigo2FA);

// Recuperação e redefinição de senha
router.post("/forgot-password", authController.solicitarRecuperacaoSenha);
router.post("/reset-password", authController.redefinirSenha);

// Consultar e atualizar perfil do usuário autenticado
router.get("/me", autenticarToken, authController.obterPerfil);
router.patch("/me", autenticarToken, authController.atualizarPerfil);

// Foto de perfil
router.put("/foto-perfil", autenticarToken, authController.salvarFotoPerfil);
router.get("/foto-perfil", autenticarToken, authController.obterFotoPerfil);
router.delete("/foto-perfil", autenticarToken, authController.removerFotoPerfil);

// Alterar senha do usuário autenticado
router.patch("/change-password", autenticarToken, authController.alterarSenha);

// Exclusão de conta do usuário autenticado
router.delete("/me", autenticarToken, authController.excluirConta);

module.exports = router;