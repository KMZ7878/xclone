// ============================================================
//  SOCIAL — vínculo entre a contagem de seguidores (RPG) e a
//  LISTA real de seguidores que o usuário pode visualizar.
//
//  A contagem (`profile.followers`) continua vindo do motor RPG.
//  Aqui garantimos que exista uma amostra de seguidores reais
//  (objetos de usuário) que acompanha esse crescimento. Como a
//  contagem pode chegar a dezenas de milhares, guardamos no máximo
//  MAX_STORED_FOLLOWERS — os mais recentes. A UI mostra "+N" para
//  o restante.
// ============================================================

import { generateFollowerUsers, uid } from '../data/comments'

export const MAX_STORED_FOLLOWERS = 200

// Ajusta a followersList para refletir profile.followers.
export function syncFollowersList(profile) {
  const target = Math.max(0, profile.followers || 0)
  const list = profile.followersList || []

  if (target <= list.length) {
    return target === list.length ? list : list.slice(0, target)
  }

  const toAdd = target - list.length
  // Primeira vez (lista vazia): preenche uma amostra cheia de uma vez.
  // Depois: adiciona só um punhado de novos por vez, preservando os antigos.
  const batchCap = list.length === 0 ? MAX_STORED_FOLLOWERS : 20
  const genCount = Math.min(toAdd, batchCap)

  const newUsers = generateFollowerUsers(genCount, list.map(u => u.handle))
  return [newUsers, list].flat().slice(0, MAX_STORED_FOLLOWERS)
}

// Retorna uma cópia do profile com a followersList sincronizada.
export function withSyncedFollowers(profile) {
  return { ...profile, followersList: syncFollowersList(profile) }
}

// --- Seguir / deixar de seguir (lista "Seguindo", 100% real) ---

export function followUser(profile, user) {
  const list = profile.followingList || []
  if (list.some(u => u.handle === user.handle)) return profile
  const entry = {
    id: uid(),
    name: user.name,
    handle: user.handle,
    avatarColor: user.avatarColor,
    avatarImage: user.avatarImage || null,
    followedAt: Date.now(),
  }
  const followingList = [entry, ...list]
  return { ...profile, followingList, following: followingList.length }
}

export function unfollowUser(profile, handle) {
  const followingList = (profile.followingList || []).filter(u => u.handle !== handle)
  return { ...profile, followingList, following: followingList.length }
}

export function isFollowing(profile, handle) {
  return (profile.followingList || []).some(u => u.handle === handle)
}
