formComunicado.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (usuarioLogado?.tipo !== "secretaria") {
        return;
    }

    const titulo = document.getElementById("titulo-comunicado").value.trim();
    const mensagem = document.getElementById("mensagem-comunicado").value.trim();

    if (!titulo || !mensagem) {
        resultadoComunicado.textContent = "Preencha todos os campos.";
        return;
    }

    const botao = formComunicado.querySelector('button[type="submit"]');
    botao.disabled = true;
    resultadoComunicado.textContent = "Publicando comunicado...";

    try {
        const resposta = await fetch(`${API}/comunicados`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ titulo, mensagem })
        });

        const dados = await resposta.json();

        resultadoComunicado.textContent =
            dados.message || "Não foi possível publicar o comunicado.";

        if (resposta.ok) {
            formComunicado.reset();
            await carregarComunicados();
        }
    } catch (erro) {
        console.error("Erro ao publicar comunicado:", erro);
        resultadoComunicado.textContent = "Erro de conexão com o servidor.";
    } finally {
        botao.disabled = false;
    }
});

async function carregarComunicados() {
    listaComunicados.textContent = "Carregando comunicados...";

    try {
        const resposta = await fetch(`${API}/comunicados`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            listaComunicados.textContent =
                dados.message || "Erro ao carregar comunicados.";
            return;
        }

        listaComunicados.replaceChildren();

        if (dados.length === 0) {
            listaComunicados.textContent = "Nenhum comunicado publicado ainda.";
            return;
        }

        dados.forEach((comunicado) => {
            const artigo = document.createElement("article");
            artigo.classList.add("comunicado-card");
            const titulo = document.createElement("h3");
            const mensagem = document.createElement("p");
            const autor = document.createElement("small");

            titulo.textContent = comunicado.titulo;
            mensagem.textContent = comunicado.mensagem;
            autor.textContent = `Publicado por: ${comunicado.nome_autor}`;

            artigo.append(titulo, mensagem, autor);
            listaComunicados.appendChild(artigo);
        });

    } catch (erro) {
        console.error("Erro ao carregar comunicados:", erro);
        listaComunicados.textContent = "Erro de conexão ao carregar comunicados.";
    }
}