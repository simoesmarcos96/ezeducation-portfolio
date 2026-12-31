const notificacaoModel = require("../models/notificacaoModel");
const { enviarNotificacao } = require("./notificacaoEmailService");

async function enviarResumosDiarios() {
    const eventos = await notificacaoModel.listarEmailsDiariosPendentes();

    const grupos = new Map();

    for (const evento of eventos) {
        if (!grupos.has(evento.usuario_id)) {
            grupos.set(evento.usuario_id, {
                email: evento.email,
                ids: [],
                mensagens: []
            });
        }

        const grupo = grupos.get(evento.usuario_id);
        grupo.ids.push(evento.id);
        grupo.mensagens.push(evento.mensagem);
    }

    for (const grupo of grupos.values()) {
        const mensagem = [
            "Resumo diário - EzEducation",
            "",
            ...grupo.mensagens.map((texto, i) => `${i + 1}. ${texto}`)
        ].join("\n");

        try {
            const itens = grupo.mensagens.map(texto => {
                const seguro = String(texto)
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;");

                return `
        <div style="background:#f5f7fa;border-left:4px solid #F7AC23;padding:16px;margin:12px 0;border-radius:8px;text-align:left;color:#404040;">
            ${seguro}
        </div>
    `;
            }).join("");

            const html = `
<div style="background:#f5f7fa;padding:32px 16px;font-family:Arial,sans-serif;">
    <div style="max-width:520px;margin:auto;background:#ffffff;border-radius:16px;padding:32px;text-align:center;">

        <img src="https://www.ezeducation.com.br/images/ezzy.jpg"
             alt="Ezzy - Mascote EzEducation"
             width="110"
             style="border-radius:12px;margin-bottom:16px;">

        <h2 style="color:#0B2242;">Seu resumo diário</h2>

        <p style="color:#404040;">
            Confira as últimas atualizações da sua conta.
        </p>

        <p style="color:#0B2242;font-weight:bold;">
            Total de atualizações: ${grupo.mensagens.length}
        </p>

        ${itens}

        <a href="https://www.ezeducation.com.br"
           style="display:inline-block;background:#0B2242;color:#ffffff;padding:14px 24px;border-radius:8px;text-decoration:none;margin:24px 0;">
            Acessar EzEducation
        </a>

        <hr style="border:0;border-top:1px solid #eee;">

        <p style="color:#999;font-size:12px;">
            EzEducation — Plataforma de comunicação escolar
        </p>

    </div>
</div>
`;

            await enviarNotificacao(
                grupo.email,
                "Seu resumo diário - EzEducation",
                mensagem,
                html
            );

            await notificacaoModel.marcarEmailComoEnviado(grupo.ids);
        } catch (erro) {
            console.error("Erro ao enviar resumo diário:", erro.message);
        }
    }
}

module.exports = { enviarResumosDiarios };