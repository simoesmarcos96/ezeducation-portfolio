// Preferências de acessibilidade — EzEducation

const seletorTema = document.getElementById("tema-interface");

if (seletorTema) {
    // Recupera a preferência salva
    const temaSalvo = localStorage.getItem("ezeducation_tema") || "claro";

    seletorTema.value = temaSalvo;
    document.body.classList.toggle("tema-escuro", temaSalvo === "escuro");

    // Altera o tema quando o usuário seleciona uma opção
    seletorTema.addEventListener("change", () => {
        const tema = seletorTema.value;

        document.body.classList.toggle("tema-escuro", tema === "escuro");

        // Mantém a preferência após atualizar a página
        localStorage.setItem("ezeducation_tema", tema);
    });
}

// Acessibilidade — tamanho da fonte

const seletorFonte = document.getElementById("tamanho-fonte");

if (seletorFonte) {
    const fonteSalva =
        localStorage.getItem("ezeducation_fonte") || "normal";

    function aplicarTamanhoFonte(tamanho) {
        document.body.classList.remove(
            "fonte-grande",
            "fonte-muito-grande"
        );

        if (tamanho === "grande") {
            document.body.classList.add("fonte-grande");
        }

        if (tamanho === "muito-grande") {
            document.body.classList.add("fonte-muito-grande");
        }
    }

    seletorFonte.value = fonteSalva;
    aplicarTamanhoFonte(fonteSalva);

    seletorFonte.addEventListener("change", () => {
        const tamanho = seletorFonte.value;

        aplicarTamanhoFonte(tamanho);
        localStorage.setItem("ezeducation_fonte", tamanho);
    });
}
