const bcrypt = require("bcrypt");

const authModel = require("../models/authModel");
const { validarCPF, protegerCPF, descriptografarCPF } = require("../utils/cpfUtils");
const validarSenhaForte = require("../utils/validarSenhaForte");
const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { Resend } = require("resend");
const { gerarEmailCodigo } = require("../utils/emailTemplate");

const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;


const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
// Cadastrar novo usuário
async function cadastrarUsuario(req, res) {
    try {
        const { nome, email, senha, tipo, cpf } = req.body;

        const cpfLimpo = typeof cpf === "string"
            ? cpf.replace(/[.-]/g, "")
            : "";

        if (!nome || !email || !senha || !tipo) {
            return res.status(400).json({
                message: "Preencha todos os campos."
            });
        }

        if (!validarCPF(cpfLimpo)) {
            return res.status(400).json({
                message: "Informe um CPF válido."
            });
        }

        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                message: "Informe um endereço de e-mail válido."
            });
        }

        const tiposPermitidos = ["aluno", "responsavel"];

        if (!tiposPermitidos.includes(tipo)) {
            return res.status(400).json({
                message: "Tipo de usuário inválido."
            });
        }

        if (!validarSenhaForte(senha)) {
            return res.status(400).json({
                message: "A senha deve ter pelo menos 8 caracteres, incluindo letra maiúscula, minúscula, número e caractere especial."
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const { cpfCriptografado, cpfHash } = protegerCPF(cpfLimpo);

        await authModel.cadastrarUsuario(
            nome,
            email,
            senhaHash,
            tipo,
            cpfHash,
            cpfCriptografado
        );

        return res.status(201).json({
            message: "Usuário cadastrado com sucesso!"
        });

    } catch (erro) {
        if (erro.code === "ER_DUP_ENTRY") {
            const cpfDuplicado =
                erro.sqlMessage?.includes("uq_usuarios_cpf_hash") ||
                erro.sqlMessage?.includes("cpf_hash");

            return res.status(409).json({
                message: cpfDuplicado
                    ? "Este CPF já está cadastrado."
                    : "Este e-mail já está cadastrado."
            });
        }

        console.error("Erro no cadastro:", erro.message);

        return res.status(500).json({
            message: "Erro interno ao cadastrar usuário."
        });
    }
}

// Login com Google
async function loginGoogle(req, res) {
    try {
        const { credential } = req.body;

        if (typeof credential !== "string" || !credential) {
            return res.status(400).json({
                message: "Credencial do Google não informada."
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const dadosGoogle = ticket.getPayload();

        if (
            !dadosGoogle.sub ||
            !dadosGoogle.email ||
            !dadosGoogle.email_verified
        ) {
            return res.status(401).json({
                message: "Conta Google não verificada."
            });
        }

        let usuario = await authModel.buscarPorGoogleId(dadosGoogle.sub);

        if (!usuario) {
            const contaExistente = await authModel.buscarPorEmail(dadosGoogle.email);

            if (contaExistente) {
                return res.status(409).json({
                    message: "Este e-mail já possui cadastro. Entre com sua senha para vincular o Google futuramente."
                });
            }

            const nome = (dadosGoogle.name || "Aluno").slice(0, 100);

            const id = await authModel.criarUsuarioGoogle(
                nome,
                dadosGoogle.email,
                dadosGoogle.sub
            );

            usuario = {
                id,
                nome,
                email: dadosGoogle.email,
                tipo: "aluno"
            };
        }

        if (usuario.ativo === 0) {
            return res.status(403).json({
                message: "Esta conta está desativada."
            });
        }

        if (!["aluno", "responsavel"].includes(usuario.tipo)) {
            return res.status(403).json({
                message: "Este perfil deve utilizar o login tradicional."
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                tipo: usuario.tipo,
                token_version: usuario.token_version ?? 0
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Login com Google realizado com sucesso!",
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });

    } catch (erro) {
        console.error("Erro no login Google:", erro.message);

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Conta já cadastrada. Tente novamente ou utilize o login tradicional."
            });
        }

        return res.status(401).json({
            message: "Não foi possível autenticar com o Google."
        });
    }
}

// Login tradicional com verificação em duas etapas (2FA)
async function login(req, res) {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                message: "Informe o e-mail e a senha."
            });
        }

        const usuario = await authModel.buscarUsuarioLogin(email);

        if (!usuario) {
            return res.status(401).json({
                message: "E-mail ou senha inválidos."
            });
        }

        if (!usuario.senha_hash) {
            return res.status(403).json({
                message: "Esta conta utiliza login com Google. Clique em Continuar com Google."
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);

        if (!senhaCorreta) {
            return res.status(401).json({
                message: "E-mail ou senha inválidos."
            });
        }

        if (usuario.ativo === 0) {
            return res.status(403).json({
                message: "Esta conta está desativada."
            });
        }

        // Impedir novo código antes de 60 segundos
        const ultimoCodigo = await authModel.buscarUltimoCodigo2FA(usuario.id);

        if (ultimoCodigo) {
            const tempoDecorrido =
                Date.now() - new Date(ultimoCodigo.criado_em).getTime();

            if (tempoDecorrido < 60 * 1000) {
                return res.status(429).json({
                    message: "Aguarde 60 segundos antes de solicitar outro código."
                });
            }
        }

        // Limitar a 5 códigos de login por hora
        const totalCodigos = await authModel.contarCodigos2FAUltimaHora(usuario.id);

        if (totalCodigos >= 5) {
            return res.status(429).json({
                message: "Limite de códigos atingido. Tente novamente mais tarde."
            });
        }

        await authModel.invalidarCodigos2FA(usuario.id);

        const codigo = crypto.randomInt(100000, 1000000).toString();
        const codigoHash = await bcrypt.hash(codigo, 10);

        await authModel.salvarCodigo2FA(usuario.id, codigoHash);

        console.log("LOGIN: iniciando envio pelo Resend");

        if (!resend) {
            return res.status(503).json({
                message: "Serviço de e-mail indisponível."
            });
        }


        const { data, error } = await resend.emails.send({
            from: "EzEducation <noreply@ezeducation.com.br>",
            to: [usuario.email],
            subject: "Código de verificação - EzEducation",
            text: `Seu código de verificação é: ${codigo}. Ele expira em 5 minutos.`,
            html: gerarEmailCodigo(codigo, "login")
        });


        if (error) {
            console.error("Erro do Resend:", error);

            if (error.statusCode === 422) {
                return res.status(400).json({
                    message: "Não foi possível enviar o código. Verifique o endereço de e-mail cadastrado."
                });
            }

            return res.status(503).json({
                message: "Não foi possível enviar o código de verificação. Tente novamente mais tarde."
            });
        }

        console.log("LOGIN: e-mail enviado pelo Resend", data.id);

        return res.status(200).json({
            message: "Senha correta! Código de verificação enviado para seu e-mail."
        });

    } catch (erro) {
        console.error("Erro no login:", erro.message);

        return res.status(500).json({
            message: "Erro interno ao realizar login."
        });
    }
}

// Consultar dados do usuário autenticado
async function obterPerfil(req, res) {
    try {
        const usuario = await authModel.buscarUsuarioPorId(req.usuario.id);

        if (!usuario) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        let cpfMascarado = null;

        if (usuario.cpf_criptografado) {
            const cpf = descriptografarCPF(usuario.cpf_criptografado);
            cpfMascarado = `***.***.***-${cpf.slice(-2)}`;
        }

        return res.status(200).json({
            message: "Token validado com sucesso!",
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo,
                cpfMascarado,
                possuiSenha: Boolean(usuario.possuiSenha),
                possuiGoogle: Boolean(usuario.possuiGoogle)
            }
        });

    } catch (erro) {
        console.error("Erro ao buscar usuário:", erro.message);

        return res.status(500).json({
            message: "Erro ao buscar dados do usuário."
        });
    }
}

// Atualizar nome do usuário autenticado
async function atualizarPerfil(req, res) {
    try {
        const { nome } = req.body;

        if (typeof nome !== "string" || !nome.trim()) {
            return res.status(400).json({
                message: "Informe um nome válido."
            });
        }

        const nomeLimpo = nome.trim();

        if (nomeLimpo.length > 100) {
            return res.status(400).json({
                message: "O nome deve ter no máximo 100 caracteres."
            });
        }

        const linhasAfetadas = await authModel.atualizarNomeUsuario(
            req.usuario.id,
            nomeLimpo
        );

        if (linhasAfetadas === 0) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        return res.status(200).json({
            message: "Perfil atualizado com sucesso!",
            usuario: {
                id: req.usuario.id,
                nome: nomeLimpo
            }
        });

    } catch (erro) {
        console.error("Erro ao atualizar perfil:", erro.message);

        return res.status(500).json({
            message: "Erro ao atualizar perfil."
        });
    }
}

// Salvar foto de perfil do usuário autenticado
async function salvarFotoPerfil(req, res) {
    try {
        const { foto } = req.body;

        if (typeof foto !== "string") {
            return res.status(400).json({
                message: "Foto inválida."
            });
        }

        const formato = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(foto);

        if (!formato) {
            return res.status(400).json({
                message: "Formato de imagem inválido."
            });
        }

        const imagem = Buffer.from(formato[2], "base64");

        if (imagem.length === 0 || imagem.length > 2 * 1024 * 1024) {
            return res.status(400).json({
                message: "A foto deve ter no máximo 2 MB."
            });
        }

        const assinaturas = {
            jpeg: imagem.subarray(0, 3).toString("hex") === "ffd8ff",
            png: imagem.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
            webp: imagem.subarray(0, 4).toString() === "RIFF" &&
                imagem.subarray(8, 12).toString() === "WEBP"
        };

        if (!assinaturas[formato[1]]) {
            return res.status(400).json({
                message: "O conteúdo da imagem não corresponde ao formato informado."
            });
        }

        const linhasAfetadas = await authModel.atualizarFotoPerfil(
            req.usuario.id,
            imagem
        );

        if (linhasAfetadas === 0) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        return res.status(200).json({
            message: "Foto de perfil salva com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao salvar foto:", erro.message);

        return res.status(500).json({
            message: "Erro ao salvar foto de perfil."
        });
    }
}

// Consultar foto de perfil do usuário autenticado
async function obterFotoPerfil(req, res) {
    try {
        const usuarios = await authModel.buscarFotoPerfil(req.usuario.id);

        if (usuarios.length === 0) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        if (!usuarios[0].foto_perfil) {
            return res.status(204).end();
        }

        const imagem = usuarios[0].foto_perfil;

        let tipo = "image/jpeg";

        if (imagem.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
            tipo = "image/png";
        } else if (
            imagem.subarray(0, 4).toString() === "RIFF" &&
            imagem.subarray(8, 12).toString() === "WEBP"
        ) {
            tipo = "image/webp";
        }

        res.setHeader("Content-Type", tipo);
        res.setHeader("Cache-Control", "private, no-store");

        return res.send(imagem);

    } catch (erro) {
        console.error("Erro ao buscar foto:", erro.message);

        return res.status(500).json({
            message: "Erro ao buscar foto de perfil."
        });
    }
}

// Remover foto de perfil do usuário autenticado
async function removerFotoPerfil(req, res) {
    try {
        const linhasAfetadas = await authModel.removerFotoPerfil(
            req.usuario.id
        );

        if (linhasAfetadas === 0) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        return res.status(200).json({
            message: "Foto de perfil removida com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao remover foto:", erro.message);

        return res.status(500).json({
            message: "Erro ao remover foto de perfil."
        });
    }
}

// Alterar senha do usuário autenticado
async function alterarSenha(req, res) {
    try {
        const { senhaAtual, novaSenha } = req.body;

        if (
            typeof senhaAtual !== "string" ||
            typeof novaSenha !== "string" ||
            !senhaAtual || !novaSenha
        ) {
            return res.status(400).json({
                message: "Informe a senha atual e a nova senha."
            });
        }

        if (!validarSenhaForte(novaSenha)) {
            return res.status(400).json({
                message: "A nova senha deve ter pelo menos 8 caracteres, incluindo letra maiúscula, minúscula, número e caractere especial."
            });
        }

        const usuario = await authModel.buscarSenhaUsuario(req.usuario.id);

        if (!usuario) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        // Contas Google podem não possuir senha tradicional
        if (!usuario.senha_hash) {
            return res.status(400).json({
                message: "Esta conta não possui senha tradicional."
            });
        }

        const senhaCorreta = await bcrypt.compare(
            senhaAtual,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                message: "Senha atual incorreta."
            });
        }

        if (await bcrypt.compare(novaSenha, usuario.senha_hash)) {
            return res.status(400).json({
                message: "A nova senha deve ser diferente da senha atual."
            });
        }

        const novoHash = await bcrypt.hash(novaSenha, 10);

        await authModel.atualizarSenhaUsuario(
            req.usuario.id,
            novoHash
        );

        return res.status(200).json({
            message: "Senha alterada com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao alterar senha:", erro.message);

        return res.status(500).json({
            message: "Erro ao alterar senha."
        });
    }
}

// Reenviar código de verificação 2FA
async function reenviarCodigo2FA(req, res) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Informe o e-mail."
            });
        }

        const usuario = await authModel.buscarUsuarioPara2FA(email);

        if (!usuario) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        // Impedir reenvio antes de 60 segundos
        const ultimoCodigo = await authModel.buscarUltimoCodigo2FA(usuario.id);

        if (ultimoCodigo) {
            const tempoDecorrido =
                Date.now() - new Date(ultimoCodigo.criado_em).getTime();

            if (tempoDecorrido < 60 * 1000) {
                return res.status(429).json({
                    message: "Aguarde 60 segundos antes de solicitar outro código."
                });
            }
        }

        // Limitar a 5 códigos por hora
        const totalCodigos = await authModel.contarCodigos2FAUltimaHora(usuario.id);

        if (totalCodigos >= 5) {
            return res.status(429).json({
                message: "Limite de códigos atingido. Tente novamente mais tarde."
            });
        }

        await authModel.invalidarCodigos2FA(usuario.id);

        const codigo = crypto.randomInt(100000, 1000000).toString();
        const codigoHash = await bcrypt.hash(codigo, 10);

        await authModel.salvarCodigo2FA(usuario.id, codigoHash);

        if (!resend) {
            return res.status(503).json({
                message: "Serviço de e-mail indisponível."
            });
        }

        console.log("SEND-CODE: iniciando envio pelo Resend");

        const { error } = await resend.emails.send({
            from: "EzEducation <noreply@ezeducation.com.br>",
            to: usuario.email,
            subject: "Código de verificação - EzEducation",
            text: `Seu código de verificação é: ${codigo}. Ele expira em 5 minutos.`,
            html: gerarEmailCodigo(codigo, "login")
        });

        if (error) {
            console.error("Erro do Resend:", error.message);

            return res.status(502).json({
                message: "Não foi possível enviar o código de verificação."
            });
        }

        return res.status(200).json({
            message: "Código de verificação enviado para seu e-mail."
        });

    } catch (erro) {
        console.error("Erro ao enviar código:", erro.message);

        return res.status(500).json({
            message: "Erro ao enviar código de verificação."
        });
    }
}

// Verificar código 2FA e gerar JWT
async function verificarCodigo2FA(req, res) {
    try {
        const { email, codigo } = req.body;

        if (!email || !codigo) {
            return res.status(400).json({
                message: "Informe o e-mail e o código de verificação."
            });
        }

        const usuario = await authModel.buscarUsuarioVerificacao(email);

        if (!usuario) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        if (Number(usuario.ativo) !== 1) {
            return res.status(403).json({
                message: "Esta conta está desativada."
            });
        }

        const registro = await authModel.buscarCodigo2FA(usuario.id);

        if (!registro) {
            return res.status(400).json({
                message: "Nenhum código pendente. Solicite um novo."
            });
        }

        if (new Date(registro.expira_em).getTime() <= Date.now()) {
            await authModel.marcarCodigo2FAUsado(registro.id);

            return res.status(400).json({
                message: "Código expirado. Solicite um novo."
            });
        }

        if (registro.tentativas >= 5) {
            await authModel.marcarCodigo2FAUsado(registro.id);

            return res.status(429).json({
                message: "Limite de tentativas atingido. Solicite um novo código."
            });
        }

        const codigoCorreto = await bcrypt.compare(
            String(codigo),
            registro.codigo_hash
        );

        if (!codigoCorreto) {
            const novasTentativas = registro.tentativas + 1;

            await authModel.atualizarTentativas2FA(
                registro.id,
                novasTentativas
            );

            return res.status(400).json({
                message: novasTentativas >= 5
                    ? "Limite de tentativas atingido. Solicite um novo código."
                    : "Código incorreto."
            });
        }

        await authModel.marcarCodigo2FAUsado(registro.id);

        const token = jwt.sign(
            {
                id: usuario.id,
                tipo: usuario.tipo,
                token_version: usuario.token_version ?? 0
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Verificação concluída com sucesso!",
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });

    } catch (erro) {
        console.error("Erro ao validar código 2FA:", erro.message);

        return res.status(500).json({
            message: "Erro ao validar código de verificação."
        });
    }
}

// Solicitar recuperação de senha
async function solicitarRecuperacaoSenha(req, res) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Informe seu e-mail."
            });
        }

        const usuario = await authModel.buscarUsuarioRecuperacao(email);

        // Não revela se o e-mail está cadastrado
        if (!usuario || Number(usuario.ativo) !== 1) {
            return res.status(200).json({
                message: "Se o e-mail estiver cadastrado, você receberá um código de recuperação."
            });
        }

        // Impedir novo código antes de 60 segundos
        const ultimoCodigo = await authModel.buscarUltimoCodigoRecuperacao(usuario.id);

        if (ultimoCodigo) {
            const tempoDecorrido =
                Date.now() - new Date(ultimoCodigo.criado_em).getTime();

            if (tempoDecorrido < 60 * 1000) {
                return res.status(200).json({
                    message: "Se o e-mail estiver cadastrado, você receberá um código de recuperação."
                });
            }
        }

        // Limitar a 5 códigos por hora
        const totalCodigos = await authModel.contarCodigosRecuperacaoUltimaHora(usuario.id);

        if (totalCodigos >= 5) {
            return res.status(200).json({
                message: "Se o e-mail estiver cadastrado, você receberá um código de recuperação."
            });
        }

        await authModel.invalidarCodigosRecuperacao(usuario.id);

        const codigo = crypto.randomInt(100000, 1000000).toString();
        const codigoHash = await bcrypt.hash(codigo, 10);

        await authModel.salvarCodigoRecuperacao(usuario.id, codigoHash);

        if (!resend) {
            throw new Error("RESEND_API_KEY não configurada.");
        }

        const { error } = await resend.emails.send({
            from: "EzEducation <noreply@ezeducation.com.br>",
            to: usuario.email,
            subject: "Recuperação de senha - EzEducation",
            text: `Seu código de recuperação é: ${codigo}. Ele expira em 5 minutos.`,
            html: gerarEmailCodigo(codigo, "recuperacao")
        });

        if (error) {
            throw new Error(`Erro ao enviar recuperação: ${error.message}`);
        }

        return res.status(200).json({
            message: "Se o e-mail estiver cadastrado, você receberá um código de recuperação."
        });

    } catch (erro) {
        console.error("Erro na recuperação de senha:", erro.message);

        return res.status(500).json({
            message: "Não foi possível processar a solicitação agora."
        });
    }
}

// Redefinir senha usando código de recuperação
async function redefinirSenha(req, res) {
    try {
        const { email, codigo, novaSenha } = req.body;

        if (!email || !codigo || !novaSenha) {
            return res.status(400).json({
                message: "Informe o e-mail, o código e a nova senha."
            });
        }

        if (!validarSenhaForte(novaSenha)) {
            return res.status(400).json({
                message: "A nova senha deve ter pelo menos 8 caracteres, incluindo letra maiúscula, minúscula, número e caractere especial."
            });
        }

        const usuario = await authModel.buscarUsuarioResetSenha(email);

        if (!usuario || Number(usuario.ativo) !== 1) {
            return res.status(400).json({
                message: "Código inválido ou expirado."
            });
        }

        const registro = await authModel.buscarCodigoRecuperacao(usuario.id);

        if (!registro) {
            return res.status(400).json({
                message: "Nenhum código pendente. Solicite outro."
            });
        }

        if (new Date(registro.expira_em).getTime() <= Date.now()) {
            await authModel.marcarCodigo2FAUsado(registro.id);

            return res.status(400).json({
                message: "Código expirado. Solicite outro."
            });
        }

        if (registro.tentativas >= 5) {
            await authModel.marcarCodigo2FAUsado(registro.id);

            return res.status(429).json({
                message: "Limite de tentativas atingido. Solicite outro código."
            });
        }

        const codigoCorreto = await bcrypt.compare(
            String(codigo),
            registro.codigo_hash
        );

        if (!codigoCorreto) {
            const tentativas = registro.tentativas + 1;

            await authModel.atualizarTentativasRecuperacao(
                registro.id,
                tentativas
            );

            return res.status(400).json({
                message: "Código inválido ou expirado."
            });
        }

        const senhaHash = await bcrypt.hash(novaSenha, 10);

        await authModel.atualizarSenhaUsuario(usuario.id, senhaHash);
        await authModel.marcarCodigo2FAUsado(registro.id);

        const token = jwt.sign(
            {
                id: usuario.id,
                tipo: usuario.tipo,
                token_version: usuario.token_version ?? 0
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Senha redefinida com sucesso!",
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });

    } catch (erro) {
        console.error("Erro ao redefinir senha:", erro.message);

        return res.status(500).json({
            message: "Não foi possível redefinir a senha."
        });
    }
}

// Desativar conta com confirmação de identidade
async function excluirConta(req, res) {
    try {
        const { senhaAtual, credential, confirmacao, definitiva } = req.body || {};

        if (confirmacao !== "EXCLUIR") {
            return res.status(400).json({
                message: "Confirme a solicitação digitando EXCLUIR."
            });
        }

        const usuario = await authModel.buscarSenhaUsuario(req.usuario.id);

        if (!usuario) {
            return res.status(404).json({
                message: "Usuário não encontrado."
            });
        }

        if (usuario.google_id && !senhaAtual) {
            if (typeof credential !== "string" || !credential) {
                return res.status(400).json({
                    message: "Confirme sua identidade com o Google."
                });
            }

            const ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: process.env.GOOGLE_CLIENT_ID
            });

            const dadosGoogle = ticket.getPayload();

            if (!dadosGoogle || dadosGoogle.sub !== usuario.google_id) {
                return res.status(401).json({
                    message: "A conta Google não corresponde ao usuário autenticado."
                });
            }
        } else {
            if (!usuario.senha_hash ||
                typeof senhaAtual !== "string" ||
                !await bcrypt.compare(senhaAtual, usuario.senha_hash)) {
                return res.status(401).json({
                    message: "Senha atual incorreta."
                });
            }
        }

        if (definitiva === true) {
            const resultado = await authModel.excluirContaDefinitivamente(req.usuario.id);

            if (resultado === "possui_vinculos") {
                return res.status(409).json({
                    message: "Esta conta possui histórico vinculado e só pode ser desativada."
                });
            }

            if (resultado !== "excluida") {
                return res.status(409).json({
                    message: "Não foi possível excluir a conta."
                });
            }

            return res.status(200).json({
                message: "Conta excluída definitivamente com sucesso."
            });
        }

        const desativada = await authModel.desativarConta(req.usuario.id);

        if (!desativada) {
            return res.status(409).json({
                message: "Não foi possível desativar a conta."
            });
        }

        return res.status(200).json({
            message: "Conta desativada com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao desativar conta:", erro.message);

        return res.status(500).json({
            message: "Não foi possível processar a solicitação."
        });
    }
}

module.exports = {
    cadastrarUsuario,
    loginGoogle,
    login,
    obterPerfil,
    atualizarPerfil,
    salvarFotoPerfil,
    obterFotoPerfil,
    removerFotoPerfil,
    alterarSenha,
    reenviarCodigo2FA,
    verificarCodigo2FA,
    solicitarRecuperacaoSenha,
    redefinirSenha,
    excluirConta
};