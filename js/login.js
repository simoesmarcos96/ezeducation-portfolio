const API_BASE = window.location.port === "5500"
    ? `http://${["127.0.0.1", "localhost"].includes(window.location.hostname) ? "localhost" : window.location.hostname}:3000`
    : window.location.origin;

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("password").value;
        const feedback = document.getElementById("form-feedback");

        feedback.style.color = "#A33B32";
        feedback.textContent = "";

        if (!email || !senha) {
            feedback.textContent = "Preencha seu e-mail e sua senha.";
            return;
        }

        try {
            feedback.textContent = "Verificando seus dados...";

            const resposta = await fetch(`${API_BASE}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, senha })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                feedback.style.color = "#A33B32";
                feedback.textContent = dados.message || "Não foi possível fazer login.";
                return;
            }

            // O backend envia o código 2FA para o e-mail cadastrado.
            sessionStorage.setItem("ezeducation_email_2fa", email);

            feedback.style.color = "#267447";
            feedback.textContent = dados.message;

            // Redireciona para a tela de verificação após o envio do código.
            setTimeout(() => {
                window.location.href = "verificacao.html";
            }, 1000);

        } catch (erro) {
            console.error("Erro no login:", erro);
            feedback.style.color = "#A33B32";
            feedback.textContent =
                "Não foi possível conectar ao servidor. Verifique se a API está funcionando.";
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