/* ============================================================
   ezEducation — Chat
   Interface, estado e integração com API via Fetch.
   ============================================================ */

function verificarSessaoChat() {
  const token = sessionStorage.getItem("ezeducation_token");

  if (!token) {
    window.location.replace("index.html");
  }
}

verificarSessaoChat();

window.addEventListener("pageshow", verificarSessaoChat);

const state = {
  conversations: [],
  activeConversationId: null,
  messages: [],
  filter: "all",
  search: "",
  loadingConversations: false,
  loadingMessages: false,
  sending: false
};

const elements = {
  layout: document.querySelector(".messaging-layout"),
  conversationList: document.getElementById("conversationList"),
  conversationCount: document.getElementById("conversationCount"),
  searchInput: document.getElementById("searchInput"),
  messageArea: document.getElementById("messageArea"),
  emptyState: document.getElementById("emptyState"),
  conversationView: document.getElementById("conversationView"),
  chatAvatar: document.getElementById("chatAvatar"),
  chatContactName: document.getElementById("chatContactName"),
  chatContactRole: document.getElementById("chatContactRole"),
  messageForm: document.getElementById("messageForm"),
  messageInput: document.getElementById("messageInput"),
  sendButton: document.getElementById("sendButton"),
  composerStatus: document.getElementById("composerStatus"),
  toast: document.getElementById("toast")
};

/* -------------------------- CAMADA DE API -----------------------------
   As rotas ficam centralizadas em config.js.
   O frontend não presume nomes de endpoints do seu backend.
------------------------------------------------------------------------ */

/* Adapte estes normalizadores ao formato real retornado pelo backend. */

/* ----------------------------- FUNÇÕES UI ---------------------------- */

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function showToast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", isError);
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => elements.toast.classList.remove("show"), 3000);
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "";
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatDateLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Hoje";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Hoje";
  if (date.toDateString() === yesterday.toDateString()) return "Ontem";
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

function renderConversations() {
  const filtered = state.conversations.filter(conversation => {
    const matchesSearch = conversation.name.toLowerCase().includes(state.search.toLowerCase());
    const matchesFilter = state.filter === "all" || conversation.unread > 0;
    return matchesSearch && matchesFilter;
  });

  elements.conversationCount.textContent = state.conversations.length;
  if (!filtered.length) {
    elements.conversationList.innerHTML = `<div class="list-empty">${state.search ? "Nenhuma conversa encontrada." : "Você não tem conversas por aqui."}</div>`;
    return;
  }

  elements.conversationList.innerHTML = filtered.map(conversation => {
    const active = String(conversation.id) === String(state.activeConversationId);
    return `
      <button class="conversation-item ${active ? "active" : ""}" type="button" data-conversation-id="${escapeHTML(conversation.id)}">
        <span class="conversation-avatar" data-contact-id="${escapeHTML(String(conversation.contactId || ""))}" style="background:${escapeHTML(conversation.color)}">${escapeHTML(initials(conversation.name))}</span>        <span class="conversation-details">
          <span class="conversation-topline">
            <span class="conversation-name">${escapeHTML(conversation.name)}</span>
            <span class="conversation-time">${escapeHTML(conversation.time)}</span>
          </span>
          <span class="conversation-preview-row">
            <span class="conversation-preview">${escapeHTML(conversation.lastMessage || "Nenhuma mensagem ainda")}</span>
            ${conversation.unread > 0 ? `<span class="unread-badge">${conversation.unread}</span>` : ""}
          </span>
        </span>
      </button>`;
  }).join("");

  elements.conversationList.querySelectorAll("[data-conversation-id]").forEach(button => {
    button.addEventListener("click", () => openConversation(button.dataset.conversationId));
  });

  carregarFotosConversas();
}

async function carregarFotosConversas() {
  const token = sessionStorage.getItem("ezeducation_token");
  if (!token) return;

  const avatares = document.querySelectorAll(
    ".conversation-avatar[data-contact-id]"
  );

  for (const avatar of avatares) {
    const contatoId = avatar.dataset.contactId;
    if (!contatoId) continue;

    try {
      const resposta = await fetch(
        `${CHAT_CONFIG.BASE_URL}/chat/users/${contatoId}/photo`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!resposta.ok || resposta.status === 204) continue;

      const imagem = await resposta.blob();
      const url = URL.createObjectURL(imagem);

      const img = document.createElement("img");
      img.src = url;
      img.alt = "Foto do contato";
      img.style.cssText =
        "width:100%;height:100%;object-fit:cover;border-radius:50%;";

      img.onload = () => URL.revokeObjectURL(url);
      img.onerror = () => URL.revokeObjectURL(url);

      avatar.replaceChildren(img);
    } catch (erro) {
      console.error("Erro ao carregar foto da conversa:", erro);
    }
  }
}

async function loadConversations() {
  state.loadingConversations = true;
  elements.conversationList.innerHTML = `<div class="list-loading"><span class="spinner"></span>Carregando conversas...</div>`;
  try {
    state.conversations = await ChatAPI.getConversations();
    renderConversations();
  } catch (error) {
    elements.conversationList.innerHTML = `<div class="load-error">${escapeHTML(error.message)}<br><button class="filter-chip" id="retryConversations" type="button">Tentar novamente</button></div>`;
    document.getElementById("retryConversations")?.addEventListener("click", loadConversations);
  } finally {
    state.loadingConversations = false;
  }
}

async function openConversation(id) {
  state.activeConversationId = id;
  const conversation = state.conversations.find(item => String(item.id) === String(id));
  if (!conversation) return;

  elements.emptyState.classList.add("hidden");
  elements.conversationView.classList.remove("hidden");
  elements.layout.classList.add("mobile-chat-open");
  elements.chatAvatar.textContent = initials(conversation.name);
  elements.chatAvatar.style.background = conversation.color;

  if (conversation.contactId) {
    try {
      const resposta = await fetch(
        `${CHAT_CONFIG.BASE_URL}/chat/users/${conversation.contactId}/photo`,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("ezeducation_token")}`
          }
        }
      );

      if (resposta.ok && resposta.status !== 204) {
        const imagem = await resposta.blob();
        const url = URL.createObjectURL(imagem);

        const img = document.createElement("img");
        img.src = url;
        img.alt = `Foto de ${conversation.name}`;
        img.style.cssText =
          "width:100%;height:100%;object-fit:cover;border-radius:50%;";

        img.onload = () => URL.revokeObjectURL(url);

        elements.chatAvatar.replaceChildren(img);
      }
    } catch (erro) {
      console.error("Erro ao carregar foto do contato:", erro);
    }
  }
  elements.chatContactName.textContent = conversation.name;
  elements.chatContactRole.textContent = conversation.role;

  state.loadingMessages = true;
  elements.messageArea.innerHTML = `<div class="message-loading"><span class="spinner"></span>Carregando mensagens...</div>`;
  try {
    state.messages = await ChatAPI.getMessages(id);
    conversation.unread = 0;
    renderConversations();
    renderMessages();
  } catch (error) {
    elements.messageArea.innerHTML = `<div class="load-error">${escapeHTML(error.message)}<br><button class="filter-chip" id="retryMessages" type="button">Tentar novamente</button></div>`;
    document.getElementById("retryMessages")?.addEventListener("click", () => openConversation(id));
  } finally {
    state.loadingMessages = false;
  }
}

function renderMessages() {
  if (!state.messages.length) {
    elements.messageArea.innerHTML = `<div class="message-empty"><strong>Esta conversa está começando!</strong><span>Envie uma mensagem para iniciar o contato.</span></div>`;
    return;
  }

  let lastDate = "";
  elements.messageArea.innerHTML = state.messages.map(message => {
    const date = new Date(message.timestamp);
    const dateKey = Number.isNaN(date.getTime()) ? "Hoje" : date.toDateString();
    let divider = "";
    if (dateKey !== lastDate) {
      divider = `<div class="date-divider">${escapeHTML(formatDateLabel(message.timestamp))}</div>`;
      lastDate = dateKey;
    }
    const sent = message.sender === "me";
    return `${divider}
      <div class="message-row ${sent ? "sent" : "received"}">
        <div class="message-bubble-wrap">
          ${!sent ? `<div class="message-sender">${escapeHTML(elements.chatContactName.textContent)}</div>` : ""}
          <div class="message-bubble">${escapeHTML(message.text)}</div>
          <div class="message-meta">${escapeHTML(formatTime(message.timestamp))}${sent ? `<span class="read-mark">✓</span>` : ""}</div>
        </div>
      </div>`;
  }).join("");
  scrollToLatest();
}

function scrollToLatest() {
  elements.messageArea.scrollTop = elements.messageArea.scrollHeight;
}

async function sendMessage(event) {
  event.preventDefault();
  const text = elements.messageInput.value.trim();
  if (!text || state.sending || !state.activeConversationId) return;

  state.sending = true;
  elements.sendButton.disabled = true;
  elements.composerStatus.textContent = "Enviando mensagem...";
  try {
    const message = await ChatAPI.sendMessage(state.activeConversationId, text);
    state.messages.push(message);
    const conversation = state.conversations.find(item => String(item.id) === String(state.activeConversationId));
    if (conversation) {
      conversation.lastMessage = text;
      conversation.time = formatTime(message.timestamp);
    }
    elements.messageInput.value = "";
    resizeTextarea();
    renderMessages();
    renderConversations();
    elements.composerStatus.textContent = "Mensagem enviada.";
  } catch (error) {
    elements.composerStatus.textContent = "Não foi possível enviar a mensagem.";
    showToast(error.message || "Falha ao enviar mensagem.", true);
  } finally {
    state.sending = false;
    elements.sendButton.disabled = false;
    window.setTimeout(() => { elements.composerStatus.textContent = ""; }, 2800);
  }
}

function resizeTextarea() {
  elements.messageInput.style.height = "auto";
  elements.messageInput.style.height = `${Math.min(elements.messageInput.scrollHeight, 110)}px`;
}
/* ---------------------- NOVA CONVERSA ---------------------- */

/* Nova conversa — pesquisa integrada à tela */

const newConversationPanel = document.getElementById("newConversationPanel");
const newConversationSearch = document.getElementById("newConversationSearch");
const newConversationResults = document.getElementById("newConversationResults");

document.getElementById("newConversationButton").addEventListener("click", () => {
  newConversationPanel.classList.remove("hidden");
  newConversationSearch.focus();
});

document.getElementById("closeNewConversation").addEventListener("click", () => {
  newConversationPanel.classList.add("hidden");
  newConversationSearch.value = "";
  newConversationResults.textContent = "Digite pelo menos 2 letras para pesquisar.";
});

let pesquisaAtual = 0;

newConversationSearch.addEventListener("input", async () => {
  const busca = newConversationSearch.value.trim();
  const pesquisa = ++pesquisaAtual;

  if (busca.length < 2) {
    newConversationResults.textContent = "Digite pelo menos 2 letras para pesquisar.";
    return;
  }

  newConversationResults.textContent = "Pesquisando usuários...";

  try {
    const usuarios = await apiFetch(
      buildApiUrl("/chat/users", { search: busca })
    );

    if (pesquisa !== pesquisaAtual) return;

    newConversationResults.replaceChildren();

    if (!usuarios.length) {
      newConversationResults.textContent = "Nenhum usuário encontrado.";
      return;
    }

    usuarios.forEach(usuario => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "new-contact-item";
      botao.textContent = `${usuario.nome} (${usuario.tipo})`;

      botao.addEventListener("click", async () => {
        botao.disabled = true;

        try {
          const conversa = await apiFetch(
            buildApiUrl("/chat/conversations"),
            {
              method: "POST",
              body: JSON.stringify({ userId: usuario.id })
            }
          );

          await loadConversations();
          newConversationPanel.classList.add("hidden");
          newConversationSearch.value = "";
          await openConversation(conversa.id);

          showToast("Conversa aberta com sucesso!");
        } catch (erro) {
          showToast(erro.message || "Erro ao iniciar conversa.", true);
          botao.disabled = false;
        }
      });

      newConversationResults.appendChild(botao);
    });
  } catch (erro) {
    if (pesquisa === pesquisaAtual) {
      newConversationResults.textContent =
        erro.message || "Erro ao pesquisar usuários.";
    }
  }
});

/* ---------------------------- EVENTOS -------------------------------- */

elements.searchInput.addEventListener("input", event => {
  state.search = event.target.value;
  renderConversations();
});

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(item => item.classList.toggle("selected", item === button));
    renderConversations();
  });
});

elements.messageForm.addEventListener("submit", sendMessage);
elements.messageInput.addEventListener("input", resizeTextarea);
elements.messageInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    elements.messageForm.requestSubmit();
  }
});

document.getElementById("backButton").addEventListener("click", () => {
  elements.layout.classList.remove("mobile-chat-open");
});

document.getElementById("logoutButton").addEventListener("click", () => {
  sessionStorage.removeItem("ezeducation_token");
  sessionStorage.removeItem("ezeducation_usuario");
  sessionStorage.removeItem("ezeducation_email_2fa");

  window.location.replace("index.html");
});

document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.searchInput.focus();
  }
});

/* ------------------------------ INÍCIO ------------------------------- */
loadConversations();

async function carregarUsuarioAtual() {
  try {
    const token = sessionStorage.getItem("ezeducation_token");

    const resposta = await fetch(`${CHAT_CONFIG.BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!resposta.ok) return;

    const usuario = await resposta.json();

    const nome = usuario.nome || usuario.usuario?.nome;

    if (nome) {
      document.getElementById("currentUserName").textContent =
        `Olá, ${nome}!`;

      document.getElementById("currentUserAvatar").textContent =
        nome.trim().charAt(0).toUpperCase();
    }
  } catch (erro) {
    console.error("Erro ao carregar usuário:", erro);
  }
}

async function carregarAvatarChat() {
  const token = sessionStorage.getItem("ezeducation_token");
  if (!token) return;

  try {
    const resposta = await fetch(
      `${CHAT_CONFIG.BASE_URL}/auth/foto-perfil`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!resposta.ok || resposta.status === 204) return;

    const imagem = await resposta.blob();
    const url = URL.createObjectURL(imagem);

    const avatar = document.getElementById("currentUserAvatar");
    const img = document.createElement("img");

    img.src = url;
    img.alt = "Minha foto de perfil";
    img.style.cssText =
      "width:100%;height:100%;object-fit:cover;border-radius:50%;";

    img.onload = () => URL.revokeObjectURL(url);
    img.onerror = () => URL.revokeObjectURL(url);

    avatar.replaceChildren(img);
  } catch (erro) {
    console.error("Erro ao carregar avatar:", erro);
  }
}

// Aplicar preferências de acessibilidade do EzEducation
function aplicarAcessibilidadeChat() {
  const tema = localStorage.getItem("ezeducation_tema") || "claro";
  const fonte = localStorage.getItem("ezeducation_fonte") || "normal";

  document.body.classList.toggle("tema-escuro", tema === "escuro");

  document.body.classList.remove("fonte-grande", "fonte-muito-grande");

  if (fonte === "grande") {
    document.body.classList.add("fonte-grande");
  } else if (fonte === "muito-grande") {
    document.body.classList.add("fonte-muito-grande");
  }
}

aplicarAcessibilidadeChat();
carregarUsuarioAtual();
carregarAvatarChat();