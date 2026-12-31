const API_BASE = window.location.port === "5500"
    ? `http://${["127.0.0.1", "localhost"].includes(window.location.hostname) ? "localhost" : window.location.hostname}:3000`
    : window.location.origin;   

const verificationForm = document.getElementById("formVerificacao");

if (verificationForm) {
    const codeInput = document.getElementById("codigo");
    const feedback = document.getElementById("mensagem");
    const confirmButton = document.getElementById("botaoConfirmar");

    const resendButton = document.getElementById("botaoReenviar");

    let tempoRestante = 60;
    let intervaloReenvio = null;

    function iniciarContagemReenvio(segundos = 60) {
        clearInterval(intervaloReenvio);

        tempoRestante = segundos;
        resendButton.disabled = true;
        resendButton.textContent = `Reenviar código (${tempoRestante}s)`;

        intervaloReenvio = setInterval(() => {
            tempoRestante--;

            if (tempoRestante <= 0) {
                clearInterval(intervaloReenvio);
                resendButton.disabled = false;
                resendButton.textContent = "Reenviar código";
                return;
            }

            resendButton.textContent = `Reenviar código (${tempoRestante}s)`;
        }, 1000);
    }

    iniciarContagemReenvio();

    resendButton.addEventListener("click", async function () {
        const email = sessionStorage.getItem("ezeducation_email_2fa");

        if (!email) {
            feedback.textContent = "Sessão não encontrada. Faça login novamente.";
            feedback.className = "mensagem erro";
            return;
        }

        resendButton.disabled = true;
        feedback.textContent = "Enviando novo código...";
        feedback.className = "mensagem";

        try {
            const resposta = await fetch(`${API_BASE}/api/auth/send-code`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.message || "Erro ao reenviar código.");
            }

            feedback.textContent = "Novo código enviado para seu e-mail!";
            feedback.className = "mensagem sucesso";

            iniciarContagemReenvio();

        } catch (erro) {
            feedback.textContent = erro.message;
            feedback.className = "mensagem erro";

            // Permite tentar novamente, sujeito ao limite do servidor
            resendButton.disabled = false;
            resendButton.textContent = "Reenviar código";
        }
    });

    codeInput.addEventListener("input", function () {
        codeInput.value = codeInput.value
            .replace(/\D/g, "")
            .slice(0, 6);

        feedback.textContent = "";
        feedback.className = "mensagem";
    });

    verificationForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const codigo = codeInput.value.trim();
        const email = sessionStorage.getItem("ezeducation_email_2fa");

        feedback.textContent = "";
        feedback.className = "mensagem";

        if (!email) {
            feedback.textContent = "Sessão de verificação não encontrada. Faça login novamente.";
            feedback.classList.add("erro");
            return;
        }

        if (!/^\d{6}$/.test(codigo)) {
            feedback.textContent = "Digite o código numérico de 6 dígitos.";
            feedback.classList.add("erro");
            return;
        }

        try {
            if (confirmButton) confirmButton.disabled = true;

            feedback.textContent = "Verificando código...";

            const resposta = await fetch(`${API_BASE}/api/auth/verify-2fa`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, codigo })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                feedback.textContent = dados.message || "Código inválido ou expirado.";
                feedback.classList.add("erro");
                return;
            }

            sessionStorage.setItem("ezeducation_token", dados.token);
            sessionStorage.setItem("ezeducation_usuario", JSON.stringify(dados.usuario || dados.user || {}));

            feedback.textContent = "E-mail verificado com sucesso!";
            feedback.classList.add("sucesso");

            setTimeout(() => {
                window.location.href = "home.html";
            }, 1000);

        } catch (erro) {
            console.error("Erro na verificação:", erro);
            feedback.textContent = "Não foi possível conectar ao servidor.";
            feedback.classList.add("erro");
        } finally {
            if (confirmButton) confirmButton.disabled = false;
        }
    });
}