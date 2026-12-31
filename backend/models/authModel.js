const conexao = require("../config/database");

// Cadastrar novo usuário
async function cadastrarUsuario(
    nome,
    email,
    senhaHash,
    tipo,
    cpfHash,
    cpfCriptografado
) {
    const [resultado] = await conexao.execute(
        `INSERT INTO usuarios
     (nome, email, senha_hash, tipo, cpf_hash, cpf_criptografado)
     VALUES (?, ?, ?, ?, ?, ?)`,
        [
            nome,
            email,
            senhaHash,
            tipo,
            cpfHash,
            cpfCriptografado
        ]
    );

    return resultado.insertId;
}

// Buscar usuário vinculado ao Google
async function buscarPorGoogleId(googleId) {
    const [usuarios] = await conexao.execute(
        `SELECT id, nome, email, tipo, ativo, token_version
     FROM usuarios
     WHERE google_id = ?`,
        [googleId]
    );

    return usuarios[0] || null;
}

// Verificar se o e-mail já está cadastrado
async function buscarPorEmail(email) {
    const [usuarios] = await conexao.execute(
        "SELECT id FROM usuarios WHERE email = ?",
        [email]
    );

    return usuarios[0] || null;
}

// Criar conta de aluno pelo Google
async function criarUsuarioGoogle(nome, email, googleId) {
    const [resultado] = await conexao.execute(
        `INSERT INTO usuarios
     (nome, email, senha_hash, tipo, google_id)
     VALUES (?, ?, NULL, 'aluno', ?)`,
        [nome, email, googleId]
    );

    return resultado.insertId;
}

// Buscar usuário para login tradicional
async function buscarUsuarioLogin(email) {
    const [usuarios] = await conexao.execute(
        `SELECT id, nome, email, senha_hash, tipo, ativo, token_version
     FROM usuarios
     WHERE email = ?`,
        [email]
    );

    return usuarios[0] || null;
}

// Invalidar códigos 2FA anteriores
async function invalidarCodigos2FA(usuarioId) {
    await conexao.execute(
        `UPDATE codigos_2fa
         SET usado = TRUE
         WHERE usuario_id = ?
           AND usado = FALSE
           AND finalidade = 'login'`,
        [usuarioId]
    );
}

// Salvar novo código de login 2FA
async function salvarCodigo2FA(usuarioId, codigoHash) {
    await conexao.execute(
        `INSERT INTO codigos_2fa
         (usuario_id, codigo_hash, expira_em, finalidade)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), 'login')`,
        [usuarioId, codigoHash]
    );
}

// Buscar dados do usuário autenticado
async function buscarUsuarioPorId(usuarioId) {
    const [usuarios] = await conexao.execute(
        `SELECT id, nome, email, tipo, cpf_criptografado,
                ativo, token_version,
                (senha_hash IS NOT NULL) AS possuiSenha,
                (google_id IS NOT NULL) AS possuiGoogle
         FROM usuarios
         WHERE id = ?`,
        [usuarioId]
    );

    return usuarios[0] || null;
}

// Atualizar nome do usuário autenticado
async function atualizarNomeUsuario(usuarioId, nome) {
    const [resultado] = await conexao.execute(
        "UPDATE usuarios SET nome = ? WHERE id = ?",
        [nome, usuarioId]
    );

    return resultado.affectedRows;
}

// Salvar foto de perfil do usuário
async function atualizarFotoPerfil(usuarioId, imagem) {
    const [resultado] = await conexao.execute(
        "UPDATE usuarios SET foto_perfil = ? WHERE id = ?",
        [imagem, usuarioId]
    );

    return resultado.affectedRows;
}

// Buscar foto de perfil do usuário
async function buscarFotoPerfil(usuarioId) {
    const [usuarios] = await conexao.execute(
        "SELECT foto_perfil FROM usuarios WHERE id = ?",
        [usuarioId]
    );

    return usuarios;
}

// Remover foto de perfil do usuário
async function removerFotoPerfil(usuarioId) {
    const [resultado] = await conexao.execute(
        "UPDATE usuarios SET foto_perfil = NULL WHERE id = ?",
        [usuarioId]
    );

    return resultado.affectedRows;
}

// Buscar a senha do usuário
async function buscarSenhaUsuario(usuarioId) {
    const [usuarios] = await conexao.execute(
        "SELECT senha_hash, google_id FROM usuarios WHERE id = ?",
        [usuarioId]
    );

    return usuarios[0] || null;
}

// Atualizar a senha do usuário
async function atualizarSenhaUsuario(usuarioId, senhaHash) {
    const [resultado] = await conexao.execute(
        "UPDATE usuarios SET senha_hash = ? WHERE id = ?",
        [senhaHash, usuarioId]
    );

    return resultado.affectedRows;
}

// Buscar usuário pelo e-mail para envio do código 2FA
async function buscarUsuarioPara2FA(email) {
    const [usuarios] = await conexao.execute(
        "SELECT id, email FROM usuarios WHERE email = ?",
        [email]
    );

    return usuarios[0] || null;
}

// Buscar usuário para verificar o código 2FA
async function buscarUsuarioVerificacao(email) {
    const [usuarios] = await conexao.execute(
        "SELECT id, nome, email, tipo, ativo, token_version FROM usuarios WHERE email = ?",
        [email]
    );

    return usuarios[0] || null;
}

// Buscar código de login pendente mais recente
async function buscarCodigo2FA(usuarioId) {
    const [codigos] = await conexao.execute(
        `SELECT id, codigo_hash, expira_em, tentativas
     FROM codigos_2fa
     WHERE usuario_id = ?
        AND usado = FALSE
       AND finalidade = 'login'
     ORDER BY criado_em DESC
     LIMIT 1`,
        [usuarioId]
    );

    return codigos[0] || null;
}

// Marcar código como utilizado
async function marcarCodigo2FAUsado(codigoId) {
    await conexao.execute(
        "UPDATE codigos_2fa SET usado = TRUE WHERE id = ?",
        [codigoId]
    );
}

// Registrar tentativa incorreta
async function atualizarTentativas2FA(codigoId, tentativas) {
    await conexao.execute(
        `UPDATE codigos_2fa
     SET tentativas = ?, usado = ?
        WHERE id = ? `,
        [tentativas, tentativas >= 5, codigoId]
    );
}

// Buscar usuário para recuperação de senha
async function buscarUsuarioRecuperacao(email) {
    const [usuarios] = await conexao.execute(
        "SELECT id, email, ativo FROM usuarios WHERE email = ?",
        [email]
    );

    return usuarios[0] || null;
}

// Invalidar códigos antigos de recuperação
async function invalidarCodigosRecuperacao(usuarioId) {
    await conexao.execute(
        `UPDATE codigos_2fa
     SET usado = TRUE
     WHERE usuario_id = ?
        AND usado = FALSE
       AND finalidade = 'recuperacao'`,
        [usuarioId]
    );
}

// Salvar novo código de recuperação
async function salvarCodigoRecuperacao(usuarioId, codigoHash) {
    await conexao.execute(
        `INSERT INTO codigos_2fa
        (usuario_id, codigo_hash, expira_em, finalidade)
    VALUES(?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), 'recuperacao')`,
        [usuarioId, codigoHash]
    );
}

// Buscar usuário para redefinição de senha
async function buscarUsuarioResetSenha(email) {
    const [usuarios] = await conexao.execute(
        "SELECT id, token_version, ativo FROM usuarios WHERE email = ?",
        [email]
    );

    return usuarios[0] || null;
}

// Buscar código de recuperação pendente
async function buscarCodigoRecuperacao(usuarioId) {
    const [codigos] = await conexao.execute(
        `SELECT id, codigo_hash, expira_em, tentativas
     FROM codigos_2fa
     WHERE usuario_id = ?
        AND usado = FALSE
       AND finalidade = 'recuperacao'
     ORDER BY criado_em DESC
     LIMIT 1`,
        [usuarioId]
    );

    return codigos[0] || null;
}

// Atualizar tentativas do código de recuperação
async function atualizarTentativasRecuperacao(codigoId, tentativas) {
    await conexao.execute(
        `UPDATE codigos_2fa
     SET tentativas = ?, usado = ?
        WHERE id = ? `,
        [tentativas, tentativas >= 5, codigoId]
    );
}

// Consultar último código de recuperação enviado
async function buscarUltimoCodigoRecuperacao(usuarioId) {
    const [codigos] = await conexao.execute(
        `SELECT criado_em
         FROM codigos_2fa
         WHERE usuario_id = ?
        AND finalidade = 'recuperacao'
         ORDER BY criado_em DESC
         LIMIT 1`,
        [usuarioId]
    );

    return codigos[0] || null;
}

// Contar códigos de recuperação gerados na última hora
async function contarCodigosRecuperacaoUltimaHora(usuarioId) {
    const [resultado] = await conexao.execute(
        `SELECT COUNT(*) AS total
         FROM codigos_2fa
         WHERE usuario_id = ?
        AND finalidade = 'recuperacao'
           AND criado_em >= DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
        [usuarioId]
    );

    return resultado[0].total;
}

// Consultar último código de login enviado
async function buscarUltimoCodigo2FA(usuarioId) {
    const [codigos] = await conexao.execute(
        `SELECT criado_em
         FROM codigos_2fa
         WHERE usuario_id = ?
        AND finalidade = 'login'
         ORDER BY criado_em DESC
         LIMIT 1`,
        [usuarioId]
    );

    return codigos[0] || null;
}

// Contar códigos de login gerados na última hora
async function contarCodigos2FAUltimaHora(usuarioId) {
    const [resultado] = await conexao.execute(
        `SELECT COUNT(*) AS total
         FROM codigos_2fa
         WHERE usuario_id = ?
        AND finalidade = 'login'
           AND criado_em >= DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
        [usuarioId]
    );

    return resultado[0].total;
}

// Desativar conta do usuário
async function desativarConta(usuarioId) {
    const [resultado] = await conexao.execute(
        "UPDATE usuarios SET ativo = 0, token_version = token_version + 1 WHERE id = ? AND ativo = 1",
        [usuarioId]
    );

    return resultado.affectedRows > 0;
}

async function excluirContaDefinitivamente(usuarioId) {
    const conn = await conexao.getConnection();

    try {
        await conn.beginTransaction();

        const [usuarios] = await conn.execute(
            "SELECT id FROM usuarios WHERE id = ? AND ativo = 1 FOR UPDATE",
            [usuarioId]
        );

        if (!usuarios.length) {
            await conn.rollback();
            return "nao_encontrado";
        }

        const [vinculos] = await conn.execute(
            `SELECT (
                EXISTS(SELECT 1 FROM solicitacoes WHERE usuario_id = ?) OR
                EXISTS(SELECT 1 FROM conversas WHERE usuario1_id = ? OR usuario2_id = ?) OR
                EXISTS(SELECT 1 FROM mensagens WHERE remetente_id = ?) OR
                EXISTS(SELECT 1 FROM comunicados WHERE autor_id = ?)
            ) AS possui_vinculos`,
            Array(5).fill(usuarioId)
        );

        if (vinculos[0].possui_vinculos) {
            await conn.rollback();
            return "possui_vinculos";
        }

        await conn.execute(
            "DELETE FROM codigos_2fa WHERE usuario_id = ?",
            [usuarioId]
        );

        await conn.execute(
            "DELETE FROM usuarios WHERE id = ?",
            [usuarioId]
        );

        await conn.commit();
        return "excluida";

    } catch (erro) {
        await conn.rollback();
        throw erro;
    } finally {
        conn.release();
    }
}

module.exports = {
    cadastrarUsuario,
    buscarPorGoogleId,
    buscarPorEmail,
    criarUsuarioGoogle,
    buscarUsuarioLogin,
    invalidarCodigos2FA,
    salvarCodigo2FA,
    buscarUsuarioPorId,
    atualizarNomeUsuario,
    atualizarFotoPerfil,
    buscarFotoPerfil,
    removerFotoPerfil,
    buscarSenhaUsuario,
    atualizarSenhaUsuario,
    buscarUsuarioPara2FA,
    buscarUsuarioVerificacao,
    buscarCodigo2FA,
    marcarCodigo2FAUsado,
    atualizarTentativas2FA,
    buscarUsuarioRecuperacao,
    invalidarCodigosRecuperacao,
    salvarCodigoRecuperacao,
    buscarUsuarioResetSenha,
    buscarCodigoRecuperacao,
    atualizarTentativasRecuperacao,
    buscarUltimoCodigo2FA,
    contarCodigos2FAUltimaHora,
    buscarUltimoCodigoRecuperacao,
    contarCodigosRecuperacaoUltimaHora,
    desativarConta,
    excluirContaDefinitivamente
};