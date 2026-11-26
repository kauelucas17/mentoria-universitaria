# Mentoria Universitária

Frontend de uma plataforma acadêmica para aproximar alunos e monitores, facilitar solicitações de reforço e organizar sessões de mentoria.

## 1. Identificação

- **Projeto:** Mentoria Universitária
- **Categoria:** Aplicação web acadêmica
- **Frontend:** React
- **Roteamento:** React Router DOM
- **Estilização:** CSS
- **Build e desenvolvimento:** Webpack (sem Vite)
- **Persistência desta demonstração:** `localStorage` e dados simulados

### Integrante

| Nome completo | E-mail | Papel / responsabilidade |
|---|---|---|
| Kauê Lucas dos Santos Ferreira | kaue.ferreira@maisunifacisa.com.br | Desenvolvimento do frontend React, organização dos componentes e rotas, modelagem de dados e documentação |

## 2. Escopo e definição da aplicação

### Problema

Estudantes podem ter dificuldade para encontrar apoio em disciplinas específicas, identificar monitores disponíveis e organizar horários de atendimento. A comunicação e o controle de solicitações também podem ficar dispersos em diferentes canais.

### Solução proposta

A Mentoria Universitária centraliza a busca por monitores, a solicitação de sessões e o acompanhamento dos agendamentos em uma única interface. O aluno encontra apoio por disciplina, informa o assunto que deseja estudar e acompanha a confirmação ou o cancelamento da sessão.

### Público-alvo

- **Alunos:** procuram reforço acadêmico e solicitam sessões.
- **Monitores:** disponibilizam apoio em disciplinas nas quais possuem conhecimento.

### Contexto de uso

Aplicação web responsiva, acessível por computador, tablet ou celular, em ambiente universitário. A versão entregue é um protótipo funcional de frontend, com dados simulados no navegador. A integração real com API, autenticação segura e banco MongoDB faz parte da evolução do sistema.

### Funcionalidades contempladas

- Login demonstrativo com escolha de perfil.
- Dashboard com resumo de sessões.
- Listagem de monitores e filtro por disciplina ou nome.
- Cadastro de solicitação de mentoria.
- Listagem de agendamentos com busca e filtro por status.
- Detalhes e cancelamento de uma sessão.
- Visualização do perfil.
- Feedback visual de carregamento, sucesso e validação.

## 3. Modelagem de dados

O modelo inicial utiliza duas entidades principais: **Usuário** e **Sessão**.

### Entidade Usuário

| Campo | Tipo sugerido | Regra |
|---|---|---|
| id | ObjectId | Identificador único |
| nome | String | Obrigatório |
| email | String | Obrigatório e único |
| senha | String | Obrigatória; armazenar hash no backend |
| perfil | String | `aluno` ou `monitor` |
| disciplinas | Array de String | Disciplinas/habilidades do monitor |

### Entidade Sessão

| Campo | Tipo sugerido | Regra |
|---|---|---|
| id | ObjectId | Identificador único |
| monitorId | ObjectId | Referência a Usuário com perfil monitor |
| alunoId | ObjectId | Referência a Usuário com perfil aluno |
| titulo | String | Obrigatório |
| descricao | String | Obrigatória |
| dataHora | Date | Deve ser uma data/horário válido |
| link | String | Opcional; pode ser preenchido após confirmação |
| status | String | `pendente`, `confirmada` ou `cancelada` |

### Relacionamentos

- Um **Usuário com perfil aluno** pode possuir várias sessões como solicitante (1:N).
- Um **Usuário com perfil monitor** pode atender várias sessões (1:N).
- Cada **Sessão** referencia exatamente um aluno e um monitor.
- A entidade Sessão possui duas referências à entidade Usuário: `alunoId` e `monitorId`.

```mermaid
erDiagram
    USUARIO ||--o{ SESSAO : solicita
    USUARIO ||--o{ SESSAO : atende

    USUARIO {
        ObjectId id PK
        string nome
        string email UK
        string senha
        string perfil
        string disciplinas
    }

    SESSAO {
        ObjectId id PK
        ObjectId alunoId FK
        ObjectId monitorId FK
        string titulo
        string descricao
        datetime dataHora
        string link
        string status
    }
```

### Regras de negócio

1. O e-mail do usuário deve ser único.
2. Somente usuários com perfil `aluno` podem solicitar uma sessão.
3. O monitor associado à sessão deve possuir perfil `monitor`.
4. Toda sessão deve estar vinculada a exatamente um aluno e um monitor.
5. Uma nova solicitação começa com status `pendente`.
6. O monitor pode confirmar ou cancelar uma solicitação.
7. Uma sessão cancelada não deve ser tratada como agendamento ativo.
8. A data e o horário devem ser válidos e não podem estar no passado.
9. A disponibilidade do monitor deve ser verificada pelo backend na integração futura.

## 4. Especificação do frontend

### Mapeamento de rotas React

| Rota | Tela | Objetivo |
|---|---|---|
| `/login` | Login | Entrada demonstrativa na aplicação |
| `/dashboard` | Dashboard | Resumo e próximas sessões |
| `/monitores` | Monitores | Busca e filtros de monitores |
| `/agendamentos` | Agendamentos | Lista e filtros de sessões |
| `/agendamentos/novo` | Novo agendamento | Formulário de solicitação |
| `/agendamentos/:id` | Detalhes | Visualização e cancelamento |
| `/perfil` | Perfil | Dados do usuário conectado |

As rotas são implementadas com React Router DOM. As rotas internas exigem uma sessão demonstrativa ativa; sem usuário conectado, a aplicação redireciona para `/login`.

### Wireframes / telas implementadas

1. **Login:** e-mail institucional, senha e seleção de perfil.
2. **Dashboard:** saudação, chamada para ação, indicadores e próximas sessões.
3. **Listagem de monitores:** cartões de monitores, disciplina, disponibilidade, avaliação ilustrativa e filtros.
4. **Agendamentos:** tabela com sessão, monitor, data, horário e status; busca textual e filtro de status.
5. **Cadastro de agendamento:** seleção de monitor, título, disciplina, data, horário e descrição.
6. **Detalhes:** informações da sessão, status e ação de cancelamento.
7. **Perfil:** identificação e tipo de acesso.

Os mockups foram materializados como telas navegáveis no próprio frontend, em layout responsivo.

## 5. UX e estados da interface

### Validações de formulário

| Situação | Comportamento esperado |
|---|---|
| Campo obrigatório vazio | Exibir mensagem solicitando o preenchimento |
| E-mail inválido | Exibir mensagem de formato inválido |
| Senha com menos de 6 caracteres | Informar o tamanho mínimo |
| Monitor não selecionado | Impedir envio da solicitação |
| Data no passado | Solicitar uma data válida |
| Falha de comunicação com API | Exibir mensagem de erro e permitir nova tentativa |

### Loading

Durante operações assíncronas, o botão relacionado apresenta indicador de carregamento e fica temporariamente desabilitado, evitando envios duplicados.

### Erros e sucesso

- Erros de validação aparecem próximos ao formulário.
- Falhas de API deverão apresentar mensagem clara, sem apagar os dados já preenchidos.
- Operações concluídas apresentam notificação visual de sucesso.
- Listagens sem resultados apresentam estado vazio com orientação para ajustar os filtros.

> **Limitação desta entrega:** o login, os monitores e os agendamentos usam dados demonstrativos no navegador. Não há autenticação real nem comunicação com API nesta etapa.

## 6. Como executar o projeto

### Pré-requisitos

- Node.js LTS
- npm
- Visual Studio Code (ou editor de preferência)

### Instalação

```bash
npm install
```

### Executar em desenvolvimento

```bash
npm start
```

A aplicação ficará disponível em `http://localhost:3000`.

### Gerar versão de produção

```bash
npm run build
```

Os arquivos de produção serão gerados na pasta `dist/`.

### Acesso demonstrativo

A tela de login já vem preenchida com os dados de demonstração:

- E-mail: `kaue.ferreira@maisunifacisa.com.br`
- Senha: `123456`
- Perfil: Aluno

Também é possível selecionar o perfil Monitor para visualizar a variação de identificação do usuário. Não utilize essa autenticação demonstrativa em produção.

## 7. Estrutura de pastas

```text
mentoria-universitaria/
├── public/
│   └── index.html
├── src/
│   ├── data/
│   │   └── mockData.js
│   ├── App.jsx
│   ├── index.jsx
│   └── styles.css
├── .babelrc
├── .gitignore
├── package.json
├── README.md
└── webpack.config.js
```

## 8. Próximas evoluções

- API REST com Node.js e Express.
- Persistência MongoDB.
- Autenticação e autorização por perfil (RBAC).
- Painel específico para monitores.
- Verificação de disponibilidade e conflitos de horários.
- Confirmação e gerenciamento de sessões pelo monitor.
- Testes automatizados e acessibilidade ampliada.
