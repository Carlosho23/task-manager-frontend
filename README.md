# Task Manager — Frontend

Interface web para o sistema de gerenciamento de tarefas, desenvolvida em Angular 16 com Angular Signals.

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Angular 16 |
| Gerenciamento de estado | Angular Signals (nativo) |
| Comunicação HTTP | HttpClient + Interceptors |
| Estilização | CSS puro (sem framework externo) |
| Roteamento | Angular Router com lazy-free modules |

---

## Pré-requisitos

- Node.js 18+
- npm 9+
- Backend da API rodando em `http://localhost:8080`

---

## Setup

```bash
npm install
npm start
```

O frontend estará disponível em `http://localhost:4200`.

Requisições para `/api` são redirecionadas ao backend via proxy configurado em `proxy.conf.json`:

```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

Isso elimina problemas de CORS em desenvolvimento e mantém a URL relativa nos services.

---

## Build para produção

```bash
npm run build
```

Os artefatos são gerados em `dist/task-manager-frontend/`.

---

## Estrutura do projeto

```
src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts          # Redireciona para /login se não autenticado
│   ├── interceptors/
│   │   ├── jwt.interceptor.ts     # Injeta "Authorization: Bearer <token>" em todas as requisições
│   │   └── error.interceptor.ts   # Trata 401 (logout automático) e exibe toasts de erro
│   ├── models/
│   │   ├── auth.model.ts          # RegisterRequest, LoginRequest, AuthResponse
│   │   ├── project.model.ts       # Project, ProjectMember, ProjectRole
│   │   └── task.model.ts          # Task, TaskRequest, TaskFilter, TaskHistory, PageResponse
│   └── services/
│       ├── auth.service.ts        # Login, registro, logout, token via Signal
│       ├── project.service.ts     # CRUD de projetos e membros
│       ├── task.service.ts        # CRUD de tarefas, busca, relatório, histórico
│       └── toast.service.ts       # Notificações de sucesso/erro
│
├── features/
│   ├── auth/
│   │   └── login.component.ts     # Formulário único de login e cadastro (toggle)
│   ├── projects/
│   │   ├── project-list.component.ts    # Grade de projetos do usuário com paginação
│   │   └── project-detail.component.ts  # Detalhes do projeto e gerenciamento de membros
│   └── tasks/
│       ├── task-board.component.ts      # Board Kanban (TODO / EM ANDAMENTO / CONCLUÍDO)
│       ├── task-form.component.ts       # Modal de criação e edição de tarefa
│       └── task-history.component.ts    # Modal de histórico de alterações
│
├── shared/
│   └── components/toast/
│       └── toast.component.ts     # Componente de notificação (sucesso, erro, info)
│
└── state/
    ├── project.state.ts           # Signal store de projetos
    └── task.state.ts              # Signal store de tarefas (computed por status)
```

---

## Fluxo de autenticação

1. Usuário acessa qualquer rota protegida → `AuthGuard` redireciona para `/login`
2. Após login, o token JWT é salvo em `localStorage`
3. `JwtInterceptor` injeta `Authorization: Bearer <token>` em todas as requisições HTTP automaticamente
4. `ErrorInterceptor` monitora respostas 401 e executa logout automático, limpando o token
5. Após cadastro bem-sucedido, o usuário é redirecionado para a tela de login para autenticar

---

## Rotas

| Path | Componente | Guard |
|---|---|---|
| `/` | — | Redireciona para `/projects` |
| `/login` | `LoginComponent` | — |
| `/projects` | `ProjectListComponent` | `AuthGuard` |
| `/projects/:id` | `ProjectDetailComponent` | `AuthGuard` |
| `/projects/:pid/tasks` | `TaskBoardComponent` | `AuthGuard` |
| `/**` | — | Redireciona para `/projects` |

---

## Gerenciamento de estado com Angular Signals

O estado de cada feature fica em um serviço Signal dedicado em `src/app/state/`. Exemplo do `TaskState`:

```typescript
// Signals de escrita (privados)
private _tasks   = signal<Task[]>([]);
private _loading = signal(false);

// Signals de leitura (expostos aos componentes)
readonly tasks   = this._tasks.asReadonly();
readonly loading = this._loading.asReadonly();

// Computed signals — derivados automaticamente, sem subscribe
readonly todo       = computed(() => this._tasks().filter(t => t.status === 'TODO'));
readonly inProgress = computed(() => this._tasks().filter(t => t.status === 'IN_PROGRESS'));
readonly done       = computed(() => this._tasks().filter(t => t.status === 'DONE'));
```

Os componentes leem os signals diretamente no template com `{{ state.todo().length }}`, sem `async pipe` nem `subscribe`. Atualizações são propagadas automaticamente pelo Angular.

**Por que Signals em vez de NgRx?**  
Para um CRUD de tamanho médio, Signals elimina o boilerplate de actions/reducers/selectors do NgRx. O estado fica co-localizado com a feature que o usa, o fluxo de dados é direto e o código é significativamente menor.

---

## Funcionalidades

### Autenticação
- Formulário único com toggle entre **Login** e **Cadastro**
- Validação de campos no cliente antes do envio
- Exibição de mensagens de erro específicas por campo vindas da API

### Projetos
- Listagem em grade de todos os projetos do usuário autenticado
- Criação de projetos via modal
- Detalhes do projeto com lista de membros e papéis (ADMIN / MEMBER)
- Adição e remoção de membros

### Board de Tarefas (Kanban)
- Colunas: **A FAZER**, **EM ANDAMENTO**, **CONCLUÍDO**
- Filtro rápido por tarefas atribuídas ao usuário logado
- Criação e edição de tarefas via modal com formulário reativo
- Exclusão com confirmação
- Toast de notificação quando uma tarefa é atribuída ao usuário logado

### Histórico de Alterações
- Modal com audit log completo da tarefa
- Exibe campo alterado, valor anterior, novo valor, autor e data/hora

---

## Decisões técnicas

### Token em localStorage
Escolha pragmática para o escopo do desafio. Alternativa mais segura seria `httpOnly cookie` gerenciado pelo servidor, que protege contra XSS — mas exige configuração de CORS e CSRF no backend.

### Proxy de desenvolvimento
O `proxy.conf.json` resolve o problema de CORS sem alteração no backend durante o desenvolvimento. Em produção, o frontend seria servido pelo mesmo domínio da API ou via reverse proxy (nginx).

### Interceptors para cross-cutting concerns
`JwtInterceptor` e `ErrorInterceptor` centralizam a lógica de autenticação e tratamento de erros em um único ponto, mantendo os services e componentes livres dessas responsabilidades.

