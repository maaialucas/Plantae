# Plantae 🌿

> Descubra como cuidar de qualquer planta com inteligência artificial.

Projeto acadêmico de aplicação web com design dark botânico, partículas animadas e integração com IA via Cloudflare Worker (API key protegida no servidor).

---

## ✨ Visão geral

Digite o nome de qualquer planta — popular ou científico — e receba instantaneamente:

- 💧 Como e quando regar
- ☀️ Necessidade de luz
- 🪴 Solo e tipo de vaso ideal
- 🌡️ Temperatura e clima
- 🌱 Adubação e nutrientes
- ✂️ Poda e manutenção
- 🐛 Pragas e doenças comuns
- ✦ Dica especial da IA

---

## 🛡️ Arquitetura (API key protegida)

```
Usuário → index.html → /api/plant (Worker) → Anthropic API
```

A chave da Anthropic fica armazenada como **secret** no Cloudflare Worker — nunca exposta no frontend.

---

## 📁 Estrutura

```
plantae/
├── index.html          # Frontend completo (HTML + CSS + JS)
├── wrangler.toml       # Configuração do Cloudflare Worker
├── worker/
│   └── index.js        # Worker: proxy seguro para a API
└── README.md
```

---

## 🚀 Deploy

### Pré-requisitos

- Conta no [Cloudflare](https://cloudflare.com) (gratuita)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) instalado
- Chave de API da [Anthropic](https://console.anthropic.com)

---

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/plantae.git
cd plantae
```

### 2. Configure o Worker

```bash
# Instale o Wrangler globalmente (se ainda não tiver)
npm install -g wrangler

# Faça login no Cloudflare
wrangler login

# Adicione sua chave de API como secret (não fica no código!)
wrangler secret put ANTHROPIC_API_KEY
# Cole sua chave quando solicitado
```

### 3. Publique o Worker

```bash
wrangler deploy
```

O Worker vai estar disponível em `https://plantae-worker.SEU-USUARIO.workers.dev`

### 4. Publique o frontend no Cloudflare Pages

1. Acesse [pages.cloudflare.com](https://pages.cloudflare.com)
2. Clique em **Create a project** → **Connect to Git**
3. Selecione este repositório
4. Configurações de build:
   - **Build command**: *(deixar vazio)*
   - **Output directory**: `/` (raiz)
5. Clique em **Save and Deploy**

### 5. Conecte o Worker ao Pages

No painel do Cloudflare Pages, vá em **Settings → Functions → KV namespace bindings** e configure a rota `/api/*` para apontar ao Worker criado.

> Alternativamente, use um **Custom Domain** e configure o Worker como rota `seusite.com/api/*`.

---

## 🎨 Design

- **Tema**: Dark botânico
- **Tipografia**: Cormorant Garamond (display) + Syne (UI)
- **Cursor**: Cursor personalizado com anel animado
- **Partículas**: Canvas com rede de pontos gerada em tempo real
- **Animações**: Entrada com `fadeUp`, folha flutuante, spinner de carregamento

---

## 🧪 Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Frontend | HTML5 · CSS3 · JavaScript (Vanilla) |
| Backend | Cloudflare Workers (Edge Runtime) |
| IA | Anthropic Claude (`claude-sonnet-4-20250514`) |
| Hosting | Cloudflare Pages |

---

## 👨‍🎓 Projeto acadêmico

Desenvolvido como projeto de faculdade explorando:
- Integração de IA generativa em aplicações web
- Segurança de API keys via proxy serverless
- Design de interfaces com CSS puro (sem frameworks)
- Deploy em edge computing com Cloudflare

---

*Feito com 🌿 e inteligência artificial*
