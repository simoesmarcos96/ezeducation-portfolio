const GOOGLE_API_BASE = window.location.port === "5500"
    ? `http://${["127.0.0.1", "localhost"].includes(window.location.hostname) ? "localhost" : window.location.hostname}:3000`
    : window.location.origin;

// Login com Google
const googleLoginButton =
    document.getElementById("google-login") ||
    document.getElementById("google-register");

if (googleLoginButton) {
    window.addEventListener("load", () => {
        if (!window.google?.accounts?.id) {
            console.error("Biblioteca do Google não carregada.");
            return;
        }

        google.accounts.id.initialize({
            client_id: "SEU_CLIENT_ID.apps.googleusercontent.com",
            callback: async (response) => {
                const feedback =
                    document.getElementById("form-feedback") ||
                    document.getElementById("register-feedback");

                try {
                    feedback.textContent = "Autenticando com Google...";

                    const resposta = await fetch(`${GOOGLE_API_BASE}/api/auth/google`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            credential: response.credential
                        })
                    });

                    const dados = await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(dados.message || "Erro no login Google.");
                    }

                    sessionStorage.setItem("ezeducation_token", dados.token);
                    sessionStorage.setItem(
                        "ezeducation_usuario",
                        JSON.stringify(dados.usuario)
                    );

                    window.location.href = "home.html";

                } catch (erro) {
                    feedback.style.color = "#A33B32";
                    feedback.textContent = erro.message;
                }
            }
        });

        google.accounts.id.renderButton(googleLoginButton, {
            theme: "outline",
            size: "large",
            shape: "pill",
            text: "continue_with",
            width: 300,
            logo_alignment: "left"
        });
    });
}