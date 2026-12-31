const { Resend } = require("resend");

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

async function enviarNotificacao(email, titulo, mensagem, html = null) {
  if (!resend) {
    throw new Error("Resend não configurado.");
  }

  const { error } = await resend.emails.send({
    from: "EzEducation <noreply@ezeducation.com.br>",
    to: [email],
    subject: titulo,
    text: mensagem,
    ...(html ? { html } : {})
  });

  if (error) {
    throw new Error(error.message);
  }
}

module.exports = { enviarNotificacao };