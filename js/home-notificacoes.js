const formNotificacoes = document.getElementById("form-notificacoes");
const notificacaoCanal = document.getElementById("notificacao-canal");
const notificacaoFrequencia = document.getElementById("notificacao-frequencia");
const mensagemNotificacoes = document.getElementById("mensagem-notificacoes");

// Salvar preferências de notificações
formNotificacoes.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const canal = notificacaoCanal.value;
    const frequencia = notificacaoFrequencia.value;
    const botao = formNotificacoes.querySelector('button[type="submit"]');

    botao.disabled = true;
    mensagemNotificacoes.textContent = "Salvando preferências...";

    try {
        const resposta = await fetch(`${API}/notificacoes/preferencias`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ canal, frequencia })
        });

        const dados = await resposta.json();

        mensagemNotificacoes.textContent = resposta.ok
            ? "Preferências salvas com sucesso!"
            : dados.message || "Erro ao salvar preferências.";

    } catch (erro) {
        console.error("Erro ao salvar notificações:", erro);
        mensagemNotificacoes.textContent = "Erro de conexão ao salvar preferências.";
    } finally {
        botao.disabled = false;
    }
});

async function carregarPreferenciasNotificacoes() {
    try {
        const respostaNotificacoes = await fetch(
            `${API}/notificacoes/preferencias`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (respostaNotificacoes.ok) {
            const preferencias = await respostaNotificacoes.json();

            notificacaoCanal.value = preferencias.canal;
            notificacaoFrequencia.value = preferencias.frequencia;
        } else {
            mensagemNotificacoes.textContent =
                "Não foi possível carregar as preferências.";
        }
    } catch (erro) {
        console.error("Erro ao carregar notificações:", erro);
        mensagemNotificacoes.textContent =
            "Erro de conexão ao carregar preferências.";
    }
}

async function carregarNotificacoes() {
    const lista = document.getElementById("itens-notificacoes");
    const status = document.getElementById("status-notificacoes");

    try {
        const resposta = await fetch(`${API}/notificacoes`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!resposta.ok) throw new Error("Erro ao buscar notificações");

        const notificacoes = await resposta.json();

        lista.replaceChildren();

        status.textContent = notificacoes.length
            ? ""
            : "Nenhuma notificação encontrada.";

        notificacoes.forEach((notificacao) => {
            const item = document.createElement("li");
            item.textContent = `${notificacao.titulo}: ${notificacao.mensagem}`;
            if (!notificacao.lida) {
                const botao = document.createElement("button");
                botao.type = "button";
                botao.textContent = "Marcar como lida";
                botao.className = "primary-button";

                botao.addEventListener("click", async () => {
                    try {
                        const resposta = await fetch(
                            `${API}/notificacoes/${notificacao.id}/lida`,
                            {
                                method: "PATCH",
                                headers: {
                                    Authorization: `Bearer ${token}`
                                }
                            }
                        );

                        if (!resposta.ok) throw new Error("Erro ao marcar como lida");

                        await carregarNotificacoes();
                    } catch (erro) {
                        console.error(erro);
                        alert("Não foi possível marcar a notificação como lida.");
                    }
                });

                item.appendChild(botao);
            }

            lista.appendChild(item);
        });

    } catch (erro) {
        console.error(erro);
        status.textContent = "Erro ao carregar notificações.";
    }
}