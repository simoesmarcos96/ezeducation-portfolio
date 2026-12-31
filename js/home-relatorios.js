// Exportação de relatório PDF — Secretaria
if (botaoExportarPdf) {
    botaoExportarPdf.addEventListener("click", () => {
        if (!window.jspdf) {
            alert("Não foi possível carregar a biblioteca de PDF.");
            return;
        }

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();

        if (typeof pdf.autoTable !== "function") {
            alert("Não foi possível carregar a biblioteca de tabelas.");
            return;
        }

        const filtradas = obterSolicitacoesFiltradas();

        const statusSelecionado =
            filtroStatus.options[filtroStatus.selectedIndex].text;

        const busca = campoBuscaSolicitacao.value.trim() || "Nenhuma";

        const totais = {
            aberta: 0,
            em_andamento: 0,
            concluida: 0,
            cancelada: 0
        };

        filtradas.forEach(s => {
            if (Object.hasOwn(totais, s.status)) {
                totais[s.status]++;
            }
        });

        const statusFormatado = {
            aberta: "Aberta",
            em_andamento: "Em andamento",
            concluida: "Concluída",
            cancelada: "Cancelada"
        };

        // Cabeçalho institucional
        pdf.setFillColor(11, 34, 66);
        pdf.rect(0, 0, 210, 32, "F");

        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(22);
        pdf.setFont("helvetica", "bold");
        pdf.text("EzEducation", 14, 14);

        pdf.setFontSize(12);
        pdf.setFont("helvetica", "normal");
        pdf.text("Relatório de Solicitações | Secretaria", 14, 24);

        pdf.setFillColor(247, 172, 35);
        pdf.rect(0, 32, 210, 2, "F");

        // Informações do relatório
        pdf.setTextColor(64, 64, 64);
        pdf.setFontSize(10);

        pdf.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, 14, 43);
        pdf.text(`Filtro: ${statusSelecionado}`, 14, 50);

        const linhasBusca = pdf.splitTextToSize(`Busca: ${busca}`, 182);
        pdf.text(linhasBusca, 14, 57);

        const inicioResumo = 57 + linhasBusca.length * 5 + 4;

        // Indicadores
        pdf.autoTable({
            startY: inicioResumo,
            head: [["Total", "Abertas", "Em andamento", "Concluídas", "Canceladas"]],
            body: [[
                filtradas.length,
                totais.aberta,
                totais.em_andamento,
                totais.concluida,
                totais.cancelada
            ]],
            theme: "grid",
            headStyles: {
                fillColor: [11, 34, 66],
                halign: "center"
            },
            bodyStyles: {
                halign: "center",
                fontSize: 14,
                fontStyle: "bold"
            }
        });

        // Tabela de solicitações
        pdf.autoTable({
            startY: pdf.lastAutoTable.finalY + 12,
            head: [["ID", "Solicitante", "Título", "Status", "Data"]],
            body: filtradas.map(s => [
                s.id,
                s.nome_usuario || "Não informado",
                s.titulo,
                statusFormatado[s.status] || s.status,
                new Date(s.criado_em).toLocaleDateString("pt-BR")
            ]),
            theme: "striped",
            headStyles: {
                fillColor: [11, 34, 66]
            },
            alternateRowStyles: {
                fillColor: [240, 244, 248]
            },
            styles: {
                fontSize: 9,
                cellPadding: 3,
                overflow: "linebreak"
            },
            margin: {
                top: 20,
                bottom: 22
            }
        });

        // Rodapé e numeração
        const paginas = pdf.internal.getNumberOfPages();

        for (let i = 1; i <= paginas; i++) {
            pdf.setPage(i);

            pdf.setDrawColor(247, 172, 35);
            pdf.line(14, 280, 196, 280);

            pdf.setFontSize(9);
            pdf.setTextColor(100, 100, 100);

            pdf.text("ezeducation.com.br", 14, 286);
            pdf.text(`Página ${i} de ${paginas}`, 196, 286, {
                align: "right"
            });
        }

        pdf.save("relatorio-solicitacoes-ezeducation.pdf");
    });
}

// Exportação de relatório Excel — Secretaria
if (botaoExportarExcel) {
    botaoExportarExcel.addEventListener("click", () => {
        if (!window.XLSX) {
            alert("Não foi possível carregar a biblioteca Excel.");
            return;
        }

        const dados = obterSolicitacoesFiltradas().map((solicitacao) => ({
            ID: solicitacao.id,
            Solicitante: solicitacao.nome_usuario || "Não informado",
            Título: solicitacao.titulo,
            Descrição: solicitacao.descricao,
            Status: solicitacao.status.replaceAll("_", " "),
            "Data de criação": new Date(solicitacao.criado_em).toLocaleString("pt-BR")
        }));

        const resumo = [
            ["EzEducation - Relatório de Solicitações"],
            ["Data de geração", new Date().toLocaleString("pt-BR")],
            ["Filtro de status", filtroStatus.options[filtroStatus.selectedIndex].text],
            ["Busca", campoBuscaSolicitacao.value.trim() || "Nenhuma"],
            ["Total de solicitações", dados.length],
            ["Abertas", dados.filter(d => d.Status === "aberta").length],
            ["Em andamento", dados.filter(d => d.Status === "em andamento").length],
            ["Concluídas", dados.filter(d => d.Status === "concluida").length],
            ["Canceladas", dados.filter(d => d.Status === "cancelada").length],
            []
        ];

        const planilha = XLSX.utils.aoa_to_sheet(resumo);

        XLSX.utils.sheet_add_json(planilha, dados, {
            origin: "A11"
        });

        planilha["!cols"] = [
            { wch: 8 },
            { wch: 25 },
            { wch: 35 },
            { wch: 50 },
            { wch: 20 },
            { wch: 22 }
        ];

        const arquivo = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(arquivo, planilha, "Solicitações");

        XLSX.writeFile(arquivo, "relatorio-solicitacoes-ezeducation.xlsx");
    });
}