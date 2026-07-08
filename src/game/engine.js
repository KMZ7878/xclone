// ============================================================
//  GAME ENGINE — XLocal RPG Progression System
//  Edit this file to tweak progression, XP, and level caps.
// ============================================================

export const LEVELS = [
  { level: 1, name: "Nobody",       xpRequired: 0,    maxFollowers: 12,    viralChance: 0.02, badge: "🪨" },
  { level: 2, name: "Lurker",       xpRequired: 100,  maxFollowers: 80,    viralChance: 0.05, badge: "🌱" },
  { level: 3, name: "Regular",      xpRequired: 300,  maxFollowers: 350,   viralChance: 0.10, badge: "⚡" },
  { level: 4, name: "Micro Celeb",  xpRequired: 700,  maxFollowers: 1200,  viralChance: 0.18, badge: "🔥" },
  { level: 5, name: "Influencer",   xpRequired: 1500, maxFollowers: 5000,  viralChance: 0.28, badge: "💫" },
  { level: 6, name: "Viral Lord",   xpRequired: 3000, maxFollowers: 20000, viralChance: 0.40, badge: "👑" },
  { level: 7, name: "Icon",         xpRequired: 6000, maxFollowers: 99999, viralChance: 0.55, badge: "🌟" },
]

export function getLevelData(xp) {
  let current = LEVELS[0]
  let next = LEVELS[1]
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].xpRequired) {
      current = LEVELS[i]
      next = LEVELS[i + 1] || null
      break
    }
  }
  const xpForNext = next ? next.xpRequired - current.xpRequired : 0
  const xpProgress = next ? xp - current.xpRequired : current.xpRequired
  const progressPct = next ? Math.min((xpProgress / xpForNext) * 100, 100) : 100
  return { current, next, xpProgress, xpForNext, progressPct }
}

// --- Interaction generation ---

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randFloat() {
  return Math.random()
}

export function generateInteractions(levelData, followers) {
  const lvl = levelData.current.level
  const viral = randFloat() < levelData.current.viralChance

  // Base ranges per level
  const likesRange = {
    1: [0, 4],
    2: [2, 18],
    3: [10, 56],
    4: [30, 180],
    5: [100, 600],
    6: [400, 3000],
    7: [1000, 12000],
  }[lvl] || [0, 4]

  let likes = randInt(...likesRange)

  if (viral) {
    const multiplier = randFloat() * (lvl * 3) + 2
    likes = Math.floor(likes * multiplier)
  }

  // Comments are roughly 15-40% of likes, minimum 0
  const commentRatio = randFloat() * 0.25 + 0.08
  const comments = Math.max(0, Math.floor(likes * commentRatio))

  // Retweets are roughly 20-60% of comments, minimum 0
  const retweetRatio = randFloat() * 0.4 + 0.10
  const retweets = Math.max(0, Math.floor(comments * retweetRatio))

  return { likes, comments, retweets, viral }
}

// XP gained from a post
export function calcXP(interactions) {
  const { likes, comments, retweets, viral } = interactions
  let xp = Math.floor(likes * 0.5 + comments * 2 + retweets * 1.5)
  if (viral) xp = Math.floor(xp * 1.8)
  return Math.max(1, xp)
}

// Follower growth tick (called when posting)
export function growFollowers(current, levelData) {
  const max = levelData.current.maxFollowers
  if (current >= max) return current
  const growthRate = randFloat() * 0.08 + 0.01   // 1–9% of headroom
  const headroom = max - current
  const gain = Math.max(1, Math.floor(headroom * growthRate))
  return Math.min(max, current + gain)
}

// Passive follower growth (called on app load after time away)
export function passiveFollowerGrowth(current, levelData, minutesAway) {
  const ticks = Math.floor(minutesAway / 30) // every 30 min
  let followers = current
  for (let i = 0; i < ticks; i++) {
    const max = levelData.current.maxFollowers
    if (followers >= max) break
    const gain = Math.max(0, Math.floor((max - followers) * 0.005))
    followers = Math.min(max, followers + gain)
  }
  return followers
}
