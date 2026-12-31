function gerarEmailCodigo(codigo, finalidade = "login") {
    const recuperacao = finalidade === "recuperacao";

    const titulo = recuperacao
        ? "Recuperação de senha"
        : "Verificação de acesso";

    const descricao = recuperacao
        ? "Recebemos uma solicitação para redefinir sua senha no EzEducation."
        : "Utilize o código abaixo para verificar seu acesso ao EzEducation.";

    return `
        <div style="background:#f5f7fa;padding:32px 16px;font-family:Arial,sans-serif;">
            <div style="max-width:520px;margin:auto;background:#ffffff;border-radius:16px;padding:32px;text-align:center;">

                <img
                    src="https://www.ezeducation.com.br/images/ezzy.jpg"
                    alt="Ezzy - Mascote EzEducation"
                    width="110"
                    style="border-radius:12px;margin-bottom:16px;"
                >

                <h2 style="color:#0B2242;margin-bottom:12px;">
                    ${titulo}
                </h2>

                <p style="color:#404040;font-size:15px;">
                    ${descricao}
                </p>

                <div style="background:#f5f7fa;border:2px solid #F7AC23;border-radius:12px;padding:18px;margin:24px 0;">
                    <span style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#0B2242;">
                        ${codigo}
                    </span>
                </div>

                <p style="color:#666;font-size:14px;">
                    Este código expira em <strong>5 minutos</strong>.
                </p>

                <p style="color:#888;font-size:13px;">
                    Não compartilhe este código com ninguém.
                    Se você não realizou esta solicitação, ignore este e-mail.
                </p>

                <hr style="border:0;border-top:1px solid #eee;margin:24px 0;">

                <p style="color:#999;font-size:12px;">
                    EzEducation — Plataforma de comunicação escolar
                </p>
            </div>
        </div>
    `;
}

module.exports = { gerarEmailCodigo };