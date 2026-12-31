function getRequestHeaders(includeJson = false) {
    const headers = {};

    if (includeJson) {
        headers["Content-Type"] = "application/json";
    }

    const token = sessionStorage.getItem("ezeducation_token");

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
}

function buildApiUrl(path, query = {}) {
    if (!CHAT_CONFIG.BASE_URL || !path) {
        throw new Error("Configure BASE_URL e o endpoint correspondente em js/config.js.");
    }

    const base = CHAT_CONFIG.BASE_URL.replace(/\/+$/, "");
    const endpoint = path.replace(/^\/+/, "");
    const url = new URL(`${base}/${endpoint}`);

    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            url.searchParams.set(key, value);
        }
    });

    return url.toString();
}

async function apiFetch(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: CHAT_CONFIG.CREDENTIALS || "include",
        headers: {
            ...getRequestHeaders(Boolean(options.body)),
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        let detail = "";

        try {
            const data = await response.json();
            detail = data.message || data.mensagem || data.error || "";
        } catch (_) { }

        throw new Error(detail || `Não foi possível concluir a solicitação (HTTP ${response.status}).`);
    }

    if (response.status === 204) return null;

    return response.json();
}

function normalizeConversation(item) {
    return {
        id: item.id ?? item.conversationId ?? item.id_conversa,
        contactId: item.contactId,
        name: item.name ?? item.nome ?? item.contactName ?? "Contato",
        role: item.role ?? item.perfil ?? item.tipo ?? "Comunidade escolar",
        lastMessage: item.lastMessage ?? item.ultimaMensagem ?? item.ultima_mensagem ?? "",
        time: item.time ?? item.horario ?? item.updatedAt ?? "",
        unread: Number(item.unread ?? item.naoLidas ?? item.nao_lidas ?? 0),
        color: item.color || "#8a9fc0"
    };
}

function normalizeMessage(item) {
    return {
        id: item.id ?? item.messageId ?? item.id_mensagem ?? `${Date.now()}-${Math.random()}`,
        sender: item.sender === "me" || item.mine === true || item.enviadaPorMim === true ? "me" : "contact",
        text: item.text ?? item.conteudo ?? item.mensagem ?? "",
        timestamp: item.timestamp ?? item.createdAt ?? item.data_envio ?? item.data ?? new Date().toISOString()
    };
}

const ChatAPI = {
    async getConversations() {
        const data = await apiFetch(buildApiUrl(CHAT_CONFIG.ENDPOINTS.conversations));
        return extractArray(data).map(normalizeConversation);
    },

    async getMessages(conversationId) {
        const data = await apiFetch(buildApiUrl(CHAT_CONFIG.ENDPOINTS.messages, { conversationId }));
        return extractArray(data).map(normalizeMessage);
    },

    async sendMessage(conversationId, text) {
        const payload = buildSendPayload(conversationId, text);
        const data = await apiFetch(buildApiUrl(CHAT_CONFIG.ENDPOINTS.sendMessage), {
            method: "POST",
            body: JSON.stringify(payload)
        });

        return normalizeMessage(data || {
            sender: "me",
            text,
            timestamp: new Date().toISOString()
        });
    }
};

function extractArray(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.conversations)) return data.conversations;
    if (Array.isArray(data?.messages)) return data.messages;
    return [];
}

function buildSendPayload(conversationId, text) {
    return { conversationId, message: text };
}