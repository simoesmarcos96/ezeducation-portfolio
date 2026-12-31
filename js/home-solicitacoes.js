const formSolicitacao = document.getElementById("form-solicitacao");
const campoBuscaSolicitacao = document.getElementById("buscar-solicitacao");
const filtroStatus = document.getElementById("filtrar-status");
const seletorOrdenacao = document.getElementById("ordenar-solicitacoes");
const botaoPaginaAnterior = document.getElementById("pagina-anterior");
const botaoProximaPagina = document.getElementById("proxima-pagina");
const paginacaoSolicitacoes = document.getElementById("paginacao-solicitacoes");
const informacaoPagina = document.getElementById("informacao-pagina");
let paginaAtual = 1;
const itensPorPagina = 5;
let ultimaRequisicaoSolicitacoes = 0;

async function carregarSolicitacoes() {
    const requisicaoAtual = ++ultimaRequisicaoSolicitacoes;

    const ehSecretaria = usuarioLogado.tipo === "secretaria";

    const endpoint = ehSecretaria
        ? `${API}/solicitacoes`
        : `${API}/solicitacoes/minhas`;

    try {
        const resposta = await fetch(endpoint, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const dados = await resposta.json();

        if (requisicaoAtual !== ultimaRequisicaoSolicitacoes) return;

        listaSolicitacoes.replaceChildren();

        if (!resposta.ok) {
            listaSolicitacoes.textContent =
                dados.message || "Não foi possível carregar as solicitações.";
            return;
        }

        const solicitacoes = Array.isArray(dados)
            ? dados
            : dados.solicitacoes || [];

        todasSolicitacoes = solicitacoes;

        // Os indicadores usam a mesma lista real exibida à secretaria.
        if (ehSecretaria) {
            atualizarDashboard();
        }

        if (solicitacoes.length === 0) {
            listaSolicitacoes.textContent = ehSecretaria
                ? "Não existem solicitações registradas."
                : "Você ainda não possui solicitações.";
            return;
        }

        const termoBusca = campoBuscaSolicitacao.value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const statusSelecionado = filtroStatus.value;

        const solicitacoesFiltradas = solicitacoes.filter((solicitacao) => {
            const correspondeTitulo = solicitacao.titulo
                .toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                .includes(termoBusca);

            const correspondeStatus =
                statusSelecionado === "todos" ||
                solicitacao.status === statusSelecionado;

            return correspondeTitulo && correspondeStatus;
        });

        const solicitacoesOrdenadas = [...solicitacoesFiltradas].sort((a, b) => {
            const dataA = new Date(a.criado_em).getTime();
            const dataB = new Date(b.criado_em).getTime();

            return seletorOrdenacao.value === "antigas"
                ? dataA - dataB
                : dataB - dataA;
        });

        const totalPaginas = Math.ceil(solicitacoesOrdenadas.length / itensPorPagina);

        paginaAtual = Math.max(1, Math.min(paginaAtual, totalPaginas || 1));

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const solicitacoesDaPagina = solicitacoesOrdenadas.slice(
            inicio,
            inicio + itensPorPagina
        );

        paginacaoSolicitacoes.hidden = totalPaginas <= 1;
        informacaoPagina.textContent = `Página ${paginaAtual} de ${totalPaginas}`;

        botaoPaginaAnterior.disabled = paginaAtual === 1;
        botaoProximaPagina.disabled = paginaAtual >= totalPaginas;

        solicitacoesDaPagina.forEach((solicitacao) => {
            const item = document.createElement("article");
            item.dataset.status = solicitacao.status;
            const titulo = document.createElement("h4");
            const descricao = document.createElement("p");
            const statusTexto = document.createElement("p");
            const data = document.createElement("small");


            titulo.textContent = solicitacao.titulo;
            descricao.textContent = solicitacao.descricao;
            statusTexto.textContent = `Status: ${solicitacao.status}`;

            if (ehSecretaria) {
                const nomeUsuario = document.createElement("p");
                nomeUsuario.textContent =
                    `Solicitante: ${solicitacao.nome_usuario || "Não informado"}`;
                item.appendChild(nomeUsuario);
            }

            data.textContent = solicitacao.criado_em
                ? `Criada em: ${new Date(solicitacao.criado_em).toLocaleString("pt-BR")}`
                : "";

            item.append(titulo, descricao, statusTexto, data);

            if (
                ["aluno", "responsavel"].includes(usuarioLogado.tipo) &&
                solicitacao.status === "aberta"
            ) {
                const botaoEditar = document.createElement("button");
                botaoEditar.type = "button";
                botaoEditar.textContent = "Editar";
                botaoEditar.className = "primary-button";

                botaoEditar.addEventListener("click", () => {
                    botaoEditar.hidden = true;

                    const formulario = document.createElement("form");
                    formulario.style.marginTop = "12px";

                    const labelTitulo = document.createElement("label");
                    labelTitulo.textContent = "Título";

                    const campoTitulo = document.createElement("input");
                    campoTitulo.type = "text";
                    campoTitulo.value = solicitacao.titulo;
                    campoTitulo.maxLength = 150;
                    campoTitulo.required = true;

                    const labelDescricao = document.createElement("label");
                    labelDescricao.textContent = "Descrição";

                    const campoDescricao = document.createElement("textarea");
                    campoDescricao.value = solicitacao.descricao;
                    campoDescricao.required = true;
                    campoDescricao.rows = 4;

                    const botaoSalvar = document.createElement("button");
                    botaoSalvar.type = "submit";
                    botaoSalvar.textContent = "Salvar alterações";
                    botaoSalvar.className = "primary-button";

                    const botaoCancelar = document.createElement("button");
                    botaoCancelar.type = "button";
                    botaoCancelar.textContent = "Cancelar";

                    const mensagem = document.createElement("p");
                    mensagem.setAttribute("role", "status");

                    formulario.append(
                        labelTitulo,
                        campoTitulo,
                        labelDescricao,
                        campoDescricao,
                        botaoSalvar,
                        botaoCancelar,
                        mensagem
                    );

                    item.appendChild(formulario);

                    botaoCancelar.addEventListener("click", () => {
                        formulario.remove();
                        botaoEditar.hidden = false;
                    });

                    formulario.addEventListener("submit", async (evento) => {
                        evento.preventDefault();

                        const novoTitulo = campoTitulo.value.trim();
                        const novaDescricao = campoDescricao.value.trim();

                        if (!novoTitulo || !novaDescricao) {
                            mensagem.textContent = "Preencha o título e a descrição.";
                            return;
                        }

                        botaoSalvar.disabled = true;
                        mensagem.textContent = "Salvando alterações...";

                        try {
                            const resposta = await fetch(
                                `${API}/solicitacoes/${solicitacao.id}`,
                                {
                                    method: "PATCH",
                                    headers: {
                                        "Content-Type": "application/json",
                                        Authorization: `Bearer ${token}`
                                    },
                                    body: JSON.stringify({
                                        titulo: novoTitulo,
                                        descricao: novaDescricao
                                    })
                                }
                            );

                            const dados = await resposta.json();

                            if (!resposta.ok) {
                                mensagem.textContent =
                                    dados.message || "Não foi possível editar a solicitação.";
                                return;
                            }

                            await carregarSolicitacoes();
                            mensagemSolicitacao.textContent =
                                "Solicitação atualizada com sucesso!";
                        } catch (erro) {
                            console.error("Erro ao editar solicitação:", erro);
                            mensagem.textContent = "Erro de conexão ao editar a solicitação.";
                        } finally {
                            botaoSalvar.disabled = false;
                        }
                    });
                });

                item.appendChild(botaoEditar);

                const botaoExcluir = document.createElement("button");
                botaoExcluir.type = "button";
                botaoExcluir.textContent = "Excluir";
                botaoExcluir.style.marginLeft = "8px";

                botaoExcluir.addEventListener("click", () => {
                    botaoExcluir.hidden = true;
                    botaoEditar.hidden = true;

                    const confirmacao = document.createElement("div");
                    confirmacao.style.marginTop = "12px";

                    const aviso = document.createElement("p");
                    aviso.textContent = "Deseja realmente excluir esta solicitação? Esta ação não pode ser desfeita.";

                    const botaoConfirmar = document.createElement("button");
                    botaoConfirmar.type = "button";
                    botaoConfirmar.textContent = "Confirmar exclusão";
                    botaoConfirmar.className = "primary-button";

                    const botaoCancelarExclusao = document.createElement("button");
                    botaoCancelarExclusao.type = "button";
                    botaoCancelarExclusao.textContent = "Cancelar";
                    botaoCancelarExclusao.style.marginLeft = "8px";

                    const mensagemExclusao = document.createElement("p");
                    mensagemExclusao.setAttribute("role", "status");

                    confirmacao.append(
                        aviso,
                        botaoConfirmar,
                        botaoCancelarExclusao,
                        mensagemExclusao
                    );

                    item.appendChild(confirmacao);

                    botaoCancelarExclusao.addEventListener("click", () => {
                        confirmacao.remove();
                        botaoExcluir.hidden = false;
                        botaoEditar.hidden = false;
                    });

                    botaoConfirmar.addEventListener("click", async () => {
                        botaoConfirmar.disabled = true;
                        mensagemExclusao.textContent = "Excluindo solicitação...";

                        try {
                            const resposta = await fetch(
                                `${API}/solicitacoes/${solicitacao.id}`,
                                {
                                    method: "DELETE",
                                    headers: {
                                        Authorization: `Bearer ${token}`
                                    }
                                }
                            );

                            const dados = await resposta.json();

                            if (!resposta.ok) {
                                mensagemExclusao.textContent =
                                    dados.message || "Não foi possível excluir a solicitação.";
                                return;
                            }

                            await carregarSolicitacoes();
                            mensagemSolicitacao.textContent = "Solicitação excluída com sucesso!";
                        } catch (erro) {
                            console.error("Erro ao excluir solicitação:", erro);
                            mensagemExclusao.textContent = "Erro de conexão ao excluir a solicitação.";
                        } finally {
                            botaoConfirmar.disabled = false;
                        }
                    });
                });

                item.appendChild(botaoExcluir);
            }

            if (ehSecretaria) {
                const seletor = document.createElement("select");

                const statusPermitidos = [
                    { valor: "aberta", texto: "Aberta" },
                    { valor: "em_andamento", texto: "Em andamento" },
                    { valor: "concluida", texto: "Concluída" },
                    { valor: "cancelada", texto: "Cancelada" }
                ];

                statusPermitidos.forEach((opcao) => {
                    const elemento = document.createElement("option");
                    elemento.value = opcao.valor;
                    elemento.textContent = opcao.texto;
                    elemento.selected = opcao.valor === solicitacao.status;
                    seletor.appendChild(elemento);
                });

                const botaoAtualizar = document.createElement("button");
                botaoAtualizar.type = "button";
                botaoAtualizar.textContent = "Atualizar status";
                botaoAtualizar.className = "primary-button";

                const mensagemStatus = document.createElement("p");
                mensagemStatus.setAttribute("role", "status");

                botaoAtualizar.addEventListener("click", async () => {
                    botaoAtualizar.disabled = true;
                    mensagemStatus.textContent = "Atualizando status...";

                    try {
                        const respostaStatus = await fetch(
                            `${API}/solicitacoes/${solicitacao.id}/status`,
                            {
                                method: "PATCH",
                                headers: {
                                    "Content-Type": "application/json",
                                    Authorization: `Bearer ${token}`
                                },
                                body: JSON.stringify({ status: seletor.value })
                            }
                        );

                        const dadosStatus = await respostaStatus.json();

                        if (!respostaStatus.ok) {
                            mensagemStatus.textContent =
                                dadosStatus.message || "Não foi possível atualizar o status.";
                            return;
                        }

                        await carregarSolicitacoes();
                    } catch (erro) {
                        console.error("Erro ao atualizar status:", erro);
                        mensagemStatus.textContent =
                            "Erro de conexão ao atualizar o status.";
                    } finally {
                        botaoAtualizar.disabled = false;
                    }
                });

                item.append(seletor, botaoAtualizar, mensagemStatus);
            }

            item.style.border = "1px solid #ccc";
            item.style.borderRadius = "8px";
            item.style.padding = "12px";
            item.style.marginBottom = "12px";

            listaSolicitacoes.appendChild(item);
        });
    } catch (erro) {
        console.error("Erro ao carregar solicitações:", erro);
        listaSolicitacoes.textContent =
            "Erro de conexão ao carregar as solicitações.";
    }
}

function obterSolicitacoesFiltradas() {
    const termoBusca = campoBuscaSolicitacao.value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const statusSelecionado = filtroStatus.value;

    return todasSolicitacoes.filter((solicitacao) => {
        const correspondeTitulo = solicitacao.titulo
            .toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .includes(termoBusca);

        const correspondeStatus =
            statusSelecionado === "todos" ||
            solicitacao.status === statusSelecionado;

        return correspondeTitulo && correspondeStatus;
    });
}

formSolicitacao.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (usuarioLogado?.tipo === "secretaria") {
        return;
    }

    const titulo = document
        .getElementById("titulo-solicitacao").value.trim();

    const descricao = document
        .getElementById("descricao-solicitacao").value.trim();

    if (!titulo || !descricao) {
        mensagemSolicitacao.textContent =
            "Preencha o título e a descrição.";
        return;
    }

    const botao = formSolicitacao.querySelector('button[type="submit"]');

    if (!botao) {
        mensagemSolicitacao.textContent =
            "Não foi possível localizar o botão de envio.";
        return;
    }

    botao.disabled = true;
    mensagemSolicitacao.textContent = "Registrando solicitação...";

    try {
        const resposta = await fetch(`${API}/solicitacoes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ titulo, descricao })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            mensagemSolicitacao.textContent =
                dados.message || "Não foi possível registrar a solicitação.";
            return;
        }

        mensagemSolicitacao.textContent =
            dados.message || "Solicitação registrada com sucesso!";

        formSolicitacao.reset();
        await carregarSolicitacoes();
    } catch (erro) {
        console.error("Erro ao registrar solicitação:", erro);
        mensagemSolicitacao.textContent =
            "Erro de conexão ao registrar a solicitação.";
    } finally {
        botao.disabled = false;
    }
});

campoBuscaSolicitacao.addEventListener("input", () => {
    paginaAtual = 1;
    carregarSolicitacoes();
});

filtroStatus.addEventListener("change", () => {
    paginaAtual = 1;
    carregarSolicitacoes();
});
seletorOrdenacao.addEventListener("change", () => {
    carregarSolicitacoes();
});

botaoPaginaAnterior.addEventListener("click", () => {
    if (paginaAtual > 1) {
        paginaAtual--;
        carregarSolicitacoes();
    }
});

botaoProximaPagina.addEventListener("click", () => {
    paginaAtual++;
    carregarSolicitacoes();
});
