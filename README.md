# 𝕏Local — Clone do X com Progressão RPG

> 100% local. Zero servidor. Zero banco de dados. Tudo no seu navegador.

## Instalação

```bash
npm install
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173) no navegador.

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| UI | React 18 + Vite |
| Estilo | CSS puro com variáveis |
| Persistência | `localStorage` |
| Ícones | Lucide React |
| Data | date-fns (pt-BR) |

---

## Estrutura do Projeto

> Front-end fiel ao layout do X (tema "Lights out"): grid de 3 colunas
> centralizado, cores e divisores idênticos (`#000`, bordas `#2f3336`,
> azul `#1d9bf0`, cards `#16181c`).

```
src/
├── components/
│   ├── Setup.jsx          # Tela de criação de conta
│   ├── Sidebar.jsx        # Coluna esquerda (logo, nav, botão Postar, perfil)
│   ├── RightSidebar.jsx   # Coluna direita (busca, progresso, stats, quem seguir)
│   ├── Feed.jsx           # Coluna central: header, composer inline e posts
│   ├── Composer.jsx       # Aba "Postar" (com card de resultado dramático)
│   ├── PostCard.jsx       # Card de post no formato do X (barra de engajamento)
│   ├── ProfileView.jsx    # Perfil estilo X (capa, avatar, nível, roadmap)
│   ├── ConfigPanel.jsx    # Painel de configuração do BD
│   └── LevelUpToast.jsx   # Notificação de level up
│
├── data/
│   └── comments.js        # ⭐ BANCO DE DADOS CONFIGURÁVEL (usuários + comentários)
│
├── game/
│   ├── engine.js          # ⭐ MOTOR DE PROGRESSÃO (níveis, XP, viral, ranges)
│   ├── publish.js         # Lógica compartilhada de publicação de post
│   └── storage.js         # Camada de persistência (localStorage)
│
└── styles/
    └── global.css         # Tokens de cor do X + layout das 3 colunas
```

---

## Como Configurar

### 🎯 Adicionar usuários comentaristas

Edite `src/data/comments.js` → array `NAMED_USERS`:

```js
export const NAMED_USERS = [
  { name: "Seu Amigo",  handle: "seuamigo",  avatarColor: "#e91e8c" },
  // adicione quantos quiser
]
```

### 💬 Adicionar comentários

Edite `src/data/comments.js` → objeto `COMMENTS`:

```js
export const COMMENTS = {
  generic: ["Que post!", "Amei!"],   // peso duplo
  hype:    ["ISSO! 🙌"],
  viral_only: ["Esse vai bombar!"],  // só em posts virais
  // ...
}
```

### ⚡ Editar progressão de níveis

Edite `src/game/engine.js` → array `LEVELS`:

```js
export const LEVELS = [
  { level: 1, name: "Nobody",
    xpRequired: 0,
    maxFollowers: 12,
    viralChance: 0.02,   // 2% de chance de viral
    badge: "🪨" },
  // ...
]
```

### 🎲 Editar ranges de interações

Edite `src/game/engine.js` → função `generateInteractions()` → objeto `likesRange`:

```js
const likesRange = {
  1: [0, 4],     // nível 1: 0 a 4 likes
  2: [2, 18],    // nível 2: 2 a 18 likes
  3: [10, 56],
  // ...
}[lvl]
```

---

## Sistema de Progressão

| Nível | Nome        | XP Necessário | Máx. Seguidores | Viral |
|-------|-------------|--------------|-----------------|-------|
| 1     | Nobody      | 0            | 12              | 2%    |
| 2     | Lurker      | 100          | 80              | 5%    |
| 3     | Regular     | 300          | 350             | 10%   |
| 4     | Micro Celeb | 700          | 1.200           | 18%   |
| 5     | Influencer  | 1.500        | 5.000           | 28%   |
| 6     | Viral Lord  | 3.000        | 20.000          | 40%   |
| 7     | Icon        | 6.000        | 99.999          | 55%   |

**XP por post** = likes × 0.5 + comentários × 2 + retweets × 1.5 (×1.8 se viral)

---

## Resetar o Jogo

Abra o console do navegador (F12) e execute:

```js
localStorage.clear()
location.reload()
```

---

## Build para distribuição

```bash
npm run build
```

Gera a pasta `dist/` — basta abrir o `dist/index.html` no navegador, sem precisar de servidor.
