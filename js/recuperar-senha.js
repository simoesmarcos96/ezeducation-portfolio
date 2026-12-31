const API_BASE = window.location.port === "5500"
    ? `http://${["127.0.0.1", "localhost"].includes(window.location.hostname) ? "localhost" : window.location.hostname}:3000`
    : window.location.origin;

const recoveryForm = document.getElementById("recovery-form");

if (recoveryForm) {
    recoveryForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("recovery-email").value.trim();
        const feedback = document.getElementById("recovery-feedback");
        const resetFields = document.getElementById("reset-fields");
        const botao = event.submitter;

        const solicitandoCodigo = botao.id === "request-code-button";

        const codigo = document.getElementById("recovery-code").value.trim();
        const novaSenha = document.getElementById("new-password").value;

        if (!solicitandoCodigo && (!codigo || !novaSenha)) {
            feedback.textContent = "Informe o código e a nova senha.";
            return;
        }

        if (!solicitandoCodigo && novaSenha.length < 8) {
            feedback.textContent = "A senha deve ter pelo menos 8 caracteres.";
            return;
        }

        botao.disabled = true;
        feedback.style.color = "";
        feedback.textContent = solicitandoCodigo
            ? "Enviando código..."
            : "Redefinindo senha...";

        try {
            const resposta = await fetch(
                solicitandoCodigo
                    ? `${API_BASE}/api/auth/forgot-password`
                    : `${API_BASE}/api/auth/reset-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(
                        solicitandoCodigo
                            ? { email }
                            : { email, codigo, novaSenha }
                    )
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.message || "Ocorreu um erro.");
            }

            feedback.style.color = "#267447";
            feedback.textContent = dados.message;

            if (solicitandoCodigo) {
                resetFields.hidden = false;
                document.getElementById("recovery-code").required = true;
                document.getElementById("new-password").required = true;
                document.getElementById("request-code-button").textContent = "Reenviar código";
            } else {
                if (!dados.token) {
                    throw new Error("Senha redefinida, mas não foi possível iniciar a sessão.");
                }

                sessionStorage.setItem("ezeducation_token", dados.token);
                sessionStorage.setItem("ezeducation_usuario", JSON.stringify(dados.usuario));
                window.location.href = "home.html";
            }

        } catch (erro) {
            feedback.style.color = "#A33B32";
            feedback.textContent = erro.message;
        } finally {
            botao.disabled = false;
        }
    });
}

// Mostrar e ocultar senha
document.querySelectorAll(".toggle-password").forEach(botao => {
    botao.addEventListener("click", function () {
        const campo = document.getElementById(this.dataset.target);
        const mostrar = campo.type === "password";

        campo.type = mostrar ? "text" : "password";

        this.setAttribute(
            "aria-label",
            mostrar ? "Ocultar senha" : "Mostrar senha"
        );

        this.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2"
                aria-hidden="true">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/>
                <circle cx="12" cy="12" r="3"/>
                ${mostrar ? '<path d="M3 3l18 18"/>' : ''}
            </svg>
        `;
    });
});