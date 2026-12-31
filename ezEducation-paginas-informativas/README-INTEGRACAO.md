# EzEducation — páginas informativas

Pacote independente com as páginas FAQ, Sobre, Contato e Ajuda, Política de Privacidade e Termos de Uso.

## Estrutura

```text
ezEducation-paginas-informativas/
├── faq.html
├── sobre.html
├── contato.html
├── privacidade.html
├── termos.html
├── css/
│   └── informativas.css
├── js/
│   ├── informativas.js
│   └── contato.js
└── README-INTEGRACAO.md
```

## Como integrar

1. Copie a pasta `ezEducation-paginas-informativas` para a raiz do frontend do projeto.
2. Mantenha os arquivos e subpastas juntos para preservar os caminhos relativos.
3. As páginas retornam à página inicial por meio de `../home.html`. Isso pressupõe que a pasta deste pacote fique diretamente dentro da raiz que contém `home.html`.
4. Abra `faq.html` no navegador para começar. As demais páginas estão ligadas pelo menu superior.
5. Se a pasta for renomeada ou movida para outro nível, ajuste os links `../home.html` em todas as páginas.

## Observações técnicas

- Feito com HTML5 semântico, CSS3 e JavaScript puro. Não utiliza React, Bootstrap ou bibliotecas externas.
- O CSS é exclusivo deste pacote (`css/informativas.css`) e não altera os estilos existentes.
- O JavaScript compartilhado atualiza o ano do rodapé.
- O formulário de contato é somente demonstrativo: valida os campos no navegador e informa que não houve envio. Não realiza requisição, não grava dados e não está conectado ao backend.
- Nenhum arquivo existente do projeto foi alterado. Não há alterações em `home.html`, `js/home.js`, `backend/server.js` ou banco de dados.
- A identidade visual utiliza azul-marinho `#0B2242`, dourado `#F7AC23`, cinza `#A6A6A6`, cinza-escuro `#404040`, branco `#FFFFFF` e fundo `#F5F7FA`. A fonte Poppins é carregada pelo Google Fonts.\n- A logo fornecida foi incluída em `assets/logo-ezeducation.png` e aparece no cabeçalho de todas as páginas dentro de um painel branco com bordas arredondadas. O arquivo original do projeto principal não é alterado.

## Campos que precisam ser preenchidos

Antes da publicação, preencher os campos entre colchetes em `sobre.html`, `contato.html`, `privacidade.html` e `termos.html`.

A Política de Privacidade e os Termos de Uso são modelos iniciais para o projeto acadêmico. A instituição responsável deve validar as práticas reais, os canais oficiais, as bases legais, os prazos de retenção e as responsabilidades antes de disponibilizá-los em produção.
