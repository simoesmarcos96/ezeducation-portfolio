const CHAT_CONFIG = {
  BASE_URL: window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000/api"
    : `${window.location.origin}/api`,

  // Preencha somente com rotas já existentes no seu backend.
  ENDPOINTS: {
    conversations: "/chat/conversations",
    messages: "/chat/messages",
    sendMessage: "/chat/messages"
  },

  // Mantém a autenticação já implementada no projeto via cookie/sessão.
  // Se o seu backend usa token, adapte a função getRequestHeaders().
  CREDENTIALS: "omit"
};
