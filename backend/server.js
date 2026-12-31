const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env")
});

// Dependências
const express = require("express");
const cors = require("cors");

// Banco de dados
const conexao = require("./config/database");

// Rotas
const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");
const avaliacaoRoutes = require("./routes/avaliacaoRoutes");
const notificacaoRoutes = require("./routes/notificacaoRoutes");
const contatoRoutes = require("./routes/contatoRoutes");
const comunicadoRoutes = require("./routes/comunicadoRoutes");
const solicitacaoRoutes = require("./routes/solicitacaoRoutes");

// Inicialização
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors({
  origin: [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    process.env.FRONTEND_URL
  ].filter(Boolean)
}));

// Permite receber dados em formato JSON
app.use(express.json({ limit: "4mb" }));
// Arquivos públicos do frontend
app.use("/css", express.static(path.resolve(__dirname, "../css")));
app.use("/js", express.static(path.resolve(__dirname, "../js")));
app.use("/images", express.static(path.resolve(__dirname, "../images")));
app.use("/assets", express.static(path.resolve(__dirname, "../assets")));
app.use("/api/comunicados", comunicadoRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notificacoes", notificacaoRoutes);
app.use("/api/solicitacoes", solicitacaoRoutes);
app.use("/api/avaliacoes", avaliacaoRoutes);
app.use("/api/contato", contatoRoutes);
app.use("/api/auth", authRoutes);
app.use(
  "/ezEducation-paginas-informativas",
  express.static(
    path.resolve(__dirname, "../ezEducation-paginas-informativas")
  )
);

// Página inicial e login do EzEducation
app.get(["/", "/index.html"], (req, res) => {
  res.sendFile(path.resolve(__dirname, "../index.html"));
});

// Páginas públicas do EzEducation
const paginas = [
  "cadastro.html",
  "home.html",
  "chat.html",
  "recuperar-senha.html",
  "verificacao.html"
];

paginas.forEach((pagina) => {
  app.get(`/${pagina}`, (req, res) => {
    res.sendFile(path.resolve(__dirname, "..", pagina));
  });
});

// Rota de teste da API
app.get("/api/status", (req, res) => {
  res.status(200).json({
    message: "API do EzEducation funcionando!"
  });
});

// Testa a conexão entre API e MySQL
app.get("/api/db-test", async (req, res) => {
  try {
    const [resultado] = await conexao.query(
      "SELECT DATABASE() AS banco"
    );

    res.status(200).json({
      message: "API conectada ao MySQL!",
      resultado: resultado
    });
  } catch (erro) {
    console.error("Erro ao consultar MySQL:", erro.message);

    res.status(500).json({
      message: "Erro ao consultar o banco de dados."
    });
  }
});

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT} `);
});