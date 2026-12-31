function atualizarDashboard() {
    const totais = {
    aberta: 0,
    em_andamento: 0,
    concluida: 0,
    cancelada: 0
  };

  const solicitacoesFiltradas = obterSolicitacoesFiltradas();

  solicitacoesFiltradas.forEach((solicitacao) => {
    if (Object.hasOwn(totais, solicitacao.status)) {
      totais[solicitacao.status]++;
    }
  });

  document.getElementById("total-solicitacoes").textContent =
    solicitacoesFiltradas.length;

  document.getElementById("total-abertas").textContent =
    totais.aberta;

  document.getElementById("total-andamento").textContent =
    totais.em_andamento;

  document.getElementById("total-concluidas").textContent =
    totais.concluida;

  document.getElementById("total-canceladas").textContent =
    totais.cancelada;

  const grafico = document.getElementById("grafico-status");
  grafico.replaceChildren();

  const statusExibidos = [
    { chave: "aberta", nome: "Abertas" },
    { chave: "em_andamento", nome: "Em andamento" },
    { chave: "concluida", nome: "Concluídas" },
    { chave: "cancelada", nome: "Canceladas" }
  ];

  statusExibidos.forEach((status) => {
    const linha = document.createElement("div");
    linha.className = "barra-item";

    const legenda = document.createElement("p");
    legenda.textContent =
      `${status.nome}: ${totais[status.chave]}`;

    const fundo = document.createElement("div");
    fundo.className = "barra-fundo";

    const barra = document.createElement("div");
    barra.className = "barra";

    const percentual = solicitacoesFiltradas.length
      ? (totais[status.chave] / solicitacoesFiltradas.length) * 100
      : 0;

    barra.style.width = `${percentual}%`;
    barra.setAttribute("role", "img");
    barra.setAttribute(
      "aria-label",
      `${status.nome}: ${percentual.toFixed(1)}% das solicitações`
    );

    fundo.appendChild(barra);
    linha.append(legenda, fundo);
    grafico.appendChild(linha);
  });

  if (solicitacoesFiltradas.length === 0) {
    const aviso = document.createElement("p");
    aviso.textContent = "Nenhuma solicitação corresponde aos filtros selecionados.";
    grafico.appendChild(aviso);
  }
}