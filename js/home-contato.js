async function carregarMensagensContato() {
    if (usuarioLogado.tipo !== "secretaria") return;

    const area = document.getElementById("area-mensagens-contato");
    const lista = document.getElementById("lista-mensagens-contato");

    if (!area || !lista) return;

    area.hidden = false;
    lista.textContent = "Carregando mensagens...";

    try {
        const resposta = await fetch(`${API}/contato`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            lista.textContent = dados.message || "Erro ao carregar mensagens.";
            return;
        }

        lista.replaceChildren();

        if (!Array.isArray(dados) || dados.length === 0) {
            lista.textContent = "Nenhuma mensagem recebida.";
            return;
        }

        dados.forEach((mensagem) => {
            const item = document.createElement("article");

            const titulo = document.createElement("h3");
            titulo.textContent = mensagem.assunto;

            const nome = document.createElement("p");
            nome.textContent = `Nome: ${mensagem.nome}`;

            const email = document.createElement("p");
            email.textContent = `E-mail: ${mensagem.email}`;

            const conteudo = document.createElement("p");
            conteudo.textContent = mensagem.mensagem;
            conteudo.style.whiteSpace = "pre-wrap";

            const status = document.createElement("p");
            status.textContent = `Status: ${mensagem.status}`;

            const data = document.createElement("small");
            data.textContent = mensagem.criado_em
                ? new Date(mensagem.criado_em).toLocaleString("pt-BR")
                : "";

            const seletor = document.createElement("select");

            [
                { valor: "pendente", texto: "Pendente" },
                { valor: "respondida", texto: "Respondida" }
            ].forEach((opcao) => {
                const elemento = document.createElement("option");
                elemento.value = opcao.valor;
                elemento.textContent = opcao.texto;
                elemento.selected = opcao.valor === mensagem.status;
                seletor.appendChild(elemento);
            });

            const botaoAtualizar = document.createElement("button");
            botaoAtualizar.type = "button";
            botaoAtualizar.textContent = "Atualizar status";
            botaoAtualizar.className = "primary-button";

            const feedback = document.createElement("p");
            feedback.setAttribute("role", "status");

            botaoAtualizar.addEventListener("click", async () => {
                botaoAtualizar.disabled = true;
                feedback.textContent = "Atualizando status...";

                try {
                    const resposta = await fetch(
                        `${API}/contato/${mensagem.id}/status`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`
                            },
                            body: JSON.stringify({ status: seletor.value })
                        }
                    );

                    const resultado = await resposta.json();

                    if (!resposta.ok) {
                        feedback.textContent =
                            resultado.message || "Erro ao atualizar status.";
                        return;
                    }

                    await carregarMensagensContato();
                } catch (erro) {
                    console.error("Erro ao atualizar contato:", erro);
                    feedback.textContent = "Erro de conexão.";
                } finally {
                    botaoAtualizar.disabled = false;
                }
            });

            item.append(
                titulo,
                nome,
                email,
                conteudo,
                status,
                data,
                seletor,
                botaoAtualizar,
                feedback
            );

            item.style.border = "1px solid #ccc";
            item.style.borderRadius = "8px";
            item.style.padding = "12px";
            item.style.marginBottom = "12px";

            lista.appendChild(item);
        });
    } catch (erro) {
        console.error("Erro ao carregar mensagens:", erro);
        lista.textContent = "Erro de conexão ao carregar mensagens.";
    }
}