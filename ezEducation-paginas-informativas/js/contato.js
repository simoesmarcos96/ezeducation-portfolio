document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");

  if (!form || !feedback) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const dados = {
      nome: form.querySelector('[name="nome"]').value.trim(),
      email: form.querySelector('[name="email"]').value.trim(),
      assunto: form.querySelector('[name="assunto"]').value.trim(),
      mensagem: form.querySelector('[name="mensagem"]').value.trim()
    };

    const url = ["localhost", "127.0.0.1"].includes(window.location.hostname)
      ? "http://localhost:3000/api/contato"
      : `${window.location.origin}/api/contato`;

    try {
      feedback.textContent = "Enviando mensagem...";

      const resposta = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
      });

      const resultado = await resposta.json();

      feedback.textContent = resultado.message;

      if (resposta.ok) {
        form.reset();
      }
    } catch (erro) {
      feedback.textContent = "Erro de conexão. Tente novamente.";
      console.error("Erro ao enviar contato:", erro);
    }
  });
});