// ============================================================
//  BANCO DE USUÁRIOS E COMENTÁRIOS  (TOTALMENTE CONFIGURÁVEL)
//
//  Existem DOIS tipos de usuários que interagem com seus posts:
//
//  1) ALEATÓRIOS  (RANDOM_USERS)
//     • Nome, foto e comentário são SORTEADOS.
//     • Você só monta os POOLS, separados por gênero (M / F),
//       para um nome masculino nunca receber foto/comentário
//       femininos (e vice-versa).
//
//  2) MANUAIS  (MANUAL_USERS)
//     • Aparecem RARAMENTE (MANUAL_USER_CHANCE).
//     • Você define TUDO na mão: nome, @, gênero, foto e a
//       lista exata de comentários que essa pessoa faz.
// ============================================================

// ---------- util ----------
let _uidCounter = 0
export function uid() {
  return Date.now().toString(36) + (_uidCounter++).toString(36) + Math.random().toString(36).slice(2, 6)
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

// ============================================================
//  TIPO 1 — USUÁRIOS ALEATÓRIOS (separados por gênero)
// ============================================================
export const RANDOM_USERS = {
  M: {
    names: [
      "João Silva", "Pedro Santos", "Lucas Almeida", "Gabriel Souza",
      "Rafael Lima", "Bruno Costa", "Thiago Rocha", "Felipe Nunes",
      "Mateus Carvalho", "Gustavo Ferreira", "Diego Barbosa", "André Martins",
      "Vinícius Teixeira", "Caio Mendes", "Henrique Alves",
    ],
    // Fotos MASCULINAS para sortear (URL ou data-URL). Vazio = avatar colorido.
    photos: [],
    colors: ["#2196f3", "#3f51b5", "#607d8b", "#795548", "#009688", "#1976d2"],
  },
  F: {
    names: [
      "Maria Oliveira", "Ana Souza", "Júlia Santos", "Beatriz Lima",
      "Larissa Mendes", "Camila Martins", "Fernanda Rocha", "Isabela Costa",
      "Mariana Souza", "Patrícia Alves", "Gabriela Nunes", "Letícia Carvalho",
      "Bruna Ferreira", "Carolina Dias", "Amanda Ribeiro",
    ],
    // Fotos FEMININAS para sortear (URL ou data-URL). Vazio = avatar colorido.
    photos: [],
    colors: ["#e91e8c", "#9c27b0", "#f44336", "#e91e63", "#673ab7", "#ff5722"],
  },
}

// Chance (0..1) de o usuário sorteado ser do gênero F
export const FEMALE_RATIO = 0.5

// Comentários dos aleatórios.
//  • neutral: servem p/ qualquer gênero (peso maior)
//  • M / F: comentários cuja concordância soa masculino / feminino
//  • viral_only: só entram em posts virais
export const RANDOM_COMMENTS = {
  neutral: [
    "Que post incrível! 🔥",
    "Concordo totalmente com isso.",
    "Não tinha pensado por esse ângulo.",
    "Isso me fez rir demais kkkkk",
    "Manda mais conteúdo assim!",
    "Salvei esse aqui.",
    "Isso é muito real.",
    "Esse post chegou no momento certo.",
    "Isso deveria ter mais likes.",
    "Compartilhei com todo mundo.",
    "Isso resumiu minha semana inteira.",
    "Genial.",
    "Meu feed precisava disso.",
    "Bookmark feito, valeu!",
    "Como você chegou nessa conclusão?",
    "Tem mais sobre esse assunto?",
    "Eu morri aqui 😂",
    "Isso deveria ser ilegal de ser tão bom",
    "Não sei se concordo com tudo aqui.",
    "Interessante, mas acho que falta contexto.",
  ],
  M: [
    "Fiquei chocado com isso, mano.",
    "Saí daqui mais esperto, obrigado!",
    "Confesso que fiquei surpreso.",
    "Tô boladão, mas no bom sentido kkk",
    "Achei sensacional, parabéns parceiro.",
    "Fiquei pensativo o dia todo por causa disso.",
  ],
  F: [
    "Fiquei chocada com isso, mana.",
    "Saí daqui mais esperta, obrigada!",
    "Confesso que fiquei surpresa.",
    "Tô boladona, mas no bom sentido kkk",
    "Achei sensacional, parabéns parceira.",
    "Fiquei pensativa o dia todo por causa disso.",
  ],
  viral_only: [
    "Esse post MUDOU meu dia.",
    "Mandei pro grupo da família inteira.",
    "Esse é O post do mês.",
    "Você tem um dom. Sério.",
    "Esse post vai te dar 10k de seguidores",
  ],
}

// ============================================================
//  TIPO 2 — USUÁRIOS MANUAIS (raros, 100% configurados por você)
// ============================================================
export const MANUAL_USERS = [
  // Vazio por padrão. Crie os seus aqui — exemplo do formato:
  // {
  //   name: "Fulano de Tal",
  //   handle: "fulano",
  //   gender: "M",                 // "M" ou "F"
  //   avatarColor: "#ff5722",
  //   avatarImage: null,           // cole a URL/data-URL da foto
  //   comments: ["comentário exato 1", "comentário exato 2"],
  // },
]

// Chance (0..1) de um comentário vir de um usuário MANUAL (raro)
export const MANUAL_USER_CHANCE = 0.12

// ============================================================
//  GERAÇÃO (não precisa mexer abaixo)
// ============================================================

function slugifyHandle(name) {
  const base = name.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '')
  return base.slice(0, 12) + (Math.floor(Math.random() * 900) + 100)
}

// Cria um usuário aleatório coerente com o gênero sorteado.
export function randomUser() {
  const gender = Math.random() < FEMALE_RATIO ? 'F' : 'M'
  const pool = RANDOM_USERS[gender]
  const name = pick(pool.names)
  return {
    name,
    handle: slugifyHandle(name),
    gender,
    avatarColor: pool.colors.length ? pick(pool.colors) : '#1d9bf0',
    avatarImage: pool.photos.length ? pick(pool.photos) : null,
    type: 'random',
  }
}

function randomCommentFor(gender, isViral) {
  const poolList = [
    ...RANDOM_COMMENTS.neutral,
    ...RANDOM_COMMENTS.neutral,               // peso extra p/ neutros
    ...(RANDOM_COMMENTS[gender] || []),
    ...(isViral ? RANDOM_COMMENTS.viral_only : []),
  ]
  return pick(poolList)
}

function manualToUser(m) {
  return {
    name: m.name,
    handle: m.handle,
    gender: m.gender || 'M',
    avatarColor: m.avatarColor || '#1d9bf0',
    avatarImage: m.avatarImage || null,
    type: 'manual',
  }
}

// Escolhe N comentários, misturando aleatórios (comum) e manuais (raro).
export function pickComments(count, isViral = false) {
  if (count <= 0) return []
  const results = []
  for (let i = 0; i < count; i++) {
    let user, text
    if (MANUAL_USERS.length && Math.random() < MANUAL_USER_CHANCE) {
      const m = pick(MANUAL_USERS)
      user = manualToUser(m)
      text = (m.comments && m.comments.length)
        ? pick(m.comments)
        : randomCommentFor(user.gender, isViral)
    } else {
      user = randomUser()
      text = randomCommentFor(user.gender, isViral)
    }
    results.push({
      id: Date.now().toString(36) + i,
      user,
      text,
      minutesAgo: Math.floor(Math.random() * 60 * 24),
      likes: Math.floor(Math.random() * 12),
    })
  }
  return results
}

// Gera usuários p/ a lista de SEGUIDORES (aleatórios + manuais raros).
export function generateFollowerUsers(count, existingHandles = []) {
  const used = new Set(existingHandles)
  const out = []
  let guard = 0
  while (out.length < count && guard < count * 6 + 60) {
    guard++
    const base = (MANUAL_USERS.length && Math.random() < MANUAL_USER_CHANCE)
      ? manualToUser(pick(MANUAL_USERS))
      : randomUser()
    if (used.has(base.handle)) continue
    used.add(base.handle)
    out.push({
      id: uid(),
      name: base.name,
      handle: base.handle,
      avatarColor: base.avatarColor,
      avatarImage: base.avatarImage,
      followedAt: Date.now(),
    })
  }
  return out
}

// Lista estável de sugestões "Quem seguir" (manuais primeiro, depois aleatórios).
export const SUGGESTED_USERS = (() => {
  const out = []
  const used = new Set()
  for (const m of MANUAL_USERS) {
    if (used.has(m.handle)) continue
    used.add(m.handle)
    const u = manualToUser(m)
    out.push({ name: u.name, handle: u.handle, avatarColor: u.avatarColor, avatarImage: u.avatarImage })
  }
  let guard = 0
  while (out.length < 8 && guard < 120) {
    guard++
    const r = randomUser()
    if (used.has(r.handle)) continue
    used.add(r.handle)
    out.push({ name: r.name, handle: r.handle, avatarColor: r.avatarColor, avatarImage: r.avatarImage })
  }
  return out
})()
