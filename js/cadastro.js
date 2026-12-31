const API_BASE = window.location.port === "5500"
    ? `http://${["127.0.0.1", "localhost"].includes(window.location.hostname) ? "localhost" : window.location.hostname}:3000`
    : window.location.origin;

const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const nome = document.getElementById("name").value.trim();
        const email = document.getElementById("register-email").value.trim();
        const cpf = document.getElementById("register-cpf").value.trim();
        const tipo = document.getElementById("role").value;
        const senha = document.getElementById("register-password").value;
        const confirmarSenha = document.getElementById("confirm-password").value;
        const aceitouTermos = document.getElementById("accept-terms").checked;
        const feedback = document.getElementById("register-feedback");

        feedback.style.color = "#A33B32";
        feedback.textContent = "";

        if (!nome || !email || !cpf || !tipo || !senha || !confirmarSenha) {
            feedback.textContent = "Preencha todos os campos.";
            return;
        }

        if (senha.length < 8) {
            feedback.textContent = "A senha precisa ter pelo menos 8 caracteres.";
            return;
        }

        if (!/[a-zA-Z]/.test(senha) || !/[0-9]/.test(senha)) {
            feedback.textContent = "Use pelo menos uma letra e um número na senha.";
            return;
        }

        if (senha !== confirmarSenha) {
            feedback.textContent = "As senhas não coincidem.";
            return;
        }

        if (!aceitouTermos) {
            feedback.textContent = "Você precisa aceitar os termos para continuar.";
            return;
        }

        try {
            feedback.style.color = "#267447";
            feedback.textContent = "Cadastrando usuário...";

            const resposta = await fetch(`${API_BASE}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nome: nome,
                    email: email,
                    cpf: cpf,
                    senha: senha,
                    tipo: tipo
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                feedback.style.color = "#A33B32";
                feedback.textContent = dados.message || "Não foi possível realizar o cadastro.";
                return;
            }

            feedback.style.color = "#267447";
            feedback.textContent = "Cadastro realizado com sucesso! Você já pode fazer login.";

            registerForm.reset();

        } catch (erro) {
            console.error("Erro ao cadastrar:", erro);
            feedback.style.color = "#A33B32";
            feedback.textContent =
                "Não foi possível conectar ao servidor. Verifique se a API está funcionando.";
        }
    });
}

const campoCPF = document.getElementById("register-cpf");

if (campoCPF) {
    campoCPF.addEventListener("input", function () {
        let cpf = this.value.replace(/\D/g, "").slice(0, 11);

        cpf = cpf.replace(/^(\d{3})(\d)/, "$1.$2");
        cpf = cpf.replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3");
        cpf = cpf.replace(/\.(\d{3})(\d)/, ".$1-$2");

        this.value = cpf;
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