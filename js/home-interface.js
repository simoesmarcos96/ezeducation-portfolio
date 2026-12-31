function configurarInterfaceUsuario() {
    const ehSecretaria = usuarioLogado.tipo === "secretaria";
    document.getElementById("area-avaliacao").hidden = ehSecretaria;
    formComunicado.hidden = !ehSecretaria;

    document.getElementById("dashboard").hidden = !ehSecretaria;
    formSolicitacao.hidden = ehSecretaria;
    mensagemSolicitacao.hidden = ehSecretaria;

    document.getElementById("titulo-area-solicitacoes").textContent =
        ehSecretaria ? "Todas as solicitações" : "Minhas solicitações";

    document.getElementById("descricao-area-solicitacoes").textContent =
        ehSecretaria
            ? "Consulte as solicitações e atualize o andamento."
            : "Registre e acompanhe suas solicitações à escola.";

    document.getElementById("titulo-lista-solicitacoes").textContent =
        ehSecretaria ? "Solicitações recebidas" : "Solicitações registradas";
    configurarMenuSecretaria();
}

function configurarMenuSecretaria() {
    const ehSecretaria = usuarioLogado.tipo === "secretaria";

    const menu = document.getElementById("menu-secretaria");
    const botoes = menu.querySelectorAll("[data-painel]");

    const exclusivosSecretaria = [
        "dashboard",
        "area-mensagens-contato",
        "painel-avaliacoes-secretaria"
    ];

    menu.hidden = false;

    function abrirPainel(id) {
        botoes.forEach(botao => {
            const painel = document.getElementById(botao.dataset.painel);
            const ativo = !botao.hidden && botao.dataset.painel === id;

            painel.classList.toggle("painel-oculto", !ativo);
            botao.classList.toggle("ativo", ativo);
        });
    }

    botoes.forEach(botao => {
        const id = botao.dataset.painel;

        if (exclusivosSecretaria.includes(id)) {
            botao.hidden = !ehSecretaria;
        } else if (id === "area-avaliacao") {
            botao.hidden = ehSecretaria;
        }

        botao.addEventListener("click", () => {
            if (!botao.hidden) abrirPainel(id);
        });
    });

    abrirPainel(ehSecretaria ? "dashboard" : "area-minha-conta");
}