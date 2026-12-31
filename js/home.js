console.log("HOME.JS CARREGOU");

const mensagemUsuario = document.getElementById("mensagem-usuario");
const botaoSair = document.getElementById("botao-sair");

const perfilNome = document.getElementById("perfil-nome");
const perfilEmail = document.getElementById("perfil-email");
const perfilTipo = document.getElementById("perfil-tipo");
const mensagemPerfil = document.getElementById("mensagem-perfil");

const perfilFotoPreview = document.getElementById("perfil-foto-preview");
const perfilAvatarInicial = document.getElementById("perfil-avatar-inicial");

const mensagemSolicitacao = document.getElementById("mensagem-solicitacao");
const listaSolicitacoes = document.getElementById("lista-solicitacoes");

const botaoExportarPdf = document.getElementById("exportar-pdf");
const botaoExportarExcel = document.getElementById("exportar-excel");

const formComunicado = document.getElementById("form-comunicado");
const resultadoComunicado = document.getElementById("resultado-comunicado");
const listaComunicados = document.getElementById("lista-comunicados");

const API =
  window.location.port === "5500"
    ? `http://${window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" ? "localhost" : window.location.hostname}:3000/api`
    : `${window.location.origin}/api`;

const token = obterToken();

window.addEventListener("pageshow", verificarSessaoHome);

let usuarioLogado = null;
let todasSolicitacoes = [];

async function carregarUsuario() {
  if (!token) {
    window.location.replace("index.html");
    return null;
  }

  try {
    const resposta = await fetch(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      sessionStorage.removeItem("ezeducation_token");
      sessionStorage.removeItem("ezeducation_usuario");
      window.location.replace("index.html");
      return null;
    }

    usuarioLogado = dados.usuario || dados.user || dados;

    // Preencher os campos da seção Minha Conta
    preencherDadosPerfil();
    // Carregar preferências de notificações
    await carregarPreferenciasNotificacoes();
    carregarNotificacoes();
    // Carregar foto de perfil salva no MySQL
    await carregarFotoPerfil();

    if (mensagemUsuario) {
      mensagemUsuario.textContent =
        `Olá, ${usuarioLogado.nome}! Sua conta está autenticada como ${usuarioLogado.tipo}.`;
    }

    // Configurar interface conforme o tipo de usuário
    configurarInterfaceUsuario();

    return usuarioLogado;
  } catch (erro) {
    console.error("Erro ao consultar usuário:", erro);
    mensagemUsuario.textContent =
      "Não foi possível conectar ao servidor. Tente novamente.";
    return null;
  }
}

async function iniciarPagina() {
  const usuario = await carregarUsuario();

  if (usuario) {
    await carregarSolicitacoes();
    await carregarComunicados();
    await carregarMinhaAvaliacao();

    if (usuario.tipo === "secretaria") {
      await carregarMensagensContato();
      await carregarAvaliacoesSecretaria();
    }
  }
}

iniciarPagina();

// Avaliações do EzEducation
const formAvaliacao = document.getElementById("form-avaliacao");
const avaliacaoEstrelas = document.getElementById("avaliacao-estrelas");
const avaliacaoComentario = document.getElementById("avaliacao-comentario");
const mensagemAvaliacao = document.getElementById("mensagem-avaliacao");

const botoesEstrelas = document.querySelectorAll(
  "#estrelas-interativas button"
);