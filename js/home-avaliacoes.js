function atualizarEstrelas(nota) {
    avaliacaoEstrelas.value = nota || "";

    botoesEstrelas.forEach((botao) => {
        const numero = Number(botao.dataset.estrela);
        const selecionada = numero <= nota;

        botao.textContent = selecionada ? "★" : "☆";
        botao.style.color = selecionada ? "#F7AC23" : "#A6A6A6";
        botao.style.fontSize = "36px";
        botao.style.background = "transparent";
        botao.style.border = "none";
        botao.style.cursor = "pointer";
        botao.setAttribute("aria-pressed", String(numero === nota));
    });
}

botoesEstrelas.forEach((botao) => {
    botao.addEventListener("click", () => {
        atualizarEstrelas(Number(botao.dataset.estrela));
    });
});

if (formAvaliacao) {
    formAvaliacao.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const estrelas = Number(avaliacaoEstrelas.value);
        const comentario = avaliacaoComentario.value.trim();

        if (!Number.isInteger(estrelas) || estrelas < 1 || estrelas > 5) {
            mensagemAvaliacao.textContent = "Selecione uma avaliação de 1 a 5 estrelas.";
            return;
        }

        const botao = formAvaliacao.querySelector('button[type="submit"]');
        botao.disabled = true;
        mensagemAvaliacao.textContent = "Salvando avaliação...";

        try {
            const resposta = await fetch(`${API}/avaliacoes/minha`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ estrelas, comentario })
            });

            const dados = await resposta.json();

            mensagemAvaliacao.textContent = resposta.ok
                ? "Avaliação salva com sucesso!"
                : dados.message || "Não foi possível salvar a avaliação.";

        } catch (erro) {
            console.error("Erro ao salvar avaliação:", erro);
            mensagemAvaliacao.textContent = "Erro de conexão ao salvar avaliação.";
        } finally {
            botao.disabled = false;
        }
    });
}

async function carregarMinhaAvaliacao() {
    try {
        const resposta = await fetch(`${API}/avaliacoes/minha`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            throw new Error("Erro ao consultar avaliação");
        }

        const avaliacao = await resposta.json();

        if (avaliacao) {
            atualizarEstrelas(Number(avaliacao.estrelas));
            avaliacaoComentario.value = avaliacao.comentario || "";
        }
    } catch (erro) {
        console.error("Erro ao carregar avaliação:", erro);
        mensagemAvaliacao.textContent =
            "Não foi possível carregar sua avaliação.";
    }
}

async function carregarAvaliacoesSecretaria() {
    const painel = document.getElementById("painel-avaliacoes-secretaria");
    const total = document.getElementById("total-avaliacoes");
    const media = document.getElementById("media-avaliacoes");
    const lista = document.getElementById("lista-avaliacoes");

    if (!painel || !total || !media || !lista) return;

    painel.style.display = "block";

    try {
        const resposta = await fetch(`${API}/avaliacoes`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (!resposta.ok) throw new Error("Erro ao carregar avaliações");

        const dados = await resposta.json();

        total.textContent = dados.quantidade;
        media.textContent = `${dados.media} / 5 ⭐`;

        lista.replaceChildren();

        if (dados.avaliacoes.length === 0) {
            lista.textContent = "Nenhuma avaliação recebida.";
            return;
        }

        dados.avaliacoes.forEach((avaliacao) => {
            const item = document.createElement("div");
            item.style.padding = "12px";
            item.style.marginBottom = "12px";
            item.style.border = "1px solid #A6A6A6";
            item.style.borderRadius = "8px";

            const nome = document.createElement("strong");
            nome.textContent = avaliacao.nome_usuario;

            const estrelas = document.createElement("p");
            estrelas.textContent =
                "★".repeat(avaliacao.estrelas) +
                "☆".repeat(5 - avaliacao.estrelas);
            estrelas.style.color = "#F7AC23";
            estrelas.style.fontSize = "24px";

            const comentario = document.createElement("p");
            comentario.textContent =
                avaliacao.comentario || "Sem comentário.";

            item.append(nome, estrelas, comentario);
            lista.appendChild(item);
        });

    } catch (erro) {
        console.error("Erro ao carregar avaliações:", erro);
        lista.textContent = "Não foi possível carregar as avaliações.";
    }
}   

atualizarEstrelas(0);