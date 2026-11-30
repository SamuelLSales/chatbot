# Assistente Tasy | FHEMIG

Aplicação web de chatbot de suporte e documentação do sistema **Tasy** para equipes da **FHEMIG**, construída com **Vite + React + TypeScript + Tailwind CSS** e pronta para deploy no **Netlify** com proxy seguro via **Netlify Functions** conectado a um **AI Agent no n8n**.

---

## Arquitetura e Segurança

```text
Navegador (React + Vite)
   │  POST /api/chat  { sessionId, message }
   ▼
Netlify Function (netlify/functions/chat.ts)
   │  Lê N8N_WEBHOOK_URL e N8N_WEBHOOK_SECRET (apenas server-side)
   │  POST N8N_WEBHOOK_URL  { sessionId, chatInput }
   │  Header opcional: x-webhook-secret
   ▼
n8n Webhook → AI Agent (com memória por sessionId) → Respond to Webhook
```

- O navegador **nunca** acessa o n8n diretamente e **nenhuma URL ou credencial** é exposta no bundle do frontend.
- O arquivo `netlify.toml` roteia `/api/*` para `/.netlify/functions/:splat`, mantendo tudo na mesma origem.
- A função `netlify/functions/chat.ts` normaliza múltiplos formatos comuns de resposta do n8n (`output`, `reply`, `text`, `message`, `response`, `answer`, `content`, arrays ou envelopes `json`/`data`) e retorna sempre `{ "reply": "..." }`.

---

## Recursos de Interface (UX)

- **Identidade configurável:** nome, subtítulo, paleta institucional (claro/escuro), textos e perguntas sugeridas centralizados em `src/config/assistant.ts`.
- **Tema claro e escuro:** alternância rápida no cabeçalho com persistência em `localStorage`.
- **Renderização rica de Markdown:** títulos, listas, negrito, tabelas (GFM), blocos de código e destaque visual automático para caminhos de menu escritos em código inline (ex.: `` `Atendimento > PEP > Evolução` ``).
- **Memória de sessão:** geração automática de `sessionId` salvo no `localStorage` para manter o contexto no AI Agent do n8n + botão **Nova conversa** que limpa a tela e cria uma nova sessão.
- **Tela inicial com 4 perguntas sugeridas clicáveis** voltadas a rotinas do Tasy.
- **Indicador animado** `"Consultando base..."` enquanto aguarda resposta, bloqueio de envios duplicados, envio com `Enter` e quebra de linha com `Shift + Enter`.
- **Botão de copiar** em cada resposta do assistente e botão **Tentar novamente** em caso de erro de rede, HTTP ou timeout.

---

## Personalização Rápida

Edite o arquivo [`src/config/assistant.ts`](src/config/assistant.ts) para alterar:

- `name` e `subtitle`
- `theme` (`primary`, `primaryHover`, `primarySoft`, `accent`, `primaryDark`, `primaryDarkHover`)
- `suggestedQuestions` (perguntas sugeridas da tela inicial)
- `loadingText`, `inputPlaceholder` e `disclaimer`

---

## Variáveis de Ambiente

Copie `.env.example` para `.env` para desenvolvimento local e configure as mesmas variáveis no painel do Netlify (**Site configuration → Environment variables**):

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `N8N_WEBHOOK_URL` | Sim | URL completa do Webhook de produção do n8n (ex.: `https://seu-n8n.dominio.gov.br/webhook/assistente-tasy`). |
| `N8N_WEBHOOK_SECRET` | Não | Se definida, será enviada ao n8n no header HTTP `x-webhook-secret`. |
| `N8N_TIMEOUT_MS` | Não | Tempo máximo de espera pelo n8n em milissegundos (padrão: `25000`, mínimo `3000`, máximo `60000`). |

> **Importante:** Nunca utilize o prefixo `VITE_` nessas variáveis para não expô-las ao navegador.

---

## Desenvolvimento Local

### Pré-requisitos
- Node.js 20+ (recomendado 22/24)
- Netlify CLI (para executar o frontend junto com `/api/chat` localmente):
  ```bash
  npm install -g netlify-cli
  ```

### Executando o projeto
1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie o arquivo `.env` a partir de `.env.example` e preencha `N8N_WEBHOOK_URL` (e `N8N_WEBHOOK_SECRET`, se utilizar).
3. Inicie o servidor local com Netlify Functions integradas:
   ```bash
   npm run netlify:dev
   ```
4. Acesse `http://localhost:8888`.

---

## Deploy no Netlify

### Via Git (recomendado)
1. Suba este repositório para o GitHub, GitLab ou Bitbucket.
2. No painel do Netlify, clique em **Add new site → Import an existing project**.
3. O Netlify detectará automaticamente as configurações de `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
4. Em **Environment variables**, adicione `N8N_WEBHOOK_URL` (e `N8N_WEBHOOK_SECRET` se desejar autenticação por header).
5. Clique em **Deploy site**.

### Via Netlify CLI
```bash
netlify login
netlify init
netlify env:set N8N_WEBHOOK_URL "https://seu-n8n.exemplo.com/webhook/assistente-tasy"
netlify env:set N8N_WEBHOOK_SECRET "seu-segredo-forte"
netlify deploy --prod
```

---

## Configuração do Fluxo no n8n

1. **Nó Webhook:**
   - **HTTP Method:** `POST`
   - **Path:** `assistente-tasy` (ou o caminho desejado)
   - **Respond:** `Using 'Respond to Webhook' Node`
   - *(Opcional, recomendado)* **Authentication:** `Header Auth` validando o header `x-webhook-secret` com o mesmo valor configurado em `N8N_WEBHOOK_SECRET`.
2. **Nó AI Agent:**
   - **Prompt / Text:** `={{ $json.body.chatInput }}`
   - **Memory (ex.: Simple Memory / Postgres Chat Memory):**
     - **Session ID:** `={{ $json.body.sessionId }}`
3. **Nó Respond to Webhook:**
   - **Respond With:** `JSON`
   - **Response Body:**
     ```json
     {
       "reply": "={{ $json.output }}"
     }
     ```
   *(A Netlify Function também aceita diretamente `{ "output": ... }`, `{ "text": ... }`, `{ "message": ... }` ou arrays retornados pelo n8n.)*

---

## Estrutura do Projeto

```text
├── netlify/
│   └── functions/
│       └── chat.ts              # Proxy seguro para o Webhook do n8n
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ChatInput.tsx        # Campo de envio (Enter / Shift+Enter / lock)
│   │   ├── Header.tsx           # Cabeçalho, Nova conversa e tema claro/escuro
│   │   ├── LoadingIndicator.tsx # Indicador animado "Consultando base..."
│   │   ├── MarkdownRenderer.tsx # Markdown GFM + destaque de caminhos de menu
│   │   ├── MessageBubble.tsx    # Bolhas de mensagem, Copiar e Tentar novamente
│   │   └── WelcomeScreen.tsx    # Tela inicial com perguntas sugeridas
│   ├── config/
│   │   └── assistant.ts         # Nome, subtítulo, cores e perguntas sugeridas
│   ├── hooks/
│   │   ├── useChatSession.ts    # sessionId + histórico em localStorage
│   │   └── useTheme.ts          # Controle de tema claro/escuro
│   ├── services/
│   │   └── chatApi.ts           # Cliente HTTP para POST /api/chat
│   ├── types/
│   │   └── chat.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── netlify.toml
├── package.json
└── vite.config.ts
```

