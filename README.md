# 🎓 EzEducation — Plataforma de Gestão Educacional

Plataforma web acadêmica, desenvolvida como MVP (Produto Mínimo Viável), para centralizar informações, solicitações e comunicação entre alunos, responsáveis, professores e secretaria.

**Estado do projeto:** MVP acadêmico apresentado em 2026. Implantado anteriormente no Railway; demonstração online atualmente indisponível.

**Tecnologias:** HTML · CSS · JavaScript · Node.js · Express · MySQL · Railway

> **Versão de portfólio:** cópia independente do código do MVP, sem histórico privado, credenciais ou dados do banco original. A hospedagem está desativada.
>
> **Equipe:** Hiago Marques, Marcos Vinícius Simões e Yasmin Beserra. Marcos atuou principalmente no desenvolvimento full stack, com foco em backend, APIs REST, banco de dados e integração do frontend. O trabalho também contou com a contribuição da equipe na documentação, apresentação e demais entregas acadêmicas.

## 📖 Sobre o projeto

O **EzEducation** é um projeto acadêmico do curso de Análise e Desenvolvimento de Sistemas. Seu objetivo é simplificar processos administrativos escolares, reduzir atendimentos repetitivos e permitir que a comunidade escolar acompanhe solicitações e informações em uma única plataforma.

A aplicação integra interface web responsiva, API REST em Node.js/Express e banco de dados relacional MySQL, com autenticação, permissões por perfil e hospedagem em nuvem.

## 🎯 Objetivos

- Centralizar solicitações, comunicados e informações escolares.
- Melhorar a comunicação entre alunos, responsáveis, professores e secretaria.
- Reduzir retrabalho e processos manuais.
- Permitir o acompanhamento do andamento das solicitações.
- Proteger o acesso às informações e oferecer uma interface acessível em diferentes dispositivos.

## 🛠️ Tecnologias e ferramentas

| Tecnologia | Utilização |
|---|---|
| HTML5, CSS3 e JavaScript | Interface, responsividade e integração com a API |
| Node.js e Express.js | Backend e endpoints REST |
| Arquitetura MVC | Separação de rotas, controllers, models e serviços |
| MySQL e `mysql2/promise` | Persistência e consultas assíncronas |
| bcrypt | Hash de senhas |
| JWT | Autenticação e autorização |
| Resend | E-mails de autenticação e notificações |
| dotenv | Variáveis de ambiente |
| `crypto` | Operações criptográficas utilizadas na aplicação |
| Nodemon | Reinicialização do backend durante o desenvolvimento |
| Git, GitHub e GitHub Desktop | Versionamento e colaboração |
| Railway | Hospedagem da aplicação, MySQL e execução agendada |
| jsPDF e AutoTable | Relatórios PDF |
| SheetJS | Exportação Excel |
| Cloudflare | Gerenciamento DNS do domínio |

## ✨ Funcionalidades

### 🔐 Autenticação e controle de acesso

- Cadastro público de alunos e responsáveis, sem permitir a criação pública de contas administrativas.
- Login com e-mail e senha, seguido de verificação em duas etapas (2FA) por e-mail.
- Autenticação por JWT e proteção de endpoints conforme o perfil do usuário.
- Recuperação e redefinição de senha.
- Opção de mostrar e ocultar a senha no cadastro, login e recuperação.
- Mensagem genérica para credenciais inválidas no login tradicional, reduzindo o risco de enumeração de usuários.
- Template HTML reutilizável para e-mails de verificação, reenvio e recuperação de senha.
- Consulta dos dados do usuário autenticado.
- Integração de login com Google.
- Controle de contas ativas e versionamento de tokens para revogação de sessões na desativação da conta.

### 👤 Minha Conta e personalização

- Visualização e edição de dados pessoais.
- Foto de perfil com pré-visualização e opção de remoção; avatar com inicial como alternativa.
- Alteração de senha com encerramento da sessão local e redirecionamento ao login.
- Desativação voluntária da conta mediante confirmação explícita (`EXCLUIR`) e validação da senha atual ou da identidade Google.
- Desativação lógica (`ativo = 0`), preservando os registros existentes, com invalidação de tokens anteriores por `token_version`. Não equivale à eliminação definitiva dos dados pessoais.
- Exclusão definitiva mediante confirmação de identidade, disponível quando não existem solicitações, conversas, mensagens ou comunicados vinculados.
- Exclusão executada em transação MySQL, com remoção dos códigos 2FA e dos registros dependentes previstos pelas relações do banco, incluindo avaliações, notificações e preferências.
- Contas com histórico impeditivo podem ser desativadas; a exclusão definitiva retorna HTTP 409 nesses casos.
- Proteção criptográfica de dados de CPF na implementação atual.
- Preferências de tema claro/escuro e tamanho de fonte.
- Configuração de preferências de notificações.

### 📝 Solicitações

- Criação e consulta de solicitações por usuários autenticados.
- Acompanhamento do andamento pelo aluno.
- Consulta e atualização de status pela secretaria, conforme permissões.
- Persistência e histórico de informações no MySQL.
- Edição e exclusão de solicitações abertas pelo usuário autorizado.
- Pesquisa por título com normalização de acentos e proteção contra duplicação de resultados causada por requisições concorrentes.

**Status:** `aberta` · `em_andamento` · `concluida` · `cancelada`

### 🔔 Notificações e resumo diário

- Preferências de canal: **pelo sistema** ou **e-mail**.
- Preferências de frequência: **por evento** ou **diária**.
- Notificações imediatas quando o status de uma solicitação é alterado.
- Notificações na Home, com opção de marcar como lida.
- Envio de notificações imediatas por e-mail utilizando o Resend.
- Registro dos eventos para resumo diário no MySQL.
- Agrupamento e apresentação na Home das atualizações do dia anterior, quando o canal escolhido é o sistema.
- Agrupamento de eventos por usuário e envio de um único resumo diário por e-mail.
- Registro de `enviado_em` para evitar reenvio de eventos já processados.
- Serviço separado no Railway, **`ezeducation-resumo-diario`**, configurado como tarefa agendada para **11:00 UTC (08:00 de Brasília)**.

**Validação:** os envios imediatos, a exibição do resumo no sistema e o envio manual do resumo por e-mail foram testados. A execução da rotina agendada foi observada nos logs do Railway. O envio automático de um novo resumo com eventos pendentes ainda precisa de confirmação.

### 📬 Contato e Ajuda

- Formulário público para envio de mensagens por visitantes, inclusive sem cadastro.
- Armazenamento das mensagens no MySQL.
- Consulta e atualização do status de atendimento pela secretaria.
- FAQ e páginas informativas.

### 📄 Páginas informativas

- Sobre o projeto.
- Contato.
- Perguntas frequentes (FAQ).
- Política de Privacidade e Termos de Uso atualizados em 01/12/2026 para contemplar desativação, exclusão definitiva e conservação de registros, sujeitos à validação institucional.

### 🏫 Painel da secretaria

- Navegação por abas, com áreas administrativas separadas.
- Visualização e atualização de solicitações.
- Indicadores e representação gráfica de solicitações por status.
- Consulta e gerenciamento de mensagens de contato.
- Área de avisos e comunicados com apresentação em cards.
- Operações administrativas protegidas por autenticação e autorização.

### ⭐ Avaliações e recursos adicionais

- Sistema de avaliações com estrelas e comentários desenvolvido no projeto.
- Recursos de comunicação e consultas integrados à aplicação.

- Comunicação por conversas e mensagens entre usuários.
- Consultas com busca, ordenação e paginação.
- Exportação de relatórios em PDF e Excel. O PDF possui cabeçalho institucional, indicadores, tabelas e numeração de páginas.
- Navegação por abas para alunos, responsáveis e professores, respeitando a visibilidade de cada perfil.

## 🏗️ Arquitetura MVC

O backend foi reorganizado para facilitar manutenção, testes e evolução das funcionalidades.

```text
Frontend (HTML, CSS, JavaScript)
            |
            | HTTP / API REST
            v
Backend (Node.js + Express)
  ├── routes/       → definição de endpoints
  ├── controllers/  → tratamento das requisições
  ├── models/       → acesso e consultas ao MySQL
  └── services/     → serviços de e-mail e regras auxiliares
            |
            v
MySQL (Railway)
```

A organização separa responsabilidades e facilita a identificação de problemas sem concentrar todas as funcionalidades em um único arquivo.

### Fluxo de autenticação

1. O usuário informa e-mail e senha.
2. A API valida as credenciais.
3. Um código temporário 2FA é enviado por e-mail.
4. O usuário informa o código recebido.
5. A API valida o código e emite um JWT.
6. O token permite acessar as rotas autorizadas ao perfil.

## 📡 Principais endpoints

### Status e autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/status` | Status da API |
| GET | `/api/db-test` | Teste de conexão com o MySQL |
| POST | `/api/auth/register` | Cadastro de usuário |
| POST | `/api/auth/login` | Validação de credenciais |
| POST | `/api/auth/send-code` | Reenvio de código 2FA |
| POST | `/api/auth/verify-2fa` | Validação de código 2FA |
| GET | `/api/auth/me` | Usuário autenticado |
| DELETE | `/api/auth/me` | Desativar ou excluir definitivamente a própria conta mediante confirmação e autenticação (`definitiva: true` para exclusão) |
| POST | `/api/auth/forgot-password` | Solicitação de recuperação de senha |
| POST | `/api/auth/reset-password` | Redefinição de senha |

### Solicitações

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/api/solicitacoes` | Criar solicitação |
| GET | `/api/solicitacoes/minhas` | Consultar solicitações próprias |
| PATCH | `/api/solicitacoes/:id` | Editar solicitação aberta própria |
| DELETE | `/api/solicitacoes/:id` | Excluir solicitação aberta própria |
| GET | `/api/solicitacoes` | Consultar solicitações pela secretaria |
| PATCH | `/api/solicitacoes/:id/status` | Atualizar status |

### Contato

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/api/contato` | Receber mensagem pública |
| GET | `/api/contato` | Listar mensagens para a secretaria |
| PATCH | `/api/contato/:id/status` | Atualizar status da mensagem |

### Notificações

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/notificacoes/preferencias` | Consultar preferências |
| PUT | `/api/notificacoes/preferencias` | Salvar canal e frequência |
| GET | `/api/notificacoes` | Listar notificações e resumo disponível |
| PATCH | `/api/notificacoes/:id/lida` | Marcar notificação como lida |

Outras rotas de perfil, avaliações, comunicados e demais funcionalidades estão organizadas no backend MVC. Os caminhos exatos devem ser consultados em `backend/routes/`.

## 💻 Execução local

### Pré-requisitos

- Node.js e npm.
- Acesso a um banco MySQL com o esquema do projeto.
- Credenciais de e-mail válidas para os recursos que utilizam Resend.
- Git.

### 1. Clonar o repositório

```bash
git clone https://github.com/simoesmarcos96/ezeducation-portfolio.git
cd ezeducation-portfolio
```

Esta versão tem finalidade de apresentação profissional e estudo. O projeto original e seu histórico foram preservados separadamente.

### 2. Instalar dependências

```bash
npm install
cd backend
npm install
```

A instalação nas duas pastas reflete a estrutura de dependências utilizada durante o desenvolvimento.

### 3. Configurar o ambiente

Crie o arquivo `.env` na raiz do projeto, tomando `.env.example` como referência. Exemplo de variáveis, sem valores reais:

```dotenv
DB_HOST=localhost
DB_USER=usuario_mysql
DB_PASSWORD=senha_do_banco
DB_NAME=nome_do_banco
DB_PORT=3306
JWT_SECRET=chave_secreta_forte
RESEND_API_KEY=chave_resend
GOOGLE_CLIENT_ID=identificador_google
CPF_ENCRYPTION_KEY=chave_criptografia
CPF_HMAC_KEY=chave_hmac
```

Ajuste os valores ao ambiente utilizado. O identificador do Google deve ser configurado tanto no backend quanto nos placeholders em `js/google-login.js` e `js/home-perfil.js`. Se usar Live Server em outro endereço, configure `FRONTEND_URL`. O endereço de suporte nas páginas informativas é ilustrativo; ajuste os remetentes e o domínio de envio do Resend conforme sua configuração. **Nunca versione `.env`, credenciais, tokens ou chaves privadas.**

### 4. Iniciar o backend

Na pasta `backend`:

```bash
node server.js
```

Durante o desenvolvimento:

```bash
npx nodemon server.js
```

A interface pode ser aberta conforme a configuração de frontend do projeto (por exemplo, via Live Server no desenvolvimento local).

### 5. Testar a API

- `http://localhost:3000/api/status`
- `http://localhost:3000/api/db-test`

A porta pode variar conforme as variáveis de ambiente.

O `.env` local é independente das variáveis configuradas no painel do Railway. Utilize um banco de testes para operações destrutivas. A configuração de fuso horário do driver deve corresponder à do banco utilizado (UTC no ambiente de produção, quando confirmado).

## 🗄️ Banco de dados

O projeto utiliza MySQL. Entre as tabelas empregadas no desenvolvimento estão:

- `usuarios`: contas e perfis.
- `codigos_2fa`: códigos temporários de autenticação.
- `solicitacoes`: solicitações e seus status.
- `mensagens_contato`: mensagens do formulário de contato.
- `avaliacoes`: estrelas e comentários.
- `comunicados`: avisos e comunicados.
- `conversas`: relacionamentos entre participantes de conversas.
- `mensagens`: conteúdo, remetente e estado de leitura das mensagens.
- `preferencias_notificacoes`: canal e frequência escolhidos pelo usuário.
- `notificacoes`: notificações, eventos diários, leitura e registro de envio.

As dez tabelas tiveram suas definições de colunas comparadas entre o banco local de testes e o Railway, sem divergências identificadas. O banco original foi hospedado no Railway. Esta cópia não inclui dump, dados reais ou esquema SQL pronto para importação; a execução completa exige preparar um banco de testes compatível. A comunicação é realizada com `mysql2/promise`, utilizando `async/await` e consultas parametrizadas. A codificação `utf8mb4` deve ser preservada para evitar problemas com acentos e cedilha.

## ☁️ Hospedagem e agendamento

**Domínio utilizado anteriormente:** `www.ezeducation.com.br` (demonstração indisponível).

A implantação original no Railway utilizava serviços separados para:

1. **ezeducation:** aplicação web e API Node.js.
2. **MySQL:** banco de dados relacional.
3. **ezeducation-resumo-diario:** execução agendada do envio de resumos.

O serviço de resumo utiliza o diretório raiz `/backend` e executa:

```bash
node executarResumoDiario.js
```

**Cron:** `0 11 * * *` — diariamente às 11h UTC (8h de Brasília).

O processamento busca eventos diários pendentes, agrupa-os por usuário, envia o e-mail via Resend e registra o horário de envio. As variáveis de conexão e a chave do Resend são configuradas separadamente no Railway.

## 🎨 Identidade visual

- Azul-marinho: `#0B2242`.
- Dourado: `#F7AC23`.
- Interface responsiva, com ajustes de contraste para os temas claro e escuro.

## 🧪 Testes realizados

- Conexão entre API e MySQL.
- Cadastro, login, 2FA e recuperação de senha.
- JWT e permissões por perfil.
- Criação e acompanhamento de solicitações.
- Atualização de status pela secretaria.
- Envio e gerenciamento de mensagens de contato.
- Edição de perfil e ajustes visuais.
- Persistência e exibição de notificações imediatas.
- Marcação de notificações como lidas.
- Registro de eventos diários e exibição do resumo na Home.
- Envio real de notificações e do resumo diário por e-mail via Resend.
- Confirmação no MySQL do registro `enviado_em` após envio do resumo.
- Deploy do backend e configuração do serviço agendado no Railway.
- Desativação de conta por senha e por autenticação Google, validada localmente.
- Desativação, reativação administrativa pelo banco e exclusão definitiva validadas no Railway com conta de teste.
- Bloqueio da exclusão definitiva com solicitação vinculada e exclusão permitida quando existe apenas avaliação.
- Confirmação local da remoção física do cadastro no MySQL.
- Correção do botão de cadastro, do filtro de solicitações e teste local dos controles de visibilidade de senha.
- Comparação das definições de colunas das dez tabelas entre o ambiente de testes e o Railway.

- Navegação por abas e exportação do PDF verificadas localmente.
- Recebimento do e-mail de login com o novo template confirmado.
- Execução da rotina de resumo registrada nos logs do Railway.

**Pendente de validação:** entrega automática de novo resumo com eventos pendentes, reenvio e recuperação com o novo template, confirmação do redirecionamento após alteração de senha, testes de regressão e auditoria final de segurança.

## 🚧 Próximas etapas e melhorias pós-MVP

- Investigar a rejeição de determinadas senhas fortes geradas automaticamente.
- Melhorar o tempo de resposta do filtro de solicitações.
- Estender os controles de visibilidade de senha à página Minha Conta.
- Criar documentação de contexto técnico (`PROJECT_CONTEXT.md`) e avaliar automação de verificação de segredos no GitHub.
- Validar o redirecionamento após alteração de senha e revisar a revogação das sessões anteriores.
- Validar o novo template nos fluxos de reenvio e recuperação de senha.
- Confirmar a entrega automática de um novo resumo diário com eventos pendentes.
- Conferir o escopo das fases e comparar as funcionalidades implementadas com os diagramas UML.
- Revisar filtros, indicadores e exportações existentes durante os testes de regressão.
- Conferir as preferências de notificações e a elegibilidade de contas ativas para o resumo diário.
- Realizar auditoria de segurança e privacidade/LGPD, incluindo permissões, autenticação, proteção de dados e retenção/exclusão.
- Ampliar testes de integração, regressão e cenários de erro.
- Publicar e validar as alterações locais no Railway.
- Atualizar a documentação técnica conforme as mudanças finais.

### Evoluções futuras (fora do escopo imediato)

- Vínculo entre responsáveis e alunos.
- Módulo de notas e faltas para professores.
- Módulo financeiro de mensalidades com integração PIX e confirmação segura de pagamentos.

## 🎓 Contexto acadêmico

Projeto desenvolvido no curso de **Análise e Desenvolvimento de Sistemas**, do **Centro Universitário Piaget — Suzano/SP**.

O EzEducation aplica conhecimentos de frontend, backend, APIs REST, arquitetura MVC, banco de dados, autenticação, segurança e implantação em nuvem a necessidades da gestão escolar.

**EzEducation — Tecnologia para simplificar a rotina escolar.**

*Projeto acadêmico desenvolvido para fins educacionais. O MVP não representa um produto comercial final nem uma certificação de segurança ou conformidade jurídica.*
