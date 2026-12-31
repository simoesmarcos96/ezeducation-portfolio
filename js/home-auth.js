console.log("HOME-AUTH.JS EXECUTADO");

// Autenticação e controle de sessão da Home

function obterToken() {
    return sessionStorage.getItem("ezeducation_token");
}

function verificarSessaoHome() {
    const tokenAtual = obterToken();

    if (!tokenAtual) {
        document.body.style.visibility = "hidden";
        window.location.replace("index.html");
        return;
    }

    document.body.style.visibility = "visible";
}

verificarSessaoHome();

document.getElementById("botao-sair").addEventListener("click", () => {
  sessionStorage.removeItem("ezeducation_token");
  sessionStorage.removeItem("ezeducation_usuario");
  sessionStorage.removeItem("ezeducation_email_2fa");
  window.location.replace("index.html");
});