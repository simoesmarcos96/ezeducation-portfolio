const formMinhaConta = document.getElementById("form-minha-conta");
const perfilFoto = document.getElementById("perfil-foto");
const botaoRemoverFoto = document.getElementById("botao-remover-foto");
// Salvar alterações do perfil
formMinhaConta.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nome = perfilNome.value.trim();

    const arquivoFoto = perfilFoto.files[0];

    if (arquivoFoto) {
        const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

        if (!tiposPermitidos.includes(arquivoFoto.type) ||
            arquivoFoto.size > 2 * 1024 * 1024) {
            mensagemPerfil.textContent = "Foto inválida ou maior que 2 MB.";
            return;
        }
    }

    if (!nome || nome.length > 100) {
        mensagemPerfil.textContent = "Informe um nome válido de até 100 caracteres.";
        return;
    }

    const botao = formMinhaConta.querySelector('button[type="submit"]');

    botao.disabled = true;
    mensagemPerfil.textContent = "Salvando alterações...";

    try {
        const resposta = await fetch(`${API}/auth/me`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json; charset=utf-8",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ nome })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            mensagemPerfil.textContent =
                dados.message || "Não foi possível atualizar o perfil.";
            return;
        }

        usuarioLogado.nome = nome;
        perfilNome.value = nome;

        // Salvar foto de perfil, caso uma nova imagem tenha sido selecionada
        if (arquivoFoto) {
            const fotoBase64 = await new Promise((resolve, reject) => {
                const leitor = new FileReader();
                leitor.onload = () => resolve(leitor.result);
                leitor.onerror = reject;
                leitor.readAsDataURL(arquivoFoto);
            });

            const respostaFoto = await fetch(`${API}/auth/foto-perfil`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ foto: fotoBase64 })
            });

            if (!respostaFoto.ok) {
                const erroFoto = await respostaFoto.json();
                mensagemPerfil.textContent =
                    erroFoto.message || "Não foi possível salvar a foto.";
                return;
            }

            perfilFoto.value = "";
            botaoRemoverFoto.hidden = false;
            const mensagemFoto = document.getElementById("perfil-foto-mensagem");

            if (mensagemFoto) {
                mensagemFoto.textContent = "Foto atualizada com sucesso!";
                mensagemFoto.style.display = "block";
            }
        }
        mensagemUsuario.textContent =
            `Olá, ${usuarioLogado.nome}! Sua conta está autenticada como ${usuarioLogado.tipo}.`;

        mensagemPerfil.textContent = "Perfil atualizado com sucesso!";

    } catch (erro) {
        console.error("Erro ao atualizar perfil:", erro);
        mensagemPerfil.textContent = "Erro de conexão ao atualizar o perfil.";
    } finally {
        botao.disabled = false;
    }
});

perfilFoto.addEventListener("change", () => {
    const arquivo = perfilFoto.files[0];

    if (!arquivo) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(arquivo.type)) {
        alert("Selecione uma imagem JPG, PNG ou WebP.");
        perfilFoto.value = "";
        return;
    }

    if (arquivo.size > 2 * 1024 * 1024) {
        alert("A imagem deve ter no máximo 2 MB.");
        perfilFoto.value = "";
        return;
    }

    perfilFotoPreview.src = URL.createObjectURL(arquivo);
    perfilFotoPreview.style.display = "grid";
    perfilAvatarInicial.style.display = "none";
});

botaoRemoverFoto.addEventListener("click", async () => {
    if (!confirm("Deseja realmente remover sua foto de perfil?")) return;

    botaoRemoverFoto.disabled = true;

    try {
        const resposta = await fetch(`${API}/auth/foto-perfil`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            mensagemPerfil.textContent = "Erro ao remover foto.";
            return;
        }

        perfilFoto.value = "";
        perfilFotoPreview.removeAttribute("src");
        perfilFotoPreview.style.display = "none";

        perfilAvatarInicial.textContent =
            usuarioLogado.nome.charAt(0).toUpperCase();
        perfilAvatarInicial.style.display = "grid";

        botaoRemoverFoto.hidden = true;
        mensagemPerfil.textContent = "Foto removida com sucesso!";

    } catch (erro) {
        console.error("Erro ao remover foto:", erro);
        mensagemPerfil.textContent = "Erro de conexão ao remover foto.";
    } finally {
        botaoRemoverFoto.disabled = false;
    }
});

// Alterar senha do usuário autenticado
const formAlterarSenha = document.getElementById("form-alterar-senha");
const mensagemAlterarSenha = document.getElementById("mensagem-alterar-senha");

formAlterarSenha.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const senhaAtual = document.getElementById("senha-atual").value;
    const novaSenha = document.getElementById("nova-senha").value;
    const confirmarSenha = document.getElementById("confirmar-nova-senha").value;

    if (novaSenha !== confirmarSenha) {
        mensagemAlterarSenha.textContent = "As novas senhas não coincidem.";
        return;
    }

    if (novaSenha.length < 8 || novaSenha.length > 72) {
        mensagemAlterarSenha.textContent =
            "A nova senha deve ter entre 8 e 72 caracteres.";
        return;
    }

    const botao = formAlterarSenha.querySelector('button[type="submit"]');
    botao.disabled = true;
    mensagemAlterarSenha.textContent = "Alterando senha...";

    try {
        const resposta = await fetch(`${API}/auth/change-password`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json; charset=utf-8",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ senhaAtual, novaSenha })
        });

        const dados = await resposta.json();

        mensagemAlterarSenha.textContent =
            dados.message || "Não foi possível alterar a senha.";

        if (resposta.ok) {
            formAlterarSenha.reset();

            mensagemAlterarSenha.textContent =
                "Senha alterada com sucesso! Faça login novamente.";

            sessionStorage.removeItem("ezeducation_token");

            botao.disabled = true;

            setTimeout(() => {
                window.location.replace("index.html");
            }, 2000);

            return;
        }
    } catch (erro) {
        console.error("Erro ao alterar senha:", erro);
        mensagemAlterarSenha.textContent =
            "Erro de conexão ao alterar a senha.";
    } finally {
        botao.disabled = !sessionStorage.getItem("ezeducation_token");
    }
});

async function carregarFotoPerfil() {
    try {
        const respostaFoto = await fetch(`${API}/auth/foto-perfil`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (respostaFoto.ok && respostaFoto.status !== 204) {
            const imagem = await respostaFoto.blob();

            perfilFotoPreview.src = URL.createObjectURL(imagem);
            perfilFotoPreview.style.display = "grid";
            perfilAvatarInicial.style.display = "none";
            botaoRemoverFoto.hidden = false;
        } else {
            perfilFotoPreview.style.display = "none";
            perfilAvatarInicial.textContent =
                usuarioLogado.nome.charAt(0).toUpperCase();
            perfilAvatarInicial.style.display = "grid";
            botaoRemoverFoto.hidden = true;
        }
    } catch (erro) {
        console.error("Erro ao carregar foto de perfil:", erro);
    }
}

function preencherDadosPerfil() {
    perfilNome.value = usuarioLogado.nome;
    perfilEmail.value = usuarioLogado.email;
    perfilTipo.value = usuarioLogado.tipo;

    document.getElementById("perfil-cpf").value =
        usuarioLogado.cpfMascarado || "Não cadastrado";
}

const botaoExcluirConta = document.getElementById("botao-excluir-conta");
const botaoExcluirDefinitivamente = document.getElementById("botao-excluir-definitivamente");
const modalDesativarConta = document.getElementById("modal-desativar-conta");
const botaoCancelarDesativacao = document.getElementById("cancelar-desativacao");

let exclusaoDefinitiva = false;
let credencialGoogleDesativacao = null;

function abrirModalExclusao(definitiva) {
    exclusaoDefinitiva = definitiva;

    modalDesativarConta.querySelector("h3").textContent =
        definitiva ? "Confirmar exclusão definitiva" : "Confirmar desativação";

    modalDesativarConta.querySelector("p").textContent =
        definitiva
            ? "Sua conta será excluída permanentemente caso não possua histórico vinculado. Esta ação não pode ser desfeita."
            : "Você perderá o acesso à sua conta. Seus dados permanecerão armazenados.";

    document.getElementById("confirmar-desativacao").textContent =
        definitiva ? "Confirmar exclusão definitiva" : "Confirmar desativação";

    credencialGoogleDesativacao = null;

    document.getElementById("confirmacao-desativacao").value = "";
    document.getElementById("senha-desativacao").value = "";
    document.getElementById("erro-desativacao").textContent = "";
    document.getElementById("erro-desativacao").style.color = "";
    document.getElementById("google-desativacao").style.opacity = "1";

    document.getElementById("confirmacao-senha").hidden = true;
    document.getElementById("confirmacao-google").hidden = true;

    const seletor = document.getElementById("metodo-desativacao");
    const escolha = document.getElementById("escolha-metodo-desativacao");

    seletor.replaceChildren();

    if (usuarioLogado.possuiSenha) {
        seletor.add(new Option("Senha atual", "senha"));
    }

    if (usuarioLogado.possuiGoogle) {
        seletor.add(new Option("Conta Google", "google"));
    }

    escolha.hidden = seletor.options.length <= 1;

    function atualizarMetodoDesativacao() {
        const metodo = seletor.value;

        document.getElementById("confirmacao-senha").hidden = metodo !== "senha";
        document.getElementById("confirmacao-google").hidden = metodo !== "google";

        credencialGoogleDesativacao = null;
        document.getElementById("senha-desativacao").value = "";
        document.getElementById("erro-desativacao").textContent = "";
        document.getElementById("google-desativacao").style.opacity = "1";

        if (metodo === "google") {
            prepararGoogleDesativacao();
        }
    }

    seletor.onchange = atualizarMetodoDesativacao;
    atualizarMetodoDesativacao();

    modalDesativarConta.showModal();
}

botaoExcluirConta.addEventListener("click", () => {
    abrirModalExclusao(false);
});

botaoExcluirDefinitivamente.addEventListener("click", () => {
    abrirModalExclusao(true);
});

botaoCancelarDesativacao.addEventListener("click", () => {
    credencialGoogleDesativacao = null;
    modalDesativarConta.close();
});

document.getElementById("confirmar-desativacao").addEventListener("click", async () => {
    const confirmacao = document.getElementById("confirmacao-desativacao").value.trim();
    const senhaAtual = document.getElementById("senha-desativacao").value;
    const erro = document.getElementById("erro-desativacao");

    erro.textContent = "";
    erro.style.color = "";

    if (confirmacao !== "EXCLUIR") {
        erro.textContent = "Digite EXCLUIR para confirmar.";
        return;
    }

    const metodo = document.getElementById("metodo-desativacao").value;

    if (metodo === "senha" && !senhaAtual) {
        erro.textContent = "Informe sua senha atual.";
        return;
    }

    if (metodo === "google" && !credencialGoogleDesativacao) {
        erro.textContent = "Confirme sua identidade com Google.";
        return;
    }

    const botaoConfirmar = document.getElementById("confirmar-desativacao");
    botaoConfirmar.disabled = true;
    botaoCancelarDesativacao.disabled = true;

    try {
        const resposta = await fetch(`${API}/auth/me`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                confirmacao,
                definitiva: exclusaoDefinitiva,
                ...(metodo === "senha"
                    ? { senhaAtual }
                    : { credential: credencialGoogleDesativacao })
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            erro.textContent = dados.message || "Não foi possível processar a solicitação.";
            return;
        }

        sessionStorage.clear();
        window.location.replace("index.html");

    } catch (error) {
        erro.textContent = "Erro de conexão com o servidor.";
    } finally {
        botaoConfirmar.disabled = false;
        botaoCancelarDesativacao.disabled = false;
    }
});

const GOOGLE_CLIENT_ID_DESATIVACAO =
    "SEU_CLIENT_ID.apps.googleusercontent.com";

function prepararGoogleDesativacao() {
    const container = document.getElementById("google-desativacao");

    if (!window.google?.accounts?.id) {
        document.getElementById("erro-desativacao").textContent =
            "Google indisponível. Atualize a página.";
        return;
    }

    google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID_DESATIVACAO,
        callback: receberConfirmacaoGoogle
    });

    container.replaceChildren();

    google.accounts.id.renderButton(container, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        width: 300
    });
}

function receberConfirmacaoGoogle(response) {
    const erro = document.getElementById("erro-desativacao");

    if (!modalDesativarConta.open) return;

    credencialGoogleDesativacao = response.credential;

    document.getElementById("google-desativacao").style.opacity = "0.5";

    erro.style.color = "#0B2242";
    erro.textContent =
        "Identidade confirmada com Google. Digite EXCLUIR e confirme a operação.";
}